import type { SeoPageInventoryRecord } from '../types';
import type { GrowthOpportunityScoreBreakdown } from './types';

/**
 * Deterministic 25/20/15/15/10/10/5 Phase 4 opportunity scorer.
 * Keeps search-provider telemetry dimensions strictly zero & flagged unmeasured
 * until live Google Search Console or Bing Webmaster observations exist.
 */
export function computeGrowthOpportunityScore(params: {
  page: SeoPageInventoryRecord;
  impressionsLast28d?: number | null;
  averagePosition?: number | null;
  actualCtr?: number | null;
  geoBenchmarkCount?: number;
}): GrowthOpportunityScoreBreakdown {
  const { page, impressionsLast28d = null, averagePosition = null, actualCtr = null, geoBenchmarkCount = 0 } = params;
  const telemetryMeasured =
    impressionsLast28d !== null && averagePosition !== null && actualCtr !== null;

  const rationale: string[] = [];

  // 1. Impression Volume (0..25)
  let impressionVolume = 0;
  if (impressionsLast28d !== null) {
    if (impressionsLast28d >= 500) impressionVolume = 25;
    else if (impressionsLast28d >= 150) impressionVolume = 18;
    else if (impressionsLast28d >= 30) impressionVolume = 10;
    else if (impressionsLast28d > 0) impressionVolume = 5;
  } else {
    rationale.push('Impression & rank telemetry unmeasured (GSC/Bing NOT_CONFIGURED).');
  }

  // 2. Ranking Strike Distance (0..20) — positions 4..20 hold highest lift potential
  let rankingStrikeDistance = 0;
  if (averagePosition !== null && averagePosition > 0) {
    if (averagePosition >= 4 && averagePosition <= 12) rankingStrikeDistance = 20;
    else if (averagePosition > 12 && averagePosition <= 22) rankingStrikeDistance = 15;
    else if (averagePosition > 22 && averagePosition <= 40) rankingStrikeDistance = 8;
    else if (averagePosition > 0 && averagePosition < 4) rankingStrikeDistance = 4;
  }

  // 3. CTR Gap Potential (0..15)
  let ctrGapPotential = 0;
  if (actualCtr !== null && averagePosition !== null && averagePosition <= 10) {
    const expectedCtr = averagePosition <= 3 ? 0.12 : 0.04;
    if (actualCtr < expectedCtr * 0.6) ctrGapPotential = 15;
    else if (actualCtr < expectedCtr) ctrGapPotential = 8;
  }

  // 4. Business & Local District Priority (0..15)
  let businessLocalPriority = 8;
  if (page.districtSlug === 'dhule' || page.districtSlug === 'nandurbar') {
    businessLocalPriority = 15;
    rationale.push('Primary Khandesh headquarters district priority (Dhule/Nandurbar).');
  } else if (page.districtSlug === 'nashik' || page.districtSlug === 'pune') {
    businessLocalPriority = 12;
  } else if (page.pageType === 'Practice Detail' || page.pageType === 'Homepage' || page.canonicalPath === '/') {
    businessLocalPriority = 14;
  }

  // 5. Content / Word-Depth Gap Severity (0..10)
  let contentGapSeverity = 2;
  if (page.wordCount < 350) {
    contentGapSeverity = 10;
    rationale.push(`Light editorial depth (${page.wordCount} words) candidate for substantive statutory context.`);
  } else if (page.wordCount < 650) {
    contentGapSeverity = 6;
  }

  // 6. GEO / AI Citation Opportunity (0..10)
  const geoAiCitationOpportunity = geoBenchmarkCount > 0 ? Math.min(10, 4 + geoBenchmarkCount * 2) : 4;

  // 7. Conversion & Navigation Alignment (0..5)
  const conversionNavAlignment = page.outboundLinksCount >= 2 && page.inboundLinksCount >= 1 ? 3 : 5;

  const totalScore = Math.min(
    100,
    impressionVolume +
      rankingStrikeDistance +
      ctrGapPotential +
      businessLocalPriority +
      contentGapSeverity +
      geoAiCitationOpportunity +
      conversionNavAlignment
  );

  return {
    impressionVolume,
    rankingStrikeDistance,
    ctrGapPotential,
    businessLocalPriority,
    contentGapSeverity,
    geoAiCitationOpportunity,
    conversionNavAlignment,
    telemetryMeasured,
    totalScore,
    rationale,
  };
}
