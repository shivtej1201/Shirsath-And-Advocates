import type { GrowthRecommendationDiffRecord, ImpactMeasurementRecord } from './types';

export function evaluatePostPublicationImpact(params: {
  diff: Pick<GrowthRecommendationDiffRecord, 'diffCode' | 'canonicalPath' | 'publishedAt'>;
  windowDays: 7 | 14 | 28;
  baseline?: { clicks: number; impressions: number; position: number } | null;
  post?: { clicks: number; impressions: number; position: number } | null;
}): ImpactMeasurementRecord {
  const { diff, windowDays, baseline = null, post = null } = params;

  if (!baseline || !post || !diff.publishedAt) {
    return {
      diffCode: diff.diffCode,
      canonicalPath: diff.canonicalPath,
      windowDays,
      baselineClicks: null,
      baselineImpressions: null,
      baselinePosition: null,
      postClicks: null,
      postImpressions: null,
      postPosition: null,
      measurementStatus: 'unmeasured_pending_provider',
      learningOutcome: 'pending',
      notes:
        'Awaiting connected Google Search Console / Bing Webmaster telemetry after controlled change publication.',
    };
  }

  const clickDelta = post.clicks - baseline.clicks;
  const impDelta = post.impressions - baseline.impressions;
  const posDelta = baseline.position - post.position; // positive = ranking climbed closer to 1

  let learningOutcome: ImpactMeasurementRecord['learningOutcome'] = 'neutral';
  if (clickDelta > 0 && posDelta >= 0.5) {
    learningOutcome = 'positive';
  } else if (clickDelta < -2 && posDelta <= -1.5) {
    learningOutcome = 'negative';
  }

  return {
    diffCode: diff.diffCode,
    canonicalPath: diff.canonicalPath,
    windowDays,
    baselineClicks: baseline.clicks,
    baselineImpressions: baseline.impressions,
    baselinePosition: baseline.position,
    postClicks: post.clicks,
    postImpressions: post.impressions,
    postPosition: post.position,
    measurementStatus: 'measured',
    learningOutcome,
    notes: `${windowDays}d delta -> clicks ${clickDelta >= 0 ? `+${clickDelta}` : clickDelta}, impressions ${impDelta >= 0 ? `+${impDelta}` : impDelta}, position shift ${posDelta >= 0 ? `+${posDelta.toFixed(2)}` : posDelta.toFixed(2)}.`,
  };
}
