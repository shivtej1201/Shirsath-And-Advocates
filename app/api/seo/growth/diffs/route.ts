import { z } from 'zod';
import {
  authenticateSeoAdmin,
  buildSeoApiResponse,
} from '@/lib/seo-intelligence/auth';
import { recordSeoAuditLog } from '@/lib/seo-intelligence/db';
import {
  buildBaselineGrowthDiffCatalog,
  buildComplianceScreenedDiff,
  transitionGrowthDiffState,
} from '@/lib/seo-intelligence/growth/diff-workflow';
import {
  GROWTH_DIFF_STATES,
  type GrowthDiffState,
  type GrowthRecommendationDiffRecord,
  type GrowthTargetField,
} from '@/lib/seo-intelligence/growth/types';
import { createSupabaseServiceClient, isSupabaseConfigured } from '@/lib/supabase/server';

const CreateDiffSchema = z.object({
  diffCode: z.string().trim().min(3).max(64).optional(),
  recCode: z.string().trim().min(3).max(64).nullable().optional(),
  canonicalPath: z.string().trim().min(1).max(300),
  targetField: z.enum([
    'meta_title',
    'meta_description',
    'h1_subheading',
    'faq_answer',
    'internal_links',
    'schema_facts',
  ]),
  afterContent: z.string().trim().min(10).max(2500),
});

const PatchDiffSchema = z.object({
  diffCode: z.string().trim().min(3).max(64),
  targetState: z.enum(GROWTH_DIFF_STATES),
  restoreReason: z.string().trim().max(400).optional(),
});

function mapRowToDiffRecord(row: Record<string, unknown>): GrowthRecommendationDiffRecord {
  return {
    diffCode: String(row.diff_code),
    recCode: typeof row.rec_code === 'string' ? row.rec_code : null,
    canonicalPath: String(row.canonical_path),
    locale: row.locale === 'mr' ? 'mr' : 'en',
    targetField: row.target_field as GrowthTargetField,
    beforeContent: String(row.before_content),
    afterContent: String(row.after_content),
    opportunityScore: Number(row.opportunity_score ?? 0),
    scoreBreakdown: (row.score_breakdown ?? {}) as GrowthRecommendationDiffRecord['scoreBreakdown'],
    workflowState: row.workflow_state as GrowthDiffState,
    complianceNotes: String(row.compliance_notes ?? ''),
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
    return buildSeoApiResponse(
      { ok: true, persisted: false, diffs: buildBaselineGrowthDiffCatalog() },
      auth.requestId
    );
  }

  const service = createSupabaseServiceClient();
  const { data } = await service
    .from('seo_recommendation_diffs')
    .select('*')
    .order('opportunity_score', { ascending: false })
    .limit(100);

  return buildSeoApiResponse(
    {
      ok: true,
      persisted: true,
      diffs: (data ?? []).map((r) => mapRowToDiffRecord(r as Record<string, unknown>)),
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
  });

  const service = createSupabaseServiceClient();
  const { error } = await service.from('seo_recommendation_diffs').upsert(
    {
      diff_code: diff.diffCode,
      rec_code: diff.recCode,
      canonical_path: diff.canonicalPath,
      locale: diff.locale,
      target_field: diff.targetField,
      before_content: diff.beforeContent,
      after_content: diff.afterContent,
      opportunity_score: diff.opportunityScore,
      score_breakdown: diff.scoreBreakdown,
      workflow_state: diff.workflowState,
      compliance_notes: diff.complianceNotes,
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
    metadata: { workflowState: diff.workflowState, canonicalPath: diff.canonicalPath },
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
  const { data: existingRow } = await service
    .from('seo_recommendation_diffs')
    .select('*')
    .eq('diff_code', parsed.data.diffCode)
    .maybeSingle();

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
    restoreReason: parsed.data.restoreReason,
  });

  if (!transition.ok) {
    const status = transition.errorCode === 'FORBIDDEN_ROLE' ? 403 : 422;
    return buildSeoApiResponse(
      { ok: false, errorCode: transition.errorCode, message: transition.message },
      auth.requestId,
      status
    );
  }

  const nowIso = new Date().toISOString();
  await service
    .from('seo_recommendation_diffs')
    .update({
      workflow_state: transition.diff.workflowState,
      approved_by_user_id:
        transition.diff.workflowState === 'approved' ? auth.user.id : existingRow.approved_by_user_id,
      approved_at: transition.diff.approvedAt,
      published_at: transition.diff.publishedAt,
      rolled_back_at: transition.diff.rolledBackAt,
      updated_at: nowIso,
    })
    .eq('id', existingRow.id);

  if (transition.rollbackSnapshot) {
    await service.from('seo_rollback_snapshots').insert({
      diff_id: existingRow.id,
      snapshot_payload: transition.rollbackSnapshot,
      restored_by_user_id:
        transition.diff.workflowState === 'rolled_back' ? auth.user.id : null,
      restored_at: transition.rollbackSnapshot.restoredAt,
      restore_reason: transition.rollbackSnapshot.restoreReason,
    });
  }

  if (transition.diff.workflowState === 'published') {
    await service.from('seo_change_publications').insert({
      diff_id: existingRow.id,
      publication_mode: 'patch_manifest',
      published_by_user_id: auth.user.id,
      published_at: nowIso,
      bundle_reference: `growth-patch-${transition.diff.diffCode}-${nowIso.slice(0, 10)}`,
      verification_status: 'pending_deploy',
    });
  }

  await recordSeoAuditLog({
    actorUserId: auth.user.id,
    action: `GROWTH_DIFF_${transition.diff.workflowState.toUpperCase()}`,
    resourceType: 'seo_recommendation_diffs',
    resourceId: transition.diff.diffCode,
    metadata: { from: existing.workflowState, to: transition.diff.workflowState },
    requestId: auth.requestId,
  });

  return buildSeoApiResponse(
    {
      ok: true,
      diff: transition.diff,
      rollbackSnapshot: transition.rollbackSnapshot ?? null,
    },
    auth.requestId
  );
}
