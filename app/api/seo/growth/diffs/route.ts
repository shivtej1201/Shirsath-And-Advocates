import { z } from 'zod';
import {
  authenticateSeoAdmin,
  buildSeoApiResponse,
} from '@/lib/seo-intelligence/auth';
import { recordSeoAuditLog } from '@/lib/seo-intelligence/db';
import {
  buildBaselineGrowthDiffCatalog,
  buildComplianceScreenedDiff,
  buildPublicationPreview,
  transitionGrowthDiffState,
} from '@/lib/seo-intelligence/growth/diff-workflow';
import {
  GROWTH_DIFF_STATES,
  type GrowthDiffState,
  type GrowthDiffVersionEntry,
  type GrowthRecommendationDiffRecord,
  type GrowthTargetField,
} from '@/lib/seo-intelligence/growth/types';
import { createSupabaseServiceClient, isSupabaseConfigured } from '@/lib/supabase/server';

const CreateDiffSchema = z
  .object({
    diffCode: z.string().trim().min(3).max(64).optional(),
    recCode: z.string().trim().min(3).max(64).nullable().optional(),
    canonicalPath: z.string().trim().min(1).max(300),
    targetField: z.enum([
      'meta_title',
      'meta_description',
      'h1_subheading',
      'page_intro',
      'legal_section',
      'faq_answer',
      'internal_links',
      'schema_facts',
    ]),
    afterContent: z.string().trim().min(10).max(2500),
    evidence: z.record(z.string(), z.unknown()).optional(),
  })
  .strict();

const PatchDiffSchema = z
  .object({
    diffCode: z.string().trim().min(3).max(64),
    targetState: z.enum(GROWTH_DIFF_STATES),
    expectedVersion: z.number().int().positive().optional(),
    expectedCurrentState: z.enum(GROWTH_DIFF_STATES).optional(),
    allowDestructiveNoindex: z.boolean().optional(),
    restoreReason: z.string().trim().max(400).optional(),
  })
  .strict();

function mapRowToDiffRecord(row: Record<string, unknown>): GrowthRecommendationDiffRecord {
  const complianceRaw = row.compliance_status;
  const complianceStatus: GrowthRecommendationDiffRecord['complianceStatus'] =
    complianceRaw === 'blocked' || complianceRaw === 'compliant'
      ? complianceRaw
      : 'pending_review';

  return {
    diffCode: String(row.diff_code),
    recCode: typeof row.rec_code === 'string' ? row.rec_code : null,
    canonicalPath: String(row.canonical_path),
    pairedLocalePath:
      typeof row.paired_locale_path === 'string' ? row.paired_locale_path : null,
    bilingualParityChecked: Boolean(row.paired_locale_path),
    locale: row.locale === 'mr' ? 'mr' : 'en',
    targetField: row.target_field as GrowthTargetField,
    beforeContent: String(row.before_content),
    afterContent: String(row.after_content),
    diffSummary: String(row.diff_summary ?? ''),
    evidence:
      row.evidence && typeof row.evidence === 'object'
        ? (row.evidence as Record<string, unknown>)
        : {},
    opportunityScore: Number(row.opportunity_score ?? 0),
    scoreBreakdown: (row.score_breakdown ?? {}) as GrowthRecommendationDiffRecord['scoreBreakdown'],
    complianceStatus,
    complianceNotes: String(row.compliance_notes ?? ''),
    workflowState: row.workflow_state as GrowthDiffState,
    version: Number(row.version ?? 1),
    versionHistory: Array.isArray(row.version_history)
      ? (row.version_history as GrowthDiffVersionEntry[])
      : [],
    approverId: typeof row.approved_by_user_id === 'string' ? row.approved_by_user_id : null,
    approvedAt: typeof row.approved_at === 'string' ? row.approved_at : null,
    publishedAt: typeof row.published_at === 'string' ? row.published_at : null,
    rolledBackAt: typeof row.rolled_back_at === 'string' ? row.rolled_back_at : null,
  };
}

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canViewDashboard' });
  if (!auth.ok) {
    return auth.response;
  }

  if (!isSupabaseConfigured()) {
    const baseline = buildBaselineGrowthDiffCatalog();
    return buildSeoApiResponse(
      {
        ok: true,
        persisted: false,
        diffs: baseline,
        previews: baseline.map(buildPublicationPreview),
      },
      auth.requestId
    );
  }

  const service = createSupabaseServiceClient();
  const { data } = await service
    .from('seo_recommendation_diffs')
    .select('*')
    .order('opportunity_score', { ascending: false })
    .limit(100);

  const diffs = (data ?? []).map((r) => mapRowToDiffRecord(r as Record<string, unknown>));
  return buildSeoApiResponse(
    {
      ok: true,
      persisted: true,
      diffs,
      previews: diffs.map(buildPublicationPreview),
    },
    auth.requestId
  );
}

export async function POST(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canGenerateProposals' });
  if (!auth.ok) {
    return auth.response;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid JSON request body.' },
      auth.requestId,
      400
    );
  }

  const parsed = CreateDiffSchema.safeParse(body);
  if (!parsed.success) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid diff proposal payload.' },
      auth.requestId,
      400
    );
  }

  if (!isSupabaseConfigured()) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'CONFIGURATION_ERROR', message: 'Database is not configured.' },
      auth.requestId,
      503
    );
  }

  const diffCode = parsed.data.diffCode ?? `DIFF-${Date.now()}`;
  const diff = buildComplianceScreenedDiff({
    diffCode,
    recCode: parsed.data.recCode ?? null,
    canonicalPath: parsed.data.canonicalPath,
    targetField: parsed.data.targetField,
    afterContent: parsed.data.afterContent,
    evidence: parsed.data.evidence,
    proposedBy: auth.user.email,
  });

  const service = createSupabaseServiceClient();
  const { error } = await service.from('seo_recommendation_diffs').upsert(
    {
      diff_code: diff.diffCode,
      rec_code: diff.recCode,
      canonical_path: diff.canonicalPath,
      paired_locale_path: diff.pairedLocalePath,
      locale: diff.locale,
      target_field: diff.targetField,
      before_content: diff.beforeContent,
      after_content: diff.afterContent,
      diff_summary: diff.diffSummary,
      evidence: diff.evidence,
      opportunity_score: diff.opportunityScore,
      score_breakdown: diff.scoreBreakdown,
      compliance_status: diff.complianceStatus,
      compliance_notes: diff.complianceNotes,
      workflow_state: diff.workflowState,
      version: diff.version,
      version_history: diff.versionHistory,
      proposed_by_user_id: auth.user.id,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'diff_code' }
  );

  if (error) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'DB_ERROR', message: 'Failed to persist diff proposal.' },
      auth.requestId,
      500
    );
  }

  await recordSeoAuditLog({
    actorUserId: auth.user.id,
    action: 'GROWTH_DIFF_CREATED',
    resourceType: 'seo_recommendation_diffs',
    resourceId: diff.diffCode,
    metadata: {
      workflowState: diff.workflowState,
      complianceStatus: diff.complianceStatus,
      canonicalPath: diff.canonicalPath,
    },
    requestId: auth.requestId,
  });

  return buildSeoApiResponse({ ok: true, diff }, auth.requestId, 201);
}

export async function PATCH(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canApproveChanges' });
  if (!auth.ok) {
    return auth.response;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid JSON request body.' },
      auth.requestId,
      400
    );
  }

  const parsed = PatchDiffSchema.safeParse(body);
  if (!parsed.success) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid diff transition payload.' },
      auth.requestId,
      400
    );
  }

  if (!isSupabaseConfigured()) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'CONFIGURATION_ERROR', message: 'Database is not configured.' },
      auth.requestId,
      503
    );
  }

  const service = createSupabaseServiceClient();
  const { data: existingRow, error: lookupErr } = await service
    .from('seo_recommendation_diffs')
    .select('*')
    .eq('diff_code', parsed.data.diffCode)
    .maybeSingle();

  if (lookupErr) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'DB_ERROR', message: 'Failed to load growth diff record.' },
      auth.requestId,
      500
    );
  }

  if (!existingRow) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'NOT_FOUND', message: 'Growth diff record not found.' },
      auth.requestId,
      404
    );
  }

  const existing = mapRowToDiffRecord(existingRow as Record<string, unknown>);
  const transition = transitionGrowthDiffState({
    diff: existing,
    targetState: parsed.data.targetState,
    permissions: auth.permissions,
    actorId: auth.user.id,
    actorRole: auth.user.role,
    actorEmail: auth.user.email,
    proposedByUserId:
      typeof existingRow.proposed_by_user_id === 'string' ? existingRow.proposed_by_user_id : null,
    expectedVersion: parsed.data.expectedVersion,
    expectedCurrentState: parsed.data.expectedCurrentState,
    allowDestructiveNoindex: parsed.data.allowDestructiveNoindex,
    restoreReason: parsed.data.restoreReason,
  });

  if (!transition.ok) {
    const status =
      transition.errorCode === 'FORBIDDEN_ROLE' || transition.errorCode === 'OWNER_ROLE_REQUIRED'
        ? 403
        : transition.errorCode === 'CONCURRENT_STATE_CONFLICT' ||
            transition.errorCode === 'SELF_APPROVAL_FORBIDDEN'
          ? 409
          : 422;
    return buildSeoApiResponse(
      { ok: false, errorCode: transition.errorCode, message: transition.message },
      auth.requestId,
      status
    );
  }

  const nowIso = new Date().toISOString();
  const { data: updatedRows, error: updateErr } = await service
    .from('seo_recommendation_diffs')
    .update({
      workflow_state: transition.diff.workflowState,
      version: transition.diff.version,
      version_history: transition.diff.versionHistory,
      approved_by_user_id:
        transition.diff.workflowState === 'approved' ? auth.user.id : existingRow.approved_by_user_id,
      approved_at: transition.diff.approvedAt,
      published_at: transition.diff.publishedAt,
      rolled_back_at: transition.diff.rolledBackAt,
      updated_at: nowIso,
    })
    .eq('id', existingRow.id)
    .eq('version', existing.version)
    .select('id');

  if (updateErr) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'DB_ERROR', message: 'Failed to persist diff transition.' },
      auth.requestId,
      500
    );
  }

  if (!updatedRows?.length) {
    return buildSeoApiResponse(
      {
        ok: false,
        errorCode: 'CONCURRENT_STATE_CONFLICT',
        message: 'Concurrent update detected during database save; reload and retry.',
      },
      auth.requestId,
      409
    );
  }

  const revertDiffUpdate = async (): Promise<boolean> => {
    const revertRes = await service
      .from('seo_recommendation_diffs')
      .update({
        workflow_state: existingRow.workflow_state,
        version: existingRow.version,
        version_history: existingRow.version_history,
        approved_by_user_id: existingRow.approved_by_user_id,
        approved_at: existingRow.approved_at,
        published_at: existingRow.published_at,
        rolled_back_at: existingRow.rolled_back_at,
        updated_at: existingRow.updated_at,
      })
      .eq('id', existingRow.id)
      .eq('version', transition.diff.version)
      .select('id');
    return !revertRes?.error;
  };

  if (transition.rollbackSnapshot) {
    const snapRes = await service.from('seo_rollback_snapshots').insert({
      diff_id: existingRow.id,
      snapshot_payload: transition.rollbackSnapshot,
      restored_by_user_id:
        transition.diff.workflowState === 'rolled_back' ? auth.user.id : null,
      restored_at: transition.rollbackSnapshot.restoredAt,
      restore_reason: transition.rollbackSnapshot.restoreReason,
    });
    if (snapRes?.error) {
      const reverted = await revertDiffUpdate();
      return buildSeoApiResponse(
        {
          ok: false,
          errorCode: 'DB_ERROR',
          message: reverted
            ? 'Failed to persist rollback snapshot; diff state reverted cleanly.'
            : 'Failed to persist rollback snapshot and diff rollback compensation.',
        },
        auth.requestId,
        500
      );
    }
  }

  if (transition.diff.workflowState === 'published') {
    const pubRes = await service.from('seo_change_publications').insert({
      diff_id: existingRow.id,
      publication_mode: 'patch_manifest',
      published_by_user_id: auth.user.id,
      published_at: nowIso,
      bundle_reference: `growth-patch-${transition.diff.diffCode}-v${transition.diff.version}`,
      verification_status: 'pending_deploy',
    });
    if (pubRes?.error) {
      const reverted = await revertDiffUpdate();
      return buildSeoApiResponse(
        {
          ok: false,
          errorCode: 'DB_ERROR',
          message: reverted
            ? 'Failed to record publication manifest; diff state reverted cleanly.'
            : 'Failed to record publication manifest and diff rollback compensation.',
        },
        auth.requestId,
        500
      );
    }
  }

  await recordSeoAuditLog({
    actorUserId: auth.user.id,
    action: `GROWTH_DIFF_${transition.diff.workflowState.toUpperCase()}`,
    resourceType: 'seo_recommendation_diffs',
    resourceId: transition.diff.diffCode,
    metadata: {
      from: existing.workflowState,
      to: transition.diff.workflowState,
      version: transition.diff.version,
    },
    requestId: auth.requestId,
  });

  return buildSeoApiResponse(
    {
      ok: true,
      diff: transition.diff,
      preview: buildPublicationPreview(transition.diff),
      rollbackSnapshot: transition.rollbackSnapshot ?? null,
    },
    auth.requestId
  );
}
