import { screenRecommendationCompliance } from '../recommendations';
import type { SeoRolePermissions } from '../types';
import type {
  ExternalReviewActionRecord,
  ExternalReviewActionState,
} from './types';

export const ALLOWED_EXTERNAL_ACTION_TRANSITIONS: Record<
  ExternalReviewActionState,
  readonly ExternalReviewActionState[]
> = {
  identified: ['compliance_screening', 'compliance_blocked', 'rejected'],
  compliance_screening: ['pending_owner_approval', 'compliance_blocked', 'rejected'],
  compliance_blocked: ['identified', 'closed'],
  pending_owner_approval: ['approved', 'rejected', 'compliance_blocked'],
  approved: ['manual_action_in_progress', 'rejected'],
  rejected: ['closed'],
  manual_action_in_progress: ['submitted_awaiting_external', 'verified_resolved', 'closed'],
  submitted_awaiting_external: ['verified_resolved', 'closed'],
  verified_resolved: ['closed'],
  closed: [],
};

const FORBIDDEN_EXTERNAL_TACTICS = [
  /fake\s+review/i,
  /buy\s+(?:reviews|links|backlinks|followers)/i,
  /paid\s+(?:links|backlinks|reviews)/i,
  /automated\s+(?:directory\s+edit|submission\s+bot|review)/i,
  /pbn|link\s+exchange|link\s+farm/i,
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

export function buildScreenedExternalReviewAction(input: {
  actionCode: string;
  actionType: ExternalReviewActionRecord['actionType'];
  platformOrUrl: string;
  proposedInstruction: string;
}): ExternalReviewActionRecord {
  const ethics = screenExternalActionEthics(input.proposedInstruction);
  return {
    actionCode: input.actionCode,
    actionType: input.actionType,
    platformOrUrl: input.platformOrUrl.trim(),
    proposedInstruction: input.proposedInstruction.trim(),
    workflowState: ethics.allowed ? 'pending_owner_approval' : 'compliance_blocked',
    complianceNotes: ethics.allowed
      ? 'Passed ethical & Bar Council compliance gate; requires human owner approval prior to manual off-site execution.'
      : `Blocked by ethical/compliance policy: ${ethics.reasons.join('; ')}`,
    approvedAt: null,
  };
}

export function transitionExternalReviewAction(params: {
  action: ExternalReviewActionRecord;
  targetState: ExternalReviewActionState;
  permissions: SeoRolePermissions;
  nowIso?: string;
}):
  | { ok: true; action: ExternalReviewActionRecord }
  | { ok: false; errorCode: string; message: string } {
  const { action, targetState, permissions, nowIso = new Date().toISOString() } = params;

  const allowedNext = ALLOWED_EXTERNAL_ACTION_TRANSITIONS[action.workflowState];
  if (!allowedNext.includes(targetState)) {
    return {
      ok: false,
      errorCode: 'INVALID_STATE_TRANSITION',
      message: `Cannot transition external action from '${action.workflowState}' to '${targetState}'.`,
    };
  }

  if (
    targetState === 'pending_owner_approval' ||
    targetState === 'approved' ||
    targetState === 'manual_action_in_progress'
  ) {
    const ethics = screenExternalActionEthics(action.proposedInstruction);
    if (!ethics.allowed) {
      return {
        ok: false,
        errorCode: 'COMPLIANCE_BLOCKED',
        message: `Compliance gate blocked action: ${ethics.reasons.join('; ')}`,
      };
    }
  }

  if (
    targetState === 'approved' ||
    targetState === 'rejected' ||
    targetState === 'manual_action_in_progress' ||
    targetState === 'verified_resolved'
  ) {
    if (!permissions.canApproveChanges) {
      return {
        ok: false,
        errorCode: 'FORBIDDEN_ROLE',
        message: 'External review actions require reviewer/owner approval authority.',
      };
    }
  }

  return {
    ok: true,
    action: {
      ...action,
      workflowState: targetState,
      approvedAt: targetState === 'approved' ? nowIso : action.approvedAt,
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
    }),
    buildScreenedExternalReviewAction({
      actionCode: 'EXT-BAR-LISTING-VERIFY',
      actionType: 'bar_listing_submission',
      platformOrUrl: 'https://barcouncilmahgoa.org/',
      proposedInstruction:
        'Manually verify Principal Advocate Adv. Chandan D. Shirsath enrollment details match verified qualifications B.A. LL.B. | D.T.L. | LL.M. without promotional wording.',
    }),
  ];
}
