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
  findings: new Map<string, Record<string, unknown>>(),
  findingHistory: [] as Array<Record<string, unknown>>,
  workflows: new Map<string, Record<string, unknown>>(),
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
  }),
}));

import { DELETE, GET, PATCH, POST, PUT } from '@/app/api/seo/expansion/adjudication/route';
import { getRolePermissions } from '@/lib/seo-intelligence/auth';
import type { SeoAdminUser } from '@/lib/seo-intelligence/types';
import {
  adjudicateLegalFinding,
  checkBilingualPublicationPreconditions,
  createInitialBilingualDraftWorkflow,
  transitionBilingualDraftWorkflow,
  type BilingualPublicationPreconditions,
} from '@/lib/seo/expansion-governance';
import {
  PHASE17_LEGAL_FINDING_SEEDS,
  PHASE9_2_BILINGUAL_DRAFTS,
  PHASE9_2_EXPAND_BLUEPRINTS,
  auditPhase17BilingualSemanticParity,
  buildPhase17FindingAdjudicationRegister,
  getAllPhase92DraftPreviewIds,
  getBilingualItemContentHash,
} from '@/lib/seo/phase9-2-bilingual-expansion';

const AUTHOR_USER: SeoAdminUser = {
  id: '00000000-0000-4000-8000-000000000101',
  authUserId: 'auth-author',
  email: 'author@shirsathlegal.in',
  displayName: 'Content Author',
  role: 'admin',
  active: true,
};

const ADVOCATE_USER: SeoAdminUser = {
  id: '00000000-0000-4000-8000-000000000102',
  authUserId: 'auth-advocate',
  email: 'advocate@shirsathlegal.in',
  displayName: 'Advocate Reviewer',
  role: 'reviewer',
  active: true,
};

const OWNER_USER: SeoAdminUser = {
  id: '00000000-0000-4000-8000-000000000103',
  authUserId: 'auth-owner',
  email: 'owner@shirsathlegal.in',
  displayName: 'Firm Owner',
  role: 'owner',
  active: true,
};

describe('Phase 17 — Finding Adjudication, Publication Gates, Semantic Parity & API Security', () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'pk_test_12345';
    mockState.configured = true;
    mockState.authUser = null;
    mockState.adminRow = null;
    mockState.findings.clear();
    mockState.findingHistory = [];
    mockState.workflows.clear();
    mockState.auditLogs = [];
  });

  it('initializes all 13 Phase 16 findings in strict PENDING unapproved state with live content hashes', () => {
    const register = buildPhase17FindingAdjudicationRegister();
    expect(register).toHaveLength(13);
    expect(PHASE17_LEGAL_FINDING_SEEDS).toHaveLength(13);

    const ids = register.map((f) => f.findingId);
    for (let i = 1; i <= 12; i += 1) {
      expect(ids).toContain(`P16-LEG-${String(i).padStart(3, '0')}`);
    }
    expect(ids).toContain('P16-PAR-001');

    for (const item of register) {
      expect(item.advocateDecision).toBe('PENDING');
      expect(item.ownerDecision).toBe('PENDING');
      expect(item.advocateReviewerUserId).toBeNull();
      expect(item.advocateReviewerEmail).toBeNull();
      expect(item.advocateDecidedAt).toBeNull();
      expect(item.ownerReviewerUserId).toBeNull();
      expect(item.ownerReviewerEmail).toBeNull();
      expect(item.ownerDecidedAt).toBeNull();
      expect(item.finalRemediationStatus).toBe('OPEN_FOR_ADVOCATE_REVIEW');
      expect(item.adjudicationVersion).toBe(1);
      expect(item.contentHashReviewed).toMatch(/^sha256-[a-f0-9]{64}$/);
      expect(item.contentHashReviewed).toBe(getBilingualItemContentHash(item.targetId));
    }

    // Confirm Phase 17 does NOT silently alter existing flagged prose prior to advocate sign-off
    const willsDraft = PHASE9_2_BILINGUAL_DRAFTS.find(
      (d) => d.draftId === 'P9_2-DRAFT-WILLS-SUCCESSION'
    )!;
    const marriageDraft = PHASE9_2_BILINGUAL_DRAFTS.find(
      (d) => d.draftId === 'P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS'
    )!;
    const guidesBp = PHASE9_2_EXPAND_BLUEPRINTS.find(
      (b) => b.expansionId === 'P9_2-EXP-MARATHI-GLOSSARY'
    )!;
    expect(willsDraft.en.statutoryFramework.join(' ')).toContain('Probate');
    expect(marriageDraft.en.documentsChecklist.join(' ')).toContain(
      'two for Hindu Marriage Act local registration'
    );
    expect(marriageDraft.mr.documentsChecklist.join(' ')).toContain('लागू नियमनुसार');
    expect(guidesBp.mrSummary).toContain('धनादेश अनादर');
  });

  it('enforces dual-lane adjudication, approved wording requirement, anti-self-approval, and version/hash/replay guards', () => {
    const register = buildPhase17FindingAdjudicationRegister();
    const leg001 = register.find((f) => f.findingId === 'P16-LEG-001')!;
    const currentHash = getBilingualItemContentHash(leg001.targetId)!;

    // 1. Analyst lacks approval permission
    const analystAttempt = adjudicateLegalFinding({
      record: leg001,
      reviewLane: 'advocate',
      decision: 'APPROVED',
      actorUser: { ...AUTHOR_USER, role: 'analyst' },
      actorPermissions: getRolePermissions('analyst'),
      reviewedContentHash: currentHash,
      currentContentHash: currentHash,
      approvedWordingEn: 'Verified Section 213 repealed language.',
      approvedWordingMr: 'पडताळलेले कलम २१३ निरसित मजकूर.',
      decisionReason: 'Attempting unauthorized analyst review.',
      requestId: 'req-adj-analyst',
    });
    expect(analystAttempt.ok).toBe(false);
    if (!analystAttempt.ok) expect(analystAttempt.errorCode).toBe('INSUFFICIENT_ROLE');

    // 2. Content author cannot self-adjudicate as advocate
    const selfAdv = adjudicateLegalFinding({
      record: leg001,
      reviewLane: 'advocate',
      decision: 'APPROVED',
      actorUser: AUTHOR_USER,
      actorPermissions: getRolePermissions('admin'),
      authorUserId: AUTHOR_USER.id,
      reviewedContentHash: currentHash,
      currentContentHash: currentHash,
      approvedWordingEn: 'Verified wording.',
      approvedWordingMr: 'पडताळलेला मजकूर.',
      decisionReason: 'Author self-adjudication attempt.',
      requestId: 'req-adj-self-author',
    });
    expect(selfAdv.ok).toBe(false);
    if (!selfAdv.ok) expect(selfAdv.errorCode).toBe('SELF_APPROVAL_FORBIDDEN');

    // 3. Owner cannot sign off before Advocate APPROVED
    const prematureOwner = adjudicateLegalFinding({
      record: leg001,
      reviewLane: 'owner',
      decision: 'APPROVED',
      actorUser: OWNER_USER,
      actorPermissions: getRolePermissions('owner'),
      reviewedContentHash: currentHash,
      currentContentHash: currentHash,
      decisionReason: 'Owner attempting premature approval.',
      requestId: 'req-adj-premature-owner',
    });
    expect(prematureOwner.ok).toBe(false);
    if (!prematureOwner.ok) expect(prematureOwner.errorCode).toBe('ADVOCATE_APPROVAL_REQUIRED');

    // 4. Advocate APPROVED without approved EN/MR wording is rejected (400)
    const missingWording = adjudicateLegalFinding({
      record: leg001,
      reviewLane: 'advocate',
      decision: 'APPROVED',
      actorUser: ADVOCATE_USER,
      actorPermissions: getRolePermissions('reviewer'),
      authorUserId: AUTHOR_USER.id,
      reviewedContentHash: currentHash,
      currentContentHash: currentHash,
      decisionReason: 'Attempting approval without approved wording.',
      requestId: 'req-adj-noword',
    });
    expect(missingWording.ok).toBe(false);
    if (!missingWording.ok) expect(missingWording.errorCode).toBe('APPROVED_WORDING_REQUIRED');

    // 5. Stale content hash rejected (409)
    const staleHash = adjudicateLegalFinding({
      record: leg001,
      reviewLane: 'advocate',
      decision: 'REVISION_REQUIRED',
      actorUser: ADVOCATE_USER,
      actorPermissions: getRolePermissions('reviewer'),
      reviewedContentHash: '0'.repeat(64),
      currentContentHash: currentHash,
      decisionReason: 'Checking stale content hash rejection.',
      requestId: 'req-adj-stale',
    });
    expect(staleHash.ok).toBe(false);
    if (!staleHash.ok) expect(staleHash.errorCode).toBe('STALE_CONTENT_REVISION');

    // 6. Valid Advocate APPROVED transitions to APPROVED_PENDING_OWNER
    const advApproved = adjudicateLegalFinding({
      record: leg001,
      reviewLane: 'advocate',
      decision: 'APPROVED',
      actorUser: ADVOCATE_USER,
      actorPermissions: getRolePermissions('reviewer'),
      authorUserId: AUTHOR_USER.id,
      reviewedContentHash: currentHash,
      currentContentHash: currentHash,
      expectedAdjudicationVersion: 1,
      approvedWordingEn: 'Post Repealing Act 2025, mandatory Section 213 probate restriction no longer applies.',
      approvedWordingMr: 'रिपीलिंग अ‍ॅक्ट २०२५ नुसार कलम २१३ ची अनिवार्य प्रोबेट अट लागू राहिलेली नाही.',
      decisionReason: 'Verified statutory text against official Repealing and Amending Act, 2025.',
      requestId: 'req-adj-adv-ok',
    });
    expect(advApproved.ok).toBe(true);
    if (!advApproved.ok) return;
    expect(advApproved.record.finalRemediationStatus).toBe('APPROVED_PENDING_OWNER');
    expect(advApproved.record.adjudicationVersion).toBe(2);

    // 7. Replay & concurrent version checks block duplicate/stale submissions
    const replayed = adjudicateLegalFinding({
      record: advApproved.record,
      reviewLane: 'owner',
      decision: 'APPROVED',
      actorUser: OWNER_USER,
      actorPermissions: getRolePermissions('owner'),
      reviewedContentHash: currentHash,
      currentContentHash: currentHash,
      decisionReason: 'Replaying request ID.',
      requestId: 'req-adj-adv-ok',
    });
    expect(replayed.ok).toBe(false);
    if (!replayed.ok) expect(replayed.errorCode).toBe('REPLAYED_REQUEST');

    const staleVersion = adjudicateLegalFinding({
      record: advApproved.record,
      reviewLane: 'owner',
      decision: 'APPROVED',
      actorUser: OWNER_USER,
      actorPermissions: getRolePermissions('owner'),
      reviewedContentHash: currentHash,
      currentContentHash: currentHash,
      expectedAdjudicationVersion: 1,
      decisionReason: 'Submitting with stale version.',
      requestId: 'req-adj-stale-ver',
    });
    expect(staleVersion.ok).toBe(false);
    if (!staleVersion.ok) expect(staleVersion.errorCode).toBe('CONCURRENT_MODIFICATION');

    // 8. Reviewer cannot approve owner lane; same Advocate cannot approve owner lane
    const wrongOwnerRole = adjudicateLegalFinding({
      record: advApproved.record,
      reviewLane: 'owner',
      decision: 'APPROVED',
      actorUser: { ...ADVOCATE_USER, id: 'other-reviewer', email: 'other@shirsathlegal.in' },
      actorPermissions: getRolePermissions('reviewer'),
      reviewedContentHash: currentHash,
      currentContentHash: currentHash,
      expectedAdjudicationVersion: 2,
      decisionReason: 'Reviewer attempting owner lane approval.',
      requestId: 'req-adj-wrong-role',
    });
    expect(wrongOwnerRole.ok).toBe(false);
    if (!wrongOwnerRole.ok) expect(wrongOwnerRole.errorCode).toBe('OWNER_ROLE_REQUIRED');

    const sameActorDual = adjudicateLegalFinding({
      record: advApproved.record,
      reviewLane: 'owner',
      decision: 'APPROVED',
      actorUser: { ...ADVOCATE_USER, role: 'owner' },
      actorPermissions: getRolePermissions('owner'),
      reviewedContentHash: currentHash,
      currentContentHash: currentHash,
      expectedAdjudicationVersion: 2,
      decisionReason: 'Same individual trying both advocate and owner roles.',
      requestId: 'req-adj-same-dual',
    });
    expect(sameActorDual.ok).toBe(false);
    if (!sameActorDual.ok) expect(sameActorDual.errorCode).toBe('SELF_APPROVAL_FORBIDDEN');

    // 9. Distinct Owner APPROVED reaches OWNER_APPROVED_READY_FOR_REMEDIATION
    const ownerApproved = adjudicateLegalFinding({
      record: advApproved.record,
      reviewLane: 'owner',
      decision: 'APPROVED',
      actorUser: OWNER_USER,
      actorPermissions: getRolePermissions('owner'),
      reviewedContentHash: currentHash,
      currentContentHash: currentHash,
      expectedAdjudicationVersion: 2,
      decisionReason: 'Owner approved advocate-verified revision for code remediation.',
      requestId: 'req-adj-own-ok',
    });
    expect(ownerApproved.ok).toBe(true);
    if (!ownerApproved.ok) return;
    expect(ownerApproved.record.finalRemediationStatus).toBe('OWNER_APPROVED_READY_FOR_REMEDIATION');
    expect(ownerApproved.record.adjudicationVersion).toBe(3);

    // 10. Later Advocate REVISION_REQUIRED clears Owner sign-off
    const revRequired = adjudicateLegalFinding({
      record: ownerApproved.record,
      reviewLane: 'advocate',
      decision: 'REVISION_REQUIRED',
      actorUser: ADVOCATE_USER,
      actorPermissions: getRolePermissions('reviewer'),
      reviewedContentHash: currentHash,
      currentContentHash: currentHash,
      expectedAdjudicationVersion: 3,
      decisionReason: 'Re-opening finding to tighten Marathi citation phrasing.',
      requestId: 'req-adj-reopen',
    });
    expect(revRequired.ok).toBe(true);
    if (!revRequired.ok) return;
    expect(revRequired.record.ownerDecision).toBe('PENDING');
    expect(revRequired.record.ownerReviewerUserId).toBeNull();
    expect(revRequired.record.finalRemediationStatus).toBe('REVISION_REQUIRED');
  });

  it('enforces all 7 publication preconditions, unresolved-finding block, hash pinning, and optimistic concurrency in workflow transitions', () => {
    const targetId = 'P9_2-DRAFT-WILLS-SUCCESSION';
    const hashV1 = getBilingualItemContentHash(targetId)!;
    let wf = createInitialBilingualDraftWorkflow({
      targetId,
      versionReviewed: 'p17-v1',
      contentHash: hashV1,
      authorUserId: AUTHOR_USER.id,
    });

    const step1 = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'READY_FOR_ADVOCATE_REVIEW',
      actorUser: AUTHOR_USER,
      actorPermissions: getRolePermissions('admin'),
      versionReviewed: 'p17-v1',
      currentContentHash: hashV1,
      comments: 'Submitting Phase 17 package for advocate review.',
      requestId: 'wf-1',
    });
    expect(step1.ok).toBe(true);
    if (!step1.ok) return;
    wf = step1.state;

    const step2 = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'ADVOCATE_REVIEW_IN_PROGRESS',
      actorUser: ADVOCATE_USER,
      actorPermissions: getRolePermissions('reviewer'),
      versionReviewed: 'p17-v1',
      currentContentHash: hashV1,
      comments: 'Advocate commenced statutory verification.',
      requestId: 'wf-2',
    });
    expect(step2.ok).toBe(true);
    if (!step2.ok) return;
    wf = step2.state;

    const step3 = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'ADVOCATE_APPROVED',
      actorUser: ADVOCATE_USER,
      actorPermissions: getRolePermissions('reviewer'),
      versionReviewed: 'p17-v1',
      currentContentHash: hashV1,
      comments: 'Advocate approved draft content revision.',
      requestId: 'wf-3',
    });
    expect(step3.ok).toBe(true);
    if (!step3.ok) return;
    wf = step3.state;

    const step4 = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'OWNER_REVIEW_PENDING',
      actorUser: OWNER_USER,
      actorPermissions: getRolePermissions('owner'),
      versionReviewed: 'p17-v1',
      currentContentHash: hashV1,
      comments: 'Owner moved advocate-approved draft to Owner review queue.',
      requestId: 'wf-4',
    });
    expect(step4.ok).toBe(true);
    if (!step4.ok) return;
    wf = step4.state;

    // Content hash change invalidates advocate approval cleanly -> STALE_CONTENT_REVISION
    const staleOwnerAttempt = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'OWNER_APPROVED',
      actorUser: OWNER_USER,
      actorPermissions: getRolePermissions('owner'),
      versionReviewed: 'p17-v2',
      currentContentHash: 'f'.repeat(64),
      comments: 'Attempt owner approval against modified content hash.',
      requestId: 'wf-stale-hash',
    });
    expect(staleOwnerAttempt.ok).toBe(false);
    if (!staleOwnerAttempt.ok) expect(staleOwnerAttempt.errorCode).toBe('STALE_CONTENT_REVISION');

    const step5 = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'OWNER_APPROVED',
      actorUser: OWNER_USER,
      actorPermissions: getRolePermissions('owner'),
      versionReviewed: 'p17-v1',
      currentContentHash: hashV1,
      comments: 'Owner approval recorded on verified hash.',
      requestId: 'wf-5',
    });
    expect(step5.ok).toBe(true);
    if (!step5.ok) return;
    wf = step5.state;

    const fullPreconditions: BilingualPublicationPreconditions = {
      advocateApproved: true,
      ownerApproved: true,
      legalContentValidated: true,
      bilingualParityValidated: true,
      canonicalHreflangValidated: true,
      indexabilityValidated: true,
      sitemapInclusionValidated: true,
    };

    // Blocking gate 1: Unresolved legal findings block READY_FOR_PUBLICATION even with all flags true
    const blockedByFindings = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'READY_FOR_PUBLICATION',
      actorUser: OWNER_USER,
      actorPermissions: getRolePermissions('owner'),
      versionReviewed: 'p17-v1',
      currentContentHash: hashV1,
      unresolvedFindingIds: ['P16-LEG-001', 'P16-LEG-002', 'P16-LEG-003'],
      preconditions: fullPreconditions,
      explicitConfirmation: true,
      comments: 'Attempting promotion with unresolved findings.',
      requestId: 'wf-unresolved',
    });
    expect(blockedByFindings.ok).toBe(false);
    if (!blockedByFindings.ok) expect(blockedByFindings.errorCode).toBe('UNRESOLVED_LEGAL_FINDINGS');

    // Blocking gate 2: Each of the 7 preconditions independently blocks promotion
    const preconditionKeys = Object.keys(fullPreconditions) as Array<keyof BilingualPublicationPreconditions>;
    for (const key of preconditionKeys) {
      const check = checkBilingualPublicationPreconditions({
        ...fullPreconditions,
        [key]: false,
      });
      expect(check.satisfied).toBe(false);
      expect(check.missing).toContain(key);
    }

    const blockedByParity = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'READY_FOR_PUBLICATION',
      actorUser: OWNER_USER,
      actorPermissions: getRolePermissions('owner'),
      versionReviewed: 'p17-v1',
      currentContentHash: hashV1,
      unresolvedFindingIds: [],
      preconditions: { ...fullPreconditions, bilingualParityValidated: false },
      explicitConfirmation: true,
      comments: 'Attempting promotion with failed parity check.',
      requestId: 'wf-no-parity',
    });
    expect(blockedByParity.ok).toBe(false);
    if (!blockedByParity.ok) expect(blockedByParity.errorCode).toBe('PUBLICATION_PRECONDITIONS_INCOMPLETE');

    // Blocking gate 3: Missing explicitConfirmation -> 400
    const noConfirm = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'READY_FOR_PUBLICATION',
      actorUser: OWNER_USER,
      actorPermissions: getRolePermissions('owner'),
      versionReviewed: 'p17-v1',
      currentContentHash: hashV1,
      unresolvedFindingIds: [],
      preconditions: fullPreconditions,
      comments: 'Attempting promotion without explicitConfirmation flag.',
      requestId: 'wf-no-confirm',
    });
    expect(noConfirm.ok).toBe(false);
    if (!noConfirm.ok) expect(noConfirm.errorCode).toBe('EXPLICIT_CONFIRMATION_REQUIRED');

    // Non-owner cannot promote to PUBLISHED
    const nonOwnerReady = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'READY_FOR_PUBLICATION',
      actorUser: AUTHOR_USER,
      actorPermissions: getRolePermissions('admin'),
      versionReviewed: 'p17-v1',
      currentContentHash: hashV1,
      unresolvedFindingIds: [],
      preconditions: fullPreconditions,
      explicitConfirmation: true,
      comments: 'Admin attempting owner-only promotion.',
      requestId: 'wf-admin-pub',
    });
    expect(nonOwnerReady.ok).toBe(false);
    if (!nonOwnerReady.ok) expect(nonOwnerReady.errorCode).toBe('OWNER_ROLE_REQUIRED');

    // Replay & version conflict checks
    const replayedWf = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'READY_FOR_PUBLICATION',
      actorUser: OWNER_USER,
      actorPermissions: getRolePermissions('owner'),
      versionReviewed: 'p17-v1',
      currentContentHash: hashV1,
      unresolvedFindingIds: [],
      preconditions: fullPreconditions,
      explicitConfirmation: true,
      comments: 'Replaying wf-5 id.',
      requestId: 'wf-5',
    });
    expect(replayedWf.ok).toBe(false);
    if (!replayedWf.ok) expect(replayedWf.errorCode).toBe('REPLAYED_REQUEST');

    const badVerWf = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'READY_FOR_PUBLICATION',
      actorUser: OWNER_USER,
      actorPermissions: getRolePermissions('owner'),
      versionReviewed: 'p17-v1',
      currentContentHash: hashV1,
      expectedWorkflowVersion: 1,
      unresolvedFindingIds: [],
      preconditions: fullPreconditions,
      explicitConfirmation: true,
      comments: 'Submitting stale expectedWorkflowVersion.',
      requestId: 'wf-bad-ver',
    });
    expect(badVerWf.ok).toBe(false);
    if (!badVerWf.ok) expect(badVerWf.errorCode).toBe('CONCURRENT_MODIFICATION');
  });

  it('runs automated semantic bilingual parity audit across all 8 previews and detects real EN/MR mismatches without rewriting copy', () => {
    const results = auditPhase17BilingualSemanticParity();
    expect(results).toHaveLength(getAllPhase92DraftPreviewIds().length);

    const marriageParity = results.find(
      (r) => r.targetId === 'P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS'
    )!;
    const guidesParity = results.find((r) => r.targetId === 'P9_2-EXP-MARATHI-GLOSSARY')!;
    const cleanItems = results.filter((r) => r.overallSemanticParityPassed);

    expect(cleanItems).toHaveLength(6);
    expect(marriageParity.overallSemanticParityPassed).toBe(false);
    expect(marriageParity.equivalentLegalScope).toBe(false);
    expect(marriageParity.detectedIssues.join(' ')).toContain('P16-LEG-003');
    expect(guidesParity.overallSemanticParityPassed).toBe(false);
    expect(guidesParity.equivalentLegalScope).toBe(false);
    expect(guidesParity.detectedIssues.join(' ')).toContain('P16-PAR-001');

    for (const r of results) {
      expect(r.consistentCourtHierarchy).toBe(true);
      expect(r.consistentDistrictAdvocateMapping).toBe(true);
      expect(r.noUnsupportedClaims).toBe(true);
      expect(r.canonicalLinksSymmetry).toBe(true);
    }
  });

  it('secures /api/seo/expansion/adjudication with fail-closed auth, strict Zod validation, concurrency/replay/hash checks, and audit logs', async () => {
    // 1. Unauthenticated GET/PATCH -> 401; PUT/POST/DELETE -> 405
    const unauthGet = await GET(new Request('http://localhost:3000/api/seo/expansion/adjudication'));
    expect(unauthGet.status).toBe(401);
    expect(unauthGet.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    expect(unauthGet.headers.get('Cache-Control')).toContain('no-store');

    const post405 = await POST(
      new Request('http://localhost:3000/api/seo/expansion/adjudication', { method: 'POST' })
    );
    expect(post405.status).toBe(405);
    expect(post405.headers.get('Allow')).toBe('GET, PATCH');

    const put405 = await PUT(
      new Request('http://localhost:3000/api/seo/expansion/adjudication', { method: 'PUT' })
    );
    expect(put405.status).toBe(405);

    const delete405 = await DELETE(
      new Request('http://localhost:3000/api/seo/expansion/adjudication', { method: 'DELETE' })
    );
    expect(delete405.status).toBe(405);

    // 2. Non-admin auth -> 403
    mockState.authUser = { id: 'u-stranger', email: 'stranger@example.com' };
    const forbiddenGet = await GET(
      new Request('http://localhost:3000/api/seo/expansion/adjudication')
    );
    expect(forbiddenGet.status).toBe(403);

    // 3. Authenticated PATCH when DB unconfigured -> 503 CONFIGURATION_ERROR
    mockState.authUser = { id: 'auth-owner', email: OWNER_USER.email };
    mockState.adminRow = {
      id: OWNER_USER.id,
      auth_user_id: OWNER_USER.authUserId,
      email: OWNER_USER.email,
      display_name: OWNER_USER.displayName,
      role: 'owner',
      active: true,
    };
    mockState.configured = false;

    const unconfiguredGet = await GET(
      new Request('http://localhost:3000/api/seo/expansion/adjudication')
    );
    expect(unconfiguredGet.status).toBe(503);

    const hashLeg004 = getBilingualItemContentHash('P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS')!;
    const failClosedPatch = await PATCH(
      new Request('http://localhost:3000/api/seo/expansion/adjudication', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'adjudicate_finding',
          findingId: 'P16-LEG-004',
          reviewLane: 'advocate',
          decision: 'APPROVED',
          reviewedContentHash: hashLeg004,
          expectedAdjudicationVersion: 1,
          approvedWordingEn: 'Verified HMA Sec. 9 wording.',
          approvedWordingMr: 'पडताळलेला हिंदू विवाह कायदा कलम ९ मजकूर.',
          decisionReason: 'Verified official statutory scope.',
        }),
      })
    );
    expect(failClosedPatch.status).toBe(503);

    // 4. Configured DB: GET returns clean baseline & strict Zod blocks client-spoofed role -> 400
    mockState.configured = true;
    const configuredGet = await GET(
      new Request('http://localhost:3000/api/seo/expansion/adjudication')
    );
    expect(configuredGet.status).toBe(200);
    const getBody = (await configuredGet.json()) as {
      ok: boolean;
      publicSitemapUrlsLocked: number;
      findings: Array<{ findingId: string; advocateDecision: string }>;
    };
    expect(getBody.publicSitemapUrlsLocked).toBe(742);
    expect(getBody.findings).toHaveLength(13);
    expect(getBody.findings.every((f) => f.advocateDecision === 'PENDING')).toBe(true);
    mockState.authUser = { id: 'auth-advocate', email: ADVOCATE_USER.email };
    mockState.adminRow = {
      id: ADVOCATE_USER.id,
      auth_user_id: ADVOCATE_USER.authUserId,
      email: ADVOCATE_USER.email,
      display_name: ADVOCATE_USER.displayName,
      role: 'reviewer',
      active: true,
    };

    const tamperedPatch = await PATCH(
      new Request('http://localhost:3000/api/seo/expansion/adjudication', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'adjudicate_finding',
          findingId: 'P16-LEG-004',
          reviewLane: 'advocate',
          decision: 'APPROVED',
          reviewedContentHash: hashLeg004,
          expectedAdjudicationVersion: 1,
          approvedWordingEn: 'Verified.',
          approvedWordingMr: 'पडताळलेले.',
          decisionReason: 'Spoof attempt.',
          role: 'owner',
        }),
      })
    );
    expect(tamperedPatch.status).toBe(400);

    // 5. Advocate approves P16-LEG-004 via API -> 200 & audit + history logged
    const advPatch = await PATCH(
      new Request('http://localhost:3000/api/seo/expansion/adjudication', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-request-id': 'api-req-adv-004',
        },
        body: JSON.stringify({
          action: 'adjudicate_finding',
          findingId: 'P16-LEG-004',
          reviewLane: 'advocate',
          decision: 'APPROVED',
          reviewedContentHash: hashLeg004,
          expectedAdjudicationVersion: 1,
          approvedWordingEn: 'HMA Section 9 restitution covers lawful spouse withdrawal without reasonable excuse.',
          approvedWordingMr: 'हिंदू विवाह कायदा कलम ९ अन्वये योग्य कारणाशिवाय दूर राहिलेल्या जोडीदाराविरुद्ध दावा लागू होतो.',
          decisionReason: 'Advocate verified HMA Section 9 framing.',
        }),
      })
    );
    expect(advPatch.status).toBe(200);
    expect(mockState.findingHistory).toHaveLength(1);
    expect(mockState.workflows.has('P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS')).toBe(true);
    expect(mockState.auditLogs.some((l) => l.action === 'LEGAL_FINDING_ADJUDICATED')).toBe(true);

    // 6. Owner confirms P16-LEG-004 via API -> 200; READY_FOR_PUBLICATION still blocked because P16-LEG-005..007 & REMEDIATION_APPLIED remain
    mockState.authUser = { id: 'auth-owner', email: OWNER_USER.email };
    mockState.adminRow = {
      id: OWNER_USER.id,
      auth_user_id: OWNER_USER.authUserId,
      email: OWNER_USER.email,
      display_name: OWNER_USER.displayName,
      role: 'owner',
      active: true,
    };

    const ownPatch = await PATCH(
      new Request('http://localhost:3000/api/seo/expansion/adjudication', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-request-id': 'api-req-own-004',
        },
        body: JSON.stringify({
          action: 'adjudicate_finding',
          findingId: 'P16-LEG-004',
          reviewLane: 'owner',
          decision: 'APPROVED',
          reviewedContentHash: hashLeg004,
          expectedAdjudicationVersion: 2,
          decisionReason: 'Owner authorized wording update for code remediation.',
        }),
      })
    );
    expect(ownPatch.status).toBe(200);
    expect(mockState.findings.get('P16-LEG-004')?.final_remediation_status).toBe(
      'OWNER_APPROVED_READY_FOR_REMEDIATION'
    );

    const blockedPublish = await PATCH(
      new Request('http://localhost:3000/api/seo/expansion/adjudication', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'x-request-id': 'api-req-block-pub' },
        body: JSON.stringify({
          action: 'transition_draft_workflow',
          targetId: 'P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS',
          targetState: 'READY_FOR_PUBLICATION',
          versionReviewed: 'p17-v1',
          reviewedContentHash: hashLeg004,
          expectedWorkflowVersion: 1,
          comments: 'Attempting invalid jump directly to READY_FOR_PUBLICATION.',
          explicitConfirmation: true,
        }),
      })
    );
    expect(blockedPublish.status).toBe(409);
  });
});
