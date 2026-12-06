import type { PagePerformanceObservation, SeoPageHealthBreakdown, SeoPageInventoryRecord } from './types';

export function computeExplainablePageHealth(params: {
  page: SeoPageInventoryRecord;
  performanceObservation?: PagePerformanceObservation | null;
  openTechnicalIssuesCount?: number;
}): SeoPageHealthBreakdown {
  const { page, performanceObservation, openTechnicalIssuesCount = 0 } = params;
  const deductions: string[] = [];

  // 1. Technical SEO (25 points)
  let technicalSeo = 25;
  if (page.title.length < 15 || page.title.length > 65) {
    technicalSeo -= 3;
    deductions.push(`Title length ${page.title.length} outside 15-65 char guideline (-3)`);
  }
  if (page.metaDescription.length < 60 || page.metaDescription.length > 160) {
    technicalSeo -= 2;
    deductions.push(`Meta description length ${page.metaDescription.length} outside 60-160 chars (-2)`);
  }
  if (openTechnicalIssuesCount > 0) {
    const penalty = Math.min(10, openTechnicalIssuesCount * 5);
    technicalSeo -= penalty;
    deductions.push(`${openTechnicalIssuesCount} open technical issue(s) (-${penalty})`);
  }
  technicalSeo = Math.max(0, technicalSeo);

  // 2. Search Performance (20 points — marked unavailable when telemetry is not connected)
  let searchPerformance: number | null = null;
  let searchPerformanceStatus: 'measured' | 'unavailable' = 'unavailable';

  if (performanceObservation && performanceObservation.impressions > 0) {
    searchPerformanceStatus = 'measured';
    let perf = 0;
    if (performanceObservation.position > 0 && performanceObservation.position <= 10) {
      perf += 12;
    } else if (performanceObservation.position <= 20) {
      perf += 8;
    } else if (performanceObservation.position <= 50) {
      perf += 4;
    } else {
      perf += 2;
      deductions.push('Average observed ranking beyond top 50 (-10 performance weight)');
    }

    if (performanceObservation.ctr >= 0.04) {
      perf += 8;
    } else if (performanceObservation.ctr >= 0.015) {
      perf += 5;
    } else {
      perf += 2;
      deductions.push('Low observed CTR (< 1.5%) relative to impressions (-6 performance weight)');
    }
    searchPerformance = Math.min(20, perf);
  }

  // 3. Content Quality (20 points)
  let contentQuality = 20;
  if (page.wordCount < 300 && page.pageType !== 'Legal / Utility') {
    contentQuality = 14;
    deductions.push(`Word count ${page.wordCount} below 300-word depth floor (-6)`);
  } else if (page.pageType === 'Legal / Utility') {
    contentQuality = 18;
  }

  // 4. Internal Linking (10 points)
  let internalLinking = 10;
  if (page.inboundLinksCount < 2) {
    internalLinking = 5;
    deductions.push('Fewer than 2 internal inbound links (-5)');
  } else if (page.inboundLinksCount < 5) {
    internalLinking = 8;
    deductions.push('Fewer than 5 internal inbound links (-2)');
  }

  // 5. Structured Data (10 points)
  let structuredData = 10;
  if (page.schemaTypes.length < 2) {
    structuredData = 7;
    deductions.push('Fewer than 2 JSON-LD schema types emitted (-3)');
  }

  // 6. Search Intent Alignment (10 points)
  const searchIntentAlignment = page.h1.trim().length > 0 ? 10 : 6;
  if (!page.h1.trim()) {
    deductions.push('Missing H1 heading (-4)');
  }

  // 7. Localization (5 points)
  const localization = 5;

  const measuredPoints =
    technicalSeo +
    (searchPerformance ?? 0) +
    contentQuality +
    internalLinking +
    structuredData +
    searchIntentAlignment +
    localization;

  const availableMaxPoints = searchPerformance === null ? 80 : 100;
  const normalizedScore = Math.round((measuredPoints / availableMaxPoints) * 100);

  return {
    technicalSeo,
    searchPerformance,
    searchPerformanceStatus,
    contentQuality,
    internalLinking,
    structuredData,
    searchIntentAlignment,
    localization,
    measuredPoints,
    availableMaxPoints,
    normalizedScore,
    deductions,
    disclaimer:
      'Internal technical & structural readiness metric only — NOT a Google Search or Bing ranking signal.',
  };
}
