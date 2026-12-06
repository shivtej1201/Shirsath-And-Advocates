import type {
  ContentOpportunityRecord,
  OptimizationRecommendationRecord,
  RecommendationApprovalStatus,
  RecommendationComplianceStatus,
  RecommendationImplementationStatus,
} from './types';

const COMPLIANCE_PROHIBITED_REGEX =
  /\b(best lawyer|top lawyer|no\.?\s*1|guaranteed win|100%\s*success|free legal advice|hire now|5-star|standalone office in (?:pune|nashik|nandurbar|dhule city|aurangabad)|424305)\b/i;

export function screenRecommendationCompliance(text: string): {
  status: RecommendationComplianceStatus;
  reasons: string[];
} {
  const match = text.match(COMPLIANCE_PROHIBITED_REGEX);
  if (match) {
    return {
      status: 'blocked',
      reasons: [`Contains prohibited promotional or inaccurate NAP pattern: "${match[0]}".`],
    };
  }
  return { status: 'compliant', reasons: [] };
}

export function buildComplianceCheckedRecommendation(params: {
  recCode: string;
  affectedPath: string;
  category: string;
  queryOrIssue: string;
  currentState: string;
  recommendedChange: string;
  evidence: Record<string, unknown>;
  priority: OptimizationRecommendationRecord['priority'];
  confidence: number;
  effort: OptimizationRecommendationRecord['effort'];
  expectedHypothesis: string;
}): OptimizationRecommendationRecord {
  const compliance = screenRecommendationCompliance(
    `${params.recommendedChange} ${params.expectedHypothesis}`
  );
  return {
    ...params,
    complianceStatus: compliance.status,
    approvalStatus: 'pending_approval',
    implementationStatus: 'open',
    approvedAt: null,
  };
}

export function generateRecommendationsFromOpportunities(
  opportunities: ContentOpportunityRecord[]
): OptimizationRecommendationRecord[] {
  return opportunities.slice(0, 50).map((opp, idx) => {
    const recCode = `REC-${String(idx + 1).padStart(4, '0')}`;
    const isCtr = opp.opportunityType === 'HIGH_IMPRESSION_LOW_CTR';
    const currentState = isCtr
      ? `Observed impressions without proportional CTR on query "${opp.queryText ?? ''}".`
      : `Structural readiness deductions logged: ${JSON.stringify(opp.evidence)}`;
    const recommendedChange = isCtr
      ? `Refine factual meta description and introductory answer summary on ${opp.targetPath} to align explicitly with "${opp.queryText ?? ''}" without promotional superlatives.`
      : `Resolve highlighted metadata/structural readiness deductions on ${opp.targetPath} while preserving canonical URL and bilingual parity.`;

    return buildComplianceCheckedRecommendation({
      recCode,
      affectedPath: opp.targetPath,
      category: opp.opportunityType,
      queryOrIssue: opp.queryText ?? opp.opportunityType,
      currentState,
      recommendedChange,
      evidence: opp.evidence,
      priority: opp.priorityScore >= 80 ? 'high' : opp.priorityScore >= 60 ? 'medium' : 'low',
      confidence: isCtr ? 0.84 : 0.78,
      effort: 'low',
      expectedHypothesis: isCtr
        ? 'Clarifying query alignment in factual snippet copy may improve snippet relevance and CTR.'
        : 'Resolving technical readiness deductions improves crawl interpretation cleanly.',
    });
  });
}

export function applyRecommendationStateTransition(params: {
  existing: OptimizationRecommendationRecord;
  nextApprovalStatus?: RecommendationApprovalStatus;
  nextImplementationStatus?: RecommendationImplementationStatus;
  actorCanApprove: boolean;
  nowIso?: string;
}):
  | { ok: true; updated: OptimizationRecommendationRecord }
  | { ok: false; status: 400 | 403 | 409; errorCode: string; message: string } {
  const {
    existing,
    nextApprovalStatus,
    nextImplementationStatus,
    actorCanApprove,
    nowIso = new Date().toISOString(),
  } = params;

  const updated: OptimizationRecommendationRecord = { ...existing };

  if (nextApprovalStatus) {
    if (!actorCanApprove) {
      return {
        ok: false,
        status: 403,
        errorCode: 'INSUFFICIENT_ROLE',
        message: 'Only owner, admin, or reviewer roles may approve or reject SEO recommendations.',
      };
    }

    if (nextApprovalStatus === 'approved' && existing.complianceStatus === 'blocked') {
      return {
        ok: false,
        status: 409,
        errorCode: 'COMPLIANCE_BLOCKED',
        message: 'Blocked non-compliant recommendations cannot be approved.',
      };
    }

    updated.approvalStatus = nextApprovalStatus;
    updated.approvedAt = nextApprovalStatus === 'approved' ? nowIso : null;
    if (nextApprovalStatus === 'rejected') {
      updated.implementationStatus = 'dismissed';
    }
  }

  if (nextImplementationStatus) {
    if (
      (nextImplementationStatus === 'in_progress' ||
        nextImplementationStatus === 'implemented' ||
        nextImplementationStatus === 'verified') &&
      updated.approvalStatus !== 'approved'
    ) {
      return {
        ok: false,
        status: 409,
        errorCode: 'APPROVAL_REQUIRED',
        message: 'Recommendation must be explicitly approved before implementation transitions.',
      };
    }
    updated.implementationStatus = nextImplementationStatus;
  }

  return { ok: true, updated };
}
