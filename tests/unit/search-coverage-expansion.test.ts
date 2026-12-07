import { describe, expect, it } from 'vitest';
import { GET as expansionGet } from '@/app/api/seo/expansion/route';
import sitemap from '@/app/sitemap';
import { getWithheldTopicCandidates } from '@/lib/legal-topics';
import { buildCanonicalSeoPageRecords } from '@/lib/seo-intelligence/page-sync';
import {
  buildSearchOpportunityDatabase,
  buildTopicalAuthorityClusters,
  compareCandidateAgainst742Pages,
  computeTenCriteriaDecision,
  evaluateAllExpansionCandidates,
} from '@/lib/seo/coverage-expansion';

describe('Search Coverage Expansion & Topical Authority Engine', () => {
  it('builds Unified Search Opportunity Database without fabricating telemetry when GSC/Bing are unconfigured', () => {
    const rows = buildSearchOpportunityDatabase();
    expect(rows.length).toBeGreaterThanOrEqual(260);

    const draftRows = rows.filter((r) => r.coverageStatus === 'draft_candidate');
    const expandRows = rows.filter((r) => r.coverageStatus === 'expand_existing');
    expect(draftRows.length).toBe(4);
    expect(expandRows.length).toBe(2);

    for (const row of rows) {
      expect(row.currentRanking).toBeNull();
      expect(row.impressions).toBeNull();
      expect(row.clicks).toBeNull();
      expect(row.ctr).toBeNull();
      expect(row.searchVolume).toBeNull();
      expect(row.competition).toBeNull();
    }
  });

  it('evaluates 18 candidates via 10-criteria Eligibility Engine with strict DRAFT_AWAITING_APPROVAL and Bar Council compliance gates', () => {
    const candidates = evaluateAllExpansionCandidates();
    expect(candidates.length).toBe(18);

    const createList = candidates.filter((c) => c.decision === 'CREATE');
    const expandList = candidates.filter((c) => c.decision === 'EXPAND');
    const mergeList = candidates.filter((c) => c.decision === 'MERGE');
    const rejectList = candidates.filter((c) => c.decision === 'DO NOT CREATE');

    expect(createList.length).toBe(4);
    expect(expandList.length).toBe(2);
    expect(mergeList.length).toBe(getWithheldTopicCandidates().length);
    expect(mergeList.length).toBe(10);
    expect(rejectList.length).toBe(2);

    for (const item of createList) {
      expect(item.releaseStatus).toBe('DRAFT_AWAITING_APPROVAL');
      expect(item.complianceStatus).toBe('compliant');
      expect(item.totalEligibilityScore).toBeGreaterThanOrEqual(78);
      expect(item.titleEn.length).toBeGreaterThan(10);
      expect(item.titleMr.length).toBeGreaterThan(10);
      expect(item.legalSources.length).toBeGreaterThan(0);
    }

    for (const item of mergeList) {
      expect(item.releaseStatus).toBe('MERGED_INTO_CANONICAL');
      expect(item.closestExistingPath).toMatch(/^\/legal-resources\//);
    }

    expect(rejectList.map((r) => r.candidateKey)).toEqual([
      'EXP-REJECT-HINDI-LOCAL-CLONES',
      'EXP-REJECT-UNVERIFIED-BRANCH-LANDINGS',
    ]);
    for (const item of rejectList) {
      expect(item.releaseStatus).toBe('WITHHELD_DO_NOT_CREATE');
    }
  });

  it('enforces blocked compliance override and score thresholds in computeTenCriteriaDecision', () => {
    const blockedResult = computeTenCriteriaDecision({
      complianceStatus: 'blocked',
      criteria: {
        searchDemandEvidence: 10,
        intentUniqueness: 10,
        existingPageOverlapInverse: 10,
        originalInfoAvailability: 10,
        legalSourceAvailability: 10,
        geographicRelevance: 10,
        userUsefulness: 10,
        professionalCompliance: 0,
        maintenanceRequirements: 10,
        internalLinkingOpportunity: 10,
      },
    });
    expect(blockedResult.decision).toBe('DO NOT CREATE');

    const mergeResult = computeTenCriteriaDecision({
      complianceStatus: 'compliant',
      criteria: {
        searchDemandEvidence: 8,
        intentUniqueness: 8,
        existingPageOverlapInverse: 3,
        originalInfoAvailability: 8,
        legalSourceAvailability: 8,
        geographicRelevance: 8,
        userUsefulness: 8,
        professionalCompliance: 10,
        maintenanceRequirements: 8,
        internalLinkingOpportunity: 8,
      },
    });
    expect(mergeResult.decision).toBe('MERGE');
  });

  it('checks semantic overlap against the full 742-page canonical index before approval', () => {
    const canonicalPages = buildCanonicalSeoPageRecords();
    expect(canonicalPages.length).toBe(742);

    const overlapBail = compareCandidateAgainst742Pages({
      titleEn: 'Regular Bail Applications & Bail Proceedings',
      h1En: 'Regular Bail Procedure Guide',
      proposedPathEn: '/legal-resources/regular-bail-proceedings',
    });
    expect(overlapBail.closestExistingPath).toContain('bail');
    expect(overlapBail.maxSemanticOverlap).toBeGreaterThan(0.25);

    const distinctRevenue = compareCandidateAgainst742Pages({
      titleEn: 'Understanding Maharashtra 7/12 Extract & Mutation Entry Corrections',
      h1En: 'Understanding Maharashtra 7/12 Extracts & Mutation Entry Corrections',
      proposedPathEn: '/legal-resources/maharashtra-7-12-extract-and-mutation-correction-procedure',
    });
    expect(distinctRevenue.maxSemanticOverlap).toBeLessThan(0.4);
  });

  it('organizes all 8 approved practice domains in Topical Authority clusters', () => {
    const clusters = buildTopicalAuthorityClusters();
    expect(clusters.length).toBe(8);

    const publishedTotal = clusters.reduce((sum, c) => sum + c.publishedTopicsCount, 0);
    const mergedTotal = clusters.reduce((sum, c) => sum + c.withheldMergedSlugs.length, 0);
    const draftTotal = clusters.reduce((sum, c) => sum + c.draftExpansionKeys.length, 0);

    expect(publishedTotal).toBe(26);
    expect(mergedTotal).toBe(10);
    expect(draftTotal).toBe(4);
  });

  it('keeps /api/seo/expansion fail-closed with noindex headers and preserves 742 URLs in sitemap.xml', async () => {
    const res = await expansionGet(
      new Request('https://shirsath-and-advocates.vercel.app/api/seo/expansion')
    );
    expect([401, 503]).toContain(res.status);
    expect(res.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');

    const entries = sitemap();
    expect(entries.length).toBe(742);
    expect(
      entries.some((e) => e.url.includes('maharashtra-7-12-extract-and-mutation-correction-procedure'))
    ).toBe(false);
  });
});
