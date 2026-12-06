import { buildCanonicalSeoPageRecords } from '../page-sync';
import { screenRecommendationCompliance } from '../recommendations';
import type { SeoRolePermissions } from '../types';
import { computeGrowthOpportunityScore } from './scorer';
import type {
  GrowthDiffState,
  GrowthRecommendationDiffRecord,
  GrowthTargetField,
  RollbackSnapshotRecord,
} from './types';

export const ALLOWED_DIFF_TRANSITIONS: Record<GrowthDiffState, readonly GrowthDiffState[]> = {
  draft: ['compliance_screening', 'compliance_blocked', 'rejected'],
  compliance_screening: ['pending_review', 'compliance_blocked', 'rejected'],
  compliance_blocked: ['draft', 'rejected'],
  pending_review: ['approved', 'rejected', 'compliance_blocked'],
  approved: ['scheduled', 'published', 'rejected'],
  rejected: ['draft'],
  scheduled: ['published', 'approved', 'rejected'],
  published: ['measuring', 'rolled_back'],
  measuring: ['completed', 'rolled_back'],
  completed: ['rolled_back'],
  rolled_back: ['draft'],
};

export function buildComplianceScreenedDiff(params: {
  diffCode: string;
  recCode?: string | null;
  canonicalPath: string;
  targetField: GrowthTargetField;
  afterContent: string;
  beforeContentOverride?: string;
}): GrowthRecommendationDiffRecord {
  const pages = buildCanonicalSeoPageRecords();
  const page = pages.find((p) => p.canonicalPath === params.canonicalPath) ?? pages[0];

  const beforeContent =
    params.beforeContentOverride ??
    (params.targetField === 'meta_title'
      ? page.title
      : params.targetField === 'meta_description'
        ? page.metaDescription
        : page.h1);

  const combinedText = `${beforeContent}\n${params.afterContent}`;
  const compliance = screenRecommendationCompliance(combinedText);
  const breakdown = computeGrowthOpportunityScore({ page });

  return {
    diffCode: params.diffCode,
    recCode: params.recCode ?? null,
    canonicalPath: page.canonicalPath,
    locale: page.locale,
    targetField: params.targetField,
    beforeContent,
    afterContent: params.afterContent.trim(),
    opportunityScore: breakdown.totalScore,
    scoreBreakdown: breakdown,
    workflowState:
      compliance.status === 'blocked' ? 'compliance_blocked' : 'pending_review',
    complianceNotes:
      compliance.status === 'blocked'
        ? `Blocked by Bar Council Rule 36 filter: ${compliance.reasons.join('; ')}`
        : 'Passed automated Bar Council Rule 36 compliance check; awaiting reviewer approval.',
    approvedAt: null,
    publishedAt: null,
    rolledBackAt: null,
  };
}

export function transitionGrowthDiffState(params: {
  diff: GrowthRecommendationDiffRecord;
  targetState: GrowthDiffState;
  permissions: SeoRolePermissions;
  nowIso?: string;
  restoreReason?: string;
}):
  | {
      ok: true;
      diff: GrowthRecommendationDiffRecord;
      rollbackSnapshot?: RollbackSnapshotRecord;
    }
  | { ok: false; errorCode: string; message: string } {
  const { diff, targetState, permissions, nowIso = new Date().toISOString(), restoreReason } = params;

  const allowedNext = ALLOWED_DIFF_TRANSITIONS[diff.workflowState];
  if (!allowedNext.includes(targetState)) {
    return {
      ok: false,
      errorCode: 'INVALID_STATE_TRANSITION',
      message: `Cannot transition diff from '${diff.workflowState}' to '${targetState}'.`,
    };
  }

  // Re-verify Bar Council Rule 36 compliance before approving/scheduling/publishing
  if (targetState === 'pending_review' || targetState === 'approved' || targetState === 'scheduled' || targetState === 'published') {
    const check = screenRecommendationCompliance(diff.afterContent);
    if (check.status === 'blocked') {
      return {
        ok: false,
        errorCode: 'COMPLIANCE_BLOCKED',
        message: `Compliance gate blocked transition: ${check.reasons.join('; ')}`,
      };
    }
  }

  if (targetState === 'approved' || targetState === 'rejected') {
    if (!permissions.canApproveChanges) {
      return {
        ok: false,
        errorCode: 'FORBIDDEN_ROLE',
        message: 'Role lacks canApproveChanges permission.',
      };
    }
  }

  if (targetState === 'published' || targetState === 'rolled_back' || targetState === 'scheduled') {
    if (!permissions.canApproveChanges) {
      return {
        ok: false,
        errorCode: 'FORBIDDEN_ROLE',
        message: 'Controlled publication & rollback require approval authority.',
      };
    }
  }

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
      approvedAt: targetState === 'approved' ? nowIso : diff.approvedAt,
    },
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
    const field: GrowthTargetField = index % 2 === 0 ? 'meta_description' : 'faq_answer';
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
