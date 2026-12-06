import { buildCanonicalSeoPageRecords } from './page-sync';
import { findLowCtrOpportunities, type RankingSnapshotComputed } from './ranking-engine';
import type { ContentOpportunityRecord } from './types';

export function detectContentOpportunities(params: {
  providerCode?: 'google_search_console' | 'bing_webmaster';
  snapshots?: RankingSnapshotComputed[];
}): ContentOpportunityRecord[] {
  const { providerCode = 'google_search_console', snapshots = [] } = params;
  const pages = buildCanonicalSeoPageRecords();
  const opportunities: ContentOpportunityRecord[] = [];
  const seenKeys = new Set<string>();

  const lowCtr = findLowCtrOpportunities(snapshots, 25);
  for (const item of lowCtr) {
    const key = `low_ctr:${item.providerCode}:${item.canonicalPath}:${item.queryText}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);

    const matchedPage = pages.find((p) => p.canonicalPath === item.canonicalPath);
    opportunities.push({
      opportunityKey: key,
      source: providerCode === 'bing_webmaster' ? 'bing' : 'gsc',
      opportunityType: 'HIGH_IMPRESSION_LOW_CTR',
      targetPath: item.canonicalPath,
      queryText: item.queryText,
      locale: matchedPage?.locale ?? (item.canonicalPath.startsWith('/mr') ? 'mr' : 'en'),
      districtSlug: matchedPage?.districtSlug ?? null,
      practiceSlug: matchedPage?.practiceSlug ?? null,
      priorityScore: Math.min(95, 60 + Math.round(Math.min(35, item.impressions / 10))),
      evidence: {
        impressions: item.impressions,
        clicks: item.clicks,
        actualCtr: item.actualCtr,
        expectedMinCtr: item.expectedMinCtr,
        position: item.position,
      },
      status: 'open',
    });
  }

  for (const page of pages) {
    if (page.healthBreakdown.deductions.length > 0) {
      const key = `readiness:${page.canonicalPath}`;
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);

      opportunities.push({
        opportunityKey: key,
        source: 'audit',
        opportunityType: 'STRUCTURAL_READINESS_REFINEMENT',
        targetPath: page.canonicalPath,
        queryText: null,
        locale: page.locale,
        districtSlug: page.districtSlug,
        practiceSlug: page.practiceSlug,
        priorityScore: Math.max(40, 100 - page.healthScore + 35),
        evidence: {
          healthScore: page.healthScore,
          deductions: page.healthBreakdown.deductions,
        },
        status: 'open',
      });
    }
  }

  return opportunities.sort((a, b) => b.priorityScore - a.priorityScore);
}
