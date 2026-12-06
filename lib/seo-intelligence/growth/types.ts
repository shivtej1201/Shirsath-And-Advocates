import type { Locale } from '@/lib/constants';

export const GROWTH_DIFF_STATES = [
  'draft',
  'compliance_screening',
  'compliance_blocked',
  'pending_review',
  'approved',
  'rejected',
  'scheduled',
  'published',
  'measuring',
  'completed',
  'rolled_back',
] as const;

export type GrowthDiffState = (typeof GROWTH_DIFF_STATES)[number];

export type GrowthTargetField =
  | 'meta_title'
  | 'meta_description'
  | 'h1_subheading'
  | 'faq_answer'
  | 'internal_links'
  | 'schema_facts';

export interface GrowthOpportunityScoreBreakdown {
  impressionVolume: number; // 0..25 (null/unavailable represented as 0 with unavailable telemetry flag)
  rankingStrikeDistance: number; // 0..20
  ctrGapPotential: number; // 0..15
  businessLocalPriority: number; // 0..15
  contentGapSeverity: number; // 0..10
  geoAiCitationOpportunity: number; // 0..10
  conversionNavAlignment: number; // 0..5
  telemetryMeasured: boolean;
  totalScore: number;
  rationale: string[];
}

export interface GrowthRecommendationDiffRecord {
  diffCode: string;
  recCode: string | null;
  canonicalPath: string;
  locale: Locale;
  targetField: GrowthTargetField;
  beforeContent: string;
  afterContent: string;
  opportunityScore: number;
  scoreBreakdown: GrowthOpportunityScoreBreakdown;
  workflowState: GrowthDiffState;
  complianceNotes: string;
  approvedAt: string | null;
  publishedAt: string | null;
  rolledBackAt: string | null;
}

export interface RollbackSnapshotRecord {
  diffCode: string;
  canonicalPath: string;
  targetField: GrowthTargetField;
  beforeContent: string;
  afterContent: string;
  capturedAt: string;
  restoredAt: string | null;
  restoreReason: string | null;
}

export interface SourceVerificationRecord {
  canonicalPath: string;
  sourceTitle: string;
  sourceUrl: string;
  authorityTier: 'statutory' | 'supreme_court' | 'high_court' | 'govt_portal' | 'gazette';
  verificationNote: string;
  status: 'verified' | 'needs_recheck' | 'expired';
  verifiedAt: string;
}

export interface InternalLinkRecommendationRecord {
  sourcePath: string;
  targetPath: string;
  locale: Locale;
  anchorText: string;
  rationale: string;
  priorityScore: number;
  status: 'proposed' | 'approved' | 'applied' | 'dismissed';
}

export interface CompetitorSiteRecord {
  domain: string;
  displayName: string;
  regionScope: string;
  trackingEnabled: boolean;
}

export interface ImpactMeasurementRecord {
  diffCode: string;
  canonicalPath: string;
  windowDays: 7 | 14 | 28;
  baselineClicks: number | null;
  baselineImpressions: number | null;
  baselinePosition: number | null;
  postClicks: number | null;
  postImpressions: number | null;
  postPosition: number | null;
  measurementStatus: 'unmeasured_pending_provider' | 'measured' | 'inconclusive';
  learningOutcome: 'pending' | 'positive' | 'neutral' | 'negative';
  notes: string;
}
