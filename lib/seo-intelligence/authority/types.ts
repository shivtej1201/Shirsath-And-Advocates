export const EXTERNAL_REVIEW_ACTION_STATES = [
  'detected',
  'unverified',
  'verified',
  'review_required',
  'correction_recommended',
  'awaiting_approval',
  'approved',
  'rejected',
  'action_completed',
  'monitoring',
] as const;

export type ExternalReviewActionState = (typeof EXTERNAL_REVIEW_ACTION_STATES)[number];

export type BacklinkCategory =
  | 'relevant_legal_reference'
  | 'gov_judiciary'
  | 'professional_directory'
  | 'editorial_mention'
  | 'local_citation'
  | 'irrelevant'
  | 'suspicious'
  | 'unverified';

export type ReputationRiskClassification =
  | 'informational'
  | 'correction_required'
  | 'verification_required'
  | 'potential_impersonation'
  | 'potentially_harmful'
  | 'false_positive';

export interface CanonicalEntityNode {
  nodeKey: string;
  nodeType:
    | 'firm'
    | 'advocate'
    | 'office'
    | 'district'
    | 'location'
    | 'practice'
    | 'legal_topic'
    | 'verified_source';
  labelEn: string;
  labelMr: string;
  canonicalUrl: string;
  attributes: Record<string, string | boolean>;
  verifiedAt: string;
}

export interface CanonicalEntityEdge {
  fromNodeKey: string;
  toNodeKey: string;
  relationType: string;
}

export interface NapDirectoryAuditRecord {
  directoryName: string;
  listingUrl: string;
  observedName: string;
  observedAddress: string;
  observedPin: string | null;
  observedPhone: string | null;
  observedWebsiteUrl?: string | null;
  isDuplicateListing?: boolean;
  claimsExternalBranch: boolean;
  discrepancyStatus:
    | 'consistent'
    | 'pin_mismatch'
    | 'address_mismatch'
    | 'phone_mismatch'
    | 'name_mismatch'
    | 'duplicate_listing'
    | 'website_url_mismatch'
    | 'false_branch_claim';
  discrepancyNotes: string;
  lastCheckedAt: string;
}

export interface BacklinkAssessmentRecord {
  sourceUrl: string;
  targetPath: string;
  sourceDomain: string;
  anchorTextSanitized: string;
  category: BacklinkCategory;
  linkStatus: 'active' | 'lost' | 'broken';
  qualityTier: 'authoritative' | 'neutral' | 'low_quality' | 'toxic_risk';
  riskFlags: string[];
  lastVerifiedAt: string;
}

export interface OfficialLegalSourceRecord {
  sourceName: string;
  sourceUrl: string;
  topic: string;
  publicationDate: string | null;
  category:
    | 'india_code'
    | 'maharashtra_govt'
    | 'ecourts'
    | 'bombay_high_court'
    | 'district_judiciary'
    | 'land_records'
    | 'bar_council';
  jurisdiction: string;
  nonEndorsementNotice: string;
  verificationNote: string;
  lastVerifiedAt: string;
}

export interface ReputationRiskObservationRecord {
  riskKey: string;
  classification: ReputationRiskClassification;
  severity: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  evidenceUrl: string | null;
  verificationStatus:
    | 'unverified_observation'
    | 'verified_issue'
    | 'dismissed_false_positive'
    | 'mitigated';
  detectedAt: string;
  lastVerifiedAt: string | null;
}

export interface SanitizedBrandMentionRecord {
  sourceDomain: string;
  sourceUrl: string;
  titleSanitized: string;
  snippetSanitized: string;
  mentionType: 'legal_portal' | 'news' | 'directory' | 'court_record' | 'social_profile' | 'other';
  sentimentOrAccuracy: 'accurate' | 'minor_discrepancy' | 'inaccurate_nap' | 'risk_flag';
  verificationStatus: 'unverified_snippet' | 'verified_mention' | 'resolved';
  observedAt: string;
}

export interface ActionHistoryEntry {
  workflowState: ExternalReviewActionState;
  changedBy: string;
  changedAt: string;
  note: string;
}

export interface ExternalReviewActionRecord {
  actionCode: string;
  actionType:
    | 'nap_correction'
    | 'profile_update'
    | 'toxic_link_review'
    | 'citation_verification'
    | 'bar_listing_submission';
  platformOrUrl: string;
  proposedInstruction: string;
  beforeValue: string;
  afterValue: string;
  evidence: Record<string, unknown>;
  complianceStatus: 'pending_review' | 'compliant' | 'blocked';
  workflowState: ExternalReviewActionState;
  complianceNotes: string;
  reviewerId: string | null;
  approvedAt: string | null;
  actionHistory: ActionHistoryEntry[];
}
