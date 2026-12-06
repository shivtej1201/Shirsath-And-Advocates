import { describe, expect, it } from 'vitest';
import {
  buildRankingSnapshotsForProvider,
  buildTrackedQuerySeedCatalog,
  classifyBrandQuery,
  classifyPositionBucket,
  findLowCtrOpportunities,
  summarizeBucketDistribution,
} from '@/lib/seo-intelligence/ranking-engine';
import { computeExplainablePageHealth } from '@/lib/seo-intelligence/page-health';
import {
  getPageIntelligenceDirectory,
  getSinglePageIntelligence,
} from '@/lib/seo-intelligence/inventory-service';
import type { SearchQueryObservation } from '@/lib/seo-intelligence/types';

describe('Command Center Stages 4 & 5 — Ranking Intelligence & 742-Page Health Scorer', () => {
  it('classifies position buckets, brand vs non-brand queries, and maintains strict Google vs Bing provider isolation', () => {
    expect(classifyPositionBucket(null)).toBe('not_observed');
    expect(classifyPositionBucket(2.4)).toBe('pos_1_3');
    expect(classifyPositionBucket(8.0)).toBe('pos_4_10');
    expect(classifyPositionBucket(15)).toBe('pos_11_20');
    expect(classifyPositionBucket(44)).toBe('pos_21_50');
    expect(classifyPositionBucket(88)).toBe('pos_51_100');
    expect(classifyPositionBucket(112)).toBe('beyond_100');

    expect(classifyBrandQuery('Shirsath & Associates advocate Pimpalner')).toBe('brand');
    expect(classifyBrandQuery('शिरसाठ अँड असोसिएट्स धुळे')).toBe('brand');
    expect(classifyBrandQuery('property dispute advocate sakri')).toBe('non_brand');

    const prevObs: SearchQueryObservation[] = [
      {
        providerCode: 'google_search_console',
        observedDate: '2026-11-28',
        queryText: 'property lawyer sakri',
        canonicalPath: '/practice/property-law/sakri',
        country: 'ind',
        device: 'mobile',
        searchAppearance: 'standard',
        clicks: 2,
        impressions: 120,
        ctr: 0.016,
        position: 12.0,
      },
      {
        providerCode: 'bing_webmaster',
        observedDate: '2026-11-28',
        queryText: 'property lawyer sakri',
        canonicalPath: '/practice/property-law/sakri',
        country: 'ind',
        device: 'all',
        searchAppearance: 'bing_organic',
        clicks: 4,
        impressions: 80,
        ctr: 0.05,
        position: 3.0,
      },
    ];

    const currObs: SearchQueryObservation[] = [
      {
        providerCode: 'google_search_console',
        observedDate: '2026-12-05',
        queryText: 'property lawyer sakri',
        canonicalPath: '/practice/property-law/sakri',
        country: 'ind',
        device: 'mobile',
        searchAppearance: 'standard',
        clicks: 3,
        impressions: 200,
        ctr: 0.015,
        position: 7.5,
      },
      {
        providerCode: 'bing_webmaster',
        observedDate: '2026-12-05',
        queryText: 'property lawyer sakri',
        canonicalPath: '/practice/property-law/sakri',
        country: 'ind',
        device: 'all',
        searchAppearance: 'bing_organic',
        clicks: 8,
        impressions: 110,
        ctr: 0.072,
        position: 2.0,
      },
    ];

    const gscSnapshots = buildRankingSnapshotsForProvider({
      providerCode: 'google_search_console',
      snapshotDate: '2026-12-05',
      currentObservations: currObs,
      previousObservations: prevObs,
    });
    const bingSnapshots = buildRankingSnapshotsForProvider({
      providerCode: 'bing_webmaster',
      snapshotDate: '2026-12-05',
      currentObservations: currObs,
      previousObservations: prevObs,
    });

    expect(gscSnapshots).toHaveLength(1);
    expect(gscSnapshots[0].providerCode).toBe('google_search_console');
    expect(gscSnapshots[0].latestPosition).toBe(7.5);
    expect(gscSnapshots[0].positionChange).toBe(4.5);
    expect(gscSnapshots[0].movementStatus).toBe('gained');
    expect(gscSnapshots[0].bucket).toBe('pos_4_10');

    expect(bingSnapshots).toHaveLength(1);
    expect(bingSnapshots[0].providerCode).toBe('bing_webmaster');
    expect(bingSnapshots[0].latestPosition).toBe(2.0);
    expect(bingSnapshots[0].bucket).toBe('pos_1_3');

    const dist = summarizeBucketDistribution(gscSnapshots);
    expect(dist.pos_4_10).toBe(1);

    const lowCtr = findLowCtrOpportunities(gscSnapshots, 50);
    expect(lowCtr).toHaveLength(1);
    expect(lowCtr[0].canonicalPath).toBe('/practice/property-law/sakri');
  });

  it('builds bilingual query catalog from benchmark and local intent matrix', () => {
    const catalog = buildTrackedQuerySeedCatalog();
    expect(catalog.length).toBeGreaterThan(260);
    expect(catalog.some((q) => q.locale === 'en')).toBe(true);
    expect(catalog.some((q) => q.locale === 'mr')).toBe(true);
  });

  it('evaluates explainable 742-page directory and distinguishes unavailable search metrics from poor scores', () => {
    const dir = getPageIntelligenceDirectory({ locale: 'mr', page: 1, pageSize: 50 });
    expect(dir.totalAllPages).toBe(742);
    expect(dir.enCount).toBe(371);
    expect(dir.mrCount).toBe(371);
    expect(dir.filteredTotal).toBe(371);

    const sakriProp = getSinglePageIntelligence('/practice/property-law/sakri');
    expect(sakriProp).not.toBeNull();
    expect(sakriProp?.healthBreakdown.searchPerformance).toBeNull();
    expect(sakriProp?.healthBreakdown.searchPerformanceStatus).toBe('unavailable');
    expect(sakriProp?.healthBreakdown.availableMaxPoints).toBe(80);
    expect(sakriProp?.healthBreakdown.normalizedScore).toBe(100);
    expect(sakriProp?.healthBreakdown.disclaimer).toContain('NOT a Google Search or Bing ranking signal');

    const withPerf = computeExplainablePageHealth({
      page: sakriProp!,
      performanceObservation: {
        providerCode: 'google_search_console',
        observedDate: '2026-12-05',
        canonicalPath: '/practice/property-law/sakri',
        clicks: 12,
        impressions: 200,
        ctr: 0.06,
        position: 4.0,
      },
      openTechnicalIssuesCount: 1,
    });
    expect(withPerf.searchPerformanceStatus).toBe('measured');
    expect(withPerf.searchPerformance).toBe(20);
    expect(withPerf.technicalSeo).toBe(20);
    expect(withPerf.availableMaxPoints).toBe(100);
    expect(withPerf.deductions.some((d) => d.includes('open technical issue'))).toBe(true);
  });
});
