import type { Locale } from '@/lib/constants';

export const GROWTH_DIFF_STATES = [
  'detected',
  'analyzed',
  'draft_generated',
  'compliance_review',
  'awaiting_approval',
  'approved',
  'rejected',
  'scheduled',
  'published',
  'verified',
  'rolled_back',
] as const;

export type GrowthDiffState = (typeof GROWTH_DIFF_STATES)[number];

export type GrowthTargetField =
  | 'meta_title'
  | 'meta_description'
  | 'h1_subheading'
  | 'page_intro'
  | 'legal_section'
  | 'faq_answer'
  | 'internal_links'
  | 'schema_facts';

export type SearchIntentCategory =
  | 'informational'
  | 'navigational'
  | 'local'
  | 'practice_area'
  | 'legal_topic';

export interface GrowthOpportunityScoreBreakdown {
  impressionVolume: number; // 0..25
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

export interface GrowthDiffVersionEntry {
  version: number;
  workflowState: GrowthDiffState;
  changedBy: string;
  changedAt: string;
  note: string;
}

export interface GrowthRecommendationDiffRecord {
  diffCode: string;
  recCode: string | null;
  canonicalPath: string;
  pairedLocalePath: string | null;
  bilingualParityChecked: boolean;
  locale: Locale;
  targetField: GrowthTargetField;
  beforeContent: string;
  afterContent: string;
  diffSummary: string;
  evidence: Record<string, unknown>;
  opportunityScore: number;
  scoreBreakdown: GrowthOpportunityScoreBreakdown;
  complianceStatus: 'pending_review' | 'compliant' | 'blocked';
  complianceNotes: string;
  workflowState: GrowthDiffState;
  version: number;
  versionHistory: GrowthDiffVersionEntry[];
  approverId: string | null;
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
  jurisdiction: string;
  statuteOrCaseDate: string | null;
  marathiAccuracyChecked: boolean;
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
  issueType:
    | 'orphan_recovery'
    | 'weak_inbound'
    | 'contextual_enhancement'
    | 'excessive_repetition'
    | 'broken_reference';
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
  providerCode: 'google_search_console' | 'bing_webmaster';
  baselineClicks: number | null;
  baselineImpressions: number | null;
  baselineCtr: number | null;
  baselinePosition: number | null;
  postClicks: number | null;
  postImpressions: number | null;
  postCtr: number | null;
  postPosition: number | null;
  pageHealthBefore: number | null;
  pageHealthAfter: number | null;
  indexationStatus: string;
  aiCitationStatus: string;
  measurementStatus: 'unmeasured_pending_provider' | 'measured' | 'inconclusive';
  learningOutcome: 'pending' | 'positive' | 'neutral' | 'negative';
  causalConfidence: 'insufficient_evidence' | 'inconclusive' | 'moderate_correlation';
  confoundingFactors: string[];
  notes: string;
}
