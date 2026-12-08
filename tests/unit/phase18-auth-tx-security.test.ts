import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockState = vi.hoisted(() => ({
  configured: true,
  authError: null as { message: string } | null,
  throwGetUser: false,
  authUser: null as {
    id: string;
    email: string;
    is_anonymous?: boolean;
    email_confirmed_at?: string | null;
    user_metadata?: Record<string, unknown>;
  } | null,
  adminRow: null as {
    id: string;
    auth_user_id: string | null;
    email: string;
    display_name: string | null;
    role: string;
    active: boolean;
  } | null,
  failNextHistoryInsert: false,
  rpcMode: false,
  rpcHandler: null as
    | ((
        fn: string,
        args: Record<string, unknown>
      ) => Promise<{ data: Array<Record<string, unknown>> | null; error: { message?: string } | null }>)
    | null,
  findings: new Map<string, Record<string, unknown>>(),
  findingHistory: [] as Array<Record<string, unknown>>,
  workflows: new Map<string, Record<string, unknown>>(),
  auditLogs: [] as Array<Record<string, unknown>>,
}));

vi.mock('@/lib/supabase/server', () => ({
  isSupabaseConfigured: () => mockState.configured,
  createClient: async () => ({
    auth: {
      getUser: async () => {
        if (mockState.throwGetUser) {
          throw new Error('Expired JWT session');
        }
        return {
          data: { user: mockState.authUser },
          error: mockState.authError,
        };
      },
    },
  }),
  createSupabaseServiceClient: () => {
    const baseClient: Record<string, unknown> = {
      from: (table: string) => {
        if (table === 'seo_admin_users') {
          return {
            select: () => ({
              or: () => ({
                limit: async () => ({
                  data: mockState.adminRow ? [mockState.adminRow] : [],
                  error: null,
                }),
              }),
            }),
            update: () => ({
              eq: async () => ({ error: null }),
            }),
          };
        }
        if (table === 'seo_legal_finding_adjudications') {
          return {
            select: () => {
              const listPromise = Promise.resolve({
                data: [...mockState.findings.values()],
                error: null,
              });
              return {
                then: listPromise.then.bind(listPromise),
                eq: (col: string, val: string) => ({
                  maybeSingle: async () => ({
                    data:
                      col === 'finding_id' ? (mockState.findings.get(val) ?? null) : null,
                    error: null,
                  }),
                  then: (
                    resolve: (value: {
                      data: Array<Record<string, unknown>>;
                      error: null;
                    }) => unknown
                  ) =>
                    resolve({
                      data: [...mockState.findings.values()].filter((r) => r[col] === val),
                      error: null,
                    }),
                }),
              };
            },
            upsert: async (row: Record<string, unknown>) => {
              mockState.findings.set(String(row.finding_id), row);
              return { error: null };
            },
          };
        }
        if (table === 'seo_legal_finding_adjudication_history') {
          return {
            select: () => ({
              eq: async (_col: string, val: string) => ({
                data: mockState.findingHistory.filter((h) => h.finding_id === val),
                error: null,
              }),
            }),
            insert: async (row: Record<string, unknown>) => {
              if (mockState.failNextHistoryInsert) {
                mockState.failNextHistoryInsert = false;
                return { error: { message: 'simulated history write failure' } };
              }
              mockState.findingHistory.push(row);
              return { error: null };
            },
          };
        }
        if (table === 'seo_bilingual_draft_workflows') {
          return {
            select: () => {
              const listPromise = Promise.resolve({
                data: [...mockState.workflows.values()],
                error: null,
              });
              return {
                then: listPromise.then.bind(listPromise),
                eq: (_col: string, val: string) => ({
                  maybeSingle: async () => ({
                    data: mockState.workflows.get(val) ?? null,
                    error: null,
                  }),
                }),
              };
            },
            upsert: async (
              row: Record<string, unknown>,
              opts?: { ignoreDuplicates?: boolean }
            ) => {
              const id = String(row.target_id);
              if (opts?.ignoreDuplicates && mockState.workflows.has(id)) {
                return { error: null };
              }
              mockState.workflows.set(id, row);
              return { error: null };
            },
          };
        }
        if (table === 'seo_audit_logs') {
          return {
            insert: async (row: Record<string, unknown>) => {
              mockState.auditLogs.push(row);
              return { error: null };
            },
          };
        }
        return { upsert: async () => ({ error: null }) };
      },
    };

    if (mockState.rpcMode && mockState.rpcHandler) {
      baseClient.rpc = mockState.rpcHandler;
    }

    return baseClient;
  },
}));

import { GET, PATCH } from '@/app/api/seo/expansion/adjudication/route';
import { DraftBilingualPreview } from '@/components/seo/DraftBilingualPreview';
import { resetRateLimitStore } from '@/lib/rate-limit';
import { createInitialBilingualDraftWorkflow } from '@/lib/seo/expansion-governance';
import {
  auditPhase17BilingualSemanticParity,
  buildPhase17FindingAdjudicationRegister,
  getAllPhase92DraftPreviewIds,
  getBilingualItemContentHash,
  getPhase92RenderableDraftItem,
} from '@/lib/seo/phase9-2-bilingual-expansion';

describe('Phase 18 — Server-Side Identity, Transaction Atomicity, Limits & Reviewer Workbench Security', () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsathassociates.in';
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'pk_test_12345';
    mockState.configured = true;
    mockState.authError = null;
    mockState.throwGetUser = false;
    mockState.authUser = null;
    mockState.adminRow = null;
    mockState.failNextHistoryInsert = false;
    mockState.rpcMode = false;
    mockState.rpcHandler = null;
    mockState.findings.clear();
    mockState.findingHistory = [];
    mockState.workflows.clear();
    mockState.auditLogs = [];
    resetRateLimitStore();
  });

  it('rejects expired/anonymous/unverified sessions, identity UID mismatches, CSRF Referer/Origin, and role privilege escalation', async () => {
    // 1. Expired / thrown auth session -> 401
    mockState.throwGetUser = true;
    const expiredRes = await GET(new Request('https://shirsathassociates.in/api/seo/expansion/adjudication'));
    expect(expiredRes.status).toBe(401);
    expect(expiredRes.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    expect(expiredRes.headers.get('Cache-Control')).toContain('no-store');
    mockState.throwGetUser = false;

    // 2. Anonymous session -> 401
    mockState.authUser = {
      id: 'anon-1',
      email: 'anon@shirsathlegal.in',
      is_anonymous: true,
    };
    const anonRes = await GET(new Request('https://shirsathassociates.in/api/seo/expansion/adjudication'));
    expect(anonRes.status).toBe(401);

    // 3. Unconfirmed email session -> 401
    mockState.authUser = {
      id: 'unconfirmed-1',
      email: 'advocate@shirsathlegal.in',
      email_confirmed_at: null,
    };
    const unconfirmedRes = await GET(new Request('https://shirsathassociates.in/api/seo/expansion/adjudication'));
    expect(unconfirmedRes.status).toBe(401);

    // 4. Identity spoofing: session UID does NOT match pre-bound auth_user_id on allowlist email -> 403 FORBIDDEN
    mockState.authUser = {
      id: 'uid-attacker',
      email: 'owner@shirsathlegal.in',
      email_confirmed_at: '2026-12-01T00:00:00Z',
    };
    mockState.adminRow = {
      id: 'adm-owner',
      auth_user_id: 'uid-real-owner',
      email: 'owner@shirsathlegal.in',
      display_name: 'Owner',
      role: 'owner',
      active: true,
    };
    const spoofUidRes = await PATCH(
      new Request('https://shirsathassociates.in/api/seo/expansion/adjudication', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      })
    );
    expect(spoofUidRes.status).toBe(403);

    // 5. Privilege escalation via client Supabase user_metadata.role='owner' while DB allowlist role is 'analyst' -> 403 INSUFFICIENT_ROLE
    mockState.authUser = {
      id: 'uid-analyst',
      email: 'analyst@shirsathlegal.in',
      email_confirmed_at: '2026-12-01T00:00:00Z',
      user_metadata: { role: 'owner' },
    };
    mockState.adminRow = {
      id: 'adm-analyst',
      auth_user_id: 'uid-analyst',
      email: 'analyst@shirsathlegal.in',
      display_name: 'Analyst',
      role: 'analyst',
      active: true,
    };
    const escalateRes = await PATCH(
      new Request('https://shirsathassociates.in/api/seo/expansion/adjudication', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'adjudicate_finding',
          findingId: 'P16-LEG-001',
          reviewLane: 'owner',
          decision: 'APPROVED',
          reviewedContentHash: getBilingualItemContentHash('P9_2-DRAFT-WILLS-SUCCESSION'),
          expectedAdjudicationVersion: 1,
          decisionReason: 'Trying privilege escalation from user_metadata.',
        }),
      })
    );
    expect(escalateRes.status).toBe(403);

    // 6. Cross-origin Referer CSRF check even when Origin header absent -> 403 FORBIDDEN_ORIGIN
    const csrfReferer = await PATCH(
      new Request('https://shirsathassociates.in/api/seo/expansion/adjudication', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Referer: 'https://malicious.example/admin',
        },
        body: '{}',
      })
    );
    expect(csrfReferer.status).toBe(403);

    // 7. Advocate reviewer cannot perform owner review -> 403 OWNER_ROLE_REQUIRED
    mockState.authUser = {
      id: 'uid-advocate',
      email: 'advocate@shirsathlegal.in',
      email_confirmed_at: '2026-12-01T00:00:00Z',
    };
    mockState.adminRow = {
      id: 'adm-advocate',
      auth_user_id: 'uid-advocate',
      email: 'advocate@shirsathlegal.in',
      display_name: 'Advocate Reviewer',
      role: 'reviewer',
      active: true,
    };
    const advOwnerLane = await PATCH(
      new Request('https://shirsathassociates.in/api/seo/expansion/adjudication', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'adjudicate_finding',
          findingId: 'P16-LEG-001',
          reviewLane: 'owner',
          decision: 'APPROVED',
          reviewedContentHash: getBilingualItemContentHash('P9_2-DRAFT-WILLS-SUCCESSION'),
          expectedAdjudicationVersion: 1,
          decisionReason: 'Advocate trying owner lane approval.',
        }),
      })
    );
    expect(advOwnerLane.status).toBe(403);

    // 8. Owner cannot impersonate distinct advocate when same identity approved advocate lane -> 409 SELF_APPROVAL_FORBIDDEN
    const willsHash = getBilingualItemContentHash('P9_2-DRAFT-WILLS-SUCCESSION')!;
    mockState.findings.set('P16-LEG-001', {
      finding_id: 'P16-LEG-001',
      target_id: 'P9_2-DRAFT-WILLS-SUCCESSION',
      content_hash_reviewed: willsHash,
      adjudication_version: 2,
      advocate_decision: 'APPROVED',
      advocate_reviewer_user_id: 'adm-dual-person',
      advocate_reviewer_email: 'owner@shirsathlegal.in',
      advocate_decided_at: '2026-12-08T10:00:00.000Z',
      approved_wording_en: 'Approved EN wording.',
      approved_wording_mr: 'मंजूर मराठी मजकूर.',
      advocate_rationale: 'Advocate approved.',
      owner_decision: 'PENDING',
      final_remediation_status: 'APPROVED_PENDING_OWNER',
    });
    mockState.authUser = {
      id: 'uid-dual-person',
      email: 'owner@shirsathlegal.in',
      email_confirmed_at: '2026-12-01T00:00:00Z',
    };
    mockState.adminRow = {
      id: 'adm-dual-person',
      auth_user_id: 'uid-dual-person',
      email: 'owner@shirsathlegal.in',
      display_name: 'Owner Same Email',
      role: 'owner',
      active: true,
    };
    const selfOwnerRes = await PATCH(
      new Request('https://shirsathassociates.in/api/seo/expansion/adjudication', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'adjudicate_finding',
          findingId: 'P16-LEG-001',
          reviewLane: 'owner',
          decision: 'APPROVED',
          reviewedContentHash: willsHash,
          expectedAdjudicationVersion: 2,
          decisionReason: 'Owner attempting self-approval on advocate item.',
        }),
      })
    );
    expect(selfOwnerRes.status).toBe(409);
  });

  it('enforces 415 Content-Type, 413 payload limit, 429 rate limits, transactional RPC routing, and compensating rollback on partial failure', async () => {
    mockState.authUser = {
      id: 'uid-advocate',
      email: 'advocate@shirsathlegal.in',
      email_confirmed_at: '2026-12-01T00:00:00Z',
    };
    mockState.adminRow = {
      id: 'adm-advocate',
      auth_user_id: 'uid-advocate',
      email: 'advocate@shirsathlegal.in',
      display_name: 'Advocate Reviewer',
      role: 'reviewer',
      active: true,
    };
    const willsHash = getBilingualItemContentHash('P9_2-DRAFT-WILLS-SUCCESSION')!;

    // 1. Non-JSON Content-Type -> 415 UNSUPPORTED_MEDIA_TYPE
    const ct415 = await PATCH(
      new Request('https://shirsathassociates.in/api/seo/expansion/adjudication', {
        method: 'PATCH',
        headers: { 'Content-Type': 'text/plain' },
        body: 'invalid',
      })
    );
    expect(ct415.status).toBe(415);

    // 2. Oversized body (>32 KB) -> 413 PAYLOAD_TOO_LARGE
    const largeBody = JSON.stringify({
      action: 'adjudicate_finding',
      findingId: 'P16-LEG-001',
      reviewLane: 'advocate',
      decision: 'REVISION_REQUIRED',
      reviewedContentHash: willsHash,
      expectedAdjudicationVersion: 1,
      decisionReason: 'X'.repeat(34_000),
    });
    const payload413 = await PATCH(
      new Request('https://shirsathassociates.in/api/seo/expansion/adjudication', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: largeBody,
      })
    );
    expect(payload413.status).toBe(413);

    // 3. Partial write failure (history insert fails after upsert) reverts finding row with ZERO partial approval
    mockState.failNextHistoryInsert = true;
    const partialFailRes = await PATCH(
      new Request('https://shirsathassociates.in/api/seo/expansion/adjudication', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-request-id': 'req-partial-fail-1',
        },
        body: JSON.stringify({
          action: 'adjudicate_finding',
          findingId: 'P16-LEG-001',
          reviewLane: 'advocate',
          decision: 'APPROVED',
          reviewedContentHash: willsHash,
          expectedAdjudicationVersion: 1,
          approvedWordingEn: 'Updated EN Sec 213 note.',
          approvedWordingMr: 'अद्ययावत मराठी कलम २१३ नोंद.',
          decisionReason: 'Simulating history failure mid-request.',
        }),
      })
    );
    expect(partialFailRes.status).toBe(500);
    const savedAfterRollback = mockState.findings.get('P16-LEG-001');
    expect(savedAfterRollback?.advocate_decision).toBe('PENDING');
    expect(savedAfterRollback?.adjudication_version).toBe(1);
    expect(savedAfterRollback?.final_remediation_status).toBe('OPEN_FOR_ADVOCATE_REVIEW');
    expect(mockState.findingHistory).toHaveLength(0);
    expect(mockState.auditLogs).toHaveLength(0);

    // 4. Atomic PostgreSQL RPC path returns postgresql_rpc_atomic and propagates 409 conflict cleanly
    mockState.rpcMode = true;
    mockState.rpcHandler = async (fn, args) => {
      if (fn === 'rpc_adjudicate_legal_finding' && args.p_request_id === 'req-rpc-conflict') {
        return {
          data: null,
          error: { message: 'CONCURRENT_MODIFICATION: version mismatch' },
        };
      }
      return {
        data: [
          {
            finding_id: args.p_finding_id,
            adjudication_version: 2,
            advocate_decision: args.p_decision,
            owner_decision: 'PENDING',
            final_remediation_status: 'REVISION_REQUIRED',
          },
        ],
        error: null,
      };
    };

    const rpcConflict = await PATCH(
      new Request('https://shirsathassociates.in/api/seo/expansion/adjudication', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-request-id': 'req-rpc-conflict',
        },
        body: JSON.stringify({
          action: 'adjudicate_finding',
          findingId: 'P16-LEG-001',
          reviewLane: 'advocate',
          decision: 'REVISION_REQUIRED',
          reviewedContentHash: willsHash,
          expectedAdjudicationVersion: 1,
          decisionReason: 'Expect conflict from locked RPC.',
        }),
      })
    );
    expect(rpcConflict.status).toBe(409);

    const rpcSuccess = await PATCH(
      new Request('https://shirsathassociates.in/api/seo/expansion/adjudication', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-request-id': 'req-rpc-ok',
        },
        body: JSON.stringify({
          action: 'adjudicate_finding',
          findingId: 'P16-LEG-001',
          reviewLane: 'advocate',
          decision: 'REVISION_REQUIRED',
          reviewedContentHash: willsHash,
          expectedAdjudicationVersion: 1,
          decisionReason: 'Transactional RPC test decision.',
        }),
      })
    );
    expect(rpcSuccess.status).toBe(200);
    const rpcJson = (await rpcSuccess.json()) as { transactionMode?: string };
    expect(rpcJson.transactionMode).toBe('postgresql_rpc_atomic');

    // 4b. Sequential non-RPC fallback strictly disabled outside NODE_ENV=test -> 503 CONFIGURATION_ERROR
    mockState.rpcMode = false;
    vi.stubEnv('NODE_ENV', 'production');
    try {
      const prodFallbackFinding = await PATCH(
        new Request('https://shirsathassociates.in/api/seo/expansion/adjudication', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'x-request-id': 'req-prod-no-rpc-1',
          },
          body: JSON.stringify({
            action: 'adjudicate_finding',
            findingId: 'P16-LEG-001',
            reviewLane: 'advocate',
            decision: 'REVISION_REQUIRED',
            reviewedContentHash: willsHash,
            expectedAdjudicationVersion: 1,
            decisionReason: 'Ensure non-RPC fallback blocked in production.',
          }),
        })
      );
      expect(prodFallbackFinding.status).toBe(503);

      const prodFallbackWf = await PATCH(
        new Request('https://shirsathassociates.in/api/seo/expansion/adjudication', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'x-request-id': 'req-prod-no-rpc-2',
          },
          body: JSON.stringify({
            action: 'transition_draft_workflow',
            targetId: 'P9_2-DRAFT-WILLS-SUCCESSION',
            targetState: 'READY_FOR_ADVOCATE_REVIEW',
            versionReviewed: 'p18-v1',
            reviewedContentHash: willsHash,
            expectedWorkflowVersion: 1,
            comments: 'Ensure non-RPC workflow fallback blocked in production.',
          }),
        })
      );
      expect(prodFallbackWf.status).toBe(503);
    } finally {
      vi.unstubAllEnvs();
      mockState.rpcMode = true;
    }

    // 5. Rate-limit guard triggers 429 + Retry-After after 60 rapid PATCH requests
    let saw429 = false;
    let retryAfterHeader = '';
    for (let i = 0; i < 62; i += 1) {
      const r = await PATCH(
        new Request('https://shirsathassociates.in/api/seo/expansion/adjudication', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'x-request-id': `req-rl-${i}`,
          },
          body: JSON.stringify({
            action: 'adjudicate_finding',
            findingId: 'P16-LEG-001',
            reviewLane: 'advocate',
            decision: 'REVISION_REQUIRED',
            reviewedContentHash: willsHash,
            expectedAdjudicationVersion: 1,
            decisionReason: 'Testing rate limiter boundary.',
          }),
        })
      );
      if (r.status === 429) {
        saw429 = true;
        retryAfterHeader = r.headers.get('Retry-After') ?? '';
        break;
      }
    }
    expect(saw429).toBe(true);
    expect(Number(retryAfterHeader)).toBeGreaterThanOrEqual(1);
  });

  it('keeps 6/8 semantic parity clean, 2/8 targets blocked, and renders accessible EN/MR adjudication workbench without fabricated identities or premature publish action', () => {
    const parity = auditPhase17BilingualSemanticParity();
    expect(parity).toHaveLength(getAllPhase92DraftPreviewIds().length);
    expect(parity.filter((p) => p.overallSemanticParityPassed)).toHaveLength(6);
    expect(
      parity.find((p) => p.targetId === 'P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS')?.overallSemanticParityPassed
    ).toBe(false);
    expect(
      parity.find((p) => p.targetId === 'P9_2-EXP-MARATHI-GLOSSARY')?.overallSemanticParityPassed
    ).toBe(false);

    const marriageItem = getPhase92RenderableDraftItem('P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS')!;
    const marriageHash = getBilingualItemContentHash(marriageItem.id)!;
    const marriageFindings = buildPhase17FindingAdjudicationRegister().filter(
      (f) => f.targetId === marriageItem.id
    );
    const marriageParity = parity.find((p) => p.targetId === marriageItem.id)!;

    const html = renderToStaticMarkup(
      React.createElement(DraftBilingualPreview, {
        item: marriageItem,
        adjudicationProps: {
          targetId: marriageItem.id,
          contentHash: marriageHash,
          findings: marriageFindings,
          parityResult: marriageParity,
          workflowState: createInitialBilingualDraftWorkflow({
            targetId: marriageItem.id,
            versionReviewed: 'p18-v1',
            contentHash: marriageHash,
            authorUserId: '',
          }),
          reviewerRole: 'reviewer',
        },
      })
    );

    // Side-by-side EN + MR shown together immediately
    expect(html).toContain('English Edition (en-IN · DRAFT)');
    expect(html).toContain('मराठी आवृत्ती (mr-IN · DRAFT)');
    // Pending count, hash, existing vs proposed wording, statutory source, separate Advocate & Owner states
    expect(html).toContain('Adjudication Status (2 Unresolved Findings)');
    expect(html).toContain(marriageHash);
    expect(html).toContain('Existing Wording (Preserved Until Approval)');
    expect(html).toContain('Proposed Legal / Parity Direction');
    expect(html).toContain('P16-LEG-003');
    expect(html).toContain('Maharashtra Regulation of Marriage Bureaus and Registration of Marriages Act, 1998');
    expect(html).toContain('Advocate: PENDING');
    expect(html).toContain('Owner: PENDING');
    // Accessible labels, focus outlines, 44px touch targets, and toggle controls
    expect(html).toContain('for="decision-P16-LEG-003"');
    expect(html).toContain('id="decision-P16-LEG-003"');
    expect(html).toContain('for="reason-P16-LEG-003"');
    expect(html).toContain('for="wording-en-P16-LEG-003"');
    expect(html).toContain('for="wording-mr-P16-LEG-003"');
    expect(html).toContain('min-h-[44px]');
    expect(html).toContain('focus-visible:outline-2');
    expect(html).toContain('aria-labelledby="adjudication-workbench-heading"');
    // Blocked publication notice & zero publish CTA / zero fabricated approvals
    expect(html).toContain('Publication Blocked (742-URL Sitemap Locked)');
    expect(html).toContain('Record Advocate Decision');
    expect(html).not.toContain('Publish Live');
    expect(html).not.toContain('UNASSIGNED_PENDING');

    // Enrichment workbench (P9_2-EXP-MARATHI-GLOSSARY) renders P16-PAR-001 & read-only analyst lock
    const glossaryItem = getPhase92RenderableDraftItem('P9_2-EXP-MARATHI-GLOSSARY')!;
    const glossaryHash = getBilingualItemContentHash(glossaryItem.id)!;
    const glossaryFindings = buildPhase17FindingAdjudicationRegister().filter(
      (f) => f.targetId === glossaryItem.id
    );
    const glossaryParity = parity.find((p) => p.targetId === glossaryItem.id)!;
    const glossaryHtml = renderToStaticMarkup(
      React.createElement(DraftBilingualPreview, {
        item: glossaryItem,
        adjudicationProps: {
          targetId: glossaryItem.id,
          contentHash: glossaryHash,
          findings: glossaryFindings,
          parityResult: glossaryParity,
          workflowState: createInitialBilingualDraftWorkflow({
            targetId: glossaryItem.id,
            versionReviewed: 'p18-v1',
            contentHash: glossaryHash,
            authorUserId: '',
          }),
          reviewerRole: 'analyst',
        },
      })
    );
    expect(glossaryHtml).toContain('P16-PAR-001');
    expect(glossaryHtml).toContain('धनादेश अनादर');
    expect(glossaryHtml).toContain('Read-only view (analyst role)');
    expect(glossaryHtml).not.toContain('Record Advocate Decision');
  }, 15_000);
});
