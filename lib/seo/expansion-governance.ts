import { createHash } from 'node:crypto';
import rawWorkbook from '@/data/search-research-import.json';
import type { SeoAdminUser, SeoRolePermissions } from '@/lib/seo-intelligence/types';
import type {
  ResearchClusterDecision,
  SearchIntentClusterEvaluation,
} from '@/lib/seo/research-import';

export type ExpansionReleaseStatus =
  | SearchIntentClusterEvaluation['releaseStatus']
  | 'APPROVED_FOR_AUTHORING';

export interface ApprovalPreconditions {
  contentPrepared: boolean;
  legalSourcesVerified: boolean;
  advocateScopeConfirmed: boolean;
  bilingualReviewPassed: boolean;
  cannibalizationCheckPassed: boolean;
  complianceApproved: boolean;
}

export interface ApprovalAuditHistoryEntry {
  actorUserId: string;
  actorEmail: string;
  actorRole: SeoAdminUser['role'];
  previousDecision: ResearchClusterDecision;
  newDecision: ResearchClusterDecision;
  previousReleaseStatus: ExpansionReleaseStatus;
  newReleaseStatus: ExpansionReleaseStatus;
  preconditions: ApprovalPreconditions;
  reviewNotes: string;
  decidedAt: string;
  requestId: string;
}

export interface ExpansionApprovalRecord {
  clusterId: string;
  decision: ResearchClusterDecision;
  releaseStatus: ExpansionReleaseStatus;
  preconditions: ApprovalPreconditions;
  reviewNotes: string;
  reviewedByUserId: string | null;
  reviewedByEmail: string | null;
  reviewedAt: string | null;
  approvalHistory: ApprovalAuditHistoryEntry[];
}

export function computeWorkbookSourceChecksum(): string {
  return createHash('sha256').update(JSON.stringify(rawWorkbook), 'utf8').digest('hex');
}

export function createDefaultApprovalPreconditions(
  cluster: SearchIntentClusterEvaluation
): ApprovalPreconditions {
  return {
    contentPrepared: false,
    legalSourcesVerified: cluster.verifiedLegalSources.length > 0,
    advocateScopeConfirmed: cluster.confirmedPracticeRelevance,
    bilingualReviewPassed: cluster.bilingualReviewStatus === 'en_mr_verified_pair',
    cannibalizationCheckPassed: cluster.semanticOverlapPct < 30,
    complianceApproved: cluster.complianceApprovalStatus === 'compliant_educational',
  };
}

export function allCreatePreconditionsSatisfied(preconditions: ApprovalPreconditions): {
  satisfied: boolean;
  missing: string[];
} {
  const missing: string[] = [];
  if (!preconditions.contentPrepared) missing.push('contentPrepared');
  if (!preconditions.legalSourcesVerified) missing.push('legalSourcesVerified');
  if (!preconditions.advocateScopeConfirmed) missing.push('advocateScopeConfirmed');
  if (!preconditions.bilingualReviewPassed) missing.push('bilingualReviewPassed');
  if (!preconditions.cannibalizationCheckPassed) missing.push('cannibalizationCheckPassed');
  if (!preconditions.complianceApproved) missing.push('complianceApproved');
  return { satisfied: missing.length === 0, missing };
}

export function applyClusterApprovalTransition(params: {
  cluster: SearchIntentClusterEvaluation;
  currentRecord?: ExpansionApprovalRecord;
  actorUser: SeoAdminUser;
  actorPermissions: SeoRolePermissions;
  targetDecision: ResearchClusterDecision;
  targetReleaseStatus: ExpansionReleaseStatus;
  preconditions: ApprovalPreconditions;
  reviewNotes: string;
  requestId: string;
  nowIso?: string;
}):
  | { ok: true; record: ExpansionApprovalRecord; historyEntry: ApprovalAuditHistoryEntry }
  | { ok: false; status: number; errorCode: string; message: string } {
  const {
    cluster,
    currentRecord,
    actorUser,
    actorPermissions,
    targetDecision,
    targetReleaseStatus,
    preconditions,
    reviewNotes,
    requestId,
  } = params;

  if (!actorUser.active || !actorPermissions.canApproveChanges) {
    return {
      ok: false,
      status: 403,
      errorCode: 'INSUFFICIENT_ROLE',
      message: 'Only reviewer, admin, or owner roles may approve or reject expansion opportunities.',
    };
  }

  if (
    cluster.complianceApprovalStatus === 'blocked_compliance' &&
    (targetDecision === 'CREATE' || targetDecision === 'EXPAND' || targetReleaseStatus === 'APPROVED_FOR_AUTHORING')
  ) {
    return {
      ok: false,
      status: 409,
      errorCode: 'COMPLIANCE_BLOCKED',
      message: 'Compliance-blocked or out-of-scope clusters cannot be approved for authoring or expansion.',
    };
  }

  // Enforce strict 6-precondition Stage 6 gate before leaving DRAFT_AWAITING_APPROVAL
  if (targetReleaseStatus === 'APPROVED_FOR_AUTHORING') {
    if (targetDecision !== 'CREATE') {
      return {
        ok: false,
        status: 400,
        errorCode: 'VALIDATION_ERROR',
        message: 'APPROVED_FOR_AUTHORING release status is restricted strictly to CREATE decisions.',
      };
    }

    if (!cluster.confirmedPracticeRelevance) {
      return {
        ok: false,
        status: 409,
        errorCode: 'UNCONFIRMED_PRACTICE_SCOPE',
        message: 'Unconfirmed practice scopes must remain held or rejected and cannot be approved for authoring.',
      };
    }

    const check = allCreatePreconditionsSatisfied(preconditions);
    if (!check.satisfied) {
      return {
        ok: false,
        status: 409,
        errorCode: 'APPROVAL_PRECONDITIONS_INCOMPLETE',
        message: `Cannot approve CREATE draft until all 6 preconditions pass. Missing: ${check.missing.join(', ')}.`,
      };
    }
  }

  const trimmedNotes = reviewNotes.trim();
  if (trimmedNotes.length < 8) {
    return {
      ok: false,
      status: 400,
      errorCode: 'VALIDATION_ERROR',
      message: 'Review notes must be at least 8 characters describing the audit rationale.',
    };
  }

  const decidedAt = params.nowIso ?? new Date().toISOString();
  const previousDecision = currentRecord?.decision ?? cluster.decision;
  const previousReleaseStatus = currentRecord?.releaseStatus ?? cluster.releaseStatus;

  const historyEntry: ApprovalAuditHistoryEntry = {
    actorUserId: actorUser.id,
    actorEmail: actorUser.email,
    actorRole: actorUser.role,
    previousDecision,
    newDecision: targetDecision,
    previousReleaseStatus,
    newReleaseStatus: targetReleaseStatus,
    preconditions,
    reviewNotes: trimmedNotes,
    decidedAt,
    requestId,
  };

  const prevHistory = currentRecord?.approvalHistory ?? [];

  return {
    ok: true,
    historyEntry,
    record: {
      clusterId: cluster.clusterId,
      decision: targetDecision,
      releaseStatus: targetReleaseStatus,
      preconditions,
      reviewNotes: trimmedNotes,
      reviewedByUserId: actorUser.id,
      reviewedByEmail: actorUser.email,
      reviewedAt: decidedAt,
      approvalHistory: [historyEntry, ...prevHistory],
    },
  };
}
