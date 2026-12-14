import { screenRecommendationCompliance } from '../recommendations';
import type { SeoAdminRole, SeoRolePermissions } from '../types';
import type {
  ExternalReviewActionRecord,
  ExternalReviewActionState,
} from './types';

export const ALLOWED_EXTERNAL_ACTION_TRANSITIONS: Record<
  ExternalReviewActionState,
  readonly ExternalReviewActionState[]
> = {
  detected: ['unverified', 'verified', 'rejected'],
  unverified: ['verified', 'review_required', 'rejected'],
  verified: ['review_required', 'correction_recommended', 'monitoring', 'rejected'],
  review_required: ['correction_recommended', 'awaiting_approval', 'rejected'],
  correction_recommended: ['awaiting_approval', 'rejected'],
  awaiting_approval: ['approved', 'rejected', 'review_required'],
  approved: ['action_completed', 'monitoring', 'rejected'],
  rejected: ['detected'],
  action_completed: ['monitoring'],
  monitoring: ['correction_recommended', 'detected'],
};

const FORBIDDEN_EXTERNAL_TACTICS = [
  /fake\s+review/i,
  /buy\s+(?:reviews|links|backlinks|followers)/i,
  /paid\s+(?:links|backlinks|reviews)/i,
  /automated\s+(?:directory\s+edit|submission\s+bot|review)/i,
  /pbn|link\s+exchange|link\s+farm/i,
  /unsolicited\s+bulk\s+outreach/i,
  /claim\s+branch\s+office\s+(?:in\s+)?(?:pune|nashik|nandurbar)/i,
];

export function screenExternalActionEthics(instruction: string): {
  allowed: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];
  const baseCompliance = screenRecommendationCompliance(instruction);
  if (baseCompliance.status === 'blocked') {
    reasons.push(...baseCompliance.reasons);
  }
  for (const rx of FORBIDDEN_EXTERNAL_TACTICS) {
    if (rx.test(instruction)) {
      reasons.push(`Prohibited off-site reputation/link tactic detected: ${rx.source}`);
    }
  }
  return {
    allowed: reasons.length === 0,
    reasons,
  };
}

const OWNER_ONLY_EXTERNAL_ACTION_STATES = new Set<ExternalReviewActionState>([
  'approved',
  'action_completed',
]);

function matchesExternalActionActor(
  actorId: string,
  actorEmail: string | undefined,
  candidate: unknown
): boolean {
  if (typeof candidate !== 'string') return false;
  const trimmed = candidate.trim();
  if (!trimmed || trimmed === 'system-authority-engine') return false;
  if (trimmed === actorId) return true;
  if (actorEmail && trimmed.toLowerCase() === actorEmail.trim().toLowerCase()) return true;
  return false;
}

export function buildScreenedExternalReviewAction(input: {
  actionCode: string;
  actionType: ExternalReviewActionRecord['actionType'];
  platformOrUrl: string;
  proposedInstruction: string;
  beforeValue?: string;
  afterValue?: string;
  evidence?: Record<string, unknown>;
  proposedByUserId?: string;
  proposedByEmail?: string;
}): ExternalReviewActionRecord {
  const ethics = screenExternalActionEthics(input.proposedInstruction);
  const nowIso = new Date().toISOString();
  const complianceStatus = ethics.allowed ? 'compliant' : 'blocked';
  const workflowState: ExternalReviewActionState = ethics.allowed
    ? 'awaiting_approval'
    : 'review_required';
  const mergedEvidence: Record<string, unknown> = {
    ...(input.evidence ?? { platformOrUrl: input.platformOrUrl.trim() }),
    ...(input.proposedByUserId ? { proposedByUserId: input.proposedByUserId } : {}),
    ...(input.proposedByEmail ? { proposedByEmail: input.proposedByEmail } : {}),
  };

  return {
    actionCode: input.actionCode,
    actionType: input.actionType,
    platformOrUrl: input.platformOrUrl.trim(),
    proposedInstruction: input.proposedInstruction.trim(),
    beforeValue: input.beforeValue ?? 'Unverified external listing state',
    afterValue: input.afterValue ?? input.proposedInstruction.trim(),
    evidence: mergedEvidence,
    complianceStatus,
    workflowState,
    complianceNotes: ethics.allowed
      ? 'Passed ethical & Bar Council compliance gate; requires human owner approval prior to manual off-site execution.'
      : `Blocked by ethical/compliance policy: ${ethics.reasons.join('; ')}`,
    reviewerId: null,
    approvedAt: null,
    actionHistory: [
      {
        workflowState,
        changedBy: input.proposedByUserId ?? 'system-authority-engine',
        changedAt: nowIso,
        note: `Screened (${complianceStatus}).`,
      },
    ],
  };
}

export function transitionExternalReviewAction(params: {
  action: ExternalReviewActionRecord;
  targetState: ExternalReviewActionState;
  permissions: SeoRolePermissions;
  reviewerId?: string;
  actorRole?: SeoAdminRole;
  actorEmail?: string;
  note?: string;
  nowIso?: string;
}):
  | { ok: true; action: ExternalReviewActionRecord }
  | { ok: false; errorCode: string; message: string } {
  const {
    action,
    targetState,
    permissions,
    reviewerId = 'authorized-reviewer',
    actorRole,
    actorEmail,
    note,
    nowIso = new Date().toISOString(),
  } = params;

  const isOwner = actorRole ? actorRole === 'owner' : permissions.canManageAdminUsers;

  if (!permissions.canApproveChanges) {
    return {
      ok: false,
      errorCode: 'FORBIDDEN_ROLE',
      message: 'External review actions require reviewer or owner approval authority.',
    };
  }

  const allowedNext = ALLOWED_EXTERNAL_ACTION_TRANSITIONS[action.workflowState];
  if (!allowedNext.includes(targetState)) {
    return {
      ok: false,
      errorCode: 'INVALID_STATE_TRANSITION',
      message: `Cannot transition external action from '${action.workflowState}' to '${targetState}'.`,
    };
  }

  if (
    targetState === 'awaiting_approval' ||
    targetState === 'approved' ||
    targetState === 'action_completed' ||
    targetState === 'monitoring'
  ) {
    const ethics = screenExternalActionEthics(action.proposedInstruction);
    if (!ethics.allowed || action.complianceStatus === 'blocked') {
      return {
        ok: false,
        errorCode: 'COMPLIANCE_BLOCKED',
        message: `Compliance gate blocked action: ${ethics.reasons.join('; ') || action.complianceNotes}`,
      };
    }
  }

  if (
    OWNER_ONLY_EXTERNAL_ACTION_STATES.has(targetState) ||
    OWNER_ONLY_EXTERNAL_ACTION_STATES.has(action.workflowState)
  ) {
    if (!isOwner) {
      return {
        ok: false,
        errorCode: 'OWNER_ROLE_REQUIRED',
        message: 'Human firm owner approval is required for authorizing or modifying approved off-site external actions.',
      };
    }
  }

  if (OWNER_ONLY_EXTERNAL_ACTION_STATES.has(targetState)) {
    const evidenceProposerId = action.evidence?.proposedByUserId;
    const evidenceProposerEmail = action.evidence?.proposedByEmail;
    const initialHistoryActor = action.actionHistory[0]?.changedBy;

    if (
      matchesExternalActionActor(reviewerId, actorEmail, evidenceProposerId) ||
      matchesExternalActionActor(reviewerId, actorEmail, evidenceProposerEmail) ||
      matchesExternalActionActor(reviewerId, actorEmail, initialHistoryActor)
    ) {
      return {
        ok: false,
        errorCode: 'SELF_APPROVAL_FORBIDDEN',
        message: 'The user who proposed an external review action cannot self-approve or self-complete it.',
      };
    }
  }

  return {
    ok: true,
    action: {
      ...action,
      workflowState: targetState,
      reviewerId: targetState === 'approved' || targetState === 'rejected' ? reviewerId : action.reviewerId,
      approvedAt: targetState === 'approved' ? nowIso : action.approvedAt,
      actionHistory: [
        ...action.actionHistory,
        {
          workflowState: targetState,
          changedBy: reviewerId,
          changedAt: nowIso,
          note: note ?? `Transitioned ${action.workflowState} -> ${targetState}`,
        },
      ],
    },
  };
}

export function buildBaselineExternalActionsQueue(): ExternalReviewActionRecord[] {
  return [
    buildScreenedExternalReviewAction({
      actionCode: 'EXT-NAP-JUSTDIAL-424306',
      actionType: 'nap_correction',
      platformOrUrl: 'https://www.justdial.com/',
      proposedInstruction:
        'Manually submit owner verification ticket on Justdial to update postal PIN display to verified Pimpalner PIN 424306 (single office in Pimpalner, Tal. Sakri, Dist. Dhule).',
      beforeValue: 'Justdial listing observed 2026-12-03 showing wrong local PIN discrepancy.',
      afterValue: 'Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra 424306 | +91 7887512383',
      evidence: { verifiedPin: '424306', observationDate: '2026-12-03' },
    }),
    buildScreenedExternalReviewAction({
      actionCode: 'EXT-BAR-LISTING-VERIFY',
      actionType: 'bar_listing_submission',
      platformOrUrl: 'https://barcouncilmahgoa.org/',
      proposedInstruction:
        'Manually verify Principal Advocate Adv. Chandan D. Shirsath enrollment details match verified qualifications B.A. LL.B. | D.T.L. | LL.M. without promotional wording.',
      beforeValue: 'Unverified external directory sync status',
      afterValue: 'Adv. Chandan D. Shirsath — B.A. LL.B. | D.T.L. | LL.M.',
      evidence: { qualifications: 'B.A. LL.B. | D.T.L. | LL.M.' },
    }),
  ];
}
