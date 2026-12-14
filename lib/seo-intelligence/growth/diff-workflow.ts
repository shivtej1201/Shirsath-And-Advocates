import { buildCanonicalSeoPageRecords } from '../page-sync';
import { screenRecommendationCompliance } from '../recommendations';
import type { SeoAdminRole, SeoRolePermissions } from '../types';
import { computeGrowthOpportunityScore } from './scorer';
import type {
  GrowthDiffState,
  GrowthRecommendationDiffRecord,
  GrowthTargetField,
  RollbackSnapshotRecord,
} from './types';

export const ALLOWED_DIFF_TRANSITIONS: Record<GrowthDiffState, readonly GrowthDiffState[]> = {
  detected: ['analyzed', 'rejected'],
  analyzed: ['draft_generated', 'rejected'],
  draft_generated: ['compliance_review', 'rejected'],
  compliance_review: ['awaiting_approval', 'rejected'],
  awaiting_approval: ['approved', 'rejected', 'compliance_review'],
  approved: ['scheduled', 'published', 'rejected'],
  rejected: ['detected'],
  scheduled: ['published', 'approved', 'rejected'],
  published: ['verified', 'rolled_back'],
  verified: ['rolled_back'],
  rolled_back: ['detected'],
};

function resolvePairedLocalePath(canonicalPath: string, locale: 'en' | 'mr'): string {
  if (locale === 'mr') {
    if (canonicalPath === '/mr') return '/';
    return canonicalPath.replace(/^\/mr(?=\/|$)/, '') || '/';
  }
  return canonicalPath === '/' ? '/mr' : `/mr${canonicalPath}`;
}

export function buildComplianceScreenedDiff(params: {
  diffCode: string;
  recCode?: string | null;
  canonicalPath: string;
  targetField: GrowthTargetField;
  afterContent: string;
  beforeContentOverride?: string;
  evidence?: Record<string, unknown>;
  proposedBy?: string;
}): GrowthRecommendationDiffRecord {
  const pages = buildCanonicalSeoPageRecords();
  const pageByPath = new Map(pages.map((p) => [p.canonicalPath, p]));
  const page = pageByPath.get(params.canonicalPath) ?? pages[0];
  const pairedPath = resolvePairedLocalePath(page.canonicalPath, page.locale);
  const bilingualParityChecked = pageByPath.has(pairedPath);

  const beforeContent =
    params.beforeContentOverride ??
    (params.targetField === 'meta_title'
      ? page.title
      : params.targetField === 'meta_description'
        ? page.metaDescription
        : page.h1);

  const trimmedAfter = params.afterContent.trim();
  const compliance = screenRecommendationCompliance(`${beforeContent}\n${trimmedAfter}`);
  const breakdown = computeGrowthOpportunityScore({ page });

  const complianceStatus = compliance.status === 'blocked' ? 'blocked' : 'compliant';
  const nowIso = new Date().toISOString();
  const initialState: GrowthDiffState =
    complianceStatus === 'blocked' ? 'compliance_review' : 'awaiting_approval';

  return {
    diffCode: params.diffCode,
    recCode: params.recCode ?? null,
    canonicalPath: page.canonicalPath,
    pairedLocalePath: bilingualParityChecked ? pairedPath : null,
    bilingualParityChecked,
    locale: page.locale,
    targetField: params.targetField,
    beforeContent,
    afterContent: trimmedAfter,
    diffSummary: `Update ${params.targetField} on ${page.canonicalPath} (${beforeContent.length} -> ${trimmedAfter.length} chars)`,
    evidence: params.evidence ?? {
      telemetryMeasured: breakdown.telemetryMeasured,
      bilingualParityChecked,
      pairedLocalePath: pairedPath,
    },
    opportunityScore: breakdown.totalScore,
    scoreBreakdown: breakdown,
    complianceStatus,
    complianceNotes:
      complianceStatus === 'blocked'
        ? `Blocked by Bar Council Rule 36 compliance gate: ${compliance.reasons.join('; ')}`
        : 'Passed automated Bar Council Rule 36 compliance screening; ready for reviewer decision.',
    workflowState: initialState,
    version: 1,
    versionHistory: [
      {
        version: 1,
        workflowState: initialState,
        changedBy: params.proposedBy ?? 'system-growth-engine',
        changedAt: nowIso,
        note: `Initial ${params.targetField} diff created & screened (${complianceStatus}).`,
      },
    ],
    approverId: null,
    approvedAt: null,
    publishedAt: null,
    rolledBackAt: null,
  };
}

const OWNER_ONLY_DIFF_TARGET_STATES = new Set<GrowthDiffState>([
  'scheduled',
  'published',
  'rolled_back',
]);

function matchesDiffActor(
  actorId: string,
  actorEmail: string | undefined,
  candidate: string | null | undefined
): boolean {
  if (!candidate) return false;
  const trimmed = candidate.trim();
  if (!trimmed || trimmed === 'system-growth-engine') return false;
  if (trimmed === actorId) return true;
  if (actorEmail && trimmed.toLowerCase() === actorEmail.trim().toLowerCase()) return true;
  return false;
}

export function transitionGrowthDiffState(params: {
  diff: GrowthRecommendationDiffRecord;
  targetState: GrowthDiffState;
  permissions: SeoRolePermissions;
  actorId?: string;
  actorRole?: SeoAdminRole;
  actorEmail?: string;
  proposedByUserId?: string | null;
  proposedByEmail?: string | null;
  expectedVersion?: number;
  expectedCurrentState?: GrowthDiffState;
  allowDestructiveNoindex?: boolean;
  nowIso?: string;
  restoreReason?: string;
}):
  | {
      ok: true;
      diff: GrowthRecommendationDiffRecord;
      rollbackSnapshot?: RollbackSnapshotRecord;
    }
  | { ok: false; errorCode: string; message: string } {
  const {
    diff,
    targetState,
    permissions,
    actorId = 'authorized-operator',
    actorRole,
    actorEmail,
    proposedByUserId,
    proposedByEmail,
    expectedVersion,
    expectedCurrentState,
    allowDestructiveNoindex = false,
    nowIso = new Date().toISOString(),
    restoreReason,
  } = params;

  const isOwner = actorRole ? actorRole === 'owner' : permissions.canManageAdminUsers;

  // Optimistic locking against concurrent approvals/mutations
  if (
    (expectedVersion !== undefined && diff.version !== expectedVersion) ||
    (expectedCurrentState !== undefined && diff.workflowState !== expectedCurrentState)
  ) {
    return {
      ok: false,
      errorCode: 'CONCURRENT_STATE_CONFLICT',
      message: `Diff ${diff.diffCode} was modified concurrently (current state '${diff.workflowState}', version ${diff.version}).`,
    };
  }

  const allowedNext = ALLOWED_DIFF_TRANSITIONS[diff.workflowState];
  if (!allowedNext.includes(targetState)) {
    return {
      ok: false,
      errorCode: 'INVALID_STATE_TRANSITION',
      message: `Cannot transition diff from '${diff.workflowState}' to '${targetState}'.`,
    };
  }

  // Never automatically emit noindex directives unless explicitly approved
  if (/\bnoindex\b/i.test(diff.afterContent) && !allowDestructiveNoindex) {
    return {
      ok: false,
      errorCode: 'INDEXABILITY_PROTECTION_BLOCKED',
      message: 'Automatic noindex directives or indexable page removals are prohibited without explicit approval.',
    };
  }

  // Separate numerical opportunity score from mandatory Bar Council compliance gate
  if (
    targetState === 'awaiting_approval' ||
    targetState === 'approved' ||
    targetState === 'scheduled' ||
    targetState === 'published' ||
    targetState === 'verified'
  ) {
    const check = screenRecommendationCompliance(diff.afterContent);
    if (check.status === 'blocked' || diff.complianceStatus === 'blocked') {
      return {
        ok: false,
        errorCode: 'COMPLIANCE_BLOCKED',
        message: `Compliance gate blocked transition: ${check.reasons.join('; ') || diff.complianceNotes}`,
      };
    }
  }

  if (
    targetState === 'analyzed' ||
    targetState === 'draft_generated' ||
    targetState === 'compliance_review' ||
    targetState === 'awaiting_approval' ||
    targetState === 'detected' ||
    targetState === 'approved' ||
    targetState === 'rejected' ||
    targetState === 'scheduled' ||
    targetState === 'published' ||
    targetState === 'verified' ||
    targetState === 'rolled_back'
  ) {
    if (!permissions.canApproveChanges) {
      return {
        ok: false,
        errorCode: 'FORBIDDEN_ROLE',
        message: 'Role lacks canApproveChanges permission.',
      };
    }
  }

  // Only firm owner may execute terminal release, scheduling, rollback, or undo scheduled states
  if (
    (OWNER_ONLY_DIFF_TARGET_STATES.has(targetState) || diff.workflowState === 'scheduled') &&
    !isOwner
  ) {
    return {
      ok: false,
      errorCode: 'OWNER_ROLE_REQUIRED',
      message: `Only the firm owner may transition diffs to '${targetState}' or modify scheduled releases.`,
    };
  }

  // Prevent self-approval and self-publication by the diff's original proposer
  if (targetState === 'approved' || targetState === 'scheduled' || targetState === 'published') {
    const initialHistoryProposer = diff.versionHistory[0]?.changedBy;
    if (
      matchesDiffActor(actorId, actorEmail, proposedByUserId) ||
      matchesDiffActor(actorId, actorEmail, proposedByEmail) ||
      matchesDiffActor(actorId, actorEmail, initialHistoryProposer)
    ) {
      return {
        ok: false,
        errorCode: 'SELF_APPROVAL_FORBIDDEN',
        message: 'The author/proposer of a growth diff cannot self-approve or self-publish it.',
      };
    }
  }

  const nextVersion = diff.version + 1;
  const nextHistory = [
    ...diff.versionHistory,
    {
      version: nextVersion,
      workflowState: targetState,
      changedBy: actorId,
      changedAt: nowIso,
      note: restoreReason ?? `Transitioned ${diff.workflowState} -> ${targetState}`,
    },
  ];

  if (targetState === 'published') {
    const snapshot: RollbackSnapshotRecord = {
      diffCode: diff.diffCode,
      canonicalPath: diff.canonicalPath,
      targetField: diff.targetField,
      beforeContent: diff.beforeContent,
      afterContent: diff.afterContent,
      capturedAt: nowIso,
      restoredAt: null,
      restoreReason: null,
    };

    return {
      ok: true,
      diff: {
        ...diff,
        workflowState: 'published',
        version: nextVersion,
        versionHistory: nextHistory,
        publishedAt: nowIso,
      },
      rollbackSnapshot: snapshot,
    };
  }

  if (targetState === 'rolled_back') {
    return {
      ok: true,
      diff: {
        ...diff,
        workflowState: 'rolled_back',
        version: nextVersion,
        versionHistory: nextHistory,
        rolledBackAt: nowIso,
      },
      rollbackSnapshot: {
        diffCode: diff.diffCode,
        canonicalPath: diff.canonicalPath,
        targetField: diff.targetField,
        beforeContent: diff.beforeContent,
        afterContent: diff.afterContent,
        capturedAt: diff.publishedAt ?? nowIso,
        restoredAt: nowIso,
        restoreReason: restoreReason ?? 'Operator-initiated controlled rollback to verified baseline.',
      },
    };
  }

  return {
    ok: true,
    diff: {
      ...diff,
      workflowState: targetState,
      version: nextVersion,
      versionHistory: nextHistory,
      approverId: targetState === 'approved' ? actorId : diff.approverId,
      approvedAt: targetState === 'approved' ? nowIso : diff.approvedAt,
    },
  };
}

export function buildPublicationPreview(diff: GrowthRecommendationDiffRecord): {
  diffCode: string;
  canonicalPath: string;
  targetField: GrowthTargetField;
  readyToPublish: boolean;
  blockingReasons: string[];
  beforeContent: string;
  afterContent: string;
  rollbackTarget: string;
} {
  const blockingReasons: string[] = [];
  if (diff.complianceStatus !== 'compliant') {
    blockingReasons.push('Compliance status must be compliant before publication.');
  }
  if (diff.workflowState !== 'approved' && diff.workflowState !== 'scheduled') {
    blockingReasons.push(`Workflow state '${diff.workflowState}' must be approved or scheduled.`);
  }
  if (!diff.approvedAt) {
    blockingReasons.push('Approver timestamp is required.');
  }

  return {
    diffCode: diff.diffCode,
    canonicalPath: diff.canonicalPath,
    targetField: diff.targetField,
    readyToPublish: blockingReasons.length === 0,
    blockingReasons,
    beforeContent: diff.beforeContent,
    afterContent: diff.afterContent,
    rollbackTarget: diff.beforeContent,
  };
}

export function buildBaselineGrowthDiffCatalog(): GrowthRecommendationDiffRecord[] {
  const pages = buildCanonicalSeoPageRecords();
  const sampleEn = pages
    .filter(
      (p) =>
        p.locale === 'en' &&
        (p.pageType === 'Service × Location' ||
          p.pageType === 'District Page' ||
          p.pageType === 'Practice Detail')
    )
    .slice(0, 4);
  const sampleMr = pages
    .filter(
      (p) =>
        p.locale === 'mr' &&
        (p.pageType === 'Service × Location' ||
          p.pageType === 'District Page' ||
          p.pageType === 'Practice Detail')
    )
    .slice(0, 4);
  const sampleTargets = [...sampleEn, ...sampleMr];

  return sampleTargets.map((page, index) => {
    const field: GrowthTargetField =
      index % 3 === 0 ? 'meta_description' : index % 3 === 1 ? 'page_intro' : 'faq_answer';
    const proposalText =
      page.locale === 'mr'
        ? `${page.h1} साठी लागू असलेल्या भारतीय नागरिक सुरक्षा संहिता व दिवाणी प्रक्रिया संहिता प्रक्रियेची स्पष्ट कायदेशीर माहिती.`
        : `Clarify statutory procedure, jurisdictional court filing steps, and verified consultation scheduling for ${page.h1}.`;

    return buildComplianceScreenedDiff({
      diffCode: `DIFF-BASELINE-${index + 1}`,
      canonicalPath: page.canonicalPath,
      targetField: field,
      afterContent: proposalText,
    });
  });
}
