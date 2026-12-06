import type { Locale } from '@/lib/constants';
import { buildCanonicalSeoPageRecords } from './page-sync';
import { getAllProviderStatuses } from './providers/status';
import {
  buildRankingSnapshotsForProvider,
  buildTrackedQuerySeedCatalog,
  normalizeQueryText,
  summarizeBucketDistribution,
} from './ranking-engine';
import type { RankingBucket, SeoPageInventoryRecord } from './types';

export interface PageDirectoryFilter {
  locale?: Locale | 'all';
  pageType?: string;
  districtSlug?: string;
  practiceSlug?: string;
  search?: string;
  minHealth?: number;
  maxHealth?: number;
  page?: number;
  pageSize?: number;
}

export function getPageIntelligenceDirectory(filter: PageDirectoryFilter = {}): {
  totalAllPages: number;
  filteredTotal: number;
  page: number;
  pageSize: number;
  items: SeoPageInventoryRecord[];
  facets: {
    pageTypes: string[];
    districts: string[];
    practices: string[];
  };
  enCount: number;
  mrCount: number;
} {
  const all = buildCanonicalSeoPageRecords();
  const pageTypes = Array.from(new Set(all.map((p) => p.pageType))).sort();
  const districts = Array.from(
    new Set(all.map((p) => p.districtSlug).filter((d): d is string => Boolean(d)))
  ).sort();
  const practices = Array.from(
    new Set(all.map((p) => p.practiceSlug).filter((p): p is string => Boolean(p)))
  ).sort();

  const searchLower = filter.search?.trim().toLowerCase() ?? '';
  const filtered = all.filter((item) => {
    if (filter.locale && filter.locale !== 'all' && item.locale !== filter.locale) return false;
    if (filter.pageType && filter.pageType !== 'all' && item.pageType !== filter.pageType) {
      return false;
    }
    if (
      filter.districtSlug &&
      filter.districtSlug !== 'all' &&
      item.districtSlug !== filter.districtSlug
    ) {
      return false;
    }
    if (
      filter.practiceSlug &&
      filter.practiceSlug !== 'all' &&
      item.practiceSlug !== filter.practiceSlug
    ) {
      return false;
    }
    if (typeof filter.minHealth === 'number' && item.healthScore < filter.minHealth) return false;
    if (typeof filter.maxHealth === 'number' && item.healthScore > filter.maxHealth) return false;
    if (searchLower) {
      const hay = `${item.canonicalPath} ${item.title} ${item.h1} ${item.pageType}`.toLowerCase();
      if (!hay.includes(searchLower)) return false;
    }
    return true;
  });

  const pageSize = Math.min(Math.max(filter.pageSize ?? 50, 1), 200);
  const page = Math.max(filter.page ?? 1, 1);
  const start = (page - 1) * pageSize;

  return {
    totalAllPages: all.length,
    filteredTotal: filtered.length,
    page,
    pageSize,
    items: filtered.slice(start, start + pageSize),
    facets: { pageTypes, districts, practices },
    enCount: all.filter((p) => p.locale === 'en').length,
    mrCount: all.filter((p) => p.locale === 'mr').length,
  };
}

export function getSinglePageIntelligence(canonicalPathOrSlug: string): SeoPageInventoryRecord | null {
  const cleaned =
    canonicalPathOrSlug === '/'
      ? '/'
      : canonicalPathOrSlug.startsWith('/')
        ? canonicalPathOrSlug
        : `/${canonicalPathOrSlug}`;
  const all = buildCanonicalSeoPageRecords();
  return all.find((p) => p.canonicalPath === cleaned) ?? null;
}

export async function getCommandCenterOverviewData() {
  const pages = buildCanonicalSeoPageRecords();
  const providers = await getAllProviderStatuses();
  const queryCatalog = buildTrackedQuerySeedCatalog();
  const snapshotsGsc = buildRankingSnapshotsForProvider({
    providerCode: 'google_search_console',
    snapshotDate: new Date().toISOString().slice(0, 10),
    currentObservations: [],
  });
  const emptyBuckets: Record<RankingBucket, number> = {
    ...summarizeBucketDistribution(snapshotsGsc),
    not_observed: queryCatalog.length,
  };

  const enPages = pages.filter((p) => p.locale === 'en');
  const mrPages = pages.filter((p) => p.locale === 'mr');
  const avgHealth =
    pages.length > 0
      ? Math.round(pages.reduce((acc, p) => acc + p.healthScore, 0) / pages.length)
      : 0;

  return {
    generatedAt: new Date().toISOString(),
    dataFreshnessNote:
      'Inventory, technical readiness, and query benchmark registry reflect verified codebase state. Live Search impressions/clicks remain NOT_CONFIGURED until external provider credentials are authorized.',
    summary: {
      totalIndexablePages: pages.length,
      enPagesCount: enPages.length,
      mrPagesCount: mrPages.length,
      trackedQueriesCount: queryCatalog.length,
      averageStructuralHealthScore: avgHealth,
      gscStatus: providers.find((p) => p.providerCode === 'google_search_console')?.status ?? 'not_configured',
      bingStatus: providers.find((p) => p.providerCode === 'bing_webmaster')?.status ?? 'not_configured',
      telemetryImpressions: null as number | null,
      telemetryClicks: null as number | null,
      telemetryCtr: null as number | null,
    },
    providers,
    bucketDistribution: emptyBuckets,
  };
}

export function querySeedCatalogWithFilters(params: {
  locale?: Locale | 'all';
  brandClass?: 'brand' | 'non_brand' | 'all';
  q?: string;
  limit?: number;
}) {
  const catalog = buildTrackedQuerySeedCatalog();
  const qNorm = params.q ? normalizeQueryText(params.q) : '';
  const filtered = catalog.filter((item) => {
    if (params.locale && params.locale !== 'all' && item.locale !== params.locale) return false;
    if (params.brandClass && params.brandClass !== 'all' && item.brandClass !== params.brandClass) {
      return false;
    }
    if (qNorm && !item.normalizedQuery.includes(qNorm) && !item.targetPath.includes(qNorm)) {
      return false;
    }
    return true;
  });

  return {
    total: catalog.length,
    filteredTotal: filtered.length,
    items: filtered.slice(0, Math.min(Math.max(params.limit ?? 100, 1), 500)),
  };
}
