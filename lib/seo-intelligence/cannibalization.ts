import type { Locale } from '@/lib/constants';
import { normalizeQueryText } from './ranking-engine';
import type { CannibalizationGroupRecord, SearchQueryObservation } from './types';

export function detectCannibalizationGroups(params: {
  providerCode: 'google_search_console' | 'bing_webmaster';
  observations: SearchQueryObservation[];
  minTotalImpressions?: number;
  minSecondaryShare?: number;
}): CannibalizationGroupRecord[] {
  const {
    providerCode,
    observations,
    minTotalImpressions = 20,
    minSecondaryShare = 0.15,
  } = params;

  const filtered = observations.filter((o) => o.providerCode === providerCode);
  const byQuery = new Map<
    string,
    {
      queryText: string;
      locale: Locale;
      paths: Map<string, { clicks: number; impressions: number }>;
    }
  >();

  for (const obs of filtered) {
    const norm = normalizeQueryText(obs.queryText);
    const locale: Locale =
      obs.canonicalPath === '/mr' || obs.canonicalPath.startsWith('/mr/') ? 'mr' : 'en';
    const key = `${locale}|${norm}`;

    const entry = byQuery.get(key) ?? {
      queryText: obs.queryText,
      locale,
      paths: new Map<string, { clicks: number; impressions: number }>(),
    };

    const pStat = entry.paths.get(obs.canonicalPath) ?? { clicks: 0, impressions: 0 };
    pStat.clicks += obs.clicks;
    pStat.impressions += obs.impressions;
    entry.paths.set(obs.canonicalPath, pStat);
    byQuery.set(key, entry);
  }

  const groups: CannibalizationGroupRecord[] = [];
  for (const entry of byQuery.values()) {
    if (entry.paths.size < 2) {
      continue;
    }

    const sortedPaths = Array.from(entry.paths.entries()).sort(
      (a, b) => b[1].impressions - a[1].impressions || b[1].clicks - a[1].clicks
    );
    const totalImpressions = sortedPaths.reduce((s, [, v]) => s + v.impressions, 0);
    const totalClicks = sortedPaths.reduce((s, [, v]) => s + v.clicks, 0);

    if (totalImpressions < minTotalImpressions) {
      continue;
    }

    const secondaryShare = sortedPaths[1][1].impressions / totalImpressions;
    if (secondaryShare < minSecondaryShare) {
      continue;
    }

    const clickDistribution: Record<string, number> = {};
    const impressionDistribution: Record<string, number> = {};
    for (const [p, v] of sortedPaths) {
      clickDistribution[p] = totalClicks > 0 ? Number((v.clicks / totalClicks).toFixed(4)) : 0;
      impressionDistribution[p] = Number((v.impressions / totalImpressions).toFixed(4));
    }

    const primaryPath = sortedPaths[0][0];
    const secondaryPath = sortedPaths[1][0];
    const overlapScore = Number(Math.min(1, secondaryShare * 1.8).toFixed(4));
    const confidence = Number(
      Math.min(0.95, 0.5 + (totalImpressions >= 100 ? 0.25 : 0.1) + secondaryShare * 0.4).toFixed(
        4
      )
    );

    groups.push({
      providerCode,
      queryText: entry.queryText,
      locale: entry.locale,
      competingPaths: sortedPaths.map(([p]) => p),
      clickDistribution,
      impressionDistribution,
      intentOverlapScore: overlapScore,
      recommendedAction: `Reinforce contextual internal anchors and query differentiation toward primary ${primaryPath} while clarifying distinct scope on ${secondaryPath} (non-destructive review only).`,
      confidence,
      status: 'open',
    });
  }

  return groups.sort((a, b) => b.intentOverlapScore - a.intentOverlapScore);
}
