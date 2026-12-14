import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { GET as getExpansionRoute } from '@/app/api/seo/expansion/route';
import sitemap from '@/app/sitemap';
import {
  isSafeHttpsExternalUrl,
  serializeSafePreviewJsonLd,
} from '@/lib/seo/preview-security';
import { proxy } from '@/proxy';
import { getAdvocateForDistrict } from '@/lib/advocate-mapping';
import { getRolePermissions } from '@/lib/seo-intelligence/auth';
import type { SeoAdminUser } from '@/lib/seo-intelligence/types';
import {
  BILINGUAL_DRAFT_APPROVAL_STATES,
  applyMultiStageApprovalStep,
  createInitialBilingualDraftWorkflow,
  transitionBilingualDraftWorkflow,
  type BilingualPublicationPreconditions,
} from '@/lib/seo/expansion-governance';
import {
  PHASE9_2_BILINGUAL_DRAFTS,
  PHASE9_2_EXPAND_BLUEPRINTS,
  getAllPhase92DraftPreviewIds,
  getPhase92RenderableDraftItem,
} from '@/lib/seo/phase9-2-bilingual-expansion';

const AUTHOR_USER: SeoAdminUser = {
  id: 'author-1',
  authUserId: 'auth-author-1',
  email: 'author@shirsathassociates.in',
  displayName: 'Legal Editor',
  role: 'admin',
  active: true,
};

const ADVOCATE_REVIEWER: SeoAdminUser = {
  id: 'adv-reviewer-1',
  authUserId: 'auth-adv-1',
  email: 'advocate@shirsathassociates.in',
  displayName: 'Adv. Himanshu Sonawane',
  role: 'reviewer',
  active: true,
};

const FIRM_OWNER: SeoAdminUser = {
  id: 'owner-1',
  authUserId: 'auth-owner-1',
  email: 'owner@shirsathassociates.in',
  displayName: 'Adv. Chandan D. Shirsath',
  role: 'owner',
  active: true,
};

const ALL_7_PRECONDITIONS: BilingualPublicationPreconditions = {
  advocateApproved: true,
  ownerApproved: true,
  legalContentValidated: true,
  bilingualParityValidated: true,
  canonicalHreflangValidated: true,
  indexabilityValidated: true,
  sitemapInclusionValidated: true,
};

describe('Phase 16 — Bilingual Legal QA, Security & Advocate Approval Workflow', () => {
  it('enforces all 11 approval states, distinct Advocate vs Owner actors, anti-self-approval, and 7 publication gates', () => {
    expect(BILINGUAL_DRAFT_APPROVAL_STATES).toEqual([
      'DRAFT',
      'READY_FOR_ADVOCATE_REVIEW',
      'ADVOCATE_REVIEW_IN_PROGRESS',
      'ADVOCATE_CHANGES_REQUIRED',
      'ADVOCATE_APPROVED',
      'OWNER_REVIEW_PENDING',
      'OWNER_CHANGES_REQUIRED',
      'OWNER_APPROVED',
      'READY_FOR_PUBLICATION',
      'PUBLISHED',
      'REJECTED',
    ]);

    let wf = createInitialBilingualDraftWorkflow({
      targetId: 'P9_2-DRAFT-WILLS-SUCCESSION',
      versionReviewed: 'p16-v1',
      authorUserId: AUTHOR_USER.id,
    });
    expect(wf.currentState).toBe('DRAFT');
    expect(wf.isPublicIndexable).toBe(false);
    expect(wf.inSitemap).toBe(false);

    // Skipping straight from DRAFT to OWNER_APPROVED must fail
    const skipJump = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'OWNER_APPROVED',
      actorUser: FIRM_OWNER,
      actorPermissions: getRolePermissions('owner'),
      versionReviewed: 'p16-v1',
      comments: 'Attempted unsafe workflow bypass straight to owner approval.',
      requestId: 'p16-req-skip',
    });
    expect(skipJump.ok).toBe(false);

    // Move DRAFT -> READY_FOR_ADVOCATE_REVIEW
    const r1 = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'READY_FOR_ADVOCATE_REVIEW',
      actorUser: AUTHOR_USER,
      actorPermissions: getRolePermissions('admin'),
      versionReviewed: 'p16-v1',
      comments: 'Prepared verified bilingual draft package for counsel review.',
      requestId: 'p16-req-1',
    });
    expect(r1.ok).toBe(true);
    if (!r1.ok) return;
    wf = r1.state;

    // Move READY_FOR_ADVOCATE_REVIEW -> ADVOCATE_REVIEW_IN_PROGRESS
    const r2 = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'ADVOCATE_REVIEW_IN_PROGRESS',
      actorUser: ADVOCATE_REVIEWER,
      actorPermissions: getRolePermissions('reviewer'),
      versionReviewed: 'p16-v1',
      comments: 'Counsel began verifying Succession Act & MLRC sections.',
      requestId: 'p16-req-2',
    });
    expect(r2.ok).toBe(true);
    if (!r2.ok) return;
    wf = r2.state;

    // Author cannot self-approve their own draft as Advocate
    const selfAdvApprove = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'ADVOCATE_APPROVED',
      actorUser: AUTHOR_USER,
      actorPermissions: getRolePermissions('admin'),
      versionReviewed: 'p16-v1',
      comments: 'Attempted self-approval by draft author.',
      requestId: 'p16-req-self-adv',
    });
    expect(selfAdvApprove.ok).toBe(false);
    if (!selfAdvApprove.ok) expect(selfAdvApprove.errorCode).toBe('SELF_APPROVAL_FORBIDDEN');

    // Request changes -> logs changesRequested and requires reason
    const rChanges = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'ADVOCATE_CHANGES_REQUIRED',
      actorUser: ADVOCATE_REVIEWER,
      actorPermissions: getRolePermissions('reviewer'),
      versionReviewed: 'p16-v1',
      comments: 'Advocate flagged Sec. 213 Repealing Act 2025 note before sign-off.',
      changesRequested: ['Clarify 2025 omission of Sec. 213 ISA probate compulsion'],
      requestId: 'p16-req-chg',
    });
    expect(rChanges.ok).toBe(true);
    if (!rChanges.ok) return;
    wf = rChanges.state;
    expect(wf.changesRequestedLog).toHaveLength(1);
    expect(wf.isPublicIndexable).toBe(false);

    // Re-submit v2 -> review -> ADVOCATE_APPROVED
    const rResubmit = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'READY_FOR_ADVOCATE_REVIEW',
      actorUser: AUTHOR_USER,
      actorPermissions: getRolePermissions('admin'),
      versionReviewed: 'p16-v2',
      comments: 'Updated draft text per counsel review notes.',
      requestId: 'p16-req-3',
    });
    expect(rResubmit.ok).toBe(true);
    if (!rResubmit.ok) return;
    wf = rResubmit.state;

    const rStart2 = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'ADVOCATE_REVIEW_IN_PROGRESS',
      actorUser: ADVOCATE_REVIEWER,
      actorPermissions: getRolePermissions('reviewer'),
      versionReviewed: 'p16-v2',
      comments: 'Re-reviewing updated v2 statutory references.',
      requestId: 'p16-req-4',
    });
    expect(rStart2.ok).toBe(true);
    if (!rStart2.ok) return;
    wf = rStart2.state;

    const rAdvApproved = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'ADVOCATE_APPROVED',
      actorUser: ADVOCATE_REVIEWER,
      actorPermissions: getRolePermissions('reviewer'),
      versionReviewed: 'p16-v2',
      comments: 'Advocate confirms legal citations & Marathi accuracy.',
      requestId: 'p16-req-5',
    });
    expect(rAdvApproved.ok).toBe(true);
    if (!rAdvApproved.ok) return;
    wf = rAdvApproved.state;
    expect(wf.advocateApproval?.reviewerUserId).toBe(ADVOCATE_REVIEWER.id);
    expect(wf.isPublicIndexable).toBe(false);
    expect(wf.inSitemap).toBe(false);

    // Non-owner reviewer cannot trigger OWNER_REVIEW_PENDING or OWNER_APPROVED
    const nonOwner = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'OWNER_REVIEW_PENDING',
      actorUser: ADVOCATE_REVIEWER,
      actorPermissions: getRolePermissions('reviewer'),
      versionReviewed: 'p16-v2',
      comments: 'Non-owner attempted to execute owner queue step.',
      requestId: 'p16-req-no',
    });
    expect(nonOwner.ok).toBe(false);
    if (!nonOwner.ok) expect(nonOwner.errorCode).toBe('OWNER_ROLE_REQUIRED');

    // Same advocate reviewer holding owner role cannot self-approve owner sign-off
    const samePersonOwner: SeoAdminUser = { ...ADVOCATE_REVIEWER, role: 'owner' };
    const selfOwnerAttempt = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'OWNER_REVIEW_PENDING',
      actorUser: samePersonOwner,
      actorPermissions: getRolePermissions('owner'),
      versionReviewed: 'p16-v2',
      comments: 'Advocate attempting dual owner sign-off.',
      requestId: 'p16-req-self-own',
    });
    expect(selfOwnerAttempt.ok).toBe(false);
    if (!selfOwnerAttempt.ok) expect(selfOwnerAttempt.errorCode).toBe('SELF_APPROVAL_FORBIDDEN');

    // Distinct Firm Owner advances OWNER_REVIEW_PENDING -> OWNER_APPROVED
    const rOwnPending = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'OWNER_REVIEW_PENDING',
      actorUser: FIRM_OWNER,
      actorPermissions: getRolePermissions('owner'),
      versionReviewed: 'p16-v2',
      comments: 'Owner queued v2 for final chamber sign-off.',
      requestId: 'p16-req-6',
    });
    expect(rOwnPending.ok).toBe(true);
    if (!rOwnPending.ok) return;
    wf = rOwnPending.state;

    const rOwnApproved = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'OWNER_APPROVED',
      actorUser: FIRM_OWNER,
      actorPermissions: getRolePermissions('owner'),
      versionReviewed: 'p16-v2',
      comments: 'Firm Owner approved content scope for v2.',
      requestId: 'p16-req-7',
    });
    expect(rOwnApproved.ok).toBe(true);
    if (!rOwnApproved.ok) return;
    wf = rOwnApproved.state;
    expect(wf.isPublicIndexable).toBe(false);

    // Missing explicitConfirmation or incomplete preconditions cannot enter READY_FOR_PUBLICATION
    const noConfirm = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'READY_FOR_PUBLICATION',
      actorUser: FIRM_OWNER,
      actorPermissions: getRolePermissions('owner'),
      versionReviewed: 'p16-v2',
      comments: 'Missing explicit publication confirmation.',
      preconditions: ALL_7_PRECONDITIONS,
      explicitConfirmation: false,
      requestId: 'p16-req-noconf',
    });
    expect(noConfirm.ok).toBe(false);

    const incompleteGates = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'READY_FOR_PUBLICATION',
      actorUser: FIRM_OWNER,
      actorPermissions: getRolePermissions('owner'),
      versionReviewed: 'p16-v2',
      comments: 'Incomplete parity validation gate.',
      preconditions: { ...ALL_7_PRECONDITIONS, bilingualParityValidated: false },
      explicitConfirmation: true,
      requestId: 'p16-req-inc',
    });
    expect(incompleteGates.ok).toBe(false);
    if (!incompleteGates.ok) expect(incompleteGates.errorCode).toBe('PUBLICATION_PRECONDITIONS_INCOMPLETE');

    const rReadyPub = transitionBilingualDraftWorkflow({
      workflow: wf,
      targetState: 'READY_FOR_PUBLICATION',
      actorUser: FIRM_OWNER,
      actorPermissions: getRolePermissions('owner'),
      versionReviewed: 'p16-v2',
      comments: 'All 7 publication preconditions verified & confirmed.',
      preconditions: ALL_7_PRECONDITIONS,
      explicitConfirmation: true,
      requestId: 'p16-req-8',
    });
    expect(rReadyPub.ok).toBe(true);
    if (!rReadyPub.ok) return;
    expect(rReadyPub.state.isPublicIndexable).toBe(false);
    expect(rReadyPub.state.inSitemap).toBe(false);
    expect(rReadyPub.state.revisionHistory.length).toBeGreaterThanOrEqual(7);
  });

  it('blocks same user self-approval between legal_review and owner_review in multi-stage workflow', () => {
    const ownerAsReviewer: SeoAdminUser = { ...FIRM_OWNER, role: 'owner' };
    const sLegal = applyMultiStageApprovalStep({
      targetId: 'P9_2-DRAFT-WILLS-SUCCESSION',
      stage: 'legal_review',
      decision: 'approved',
      actorUser: ownerAsReviewer,
      actorPermissions: getRolePermissions('owner'),
      complianceStatus: 'compliant',
      versionReviewed: 'p16-v1',
      comments: 'Legal review recorded by user A.',
      requestId: 'p16-ms-1',
    });
    expect(sLegal.ok).toBe(true);
    if (!sLegal.ok) return;

    const sSelfOwner = applyMultiStageApprovalStep({
      workflow: sLegal.state,
      targetId: 'P9_2-DRAFT-WILLS-SUCCESSION',
      stage: 'owner_review',
      decision: 'approved',
      actorUser: ownerAsReviewer,
      actorPermissions: getRolePermissions('owner'),
      complianceStatus: 'compliant',
      versionReviewed: 'p16-v1',
      comments: 'Attempted self-approval by same user A as owner.',
      requestId: 'p16-ms-2',
    });
    expect(sSelfOwner.ok).toBe(false);
    if (!sSelfOwner.ok) expect(sSelfOwner.errorCode).toBe('SELF_APPROVAL_FORBIDDEN');
  });

  it('enforces preview security, safe URL filtering, JSON-LD XSS escaping, removed-admin noindex 404, and 742 sitemap lock', async () => {
    // 1. Removed Admin SEO draft route returns non-indexable 404 via proxy
    const draftProxyRes = proxy(new NextRequest('https://shirsathassociates.in/admin/seo/drafts'));
    expect(draftProxyRes.status).toBe(404);
    expect(draftProxyRes.headers.get('x-robots-tag')).toBe('noindex, nofollow');
    expect(draftProxyRes.headers.get('cache-control')).toContain('no-store');

    // 2. Unauthenticated request to /api/seo/expansion never leaks draft payloads (401/503 fail closed)
    const req = new NextRequest('https://shirsathassociates.in/api/seo/expansion');
    const res = await getExpansionRoute(req);
    expect([401, 503]).toContain(res.status);
    expect(res.headers.get('x-robots-tag')).toMatch(/noindex,\s*nofollow/i);
    expect(res.headers.get('cache-control')).toContain('no-store');

    // 3. Preview URL & JSON-LD XSS guards sanitize unsafe URLs and angle brackets
    expect(isSafeHttpsExternalUrl('https://www.indiacode.nic.in/')).toBe(true);
    expect(isSafeHttpsExternalUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpsExternalUrl('http://insecure.example.com/')).toBe(false);
    const serialized = serializeSafePreviewJsonLd({ test: '</script><script>alert(1)</script>' });
    expect(serialized).not.toContain('<script>');
    expect(serialized).toContain('\\u003c/script>');

    // 4. All 8 preview items stay DRAFT/REVIEW_PENDING, never in 742-URL sitemap, with exact district advocates
    const sitemapPaths = new Set(sitemap().map((e) => new URL(e.url).pathname));
    expect(sitemapPaths.size).toBe(742);
    for (const draft of PHASE9_2_BILINGUAL_DRAFTS) {
      expect(draft.publicationState).toBe('DRAFT');
      expect(draft.indexable).toBe(false);
      expect(draft.inSitemap).toBe(false);
      expect(sitemapPaths.has(draft.en.urlPath)).toBe(false);
      expect(sitemapPaths.has(draft.mr.urlPath)).toBe(false);
      for (const row of draft.districtForumMatrix) {
        expect(row.advocateSlug).toBe(getAdvocateForDistrict(row.districtSlug).slug);
      }
    }
    expect(PHASE9_2_EXPAND_BLUEPRINTS.every((b) => b.workflowState === 'REVIEW_PENDING')).toBe(true);
    expect(getAllPhase92DraftPreviewIds()).toHaveLength(8);
    expect(getPhase92RenderableDraftItem('../../etc/passwd')).toBeUndefined();
  });
});
