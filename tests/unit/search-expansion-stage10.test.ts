import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockState = vi.hoisted(() => ({
  configured: true,
  authUser: null as { id: string; email: string } | null,
  adminRow: null as {
    id: string;
    auth_user_id: string | null;
    email: string;
    display_name: string | null;
    role: string;
    active: boolean;
  } | null,
  batches: [] as Array<Record<string, unknown>>,
  opportunities: new Map<string, Record<string, unknown>>(),
  auditLogs: [] as Array<Record<string, unknown>>,
}));

vi.mock('@/lib/supabase/server', () => ({
  isSupabaseConfigured: () => mockState.configured,
  createClient: async () => ({
    auth: {
      getUser: async () => ({
        data: { user: mockState.authUser },
        error: null,
      }),
    },
  }),
  createSupabaseServiceClient: () => ({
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
      if (table === 'seo_research_import_batches') {
        return {
          select: () => ({
            order: () => ({
              limit: async () => ({ data: mockState.batches, error: null }),
            }),
          }),
          upsert: (row: Record<string, unknown>) => ({
            select: () => ({
              single: async () => {
                const existing = mockState.batches.find(
                  (b) => b.source_checksum === row.source_checksum
                );
                const saved = existing ?? {
                  id: '11111111-2222-3333-4444-555555555555',
                  imported_at: '2026-12-07T17:30:00.000Z',
                  ...row,
                };
                if (!existing) mockState.batches.push(saved);
                return { data: saved, error: null };
              },
            }),
          }),
        };
      }
      if (table === 'seo_expansion_opportunities') {
        return {
          select: () => {
            const resolvedList = Promise.resolve({
              data: [...mockState.opportunities.values()],
              error: null,
            });
            return {
              then: resolvedList.then.bind(resolvedList),
              eq: (_col: string, val: string) => ({
                maybeSingle: async () => ({
                  data: mockState.opportunities.get(val) ?? null,
                  error: null,
                }),
              }),
            };
          },
          upsert: async (
            rows: Record<string, unknown> | Array<Record<string, unknown>>,
            opts?: { ignoreDuplicates?: boolean }
          ) => {
            const list = Array.isArray(rows) ? rows : [rows];
            for (const r of list) {
              const id = String(r.cluster_id);
              if (opts?.ignoreDuplicates && mockState.opportunities.has(id)) continue;
              mockState.opportunities.set(id, r);
            }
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
      return {
        upsert: async () => ({ error: null }),
      };
    },
  }),
}));

import { DELETE, GET, PATCH, POST, PUT } from '@/app/api/seo/expansion/route';

describe('Stage 10 — API Security, Authorization Boundaries, Persistence & Approval Preconditions', () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'pk_test_12345';
    mockState.configured = true;
    mockState.authUser = null;
    mockState.adminRow = null;
    mockState.batches = [];
    mockState.opportunities.clear();
    mockState.auditLogs = [];
  });

  it('enforces 401 UNAUTHORIZED, 403 FORBIDDEN, and 405 METHOD_NOT_ALLOWED with noindex & no-store headers', async () => {
    // 1. Unauthenticated -> 401
    const unauthGet = await GET(new Request('http://localhost:3000/api/seo/expansion'));
    expect(unauthGet.status).toBe(401);
    expect(unauthGet.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    expect(unauthGet.headers.get('Cache-Control')).toContain('no-store');

    // 2. Logged in user NOT on seo_admin_users allowlist -> 403 FORBIDDEN
    mockState.authUser = { id: 'u-stranger', email: 'stranger@example.com' };
    mockState.adminRow = null;
    const forbiddenGet = await GET(new Request('http://localhost:3000/api/seo/expansion'));
    expect(forbiddenGet.status).toBe(403);

    // 3. Method restriction -> 405
    const putRes = await PUT(new Request('http://localhost:3000/api/seo/expansion', { method: 'PUT' }));
    expect(putRes.status).toBe(405);
    expect(putRes.headers.get('Allow')).toBe('GET, POST, PATCH');
    expect(putRes.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');

    const delRes = await DELETE(
      new Request('http://localhost:3000/api/seo/expansion', { method: 'DELETE' })
    );
    expect(delRes.status).toBe(405);
  });

  it('blocks unauthorized role transitions, origin mismatches, and client-provided role spoofing', async () => {
    // Analyst cannot approve changes (PATCH -> 403 INSUFFICIENT_ROLE)
    mockState.authUser = { id: 'u-analyst', email: 'analyst@shirsathlegal.in' };
    mockState.adminRow = {
      id: 'adm-analyst',
      auth_user_id: 'u-analyst',
      email: 'analyst@shirsathlegal.in',
      display_name: 'Analyst',
      role: 'analyst',
      active: true,
    };

    const analystPatch = await PATCH(
      new Request('http://localhost:3000/api/seo/expansion', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clusterId: 'CLU-P4-INHERITANCE-WILL-SUCCESSION' }),
      })
    );
    expect(analystPatch.status).toBe(403);

    // Reviewer cannot trigger POST sync (POST -> 403 INSUFFICIENT_ROLE)
    mockState.adminRow = {
      ...mockState.adminRow,
      role: 'reviewer',
    };
    const reviewerPost = await POST(
      new Request('http://localhost:3000/api/seo/expansion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'sync_workbook_import' }),
      })
    );
    expect(reviewerPost.status).toBe(403);

    // Cross-origin CSRF attempt -> 403 FORBIDDEN_ORIGIN
    const crossOrigin = await PATCH(
      new Request('http://localhost:3000/api/seo/expansion', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'https://evil-attacker.example',
        },
        body: '{}',
      })
    );
    expect(crossOrigin.status).toBe(403);

    // Strict input schema rejects client-supplied role spoofing -> 400
    const spoofedPatch = await PATCH(
      new Request('http://localhost:3000/api/seo/expansion', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: 'owner',
          clusterId: 'CLU-P4-INHERITANCE-WILL-SUCCESSION',
          targetDecision: 'CREATE',
          targetReleaseStatus: 'APPROVED_FOR_AUTHORING',
          preconditions: {
            contentPrepared: true,
            legalSourcesVerified: true,
            advocateScopeConfirmed: true,
            bilingualReviewPassed: true,
            cannibalizationCheckPassed: true,
            complianceApproved: true,
          },
          reviewNotes: 'Attempting to spoof role property.',
        }),
      })
    );
    expect(spoofedPatch.status).toBe(400);

    // Invalid GET filter query -> 400
    const badQuery = await GET(
      new Request('http://localhost:3000/api/seo/expansion?decision=AUTO_PUBLISH')
    );
    expect(badQuery.status).toBe(400);
  });

  it(
    'persists idempotent workbook imports, enforces all 6 CREATE approval preconditions, and logs immutable audit history',
    async () => {
    mockState.authUser = { id: 'u-owner', email: 'owner@shirsathlegal.in' };
    mockState.adminRow = {
      id: 'adm-owner',
      auth_user_id: 'u-owner',
      email: 'owner@shirsathlegal.in',
      display_name: 'Adv. Chandan',
      role: 'owner',
      active: true,
    };

    // 1. Idempotent workbook sync -> 200 & single batch by SHA-256 checksum
    const sync1 = await POST(
      new Request('http://localhost:3000/api/seo/expansion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'sync_workbook_import' }),
      })
    );
    expect(sync1.status).toBe(200);
    const syncJson1 = (await sync1.json()) as {
      ok: boolean;
      batchKey: string;
      synced: { keywords: number; locations: number; clusters: number };
    };
    expect(syncJson1.synced).toEqual({ keywords: 245, locations: 55, clusters: 20 });

    const sync2 = await POST(
      new Request('http://localhost:3000/api/seo/expansion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'sync_workbook_import' }),
      })
    );
    expect(sync2.status).toBe(200);
    expect(mockState.batches.length).toBe(1);

    // 2. Reject CREATE approval when contentPrepared precondition is incomplete -> 409
    const incompletePatch = await PATCH(
      new Request('http://localhost:3000/api/seo/expansion', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clusterId: 'CLU-P4-INHERITANCE-WILL-SUCCESSION',
          targetDecision: 'CREATE',
          targetReleaseStatus: 'APPROVED_FOR_AUTHORING',
          preconditions: {
            contentPrepared: false,
            legalSourcesVerified: true,
            advocateScopeConfirmed: true,
            bilingualReviewPassed: true,
            cannibalizationCheckPassed: true,
            complianceApproved: true,
          },
          reviewNotes: 'Trying approval before content is drafted.',
        }),
      })
    );
    expect(incompletePatch.status).toBe(409);

    // 3. Reject approving a compliance-blocked cluster -> 409
    const blockedPatch = await PATCH(
      new Request('http://localhost:3000/api/seo/expansion', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clusterId: 'CLU-REJECT-920-DOORWAY-COMBOS',
          targetDecision: 'CREATE',
          targetReleaseStatus: 'APPROVED_FOR_AUTHORING',
          preconditions: {
            contentPrepared: true,
            legalSourcesVerified: true,
            advocateScopeConfirmed: true,
            bilingualReviewPassed: true,
            cannibalizationCheckPassed: true,
            complianceApproved: true,
          },
          reviewNotes: 'Attempted doorway override.',
        }),
      })
    );
    expect(blockedPatch.status).toBe(409);

    // 4. Approve genuine CREATE draft once all 6 preconditions are satisfied -> 200 & audit log
    const okPatch = await PATCH(
      new Request('http://localhost:3000/api/seo/expansion', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clusterId: 'CLU-P4-INHERITANCE-WILL-SUCCESSION',
          targetDecision: 'CREATE',
          targetReleaseStatus: 'APPROVED_FOR_AUTHORING',
          preconditions: {
            contentPrepared: true,
            legalSourcesVerified: true,
            advocateScopeConfirmed: true,
            bilingualReviewPassed: true,
            cannibalizationCheckPassed: true,
            complianceApproved: true,
          },
          reviewNotes: 'Verified Indian Succession Act & Bombay Regulation VIII sources in EN and MR.',
        }),
      })
    );
    expect(okPatch.status).toBe(200);
    const patchJson = (await okPatch.json()) as {
      ok: boolean;
      publicPageAutoPublished: boolean;
      approvalRecord: {
        releaseStatus: string;
        reviewedByEmail: string;
        approvalHistory: unknown[];
      };
    };
    expect(patchJson.publicPageAutoPublished).toBe(false);
    expect(patchJson.approvalRecord.releaseStatus).toBe('APPROVED_FOR_AUTHORING');
    expect(patchJson.approvalRecord.reviewedByEmail).toBe('owner@shirsathlegal.in');
    expect(patchJson.approvalRecord.approvalHistory.length).toBe(1);
    expect(
      mockState.auditLogs.some((a) => a.action === 'RECOMMENDATION_CLUSTER_REVIEWED')
    ).toBe(true);

    // 5. GET exposes no enquiry PII or secret env values
    const okGet = await GET(new Request('http://localhost:3000/api/seo/expansion?decision=CREATE'));
    expect(okGet.status).toBe(200);
    const text = await okGet.text();
    expect(text).not.toContain('service_role');
    expect(text).not.toContain('enquiries');
    expect(text).not.toContain('consent_events');
    const parsedGet = JSON.parse(text) as {
      persisted: boolean;
      persistenceMode: string;
      researchImport: { intentClusters: Array<{ clusterId: string; releaseStatus: string }> };
    };
    expect(parsedGet.persisted).toBe(true);
    expect(parsedGet.persistenceMode).toBe('postgresql_synced');
    expect(parsedGet.researchImport.intentClusters).toHaveLength(1);
    expect(parsedGet.researchImport.intentClusters[0].releaseStatus).toBe('APPROVED_FOR_AUTHORING');
    },
    30_000
  );
});
