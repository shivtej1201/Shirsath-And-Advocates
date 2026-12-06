import benchmarkData from '@/data/geo-query-benchmark.json';
import { buildLocalSearchIntentMatrix } from '@/lib/seo/local-intent-matrix';
import type { Locale } from '@/lib/constants';
import type { MovementStatus, RankingBucket, SearchQueryObservation } from './types';

export interface TrackedQueryCatalogItem {
  queryText: string;
  normalizedQuery: string;
  locale: Locale;
  searchIntent: string;
  brandClass: 'brand' | 'non_brand';
  districtSlug: string | null;
  practiceSlug: string | null;
  targetPath: string;
  source: 'geo_benchmark' | 'local_intent_matrix';
}

export interface RankingSnapshotComputed {
  providerCode: 'google_search_console' | 'bing_webmaster';
  snapshotDate: string;
  queryText: string;
  normalizedQuery: string;
  canonicalPath: string;
  locale: Locale;
  bucket: RankingBucket;
  latestPosition: number | null;
  previousPosition: number | null;
  positionChange: number | null;
  impressions: number;
  clicks: number;
  ctr: number;
  movementStatus: MovementStatus;
}

export interface LowCtrOpportunity {
  providerCode: 'google_search_console' | 'bing_webmaster';
  queryText: string;
  canonicalPath: string;
  impressions: number;
  clicks: number;
  actualCtr: number;
  expectedMinCtr: number;
  position: number;
}

const BRAND_PATTERN =
  /shirsath|शिरसाठ|chandan|चंदन|himanshu|हिमांशू|yugandhara|युगंधरा|sonawane|सोनवणे|gadage|गाडगे/i;

export function normalizeQueryText(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function classifyBrandQuery(rawQuery: string): 'brand' | 'non_brand' {
  return BRAND_PATTERN.test(rawQuery) ? 'brand' : 'non_brand';
}

export function classifyPositionBucket(position: number | null | undefined): RankingBucket {
  if (position === null || position === undefined || Number.isNaN(position) || position <= 0) {
    return 'not_observed';
  }
  if (position <= 3) return 'pos_1_3';
  if (position <= 10) return 'pos_4_10';
  if (position <= 20) return 'pos_11_20';
  if (position <= 50) return 'pos_21_50';
  if (position <= 100) return 'pos_51_100';
  return 'beyond_100';
}

export function expectedCtrFloorForPosition(position: number): number {
  if (position <= 3) return 0.08;
  if (position <= 6) return 0.04;
  if (position <= 10) return 0.025;
  if (position <= 20) return 0.01;
  return 0.005;
}

export function buildTrackedQuerySeedCatalog(): TrackedQueryCatalogItem[] {
  const byKey = new Map<string, TrackedQueryCatalogItem>();

  for (const q of benchmarkData.queries) {
    const locale: Locale = q.locale === 'mr' ? 'mr' : 'en';
    const norm = normalizeQueryText(q.query);
    const key = `${locale}|${norm}`;
    if (!byKey.has(key)) {
      byKey.set(key, {
        queryText: q.query,
        normalizedQuery: norm,
        locale,
        searchIntent: q.category,
        brandClass: classifyBrandQuery(q.query),
        districtSlug: null,
        practiceSlug: null,
        targetPath: q.expectedPath,
        source: 'geo_benchmark',
      });
    }
  }

  for (const row of buildLocalSearchIntentMatrix()) {
    const norm = normalizeQueryText(row.searchIntent);
    const key = `${row.locale}|${norm}`;
    if (!byKey.has(key)) {
      let targetPath = '/';
      try {
        targetPath = new URL(row.targetUrl).pathname.replace(/\/+$/, '') || '/';
      } catch {
        targetPath = '/';
      }
      byKey.set(key, {
        queryText: row.searchIntent,
        normalizedQuery: norm,
        locale: row.locale,
        searchIntent: row.queryClass,
        brandClass: classifyBrandQuery(row.searchIntent),
        districtSlug: row.districtSlug,
        practiceSlug: row.practiceSlug === 'general' ? null : row.practiceSlug,
        targetPath,
        source: 'local_intent_matrix',
      });
    }
  }

  return Array.from(byKey.values());
}

export function buildRankingSnapshotsForProvider(params: {
  providerCode: 'google_search_console' | 'bing_webmaster';
  snapshotDate: string;
  currentObservations: SearchQueryObservation[];
  previousObservations?: SearchQueryObservation[];
}): RankingSnapshotComputed[] {
  const { providerCode, snapshotDate, currentObservations, previousObservations = [] } = params;

  const filteredCurrent = currentObservations.filter((o) => o.providerCode === providerCode);
  const filteredPrev = previousObservations.filter((o) => o.providerCode === providerCode);

  const prevMap = new Map<string, { impWeight: number; posSum: number }>();
  for (const obs of filteredPrev) {
    const key = `${normalizeQueryText(obs.queryText)}|${obs.canonicalPath}`;
    const weight = Math.max(1, obs.impressions);
    const prev = prevMap.get(key) ?? { impWeight: 0, posSum: 0 };
    prev.impWeight += weight;
    prev.posSum += obs.position * weight;
    prevMap.set(key, prev);
  }

  const currAgg = new Map<
    string,
    {
      queryText: string;
      canonicalPath: string;
      clicks: number;
      impressions: number;
      posWeightSum: number;
      posWeightTotal: number;
    }
  >();

  for (const obs of filteredCurrent) {
    const key = `${normalizeQueryText(obs.queryText)}|${obs.canonicalPath}`;
    const weight = Math.max(1, obs.impressions);
    const agg = currAgg.get(key) ?? {
      queryText: obs.queryText,
      canonicalPath: obs.canonicalPath,
      clicks: 0,
      impressions: 0,
      posWeightSum: 0,
      posWeightTotal: 0,
    };
    agg.clicks += obs.clicks;
    agg.impressions += obs.impressions;
    agg.posWeightSum += obs.position * weight;
    agg.posWeightTotal += weight;
    currAgg.set(key, agg);
  }

  const results: RankingSnapshotComputed[] = [];
  for (const [key, agg] of currAgg.entries()) {
    const latestPos =
      agg.posWeightTotal > 0
        ? Number((agg.posWeightSum / agg.posWeightTotal).toFixed(2))
        : null;
    const prevEntry = prevMap.get(key);
    const prevPos =
      prevEntry && prevEntry.impWeight > 0
        ? Number((prevEntry.posSum / prevEntry.impWeight).toFixed(2))
        : null;

    const positionChange =
      latestPos !== null && prevPos !== null
        ? Number((prevPos - latestPos).toFixed(2))
        : null;

    let movementStatus: MovementStatus = 'not_observed';
    if (latestPos === null) {
      movementStatus = 'not_observed';
    } else if (prevPos === null) {
      movementStatus = 'new';
    } else if (positionChange !== null && positionChange >= 1.0) {
      movementStatus = 'gained';
    } else if (positionChange !== null && positionChange <= -1.0) {
      movementStatus = 'declined';
    } else {
      movementStatus = 'unchanged';
    }

    const locale: Locale =
      agg.canonicalPath === '/mr' || agg.canonicalPath.startsWith('/mr/') ? 'mr' : 'en';

    results.push({
      providerCode,
      snapshotDate,
      queryText: agg.queryText,
      normalizedQuery: normalizeQueryText(agg.queryText),
      canonicalPath: agg.canonicalPath,
      locale,
      bucket: classifyPositionBucket(latestPos),
      latestPosition: latestPos,
      previousPosition: prevPos,
      positionChange,
      impressions: agg.impressions,
      clicks: agg.clicks,
      ctr: agg.impressions > 0 ? Number((agg.clicks / agg.impressions).toFixed(6)) : 0,
      movementStatus,
    });
  }

  return results.sort((a, b) => b.impressions - a.impressions || b.clicks - a.clicks);
}

export function summarizeBucketDistribution(
  snapshots: RankingSnapshotComputed[]
): Record<RankingBucket, number> {
  const counts: Record<RankingBucket, number> = {
    pos_1_3: 0,
    pos_4_10: 0,
    pos_11_20: 0,
    pos_21_50: 0,
    pos_51_100: 0,
    beyond_100: 0,
    not_observed: 0,
  };
  for (const s of snapshots) {
    counts[s.bucket] += 1;
  }
  return counts;
}

export function findLowCtrOpportunities(
  snapshots: RankingSnapshotComputed[],
  minImpressions = 25
): LowCtrOpportunity[] {
  return snapshots
    .filter(
      (s) =>
        s.latestPosition !== null &&
        s.latestPosition > 0 &&
        s.latestPosition <= 20 &&
        s.impressions >= minImpressions &&
        s.ctr < expectedCtrFloorForPosition(s.latestPosition)
    )
    .map((s) => ({
      providerCode: s.providerCode,
      queryText: s.queryText,
      canonicalPath: s.canonicalPath,
      impressions: s.impressions,
      clicks: s.clicks,
      actualCtr: s.ctr,
      expectedMinCtr: expectedCtrFloorForPosition(s.latestPosition as number),
      position: s.latestPosition as number,
    }))
    .sort((a, b) => b.impressions - a.impressions);
}
