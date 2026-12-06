import { z } from 'zod';
import {
  authenticateSeoAdmin,
  buildSeoApiResponse,
} from '@/lib/seo-intelligence/auth';
import {
  buildBaselineExternalActionsQueue,
  buildScreenedExternalReviewAction,
  transitionExternalReviewAction,
} from '@/lib/seo-intelligence/authority/review-workflow';
import {
  EXTERNAL_REVIEW_ACTION_STATES,
  type ExternalReviewActionRecord,
  type ExternalReviewActionState,
} from '@/lib/seo-intelligence/authority/types';
import { recordSeoAuditLog } from '@/lib/seo-intelligence/db';
import { createSupabaseServiceClient, isSupabaseConfigured } from '@/lib/supabase/server';

const CreateActionSchema = z.object({
  actionCode: z.string().trim().min(3).max(64).optional(),
  actionType: z.enum([
    'nap_correction',
    'profile_update',
    'toxic_link_review',
    'citation_verification',
    'bar_listing_submission',
  ]),
  platformOrUrl: z.string().trim().min(3).max(350),
  proposedInstruction: z.string().trim().min(10).max(1500),
});

const PatchActionSchema = z.object({
  actionCode: z.string().trim().min(3).max(64),
  targetState: z.enum(EXTERNAL_REVIEW_ACTION_STATES),
});

function mapRowToAction(row: Record<string, unknown>): ExternalReviewActionRecord {
  return {
    actionCode: String(row.action_code),
    actionType: row.action_type as ExternalReviewActionRecord['actionType'],
    platformOrUrl: String(row.platform_or_url),
    proposedInstruction: String(row.proposed_instruction),
    workflowState: row.workflow_state as ExternalReviewActionState,
    complianceNotes: String(row.compliance_notes ?? ''),
    approvedAt: typeof row.approved_at === 'string' ? row.approved_at : null,
  };
}

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canViewDashboard' });
  if (!auth.ok) {
    return auth.response;
  }

  if (!isSupabaseConfigured()) {
    return buildSeoApiResponse(
      { ok: true, persisted: false, actions: buildBaselineExternalActionsQueue() },
      auth.requestId
    );
  }

  const service = createSupabaseServiceClient();
  const { data } = await service
    .from('seo_external_review_actions')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);

  return buildSeoApiResponse(
    {
      ok: true,
      persisted: true,
      actions: (data?.length
        ? data.map((r) => mapRowToAction(r as Record<string, unknown>))
        : buildBaselineExternalActionsQueue()),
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

  const parsed = CreateActionSchema.safeParse(body);
  if (!parsed.success) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid external review action payload.' },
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

  const record = buildScreenedExternalReviewAction({
    actionCode: parsed.data.actionCode ?? `EXT-${Date.now()}`,
    actionType: parsed.data.actionType,
    platformOrUrl: parsed.data.platformOrUrl,
    proposedInstruction: parsed.data.proposedInstruction,
  });

  const service = createSupabaseServiceClient();
  await service.from('seo_external_review_actions').upsert(
    {
      action_code: record.actionCode,
      action_type: record.actionType,
      platform_or_url: record.platformOrUrl,
      proposed_instruction: record.proposedInstruction,
      workflow_state: record.workflowState,
      compliance_notes: record.complianceNotes,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'action_code' }
  );

  await recordSeoAuditLog({
    actorUserId: auth.user.id,
    action: 'EXTERNAL_ACTION_PROPOSED',
    resourceType: 'seo_external_review_actions',
    resourceId: record.actionCode,
    metadata: { workflowState: record.workflowState },
    requestId: auth.requestId,
  });

  return buildSeoApiResponse({ ok: true, action: record }, auth.requestId, 201);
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

  const parsed = PatchActionSchema.safeParse(body);
  if (!parsed.success) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid transition payload.' },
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
    .from('seo_external_review_actions')
    .select('*')
    .eq('action_code', parsed.data.actionCode)
    .maybeSingle();

  if (!existingRow) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'NOT_FOUND', message: 'External action not found.' },
      auth.requestId,
      404
    );
  }

  const existing = mapRowToAction(existingRow as Record<string, unknown>);
  const result = transitionExternalReviewAction({
    action: existing,
    targetState: parsed.data.targetState,
    permissions: auth.permissions,
  });

  if (!result.ok) {
    const status = result.errorCode === 'FORBIDDEN_ROLE' ? 403 : 422;
    return buildSeoApiResponse(
      { ok: false, errorCode: result.errorCode, message: result.message },
      auth.requestId,
      status
    );
  }

  await service
    .from('seo_external_review_actions')
    .update({
      workflow_state: result.action.workflowState,
      approved_by_user_id:
        result.action.workflowState === 'approved' ? auth.user.id : existingRow.approved_by_user_id,
      approved_at: result.action.approvedAt,
      updated_at: new Date().toISOString(),
    })
    .eq('id', existingRow.id);

  await recordSeoAuditLog({
    actorUserId: auth.user.id,
    action: `EXTERNAL_ACTION_${result.action.workflowState.toUpperCase()}`,
    resourceType: 'seo_external_review_actions',
    resourceId: result.action.actionCode,
    requestId: auth.requestId,
  });

  return buildSeoApiResponse({ ok: true, action: result.action }, auth.requestId);
}
