import type { Locale } from '@/lib/constants';

export type SeoAdminRole = 'owner' | 'admin' | 'analyst' | 'reviewer';

export type SearchProviderCode =
  | 'google_search_console'
  | 'bing_webmaster'
  | 'geo_manual';

export type ProviderConnectionStatus =
  | 'not_configured'
  | 'pending'
  | 'connected'
  | 'error'
  | 'disconnected';

export type OperationalProviderState =
  | 'NOT_CONFIGURED'
  | 'CONNECTED'
  | 'EXPIRED'
  | 'ERROR';

export type RankingBucket =
  | 'pos_1_3'
  | 'pos_4_10'
  | 'pos_11_20'
  | 'pos_21_50'
  | 'pos_51_100'
  | 'beyond_100'
  | 'not_observed';

export type MovementStatus =
  | 'gained'
  | 'declined'
  | 'unchanged'
  | 'new'
  | 'not_observed';

export type TechnicalIssueSeverity = 'critical' | 'high' | 'medium' | 'low';
export type TechnicalIssueStatus = 'open' | 'resolved' | 'reopened';

export type RecommendationComplianceStatus =
  | 'pending_review'
  | 'compliant'
  | 'requires_legal_approval'
  | 'blocked';

export type RecommendationApprovalStatus =
  | 'pending_approval'
  | 'approved'
  | 'rejected';

export type RecommendationImplementationStatus =
  | 'open'
  | 'in_progress'
  | 'implemented'
  | 'verified'
  | 'dismissed';

export type AiVisibilityProvider =
  | 'google_ai_overviews'
  | 'chatgpt_search'
  | 'perplexity'
  | 'gemini'
  | 'claude'
  | 'manual_web_search';

export type AiVisibilityStage =
  | 'crawl_accessible'
  | 'ssr_retrieval_ready'
  | 'ai_mention'
  | 'ai_citation'
  | 'verified_referral';

export type WorkerRunStatus =
  | 'queued'
  | 'running'
  | 'completed'
  | 'failed'
  | 'cancelled';

export interface SeoAdminUser {
  id: string;
  authUserId: string | null;
  email: string;
  displayName: string | null;
  role: SeoAdminRole;
  active: boolean;
}

export interface SeoRolePermissions {
  canViewDashboard: boolean;
  canRunWorkers: boolean;
  canExportReports: boolean;
  canGenerateProposals: boolean;
  canApproveChanges: boolean;
  canManageProviders: boolean;
  canVerifyAiObservations: boolean;
  canManageAdminUsers: boolean;
}

export interface SeoPageHealthBreakdown {
  technicalSeo: number; // 0..25
  searchPerformance: number | null; // 0..20 or null when unconfigured
  searchPerformanceStatus: 'measured' | 'unavailable';
  contentQuality: number; // 0..20
  internalLinking: number; // 0..10
  structuredData: number; // 0..10
  searchIntentAlignment: number; // 0..10
  localization: number; // 0..5
  measuredPoints: number;
  availableMaxPoints: number;
  normalizedScore: number; // 0..100 over measured dimensions
  deductions: string[];
  disclaimer: string;
}

export interface SeoPageInventoryRecord {
  canonicalPath: string;
  canonicalUrl: string;
  locale: Locale;
  pageType: string;
  districtSlug: string | null;
  practiceSlug: string | null;
  locationSlug: string | null;
  advocateId: string | null;
  title: string;
  metaDescription: string;
  h1: string;
  indexabilityStatus: string;
  wordCount: number;
  schemaTypes: string[];
  inboundLinksCount: number;
  outboundLinksCount: number;
  healthScore: number;
  healthBreakdown: SeoPageHealthBreakdown;
}

export interface SearchQueryObservation {
  providerCode: 'google_search_console' | 'bing_webmaster';
  observedDate: string;
  queryText: string;
  canonicalPath: string;
  country: string;
  device: string;
  searchAppearance: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface PagePerformanceObservation {
  providerCode: 'google_search_console' | 'bing_webmaster';
  observedDate: string;
  canonicalPath: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface UrlInspectionRecord {
  canonicalPath: string;
  inspectedAt: string;
  verdict: string;
  coverageState: string;
  indexingState: string;
  lastCrawlTime: string | null;
  googleCanonical: string | null;
  userCanonical: string | null;
  robotsTxtState: string | null;
  mobileUsabilityVerdict: string | null;
  quotaBatchId: string;
}

export interface ProviderStatusSummary {
  providerCode: SearchProviderCode;
  displayName: string;
  status: ProviderConnectionStatus;
  operationalState: OperationalProviderState;
  envConfigured: boolean;
  propertyUri: string | null;
  tokenExpiresAt?: string | null;
  lastVerifiedAt: string | null;
  lastErrorCode: string | null;
  missingEnvKeys: string[];
  note: string;
}

export interface CannibalizationGroupRecord {
  providerCode: 'google_search_console' | 'bing_webmaster';
  queryText: string;
  locale: Locale;
  competingPaths: string[];
  clickDistribution: Record<string, number>;
  impressionDistribution: Record<string, number>;
  intentOverlapScore: number;
  recommendedAction: string;
  confidence: number;
  status: 'open' | 'reviewed' | 'dismissed' | 'resolved';
}

export interface ContentOpportunityRecord {
  opportunityKey: string;
  source: 'gsc' | 'bing' | 'geo_benchmark' | 'audit';
  opportunityType: string;
  targetPath: string;
  queryText: string | null;
  locale: Locale;
  districtSlug: string | null;
  practiceSlug: string | null;
  priorityScore: number;
  evidence: Record<string, unknown>;
  status: 'open' | 'queued' | 'dismissed' | 'resolved';
}

export interface OptimizationRecommendationRecord {
  recCode: string;
  affectedPath: string;
  category: string;
  queryOrIssue: string;
  currentState: string;
  recommendedChange: string;
  evidence: Record<string, unknown>;
  priority: 'critical' | 'high' | 'medium' | 'low';
  confidence: number;
  effort: 'low' | 'medium' | 'high';
  expectedHypothesis: string;
  complianceStatus: RecommendationComplianceStatus;
  approvalStatus: RecommendationApprovalStatus;
  implementationStatus: RecommendationImplementationStatus;
  approvedAt?: string | null;
}

export interface TechnicalIssueRecord {
  issueKey: string;
  issueType: string;
  severity: TechnicalIssueSeverity;
  status: TechnicalIssueStatus;
  affectedPath: string;
  evidence: Record<string, unknown>;
  firstDetectedAt: string;
  lastDetectedAt: string;
  resolvedAt?: string | null;
}

export interface WorkerRunRecord {
  id: string;
  jobName: string;
  triggerSource: 'manual' | 'cron';
  status: WorkerRunStatus;
  idempotencyKey: string;
  checkpoint: Record<string, unknown>;
  progressPct: number;
  rowsProcessed: number;
  retryCount: number;
  errorCode: string | null;
  errorMessage: string | null;
  startedAt: string;
  finishedAt: string | null;
}
