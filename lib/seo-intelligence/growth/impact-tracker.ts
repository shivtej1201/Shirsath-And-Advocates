import type { GrowthRecommendationDiffRecord, ImpactMeasurementRecord } from './types';

export function evaluatePostPublicationImpact(params: {
  diff: Pick<GrowthRecommendationDiffRecord, 'diffCode' | 'canonicalPath' | 'publishedAt'>;
  windowDays: 7 | 14 | 28;
  providerCode?: 'google_search_console' | 'bing_webmaster';
  baseline?: { clicks: number; impressions: number; position: number } | null;
  post?: { clicks: number; impressions: number; position: number } | null;
  pageHealthBefore?: number | null;
  pageHealthAfter?: number | null;
  indexationStatus?: string;
  aiCitationStatus?: string;
  seasonalityNote?: string | null;
}): ImpactMeasurementRecord {
  const {
    diff,
    windowDays,
    providerCode = 'google_search_console',
    baseline = null,
    post = null,
    pageHealthBefore = null,
    pageHealthAfter = null,
    indexationStatus = 'UNMEASURED_PENDING_GSC_URL_INSPECTION',
    aiCitationStatus = 'UNMEASURED_PENDING_VERIFIED_OBSERVATION',
    seasonalityNote = null,
  } = params;

  const confoundingFactors: string[] = [
    `Evaluation window (${windowDays}d) accounts for search engine reporting latency (typically 48–72 hours).`,
  ];
  if (seasonalityNote) {
    confoundingFactors.push(`Seasonality / court calendar note: ${seasonalityNote}`);
  }

  if (!baseline || !post || !diff.publishedAt) {
    confoundingFactors.push('Live GSC/Bing telemetry is disconnected or publication timestamp absent.');
    return {
      diffCode: diff.diffCode,
      canonicalPath: diff.canonicalPath,
      windowDays,
      providerCode,
      baselineClicks: null,
      baselineImpressions: null,
      baselineCtr: null,
      baselinePosition: null,
      postClicks: null,
      postImpressions: null,
      postCtr: null,
      postPosition: null,
      pageHealthBefore,
      pageHealthAfter,
      indexationStatus,
      aiCitationStatus,
      measurementStatus: 'unmeasured_pending_provider',
      learningOutcome: 'pending',
      causalConfidence: 'insufficient_evidence',
      confoundingFactors,
      notes:
        'Awaiting connected Google Search Console / Bing Webmaster telemetry after controlled change publication.',
    };
  }

  const baselineCtr =
    baseline.impressions > 0 ? Number((baseline.clicks / baseline.impressions).toFixed(6)) : 0;
  const postCtr = post.impressions > 0 ? Number((post.clicks / post.impressions).toFixed(6)) : 0;
  const clickDelta = post.clicks - baseline.clicks;
  const impDelta = post.impressions - baseline.impressions;
  const posDelta = baseline.position - post.position;

  const minSample = baseline.impressions >= 50 && post.impressions >= 50;
  if (!minSample || windowDays < 14) {
    confoundingFactors.push(
      'Sample size below 50 impressions per period or evaluation window < 14 days; causal claims prohibited.'
    );
  }

  let learningOutcome: ImpactMeasurementRecord['learningOutcome'] = 'neutral';
  if (minSample) {
    if (clickDelta > 0 && posDelta >= 0.5) learningOutcome = 'positive';
    else if (clickDelta < -2 && posDelta <= -1.5) learningOutcome = 'negative';
  }

  const causalConfidence: ImpactMeasurementRecord['causalConfidence'] =
    !minSample || windowDays < 14
      ? 'insufficient_evidence'
      : learningOutcome === 'positive'
        ? 'moderate_correlation'
        : 'inconclusive';

  return {
    diffCode: diff.diffCode,
    canonicalPath: diff.canonicalPath,
    windowDays,
    providerCode,
    baselineClicks: baseline.clicks,
    baselineImpressions: baseline.impressions,
    baselineCtr,
    baselinePosition: baseline.position,
    postClicks: post.clicks,
    postImpressions: post.impressions,
    postCtr,
    postPosition: post.position,
    pageHealthBefore,
    pageHealthAfter,
    indexationStatus,
    aiCitationStatus,
    measurementStatus: minSample ? 'measured' : 'inconclusive',
    learningOutcome,
    causalConfidence,
    confoundingFactors,
    notes: `${windowDays}d (${providerCode}) -> clicks ${clickDelta >= 0 ? `+${clickDelta}` : clickDelta}, impressions ${impDelta >= 0 ? `+${impDelta}` : impDelta}, CTR ${(postCtr * 100).toFixed(2)}% vs ${(baselineCtr * 100).toFixed(2)}%, position shift ${posDelta >= 0 ? `+${posDelta.toFixed(2)}` : posDelta.toFixed(2)}.`,
  };
}
