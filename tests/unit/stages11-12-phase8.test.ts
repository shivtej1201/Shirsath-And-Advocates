import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import {
  STAGE11_DRAFT_TOPICS,
  STAGE11_INPLACE_EXPANSIONS,
  auditStage11ContentAndBilingualQuality,
  evaluateStage11OpportunityDecisions,
} from '@/lib/seo/stage11-expansion';
import {
  STAGE12_PUBLICATION_STATES,
  buildStage12CanonicalHreflangAudit,
  buildStage12ProviderStatus,
  buildStage12SearchPerformanceBaseline,
  evaluateStage12PublicationEligibility,
  simulateRollbackScenario,
  validateAtomicPublicationBatch,
} from '@/lib/seo/stage12-publication';
import {
  PHASE8_PROPOSED_ACTIONS,
  buildPhase8LegalContentVerificationRows,
  buildPhase8LocationPageQualityRows,
  evaluateAll920WorkbookCombinations,
  summarizePhase8Combinations,
} from '@/lib/seo/phase8-combinations';

describe('Stage 11 Controlled Page Expansion & Bilingual Drafts', () => {
  it('keeps Stage 11 draft topics strictly non-indexable and excluded from public sitemap', () => {
    expect(STAGE11_DRAFT_TOPICS.length).toBeGreaterThanOrEqual(1);
    const sitemapUrls = new Set(sitemap().map((e) => new URL(e.url).pathname));
    expect(sitemapUrls.size).toBe(742);

    for (const draft of STAGE11_DRAFT_TOPICS) {
      expect(draft.publicationState).toBe('DRAFT');
      expect(draft.indexable).toBe(false);
      expect(draft.approvedForIndexing).toBe(false);
      expect(draft.inSitemap).toBe(false);
      expect(sitemapUrls.has(draft.en.urlPath)).toBe(false);
      expect(sitemapUrls.has(draft.mr.urlPath)).toBe(false);
      expect(draft.mr.seoTitle).not.toContain('विकलाशी');
      expect(`${draft.en.introduction} ${draft.mr.introduction}`).not.toMatch(/\bchambers?\b|चेंबर/i);
    }

    expect(STAGE11_INPLACE_EXPANSIONS).toHaveLength(6);
    const decisions = evaluateStage11OpportunityDecisions();
    expect(decisions.length).toBe(20);

    const quality = auditStage11ContentAndBilingualQuality();
    for (const row of quality.contentAudit) {
      expect(row.compliancePassed).toBe(true);
      expect(row.hasLegalFramework && row.hasProcedures).toBe(true);
    }
    for (const tech of quality.technicalAudit) {
      expect(tech.passedOfflineTechnicalGate).toBe(true);
      expect(tech.sitemapIncluded).toBe(false);
    }
  });
});

describe('Stage 12 Production Publication Gate, Rollback & Honest Provider Status', () => {
  it('enforces 10 states and 12 eligibility criteria while keeping unapproved drafts blocked', () => {
    expect(STAGE12_PUBLICATION_STATES).toHaveLength(10);

    const rows = evaluateStage12PublicationEligibility();
    const livePublished = rows.filter((r) => r.itemKind === 'EXISTING_CANONICAL_PAGE');
    const draftRows = rows.filter((r) => r.itemKind === 'STAGE11_DRAFT_TOPIC');

    expect(livePublished).toHaveLength(371); // 371 EN/MR pairs = 742 canonical URLs
    expect(draftRows.length).toBeGreaterThanOrEqual(1);

    for (const draftRow of draftRows) {
      expect(draftRow.currentState).toBe('DRAFT');
      expect(draftRow.indexableInPublicSite).toBe(false);
      expect(draftRow.inSitemapXml).toBe(false);
      expect(draftRow.eligibleForProductionPublication).toBe(false);
      expect(draftRow.missingCriteria).toContain('ownerApproval');
    }

    const blockedBatch = validateAtomicPublicationBatch({
      batchId: 'BATCH-UNAPPROVED',
      candidateIds: ['ST11-DRAFT-WILLS-SUCCESSION'],
      simulatedOwnerApproval: false,
    });
    expect(blockedBatch.canPromoteToProduction).toBe(false);
    expect(blockedBatch.baseline742Preserved).toBe(true);
    expect(blockedBatch.blockingReasons.length).toBeGreaterThan(0);
  });

  it('verifies clean atomic rollback across page, batch, sitemap, and metadata scopes', () => {
    const scopes: Array<'single_page' | 'batch' | 'sitemap' | 'metadata_content'> = [
      'single_page',
      'batch',
      'sitemap',
      'metadata_content',
    ];
    for (const scope of scopes) {
      const sim = simulateRollbackScenario({
        scenarioId: `TEST-${scope.toUpperCase()}`,
        scope,
        targetIdentifier: 'ST11-DRAFT-WILLS-SUCCESSION',
      });
      expect(sim.rollbackVerified).toBe(true);
      expect(sim.sitemapUrlsRestoredTo742).toBe(true);
      expect(sim.baselineUrlCountAfter).toBe(742);
      expect(sim.residualBrokenLinksCount).toBe(0);
    }
  });

  it('never fabricates GSC/Bing/AI telemetry and validates all 742 canonical/hreflang pairs', () => {
    const providers = buildStage12ProviderStatus();
    expect(providers).toHaveLength(4);
    for (const p of providers) {
      expect(p.telemetryAvailable).toBe(false);
    }

    const perfRows = buildStage12SearchPerformanceBaseline();
    expect(perfRows).toHaveLength(744); // 742 live + 2 pre-publication EN/MR drafts
    for (const row of perfRows) {
      expect(row.currentProviderDataStatus).toBe('NOT_CONFIGURED');
      expect(row.gscImpressions).toBeNull();
      expect(row.gscClicks).toBeNull();
      expect(row.gscCtr).toBeNull();
      expect(row.gscAvgPosition).toBeNull();
      expect(row.bingImpressions).toBeNull();
      expect(row.bingClicks).toBeNull();
      expect(row.bingAvgPosition).toBeNull();
      expect(row.aiCitationsObserved).toBeNull();
    }

    const hreflangRows = buildStage12CanonicalHreflangAudit();
    expect(hreflangRows).toHaveLength(742);
    expect(hreflangRows.every((h) => h.reciprocalPairExists && h.trailingSlashValid)).toBe(true);
  });
});

describe('Phase 8 Master 920 Workbook Combination Evaluation', () => {
  it('evaluates every single one of the 920 combinations individually without blanket rejection or fake metrics', () => {
    const rows = evaluateAll920WorkbookCombinations();
    const summary = summarizePhase8Combinations();

    expect(rows).toHaveLength(920);
    expect(summary.totalRows).toBe(920);
    expect(summary.uniqueCitiesCount).toBe(23);
    expect(summary.uniqueKeywordsCount).toBe(40);
    expect(summary.publicAdditionsApprovedCount).toBe(0);

    // Must not use a single blanket classification
    const nonZeroActionCount = PHASE8_PROPOSED_ACTIONS.filter((a) => summary.byAction[a] > 0).length;
    expect(nonZeroActionCount).toBeGreaterThanOrEqual(6);

    for (const row of rows) {
      expect(row.originalKeyword.length).toBeGreaterThan(0);
      expect(row.normalizedKeyword.length).toBeGreaterThan(0);
      expect(row.existingMatchingUrl.length).toBeGreaterThan(0);
      expect(row.proposedCanonicalUrl.length).toBeGreaterThan(0);
      expect(row.advocateMapping.length).toBeGreaterThan(0);
      expect(row.reason.length).toBeGreaterThan(0);
      expect(PHASE8_PROPOSED_ACTIONS).toContain(row.proposedAction);
      expect(row.gscImpressions).toBeNull();
      expect(row.gscClicks).toBeNull();
      expect(row.searchVolume).toBeNull();
    }

    const locAudit = buildPhase8LocationPageQualityRows();
    expect(locAudit.approvedLocationsCount).toBe(39);
    expect(locAudit.approvedDistrictsCount).toBe(4);
    expect(locAudit.unapprovedWorkbookSubLocationsCount).toBeGreaterThanOrEqual(3);

    const legalVerify = buildPhase8LegalContentVerificationRows();
    expect(legalVerify).toHaveLength(40);
  });
});
