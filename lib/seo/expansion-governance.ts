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

const EXPECTED_DECISION_BY_RELEASE_STATUS: Record<
  ExpansionReleaseStatus,
  ResearchClusterDecision
> = {
  DRAFT_AWAITING_APPROVAL: 'CREATE',
  APPROVED_FOR_AUTHORING: 'CREATE',
  EXPAND_EXISTING_TARGET: 'EXPAND',
  MERGED_INTO_CANONICAL: 'MERGE',
  REJECTED_DO_NOT_CREATE: 'REJECT',
  HOLD_FOR_LEGAL_REVIEW: 'HOLD FOR LEGAL REVIEW',
};

const OWNER_ONLY_EXPANSION_RELEASE_STATUSES = new Set<ExpansionReleaseStatus>([
  'APPROVED_FOR_AUTHORING',
  'EXPAND_EXISTING_TARGET',
  'MERGED_INTO_CANONICAL',
]);

function sameAdminActor(
  actor: Pick<SeoAdminUser, 'id' | 'email'>,
  candidateId?: string | null,
  candidateEmail?: string | null
): boolean {
  if (candidateId && candidateId === actor.id) {
    return true;
  }
  if (
    candidateEmail &&
    candidateEmail.trim().toLowerCase() === actor.email.trim().toLowerCase()
  ) {
    return true;
  }
  return false;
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
      message: 'Only reviewer, admin, or owner roles may approve, hold, or reject expansion opportunities.',
    };
  }

  const expectedDecision = EXPECTED_DECISION_BY_RELEASE_STATUS[targetReleaseStatus];
  if (expectedDecision !== targetDecision) {
    return {
      ok: false,
      status: 400,
      errorCode: 'VALIDATION_ERROR',
      message: `Release status '${targetReleaseStatus}' requires targetDecision '${expectedDecision}'.`,
    };
  }

  if (
    OWNER_ONLY_EXPANSION_RELEASE_STATUSES.has(targetReleaseStatus) &&
    actorUser.role !== 'owner'
  ) {
    return {
      ok: false,
      status: 403,
      errorCode: 'OWNER_ROLE_REQUIRED',
      message: `Only the firm owner may authorize '${targetReleaseStatus}' expansion transitions.`,
    };
  }

  if (
    OWNER_ONLY_EXPANSION_RELEASE_STATUSES.has(targetReleaseStatus) &&
    currentRecord &&
    (currentRecord.releaseStatus === 'DRAFT_AWAITING_APPROVAL' ||
      currentRecord.releaseStatus === 'HOLD_FOR_LEGAL_REVIEW')
  ) {
    const priorPendingEntry =
      currentRecord.approvalHistory.find(
        (entry) =>
          entry.newReleaseStatus === 'DRAFT_AWAITING_APPROVAL' ||
          entry.newReleaseStatus === 'HOLD_FOR_LEGAL_REVIEW'
      ) ?? null;

    if (
      priorPendingEntry
        ? sameAdminActor(actorUser, priorPendingEntry.actorUserId, priorPendingEntry.actorEmail)
        : sameAdminActor(actorUser, currentRecord.reviewedByUserId, currentRecord.reviewedByEmail)
    ) {
      return {
        ok: false,
        status: 409,
        errorCode: 'SELF_APPROVAL_FORBIDDEN',
        message:
          'A user who submitted a pending draft or hold review entry cannot self-approve final owner authorization.',
      };
    }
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

export const MULTI_STAGE_APPROVAL_STAGES = [
  'editorial_review',
  'legal_review',
  'seo_technical_review',
  'owner_review',
  'final_publication_authorization',
] as const;

export type MultiStageApprovalStage = (typeof MULTI_STAGE_APPROVAL_STAGES)[number];
export type MultiStageDecision = 'approved' | 'rejected' | 'revision_requested';

export interface MultiStageReviewEntry {
  stage: MultiStageApprovalStage;
  decision: MultiStageDecision;
  reviewerUserId: string;
  reviewerEmail: string;
  reviewerRole: SeoAdminUser['role'];
  versionReviewed: string;
  comments: string;
  rejectionOrRevisionReason: string | null;
  decidedAt: string;
  requestId: string;
}

export interface MultiStageWorkflowState {
  targetId: string;
  versionReviewed: string;
  indexableAllowed: boolean;
  stageStates: Partial<Record<MultiStageApprovalStage, MultiStageReviewEntry>>;
  auditTrail: MultiStageReviewEntry[];
}

export function applyMultiStageApprovalStep(params: {
  workflow?: MultiStageWorkflowState;
  targetId: string;
  stage: MultiStageApprovalStage;
  decision: MultiStageDecision;
  actorUser: SeoAdminUser;
  actorPermissions: SeoRolePermissions;
  complianceStatus: 'compliant' | 'blocked_compliance' | 'pending_scope_review';
  versionReviewed: string;
  comments: string;
  rejectionOrRevisionReason?: string;
  requestId: string;
  nowIso?: string;
}):
  | { ok: true; state: MultiStageWorkflowState; entry: MultiStageReviewEntry }
  | { ok: false; status: number; errorCode: string; message: string } {
  const { actorUser, actorPermissions, stage, decision, complianceStatus } = params;

  if (!actorUser.active || !actorPermissions.canApproveChanges) {
    return {
      ok: false,
      status: 403,
      errorCode: 'INSUFFICIENT_ROLE',
      message: 'User lacks approval permission.',
    };
  }

  if (
    (stage === 'owner_review' || stage === 'final_publication_authorization') &&
    actorUser.role !== 'owner'
  ) {
    return {
      ok: false,
      status: 403,
      errorCode: 'OWNER_ROLE_REQUIRED',
      message: `Stage '${stage}' requires strict owner role authorization.`,
    };
  }

  if (
    decision === 'approved' &&
    complianceStatus === 'blocked_compliance' &&
    (stage === 'legal_review' || stage === 'final_publication_authorization')
  ) {
    return {
      ok: false,
      status: 409,
      errorCode: 'COMPLIANCE_BLOCKED',
      message: 'Blocked Bar Council compliance item cannot receive legal or final publication approval.',
    };
  }

  const trimmedComments = params.comments.trim();
  if (trimmedComments.length < 8) {
    return {
      ok: false,
      status: 400,
      errorCode: 'VALIDATION_ERROR',
      message: 'Comments must be at least 8 characters.',
    };
  }

  const trimmedReason = params.rejectionOrRevisionReason?.trim() || null;
  if ((decision === 'rejected' || decision === 'revision_requested') && !trimmedReason) {
    return {
      ok: false,
      status: 400,
      errorCode: 'REASON_REQUIRED',
      message: 'Rejection or revision reason is mandatory when declining approval.',
    };
  }

  const prevStages = { ...(params.workflow?.stageStates ?? {}) };
  if (
    (stage === 'owner_review' || stage === 'final_publication_authorization') &&
    prevStages.legal_review?.decision === 'approved' &&
    (prevStages.legal_review.reviewerUserId === actorUser.id ||
      prevStages.legal_review.reviewerEmail.toLowerCase() === actorUser.email.toLowerCase())
  ) {
    return {
      ok: false,
      status: 409,
      errorCode: 'SELF_APPROVAL_FORBIDDEN',
      message: 'The same user who recorded legal review cannot self-approve owner or publication stages.',
    };
  }

  if (stage === 'final_publication_authorization' && decision === 'approved') {
    const priorStages: MultiStageApprovalStage[] = [
      'editorial_review',
      'legal_review',
      'seo_technical_review',
      'owner_review',
    ];
    const incomplete = priorStages.filter((s) => prevStages[s]?.decision !== 'approved');
    if (incomplete.length > 0) {
      return {
        ok: false,
        status: 409,
        errorCode: 'PRIOR_STAGES_INCOMPLETE',
        message: `Cannot issue final publication authorization; incomplete stages: ${incomplete.join(', ')}.`,
      };
    }
  }

  const entry: MultiStageReviewEntry = {
    stage,
    decision,
    reviewerUserId: actorUser.id,
    reviewerEmail: actorUser.email,
    reviewerRole: actorUser.role,
    versionReviewed: params.versionReviewed,
    comments: trimmedComments,
    rejectionOrRevisionReason: trimmedReason,
    decidedAt: params.nowIso ?? new Date().toISOString(),
    requestId: params.requestId,
  };

  prevStages[stage] = entry;
  const allApproved = MULTI_STAGE_APPROVAL_STAGES.every(
    (s) => prevStages[s]?.decision === 'approved'
  );

  return {
    ok: true,
    entry,
    state: {
      targetId: params.targetId,
      versionReviewed: params.versionReviewed,
      indexableAllowed: allApproved && complianceStatus === 'compliant',
      stageStates: prevStages,
      auditTrail: [entry, ...(params.workflow?.auditTrail ?? [])],
    },
  };
}

export const BILINGUAL_DRAFT_APPROVAL_STATES = [
  'DRAFT',
  'READY_FOR_ADVOCATE_REVIEW',
  'ADVOCATE_REVIEW_IN_PROGRESS',
  'ADVOCATE_CHANGES_REQUIRED',
  'ADVOCATE_APPROVED',
  'OWNER_REVIEW_PENDING',
  'OWNER_CHANGES_REQUIRED',
  'OWNER_APPROVED',
  'READY_FOR_PUBLICATION',
  'PUBLISHED',
  'REJECTED',
] as const;

export type BilingualDraftApprovalState = (typeof BILINGUAL_DRAFT_APPROVAL_STATES)[number];

export interface BilingualPublicationPreconditions {
  advocateApproved: boolean;
  ownerApproved: boolean;
  legalContentValidated: boolean;
  bilingualParityValidated: boolean;
  canonicalHreflangValidated: boolean;
  indexabilityValidated: boolean;
  sitemapInclusionValidated: boolean;
}

export interface BilingualWorkflowSignOffRecord {
  reviewerUserId: string;
  reviewerEmail: string;
  reviewerRole: SeoAdminUser['role'];
  versionReviewed: string;
  contentHashReviewed: string;
  comments: string;
  decidedAt: string;
  requestId: string;
}

export interface BilingualDraftRevisionEntry {
  fromState: BilingualDraftApprovalState;
  toState: BilingualDraftApprovalState;
  workflowVersionAfter: number;
  actorUserId: string;
  actorEmail: string;
  actorRole: SeoAdminUser['role'];
  versionReviewed: string;
  contentHashReviewed: string;
  comments: string;
  changesRequested: string[];
  decidedAt: string;
  requestId: string;
}

export interface BilingualDraftApprovalWorkflowState {
  targetId: string;
  currentState: BilingualDraftApprovalState;
  workflowVersion: number;
  versionReviewed: string;
  contentHash: string;
  authorUserId: string;
  isPublicIndexable: boolean;
  inSitemap: boolean;
  advocateApproval: BilingualWorkflowSignOffRecord | null;
  ownerApproval: BilingualWorkflowSignOffRecord | null;
  changesRequestedLog: string[];
  revisionHistory: BilingualDraftRevisionEntry[];
  processedRequestIds: string[];
}

export const ALLOWED_BILINGUAL_DRAFT_TRANSITIONS: Record<
  BilingualDraftApprovalState,
  readonly BilingualDraftApprovalState[]
> = {
  DRAFT: ['READY_FOR_ADVOCATE_REVIEW', 'REJECTED'],
  READY_FOR_ADVOCATE_REVIEW: ['ADVOCATE_REVIEW_IN_PROGRESS', 'REJECTED'],
  ADVOCATE_REVIEW_IN_PROGRESS: ['ADVOCATE_CHANGES_REQUIRED', 'ADVOCATE_APPROVED', 'REJECTED'],
  ADVOCATE_CHANGES_REQUIRED: ['READY_FOR_ADVOCATE_REVIEW', 'DRAFT', 'REJECTED'],
  ADVOCATE_APPROVED: ['OWNER_REVIEW_PENDING', 'REJECTED'],
  OWNER_REVIEW_PENDING: ['OWNER_CHANGES_REQUIRED', 'OWNER_APPROVED', 'REJECTED'],
  OWNER_CHANGES_REQUIRED: ['READY_FOR_ADVOCATE_REVIEW', 'DRAFT', 'REJECTED'],
  OWNER_APPROVED: ['READY_FOR_PUBLICATION', 'OWNER_CHANGES_REQUIRED', 'REJECTED'],
  READY_FOR_PUBLICATION: ['PUBLISHED', 'OWNER_CHANGES_REQUIRED', 'REJECTED'],
  PUBLISHED: ['DRAFT'],
  REJECTED: ['DRAFT'],
};

const ADVOCATE_STAGE_TARGETS = new Set<BilingualDraftApprovalState>([
  'ADVOCATE_REVIEW_IN_PROGRESS',
  'ADVOCATE_CHANGES_REQUIRED',
  'ADVOCATE_APPROVED',
]);

const OWNER_STAGE_TARGETS = new Set<BilingualDraftApprovalState>([
  'OWNER_REVIEW_PENDING',
  'OWNER_CHANGES_REQUIRED',
  'OWNER_APPROVED',
  'READY_FOR_PUBLICATION',
  'PUBLISHED',
]);

export const PUBLICATION_LIFECYCLE_STATES = [
  'DRAFT_READY',
  'PUBLICATION_APPROVED',
  'PUBLISHED',
] as const;

export type PublicationLifecycleState = (typeof PUBLICATION_LIFECYCLE_STATES)[number];

export interface DraftLifecycleResolution {
  lifecycleState: PublicationLifecycleState;
  indexable: boolean;
  inSitemap: boolean;
  publiclyPromoted: boolean;
  blockingReasons: string[];
}

export function resolveDraftLifecycleState(
  workflow: BilingualDraftApprovalWorkflowState,
  preconditions: BilingualPublicationPreconditions
): DraftLifecycleResolution {
  const precheck = checkBilingualPublicationPreconditions(preconditions);
  const hasAdvocateSignOff = Boolean(workflow.advocateApproval);
  const hasOwnerSignOff = Boolean(workflow.ownerApproval);
  const blockingReasons: string[] = [];

  if (!hasAdvocateSignOff) blockingReasons.push('Missing Advocate legal approval');
  if (!hasOwnerSignOff) blockingReasons.push('Missing Owner approval');
  if (!precheck.satisfied) {
    blockingReasons.push(`Missing preconditions: ${precheck.missing.join(', ')}`);
  }

  if (
    workflow.currentState === 'PUBLISHED' &&
    hasAdvocateSignOff &&
    hasOwnerSignOff &&
    precheck.satisfied &&
    workflow.isPublicIndexable &&
    workflow.inSitemap
  ) {
    return {
      lifecycleState: 'PUBLISHED',
      indexable: true,
      inSitemap: true,
      publiclyPromoted: true,
      blockingReasons: [],
    };
  }

  if (
    (workflow.currentState === 'OWNER_APPROVED' || workflow.currentState === 'READY_FOR_PUBLICATION') &&
    hasAdvocateSignOff &&
    hasOwnerSignOff &&
    precheck.satisfied
  ) {
    return {
      lifecycleState: 'PUBLICATION_APPROVED',
      indexable: false,
      inSitemap: false,
      publiclyPromoted: false,
      blockingReasons,
    };
  }

  return {
    lifecycleState: 'DRAFT_READY',
    indexable: false,
    inSitemap: false,
    publiclyPromoted: false,
    blockingReasons,
  };
}

export function checkBilingualPublicationPreconditions(
  preconditions: BilingualPublicationPreconditions
): { satisfied: boolean; missing: string[] } {
  const missing: string[] = [];
  if (!preconditions.advocateApproved) missing.push('advocateApproved');
  if (!preconditions.ownerApproved) missing.push('ownerApproved');
  if (!preconditions.legalContentValidated) missing.push('legalContentValidated');
  if (!preconditions.bilingualParityValidated) missing.push('bilingualParityValidated');
  if (!preconditions.canonicalHreflangValidated) missing.push('canonicalHreflangValidated');
  if (!preconditions.indexabilityValidated) missing.push('indexabilityValidated');
  if (!preconditions.sitemapInclusionValidated) missing.push('sitemapInclusionValidated');
  return { satisfied: missing.length === 0, missing };
}

export function computeBilingualContentRevisionHash(payload: unknown): string {
  return `sha256-${createHash('sha256').update(JSON.stringify(payload), 'utf8').digest('hex')}`;
}

export function createInitialBilingualDraftWorkflow(params: {
  targetId: string;
  versionReviewed: string;
  contentHash?: string;
  authorUserId: string;
}): BilingualDraftApprovalWorkflowState {
  return {
    targetId: params.targetId,
    currentState: 'DRAFT',
    workflowVersion: 1,
    versionReviewed: params.versionReviewed,
    contentHash: params.contentHash ?? 'sha256-unspecified',
    authorUserId: params.authorUserId,
    isPublicIndexable: false,
    inSitemap: false,
    advocateApproval: null,
    ownerApproval: null,
    changesRequestedLog: [],
    revisionHistory: [],
    processedRequestIds: [],
  };
}

export function transitionBilingualDraftWorkflow(params: {
  workflow: BilingualDraftApprovalWorkflowState;
  targetState: BilingualDraftApprovalState;
  actorUser: SeoAdminUser;
  actorPermissions: SeoRolePermissions;
  versionReviewed: string;
  currentContentHash?: string;
  expectedWorkflowVersion?: number;
  unresolvedFindingIds?: string[];
  comments: string;
  changesRequested?: string[];
  preconditions?: BilingualPublicationPreconditions;
  explicitConfirmation?: boolean;
  requestId: string;
  nowIso?: string;
}):
  | { ok: true; state: BilingualDraftApprovalWorkflowState; entry: BilingualDraftRevisionEntry }
  | { ok: false; status: number; errorCode: string; message: string } {
  const { workflow, targetState, actorUser, actorPermissions, versionReviewed, requestId } = params;

  if (!actorUser.active || !actorPermissions.canApproveChanges) {
    return {
      ok: false,
      status: 403,
      errorCode: 'INSUFFICIENT_ROLE',
      message: 'Active authorized approver or reviewer role required for workflow transition.',
    };
  }

  if (workflow.processedRequestIds.includes(requestId)) {
    return {
      ok: false,
      status: 409,
      errorCode: 'REPLAYED_REQUEST',
      message: `Duplicate approval requestId '${requestId}' rejected by replay protection.`,
    };
  }

  if (
    params.expectedWorkflowVersion !== undefined &&
    params.expectedWorkflowVersion !== workflow.workflowVersion
  ) {
    return {
      ok: false,
      status: 409,
      errorCode: 'CONCURRENT_MODIFICATION',
      message: `Expected workflowVersion ${params.expectedWorkflowVersion}, but current version is ${workflow.workflowVersion}.`,
    };
  }

  const effectiveHash = params.currentContentHash ?? workflow.contentHash;
  const contentHashChanged = effectiveHash !== workflow.contentHash;

  const allowedNext = ALLOWED_BILINGUAL_DRAFT_TRANSITIONS[workflow.currentState];
  if (!allowedNext.includes(targetState)) {
    return {
      ok: false,
      status: 409,
      errorCode: 'INVALID_STATE_TRANSITION',
      message: `Cannot transition bilingual draft from '${workflow.currentState}' directly to '${targetState}'.`,
    };
  }

  if (ADVOCATE_STAGE_TARGETS.has(targetState)) {
    if (actorUser.role === 'owner' && actorUser.id === workflow.authorUserId) {
      return {
        ok: false,
        status: 409,
        errorCode: 'SELF_APPROVAL_FORBIDDEN',
        message: 'Author cannot self-review their own draft in advocate review stage.',
      };
    }
    if (actorUser.id === workflow.authorUserId && targetState === 'ADVOCATE_APPROVED') {
      return {
        ok: false,
        status: 409,
        errorCode: 'SELF_APPROVAL_FORBIDDEN',
        message: 'Draft author cannot approve their own content as advocate reviewer.',
      };
    }
    if (contentHashChanged && targetState === 'ADVOCATE_APPROVED') {
      return {
        ok: false,
        status: 409,
        errorCode: 'STALE_CONTENT_REVISION',
        message: 'Draft content changed while in advocate review; return to READY_FOR_ADVOCATE_REVIEW with updated hash before approving.',
      };
    }
  }

  if (OWNER_STAGE_TARGETS.has(targetState)) {
    if (actorUser.role !== 'owner') {
      return {
        ok: false,
        status: 403,
        errorCode: 'OWNER_ROLE_REQUIRED',
        message: `State '${targetState}' strictly requires owner role authorization.`,
      };
    }
    if (
      workflow.advocateApproval &&
      (workflow.advocateApproval.reviewerUserId === actorUser.id ||
        workflow.advocateApproval.reviewerEmail.toLowerCase() === actorUser.email.toLowerCase())
    ) {
      return {
        ok: false,
        status: 409,
        errorCode: 'SELF_APPROVAL_FORBIDDEN',
        message: 'Owner approval must be separate from advocate legal approval; self-approval is blocked.',
      };
    }
    if (
      (targetState === 'OWNER_APPROVED' ||
        targetState === 'READY_FOR_PUBLICATION' ||
        targetState === 'PUBLISHED') &&
      workflow.advocateApproval &&
      workflow.advocateApproval.contentHashReviewed !== effectiveHash
    ) {
      return {
        ok: false,
        status: 409,
        errorCode: 'STALE_CONTENT_REVISION',
        message: 'Advocate approval references an outdated content hash; re-review current content revision first.',
      };
    }
  }

  const trimmedComments = params.comments.trim();
  if (trimmedComments.length < 8) {
    return {
      ok: false,
      status: 400,
      errorCode: 'VALIDATION_ERROR',
      message: 'Comments must contain at least 8 characters documenting the review rationale.',
    };
  }

  const cleanChanges = (params.changesRequested ?? []).map((s) => s.trim()).filter(Boolean);
  if (
    (targetState === 'ADVOCATE_CHANGES_REQUIRED' ||
      targetState === 'OWNER_CHANGES_REQUIRED' ||
      targetState === 'REJECTED') &&
    cleanChanges.length === 0
  ) {
    return {
      ok: false,
      status: 400,
      errorCode: 'CHANGES_OR_REASON_REQUIRED',
      message: `Transition to '${targetState}' requires explicit changes requested or rejection reason.`,
    };
  }

  let nextAdvocateApproval = workflow.advocateApproval;
  let nextOwnerApproval = workflow.ownerApproval;
  const decidedAt = params.nowIso ?? new Date().toISOString();

  // Clear downstream sign-offs whenever revision or return to draft occurs
  if (
    targetState === 'DRAFT' ||
    targetState === 'READY_FOR_ADVOCATE_REVIEW' ||
    targetState === 'ADVOCATE_CHANGES_REQUIRED' ||
    targetState === 'REJECTED'
  ) {
    nextAdvocateApproval = null;
    nextOwnerApproval = null;
  } else if (targetState === 'OWNER_CHANGES_REQUIRED') {
    nextOwnerApproval = null;
  } else if (targetState === 'ADVOCATE_APPROVED') {
    nextAdvocateApproval = {
      reviewerUserId: actorUser.id,
      reviewerEmail: actorUser.email,
      reviewerRole: actorUser.role,
      versionReviewed,
      contentHashReviewed: effectiveHash,
      comments: trimmedComments,
      decidedAt,
      requestId,
    };
  } else if (targetState === 'OWNER_APPROVED') {
    if (!nextAdvocateApproval) {
      return {
        ok: false,
        status: 409,
        errorCode: 'ADVOCATE_APPROVAL_REQUIRED',
        message: 'Separate advocate approval is required before owner approval.',
      };
    }
    nextOwnerApproval = {
      reviewerUserId: actorUser.id,
      reviewerEmail: actorUser.email,
      reviewerRole: actorUser.role,
      versionReviewed,
      contentHashReviewed: effectiveHash,
      comments: trimmedComments,
      decidedAt,
      requestId,
    };
  }

  if (targetState === 'READY_FOR_PUBLICATION' || targetState === 'PUBLISHED') {
    if (params.explicitConfirmation !== true) {
      return {
        ok: false,
        status: 400,
        errorCode: 'EXPLICIT_CONFIRMATION_REQUIRED',
        message: `Transition to '${targetState}' requires explicitConfirmation=true.`,
      };
    }
    if (!nextAdvocateApproval || !nextOwnerApproval) {
      return {
        ok: false,
        status: 409,
        errorCode: 'DUAL_APPROVAL_REQUIRED',
        message: 'Separate recorded advocate approval and owner approval are mandatory before publication.',
      };
    }
    if (
      nextAdvocateApproval.contentHashReviewed !== effectiveHash ||
      nextOwnerApproval.contentHashReviewed !== effectiveHash
    ) {
      return {
        ok: false,
        status: 409,
        errorCode: 'STALE_CONTENT_REVISION',
        message: 'Advocate or Owner sign-off does not match the current content hash.',
      };
    }
    if (params.unresolvedFindingIds && params.unresolvedFindingIds.length > 0) {
      return {
        ok: false,
        status: 409,
        errorCode: 'UNRESOLVED_LEGAL_FINDINGS',
        message: `Cannot advance to '${targetState}'; unresolved findings remain: ${params.unresolvedFindingIds.join(', ')}.`,
      };
    }
    const evaluatedPreconditions: BilingualPublicationPreconditions = {
      ...(params.preconditions ?? {
        advocateApproved: false,
        ownerApproved: false,
        legalContentValidated: false,
        bilingualParityValidated: false,
        canonicalHreflangValidated: false,
        indexabilityValidated: false,
        sitemapInclusionValidated: false,
      }),
      advocateApproved: Boolean(nextAdvocateApproval) && Boolean(params.preconditions?.advocateApproved),
      ownerApproved: Boolean(nextOwnerApproval) && Boolean(params.preconditions?.ownerApproved),
    };
    const gateCheck = checkBilingualPublicationPreconditions(evaluatedPreconditions);
    if (!gateCheck.satisfied) {
      return {
        ok: false,
        status: 409,
        errorCode: 'PUBLICATION_PRECONDITIONS_INCOMPLETE',
        message: `Cannot advance to '${targetState}'; missing preconditions: ${gateCheck.missing.join(', ')}.`,
      };
    }
  }

  const nextVersion = workflow.workflowVersion + 1;
  const entry: BilingualDraftRevisionEntry = {
    fromState: workflow.currentState,
    toState: targetState,
    workflowVersionAfter: nextVersion,
    actorUserId: actorUser.id,
    actorEmail: actorUser.email,
    actorRole: actorUser.role,
    versionReviewed,
    contentHashReviewed: effectiveHash,
    comments: trimmedComments,
    changesRequested: cleanChanges,
    decidedAt,
    requestId,
  };

  const isPublished = targetState === 'PUBLISHED';

  return {
    ok: true,
    entry,
    state: {
      targetId: workflow.targetId,
      currentState: targetState,
      workflowVersion: nextVersion,
      versionReviewed,
      contentHash: effectiveHash,
      authorUserId: workflow.authorUserId,
      isPublicIndexable: isPublished,
      inSitemap: isPublished,
      advocateApproval: nextAdvocateApproval,
      ownerApproval: nextOwnerApproval,
      changesRequestedLog: [...cleanChanges, ...workflow.changesRequestedLog],
      revisionHistory: [entry, ...workflow.revisionHistory],
      processedRequestIds: [requestId, ...workflow.processedRequestIds].slice(0, 100),
    },
  };
}

export type LegalFindingDecision = 'PENDING' | 'APPROVED' | 'REJECTED' | 'REVISION_REQUIRED';

export type LegalFindingRemediationStatus =
  | 'OPEN_FOR_ADVOCATE_REVIEW'
  | 'APPROVED_PENDING_OWNER'
  | 'OWNER_APPROVED_READY_FOR_REMEDIATION'
  | 'REMEDIATION_APPLIED'
  | 'REVISION_REQUIRED'
  | 'REJECTED';

export interface LegalFindingAdjudicationHistoryEntry {
  actorUserId: string;
  actorEmail: string;
  actorRole: SeoAdminUser['role'];
  reviewLane: 'advocate' | 'owner';
  previousDecision: LegalFindingDecision;
  newDecision: LegalFindingDecision;
  contentHashReviewed: string;
  approvedWordingEn: string | null;
  approvedWordingMr: string | null;
  decisionReason: string;
  decidedAt: string;
  requestId: string;
}

export interface LegalFindingAdjudicationRecord {
  findingId: string;
  targetId: string;
  category: string;
  severity: string;
  affectedSectionsEn: string;
  affectedSectionsMr: string;
  statutorySource: string;
  sourceVerificationStatus: string;
  existingWording: string;
  proposedWording: string;
  contentHashReviewed: string;
  adjudicationVersion: number;
  advocateDecision: LegalFindingDecision;
  advocateReviewerUserId: string | null;
  advocateReviewerEmail: string | null;
  advocateDecidedAt: string | null;
  approvedWordingEn: string | null;
  approvedWordingMr: string | null;
  advocateRationale: string | null;
  ownerDecision: LegalFindingDecision;
  ownerReviewerUserId: string | null;
  ownerReviewerEmail: string | null;
  ownerDecidedAt: string | null;
  ownerRationale: string | null;
  finalRemediationStatus: LegalFindingRemediationStatus;
  processedRequestIds: string[];
  history: LegalFindingAdjudicationHistoryEntry[];
}

export function adjudicateLegalFinding(params: {
  record: LegalFindingAdjudicationRecord;
  reviewLane: 'advocate' | 'owner';
  decision: Exclude<LegalFindingDecision, 'PENDING'>;
  actorUser: SeoAdminUser;
  actorPermissions: SeoRolePermissions;
  authorUserId?: string;
  reviewedContentHash: string;
  currentContentHash: string;
  expectedAdjudicationVersion?: number;
  approvedWordingEn?: string;
  approvedWordingMr?: string;
  decisionReason: string;
  requestId: string;
  nowIso?: string;
}):
  | {
      ok: true;
      record: LegalFindingAdjudicationRecord;
      historyEntry: LegalFindingAdjudicationHistoryEntry;
    }
  | { ok: false; status: number; errorCode: string; message: string } {
  const { record, reviewLane, decision, actorUser, actorPermissions, requestId } = params;

  if (!actorUser.active || !actorPermissions.canApproveChanges) {
    return {
      ok: false,
      status: 403,
      errorCode: 'INSUFFICIENT_ROLE',
      message: 'Active reviewer or owner approval permission required to adjudicate findings.',
    };
  }

  if (record.processedRequestIds.includes(requestId)) {
    return {
      ok: false,
      status: 409,
      errorCode: 'REPLAYED_REQUEST',
      message: `Duplicate adjudication requestId '${requestId}' rejected.`,
    };
  }

  if (
    params.expectedAdjudicationVersion !== undefined &&
    params.expectedAdjudicationVersion !== record.adjudicationVersion
  ) {
    return {
      ok: false,
      status: 409,
      errorCode: 'CONCURRENT_MODIFICATION',
      message: `Expected finding version ${params.expectedAdjudicationVersion}, got ${record.adjudicationVersion}.`,
    };
  }

  if (params.reviewedContentHash !== params.currentContentHash) {
    return {
      ok: false,
      status: 409,
      errorCode: 'STALE_CONTENT_REVISION',
      message: `Content hash mismatch (${params.reviewedContentHash} vs current ${params.currentContentHash}).`,
    };
  }

  const trimmedReason = params.decisionReason.trim();
  if (trimmedReason.length < 8) {
    return {
      ok: false,
      status: 400,
      errorCode: 'VALIDATION_ERROR',
      message: 'Decision reason must be at least 8 characters.',
    };
  }

  if (reviewLane === 'advocate') {
    if (params.authorUserId && actorUser.id === params.authorUserId) {
      return {
        ok: false,
        status: 409,
        errorCode: 'SELF_APPROVAL_FORBIDDEN',
        message: 'Content author cannot self-adjudicate their own finding as advocate.',
      };
    }
    if (
      record.ownerReviewerUserId === actorUser.id ||
      (record.ownerReviewerEmail &&
        record.ownerReviewerEmail.toLowerCase() === actorUser.email.toLowerCase())
    ) {
      return {
        ok: false,
        status: 409,
        errorCode: 'SELF_APPROVAL_FORBIDDEN',
        message: 'Same user cannot hold both advocate and owner adjudication roles.',
      };
    }
  }

  if (reviewLane === 'owner') {
    if (actorUser.role !== 'owner') {
      return {
        ok: false,
        status: 403,
        errorCode: 'OWNER_ROLE_REQUIRED',
        message: 'Owner finding adjudication strictly requires owner role.',
      };
    }
    if (decision === 'APPROVED' && record.advocateDecision !== 'APPROVED') {
      return {
        ok: false,
        status: 409,
        errorCode: 'ADVOCATE_APPROVAL_REQUIRED',
        message: 'Cannot record owner APPROVED before separate advocate APPROVED decision.',
      };
    }
    if (
      record.advocateReviewerUserId === actorUser.id ||
      (record.advocateReviewerEmail &&
        record.advocateReviewerEmail.toLowerCase() === actorUser.email.toLowerCase())
    ) {
      return {
        ok: false,
        status: 409,
        errorCode: 'SELF_APPROVAL_FORBIDDEN',
        message: 'Owner cannot self-approve a finding already adjudicated by the same user as advocate.',
      };
    }
  }

  const cleanWordingEn = params.approvedWordingEn?.trim() || record.approvedWordingEn;
  const cleanWordingMr = params.approvedWordingMr?.trim() || record.approvedWordingMr;
  if (reviewLane === 'advocate' && decision === 'APPROVED' && (!cleanWordingEn || !cleanWordingMr)) {
    return {
      ok: false,
      status: 400,
      errorCode: 'APPROVED_WORDING_REQUIRED',
      message: 'Advocate approval requires exact approved English and Marathi wording.',
    };
  }

  const decidedAt = params.nowIso ?? new Date().toISOString();
  const previousDecision =
    reviewLane === 'advocate' ? record.advocateDecision : record.ownerDecision;

  let nextAdvDecision = record.advocateDecision;
  let nextAdvUserId = record.advocateReviewerUserId;
  let nextAdvEmail = record.advocateReviewerEmail;
  let nextAdvAt = record.advocateDecidedAt;
  let nextAdvRationale = record.advocateRationale;
  let nextOwnDecision = record.ownerDecision;
  let nextOwnUserId = record.ownerReviewerUserId;
  let nextOwnEmail = record.ownerReviewerEmail;
  let nextOwnAt = record.ownerDecidedAt;
  let nextOwnRationale = record.ownerRationale;
  let nextFinalStatus: LegalFindingRemediationStatus = record.finalRemediationStatus;

  if (reviewLane === 'advocate') {
    nextAdvDecision = decision;
    nextAdvUserId = actorUser.id;
    nextAdvEmail = actorUser.email;
    nextAdvAt = decidedAt;
    nextAdvRationale = trimmedReason;
    // Reset downstream owner decision whenever advocate changes adjudication
    nextOwnDecision = 'PENDING';
    nextOwnUserId = null;
    nextOwnEmail = null;
    nextOwnAt = null;
    nextOwnRationale = null;
    nextFinalStatus =
      decision === 'APPROVED'
        ? 'APPROVED_PENDING_OWNER'
        : decision === 'REVISION_REQUIRED'
          ? 'REVISION_REQUIRED'
          : 'REJECTED';
  } else {
    nextOwnDecision = decision;
    nextOwnUserId = actorUser.id;
    nextOwnEmail = actorUser.email;
    nextOwnAt = decidedAt;
    nextOwnRationale = trimmedReason;
    nextFinalStatus =
      decision === 'APPROVED'
        ? 'OWNER_APPROVED_READY_FOR_REMEDIATION'
        : decision === 'REVISION_REQUIRED'
          ? 'REVISION_REQUIRED'
          : 'REJECTED';
  }

  const historyEntry: LegalFindingAdjudicationHistoryEntry = {
    actorUserId: actorUser.id,
    actorEmail: actorUser.email,
    actorRole: actorUser.role,
    reviewLane,
    previousDecision,
    newDecision: decision,
    contentHashReviewed: params.currentContentHash,
    approvedWordingEn: cleanWordingEn,
    approvedWordingMr: cleanWordingMr,
    decisionReason: trimmedReason,
    decidedAt,
    requestId,
  };

  return {
    ok: true,
    historyEntry,
    record: {
      ...record,
      contentHashReviewed: params.currentContentHash,
      adjudicationVersion: record.adjudicationVersion + 1,
      advocateDecision: nextAdvDecision,
      advocateReviewerUserId: nextAdvUserId,
      advocateReviewerEmail: nextAdvEmail,
      advocateDecidedAt: nextAdvAt,
      approvedWordingEn: cleanWordingEn,
      approvedWordingMr: cleanWordingMr,
      advocateRationale: nextAdvRationale,
      ownerDecision: nextOwnDecision,
      ownerReviewerUserId: nextOwnUserId,
      ownerReviewerEmail: nextOwnEmail,
      ownerDecidedAt: nextOwnAt,
      ownerRationale: nextOwnRationale,
      finalRemediationStatus: nextFinalStatus,
      processedRequestIds: [requestId, ...record.processedRequestIds].slice(0, 100),
      history: [historyEntry, ...record.history],
    },
  };
}
