export const EXTERNAL_REVIEW_ACTION_STATES = [
  'identified',
  'compliance_screening',
  'compliance_blocked',
  'pending_owner_approval',
  'approved',
  'rejected',
  'manual_action_in_progress',
  'submitted_awaiting_external',
  'verified_resolved',
  'closed',
] as const;

export type ExternalReviewActionState = (typeof EXTERNAL_REVIEW_ACTION_STATES)[number];

export interface CanonicalEntityNode {
  nodeKey: string;
  nodeType: 'firm' | 'advocate' | 'office' | 'district' | 'practice';
  labelEn: string;
  labelMr: string;
  canonicalUrl: string;
  attributes: Record<string, string | boolean>;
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
  claimsExternalBranch: boolean;
  discrepancyStatus:
    | 'consistent'
    | 'pin_mismatch'
    | 'address_mismatch'
    | 'phone_mismatch'
    | 'false_branch_claim';
  discrepancyNotes: string;
}

export interface BacklinkAssessmentRecord {
  sourceUrl: string;
  targetPath: string;
  sourceDomain: string;
  anchorTextSanitized: string;
  qualityTier: 'authoritative' | 'neutral' | 'low_quality' | 'toxic_risk';
  riskFlags: string[];
}

export interface SanitizedBrandMentionRecord {
  sourceDomain: string;
  sourceUrl: string;
  titleSanitized: string;
  snippetSanitized: string;
  mentionType: 'legal_portal' | 'news' | 'directory' | 'court_record' | 'social_profile' | 'other';
  sentimentOrAccuracy: 'accurate' | 'minor_discrepancy' | 'inaccurate_nap' | 'risk_flag';
  observedAt: string;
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
  workflowState: ExternalReviewActionState;
  complianceNotes: string;
  approvedAt: string | null;
}
