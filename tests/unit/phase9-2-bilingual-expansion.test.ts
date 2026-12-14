import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import rawWorkbook from '@/data/search-research-import.json';
import { getAdvocateForDistrict } from '@/lib/advocate-mapping';
import { getSiteUrl } from '@/lib/constants';
import { getAllServiceLocations } from '@/lib/location-directory';
import type { SeoAdminUser, SeoRolePermissions } from '@/lib/seo-intelligence/types';
import { getCachedCanonicalSeoPageRecords } from '@/lib/seo/coverage-expansion';
import { evaluateAll920WorkbookCombinations } from '@/lib/seo/phase8-combinations';
import {
  PHASE9_2_BILINGUAL_DRAFTS,
  PHASE9_2_EXPAND_BLUEPRINTS,
  auditPhase92DraftQualityAndCompliance,
  auditPhase92ExpandBlueprints,
  buildPhase92ContentApprovalRegister,
  buildPhase92KeywordCoverageMatrix,
  buildPhase92UrlGapRegister,
  evaluatePhase92ApprovalStep,
  getAllPhase92DraftPreviewIds,
  getPhase92RenderableDraftItem,
  mapPhase8ActionToPhase92,
  simulatePhase92Rollback,
  summarizePhase92Expansion,
  type Phase92Action,
} from '@/lib/seo/phase9-2-bilingual-expansion';
import { evaluateResearchClustersForExpansion } from '@/lib/seo/research-import';
import {
  buildAuthoritativeSitemapEntries,
  buildCompleteUrlReconciliationInventory,
} from '@/lib/seo/sitemap-inventory';

const ALLOWED_PHASE92_ACTIONS: Phase92Action[] = [
  'CREATE',
  'EXPAND',
  'MERGE',
  'TRANSLATE',
  'HOLD_LEGAL_REVIEW',
  'REJECT',
];

const TEST_OWNER: SeoAdminUser = {
  id: 'owner-u1',
  authUserId: 'auth-owner',
  email: 'owner@shirsathlegal.in',
  displayName: 'Adv. Chandan Shirsath',
  role: 'owner',
  active: true,
};

const TEST_REVIEWER: SeoAdminUser = {
  id: 'rev-u2',
  authUserId: 'auth-rev',
  email: 'reviewer@shirsathlegal.in',
  displayName: 'Legal Reviewer',
  role: 'reviewer',
  active: true,
};

describe('Phase 9.2 — Controlled Bilingual (EN + MR) SEO Expansion Suite', () => {
  it('1. maps all 245 workbook keywords and 920 combinations into valid Phase 9.2 actions without drops', () => {
    const keywordRows = buildPhase92KeywordCoverageMatrix();
    expect(keywordRows).toHaveLength(rawWorkbook.keywords.length);
    expect(keywordRows).toHaveLength(245);

    const observedActions = new Set<Phase92Action>();
    for (const row of keywordRows) {
      expect(ALLOWED_PHASE92_ACTIONS).toContain(row.phase92Action);
      expect(row.approvedDestinationUrl.length).toBeGreaterThan(0);
      expect(row.rationale.length).toBeGreaterThan(10);
      observedActions.add(row.phase92Action);
    }

    // All 6 Phase 9.2 action classes must be actively exercised
    expect(observedActions.size).toBe(6);

    // Every single Marathi fee/woman-advocate & unverified Senior Advocate query caught cleanly as REJECT
    expect(keywordRows.find((r) => r.rawKeyword === 'वकील फी किती असते')?.phase92Action).toBe('REJECT');
    expect(keywordRows.find((r) => r.rawKeyword === 'vakil fees kiti')?.phase92Action).toBe('REJECT');
    expect(keywordRows.find((r) => r.rawKeyword === 'महिला वकील')?.phase92Action).toBe('REJECT');
    expect(keywordRows.find((r) => r.rawKeyword === 'senior advocate Pune')?.phase92Action).toBe('REJECT');
    expect(keywordRows.find((r) => r.rawKeyword === 'जामीन वकील')?.targetUrlMr).toBe('/mr/legal-resources/bail');
    expect(keywordRows.find((r) => r.rawKeyword === 'jamin vad vakil')?.targetUrlMr).toBe('/mr/legal-resources/property-disputes');
    expect(keywordRows.find((r) => r.rawKeyword === 'jamin vakil')?.targetUrlMr).toBe('/mr/legal-resources/bail');
    expect(keywordRows.find((r) => r.rawKeyword === 'POCSO case lawyer')?.phase92Action).toBe('HOLD_LEGAL_REVIEW');
    expect(keywordRows.find((r) => r.rawKeyword === 'consumer court advocate')?.phase92Action).toBe('HOLD_LEGAL_REVIEW');
    expect(keywordRows.find((r) => r.rawKeyword === 'wakf property dispute lawyer')?.assignedAdvocateSlug).toBe('himanshu-sonawane');
    expect(keywordRows.find((r) => r.rawKeyword === 'APMC trader dues lawyer')?.assignedAdvocateSlug).toBe('himanshu-sonawane');
    expect(keywordRows.find((r) => r.rawKeyword === 'APMC trader dues lawyer')?.targetUrlEn).toBe('/areas-served/nashik/baglan');

    // Every single one of 920 workbook combos reconciles deterministically
    const combos = evaluateAll920WorkbookCombinations();
    expect(combos).toHaveLength(920);
    for (const c of combos) {
      expect(ALLOWED_PHASE92_ACTIONS).toContain(mapPhase8ActionToPhase92(c));
    }
  });

  it('2. prevents held legal-review items and rejected queries from becoming indexable or entering sitemap', () => {
    const keywordRows = buildPhase92KeywordCoverageMatrix();
    const heldRows = keywordRows.filter((r) => r.phase92Action === 'HOLD_LEGAL_REVIEW');
    const rejectedRows = keywordRows.filter((r) => r.phase92Action === 'REJECT');

    expect(heldRows.length).toBeGreaterThanOrEqual(50);
    expect(rejectedRows.length).toBeGreaterThanOrEqual(35);

    for (const h of heldRows) {
      expect(h.indexabilityDecision).toBe('HOLD_NOINDEX');
      expect(h.approvalStatus).toBe('HOLD_FOR_LEGAL_REVIEW');
    }
    for (const r of rejectedRows) {
      expect(r.indexabilityDecision).toBe('REJECTED_DO_NOT_CREATE');
      expect(r.targetUrlEn).toBe('NONE (REJECTED)');
      expect(r.targetUrlMr).toBe('NONE (REJECTED)');
    }

    const sitemapPaths = new Set(sitemap().map((e) => new URL(e.url).pathname));
    const holdsInSitemap = buildPhase92ContentApprovalRegister()
      .filter((a) => a.phase92Action === 'HOLD_LEGAL_REVIEW')
      .some((a) => a.inSitemap || a.indexable);
    expect(holdsInSitemap).toBe(false);
    expect(sitemapPaths.has('/areas-served/dhule/dondaicha')).toBe(false);
    expect(sitemapPaths.has('/areas-served/pune/pimpri-chinchwad')).toBe(false);
  });

  it('3. equips every bilingual CREATE draft with self-canonicals, reciprocal EN/MR/x-default alternates, and noindex guard', () => {
    const siteUrl = getSiteUrl();
    expect(PHASE9_2_BILINGUAL_DRAFTS).toHaveLength(2);

    for (const draft of PHASE9_2_BILINGUAL_DRAFTS) {
      expect(draft.en.robotsDirective).toBe('noindex, nofollow');
      expect(draft.mr.robotsDirective).toBe('noindex, nofollow');
      expect(draft.en.canonicalUrl).toBe(`${siteUrl}${draft.en.urlPath}`);
      expect(draft.mr.canonicalUrl).toBe(`${siteUrl}${draft.mr.urlPath}`);
      expect(draft.en.alternateEnUrl).toBe(draft.en.canonicalUrl);
      expect(draft.en.alternateMrUrl).toBe(draft.mr.canonicalUrl);
      expect(draft.en.xDefaultUrl).toBe(draft.en.canonicalUrl);
      expect(draft.mr.alternateEnUrl).toBe(draft.en.canonicalUrl);
      expect(draft.mr.alternateMrUrl).toBe(draft.mr.canonicalUrl);
      expect(draft.mr.xDefaultUrl).toBe(draft.en.canonicalUrl);
      expect(draft.en.inLanguage).toBe('en-IN');
      expect(draft.mr.inLanguage).toBe('mr-IN');
    }
  });

  it('4. guarantees unique canonicals without collisions against the 742 live URLs', () => {
    const liveCanonicalSet = new Set(getCachedCanonicalSeoPageRecords().map((p) => p.canonicalPath));
    const draftUrls: string[] = [];

    for (const draft of PHASE9_2_BILINGUAL_DRAFTS) {
      expect(liveCanonicalSet.has(draft.en.urlPath)).toBe(false);
      expect(liveCanonicalSet.has(draft.mr.urlPath)).toBe(false);
      draftUrls.push(draft.en.urlPath, draft.mr.urlPath);
    }

    expect(new Set(draftUrls).size).toBe(draftUrls.length);
  });

  it('5. passes zero duplicate intent (<30% overlap), full Schema.org JSON-LD graph, verified sources, and compliance', () => {
    const audits = auditPhase92DraftQualityAndCompliance();
    expect(audits).toHaveLength(PHASE9_2_BILINGUAL_DRAFTS.length);

    for (const audit of audits) {
      expect(audit.semanticOverlapPct).toBeLessThan(30);
      expect(audit.compliancePassed).toBe(true);
      expect(audit.criteria.verifiedLegalSources).toBe(true);
      expect(audit.criteria.technicalSeoValid).toBe(true);
      expect(audit.schemaGraphTypesCount).toBe(5);
      expect(audit.enWordCount).toBeGreaterThanOrEqual(450);
      expect(audit.mrWordCount).toBeGreaterThanOrEqual(350);
    }

    for (const draft of PHASE9_2_BILINGUAL_DRAFTS) {
      const enGraph = (draft.en.schemaJsonLd['@graph'] as Array<{ '@type': string }>).map(
        (n) => n['@type']
      );
      expect(enGraph).toEqual(['WebPage', 'Article', 'LegalService', 'BreadcrumbList', 'FAQPage']);
    }
  });

  it('6. preserves approved 39-location registry and strict district-to-advocate isolation', () => {
    expect(getAllServiceLocations()).toHaveLength(39);
    expect(getAdvocateForDistrict('dhule').slug).toBe('chandan-d-shirsath');
    expect(getAdvocateForDistrict('nandurbar').slug).toBe('chandan-d-shirsath');
    expect(getAdvocateForDistrict('nashik').slug).toBe('himanshu-sonawane');
    expect(getAdvocateForDistrict('pune').slug).toBe('yugandhara-gadage');

    const gapRegister = buildPhase92UrlGapRegister();
    const heldLocs = gapRegister.filter((r) => r.gapCategory === 'HOLD_UNAPPROVED_LOCATION');
    expect(heldLocs.some((r) => r.sourceClusterOrSlug.includes('Dondaicha'))).toBe(true);
    expect(heldLocs.some((r) => r.sourceClusterOrSlug.includes('Manmad'))).toBe(true);
    expect(heldLocs.some((r) => r.sourceClusterOrSlug.includes('Pimpri-Chinchwad'))).toBe(true);
    expect(heldLocs.every((r) => r.inApproved39Locations === false && !r.inPublicSitemap)).toBe(true);
  });

  it('7. enforces single Pimpalner 424306 physical office and zero fake claims/chamber wording across all EN/MR copy', () => {
    const serialized = JSON.stringify({
      drafts: PHASE9_2_BILINGUAL_DRAFTS,
      expansions: PHASE9_2_EXPAND_BLUEPRINTS,
    });
    expect(serialized).not.toMatch(/\bchambers?\b|चेंबर|विकलाशी|424305|Shirsath\s*(?:&|and)\s*Advocates/i);
    expect(serialized).toContain('424306');
    expect(serialized).toContain('Pimpalner');
  });

  it('8. keeps drafts non-indexable and inaccessible in sitemap reconciliation until promoted', () => {
    const recon = buildCompleteUrlReconciliationInventory({ currentSitemapEntries: sitemap() });
    const exclMap = new Map(recon.excludedUrls.map((e) => [e.routePath, e]));

    for (const draft of PHASE9_2_BILINGUAL_DRAFTS) {
      expect(draft.indexable).toBe(false);
      expect(draft.inSitemap).toBe(false);
      expect(draft.publicationState).toBe('DRAFT');

      const exEn = exclMap.get(draft.en.urlPath);
      const exMr = exclMap.get(draft.mr.urlPath);
      expect(exEn?.classification).toBe('DRAFT_OR_UNAPPROVED');
      expect(exMr?.classification).toBe('DRAFT_OR_UNAPPROVED');
      expect(exEn?.sitemapEligible).toBe(false);
      expect(exMr?.sitemapEligible).toBe(false);
    }
  });

  it('9. keeps live public sitemap strictly locked to 742 verified URLs and admits Phase 9.2 draft only when authorized', () => {
    const baseEntries = sitemap();
    expect(baseEntries).toHaveLength(742);

    const summary = summarizePhase92Expansion();
    expect(summary.publishedDraftUrlsInPublicSitemap).toBe(0);
    expect(summary.existingPublicSitemapUrlsPreserved).toBe(742);
    expect(summary.allDraftsNonIndexable).toBe(true);

    // Simulate explicit authorized promotion of the Family Law draft
    const promotedMarriage = {
      ...PHASE9_2_BILINGUAL_DRAFTS[1],
      indexable: true,
      approvedForIndexing: true,
      inSitemap: true,
      publicationState: 'PUBLISHED',
    };
    const expanded = buildAuthoritativeSitemapEntries({
      extraApprovedTopics: [promotedMarriage],
    });
    expect(expanded).toHaveLength(744);
    const expandedPaths = new Set(expanded.map((e) => new URL(e.url).pathname));
    expect(expandedPaths.has(PHASE9_2_BILINGUAL_DRAFTS[1].en.urlPath)).toBe(true);
    expect(expandedPaths.has(PHASE9_2_BILINGUAL_DRAFTS[1].mr.urlPath)).toBe(true);
  });

  it('10. enforces natural Marathi and English structural equivalence across drafts and expand specs', () => {
    for (const draft of PHASE9_2_BILINGUAL_DRAFTS) {
      expect(draft.en.faqs).toHaveLength(draft.mr.faqs.length);
      expect(draft.en.documentsChecklist).toHaveLength(draft.mr.documentsChecklist.length);
      expect(draft.en.proceduralSteps).toHaveLength(draft.mr.proceduralSteps.length);
      expect(draft.en.statutoryFramework).toHaveLength(draft.mr.statutoryFramework.length);
      expect(draft.en.limitationsAndExceptions).toHaveLength(draft.mr.limitationsAndExceptions.length);
      // Native Devanagari script verified substantially in every Marathi draft
      const devanagariMatches = draft.mr.introduction.match(/[\u0900-\u097F]/g) ?? [];
      expect(devanagariMatches.length).toBeGreaterThan(250);
    }

    for (const exp of PHASE9_2_EXPAND_BLUEPRINTS) {
      expect(exp.targetCanonicalUrlsEn.length).toBeGreaterThan(0);
      expect(exp.targetCanonicalUrlsEn.length).toBe(exp.targetCanonicalUrlsMr.length);
      expect(exp.mrSummary.match(/[\u0900-\u097F]/g)?.length ?? 0).toBeGreaterThan(40);
    }
  });

  it('11. preserves all 742 existing routes and backwards-compatible Stage 10 cluster evaluations', () => {
    expect(getCachedCanonicalSeoPageRecords()).toHaveLength(742);
    expect(evaluateResearchClustersForExpansion()).toHaveLength(20);
  });

  it('12. enforces 5-stage owner-locked approval transitions and verified single-page/sitemap rollback', () => {
    const revPerms: SeoRolePermissions = {
      canViewDashboard: true,
      canRunWorkers: false,
      canExportReports: true,
      canGenerateProposals: false,
      canApproveChanges: true,
      canManageProviders: false,
      canVerifyAiObservations: true,
      canManageAdminUsers: false,
    };
    const ownerPerms: SeoRolePermissions = {
      canViewDashboard: true,
      canRunWorkers: true,
      canExportReports: true,
      canGenerateProposals: true,
      canApproveChanges: true,
      canManageProviders: true,
      canVerifyAiObservations: true,
      canManageAdminUsers: true,
    };

    // Stage 2 legal review allowed by reviewer
    const s2 = evaluatePhase92ApprovalStep({
      targetId: PHASE9_2_BILINGUAL_DRAFTS[1].draftId,
      stage: 'legal_review',
      decision: 'approved',
      actorUser: TEST_REVIEWER,
      actorPermissions: revPerms,
      versionReviewed: 'p9-2-v1',
      comments: 'Verified Special Marriage Act, HMA Sec. 9 & BNS 82 accuracy in EN/MR.',
      requestId: 'req-p92-1',
    });
    expect(s2.ok).toBe(true);

    // Owner-only final authorization rejected if attempted by reviewer
    const s5Denied = evaluatePhase92ApprovalStep({
      workflow: s2.ok ? s2.state : undefined,
      targetId: PHASE9_2_BILINGUAL_DRAFTS[1].draftId,
      stage: 'final_publication_authorization',
      decision: 'approved',
      actorUser: TEST_REVIEWER,
      actorPermissions: revPerms,
      versionReviewed: 'p9-2-v1',
      comments: 'Attempted unauthorized final release.',
      requestId: 'req-p92-2',
    });
    expect(s5Denied.ok).toBe(false);
    if (!s5Denied.ok) expect(s5Denied.errorCode).toBe('OWNER_ROLE_REQUIRED');

    // Clean owner approval + deterministic rollback to 742 URLs
    const s5Owner = evaluatePhase92ApprovalStep({
      workflow: s2.ok ? s2.state : undefined,
      targetId: PHASE9_2_BILINGUAL_DRAFTS[1].draftId,
      stage: 'owner_review',
      decision: 'approved',
      actorUser: TEST_OWNER,
      actorPermissions: ownerPerms,
      versionReviewed: 'p9-2-v1',
      comments: 'Owner approves Family Law EN/MR draft progression.',
      requestId: 'req-p92-3',
    });
    expect(s5Owner.ok).toBe(true);

    const rb = simulatePhase92Rollback(PHASE9_2_BILINGUAL_DRAFTS[1].draftId);
    expect(rb.rollbackVerified).toBe(true);
    expect(rb.sitemapUrlsRestoredTo742).toBe(true);
    expect(rb.baselineUrlCountAfter).toBe(742);
    expect(rb.residualBrokenLinksCount).toBe(0);
  });

  it('13. renders full 5-FAQ bilingual drafts and all 6 compliant in-place enrichment specs via preview lookup', () => {
    const previewIds = getAllPhase92DraftPreviewIds();
    expect(previewIds).toHaveLength(8);

    const blueprintAudits = auditPhase92ExpandBlueprints();
    expect(blueprintAudits).toHaveLength(6);
    for (const bpAudit of blueprintAudits) {
      expect(bpAudit.compliancePassed).toBe(true);
      expect(bpAudit.symmetricArraysVerified).toBe(true);
      expect(bpAudit.hasProhibitedStrings).toBe(false);
      expect(bpAudit.enWordCount).toBeGreaterThanOrEqual(220);
      expect(bpAudit.mrWordCount).toBeGreaterThanOrEqual(190);
    }

    for (const draft of PHASE9_2_BILINGUAL_DRAFTS) {
      expect(draft.en.faqs).toHaveLength(5);
      expect(draft.mr.faqs).toHaveLength(5);
      expect(draft.en.dlsaHelplineNote).toContain('15100');
      expect(draft.mr.dlsaHelplineNote).toContain('१५१००');
      expect(draft.districtForumMatrix).toHaveLength(4);
      expect(
        draft.districtForumMatrix.find((d) => d.districtSlug === 'nashik')?.advocateSlug
      ).toBe('himanshu-sonawane');
    }

    for (const id of previewIds) {
      const item = getPhase92RenderableDraftItem(id);
      expect(item).toBeDefined();
      expect(item?.audit.compliancePassed).toBe(true);
      expect(item?.mappedWorkbookKeywords.length).toBeGreaterThan(0);
    }

    expect(getPhase92RenderableDraftItem('nonexistent-draft-id')).toBeUndefined();
  });
});
