import { z } from 'zod';
import {
  authenticateSeoAdmin,
  buildAdminPanelDisabledResponse,
  buildSeoApiResponse,
  isAdminPanelEnabled,
} from '@/lib/seo-intelligence/auth';
import { recordSeoAuditLog } from '@/lib/seo-intelligence/db';
import { detectContentOpportunities } from '@/lib/seo-intelligence/content-gap';
import {
  applyRecommendationStateTransition,
  generateRecommendationsFromOpportunities,
} from '@/lib/seo-intelligence/recommendations';
import type { OptimizationRecommendationRecord } from '@/lib/seo-intelligence/types';
import { createSupabaseServiceClient, isSupabaseConfigured } from '@/lib/supabase/server';

const PatchRecommendationSchema = z.object({
  recCode: z.string().trim().min(3).max(64),
  approvalStatus: z.enum(['pending_approval', 'approved', 'rejected']).optional(),
  implementationStatus: z
    .enum(['open', 'in_progress', 'implemented', 'verified', 'dismissed'])
    .optional(),
});

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canViewDashboard' });
  if (!auth.ok) {
    return auth.response;
  }
  if (!isAdminPanelEnabled()) {
    return buildAdminPanelDisabledResponse(auth.requestId);
  }

  if (!isSupabaseConfigured()) {
    const baseline = generateRecommendationsFromOpportunities(detectContentOpportunities({}));
    return buildSeoApiResponse(
      { ok: true, persisted: false, recommendations: baseline },
      auth.requestId
    );
  }

  const service = createSupabaseServiceClient();
  const { data } = await service
    .from('seo_optimization_recommendations')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  return buildSeoApiResponse(
    { ok: true, persisted: true, recommendations: data ?? [] },
    auth.requestId
  );
}

export async function PATCH(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canApproveChanges' });
  if (!auth.ok) {
    return auth.response;
  }
  if (!isAdminPanelEnabled()) {
    return buildAdminPanelDisabledResponse(auth.requestId);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid JSON payload.' },
      auth.requestId,
      400
    );
  }

  const parsed = PatchRecommendationSchema.safeParse(body);
  if (!parsed.success) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid recommendation transition.' },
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
  const { data: row } = await service
    .from('seo_optimization_recommendations')
    .select('*')
    .eq('rec_code', parsed.data.recCode)
    .maybeSingle();

  if (!row) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'NOT_FOUND', message: 'Recommendation not found.' },
      auth.requestId,
      404
    );
  }

  const existing: OptimizationRecommendationRecord = {
    recCode: row.rec_code as string,
    affectedPath: row.affected_path as string,
    category: row.category as string,
    queryOrIssue: row.query_or_issue as string,
    currentState: row.current_state as string,
    recommendedChange: row.recommended_change as string,
    evidence: (row.evidence as Record<string, unknown>) ?? {},
    priority: row.priority as OptimizationRecommendationRecord['priority'],
    confidence: Number(row.confidence ?? 0),
    effort: row.effort as OptimizationRecommendationRecord['effort'],
    expectedHypothesis: row.expected_hypothesis as string,
    complianceStatus: row.compliance_status as OptimizationRecommendationRecord['complianceStatus'],
    approvalStatus: row.approval_status as OptimizationRecommendationRecord['approvalStatus'],
    implementationStatus:
      row.implementation_status as OptimizationRecommendationRecord['implementationStatus'],
    approvedAt: (row.approved_at as string | null) ?? null,
  };

  const transition = applyRecommendationStateTransition({
    existing,
    nextApprovalStatus: parsed.data.approvalStatus,
    nextImplementationStatus: parsed.data.implementationStatus,
    actorCanApprove: auth.permissions.canApproveChanges,
  });

  if (!transition.ok) {
    return buildSeoApiResponse(
      { ok: false, errorCode: transition.errorCode, message: transition.message },
      auth.requestId,
      transition.status
    );
  }

  await service
    .from('seo_optimization_recommendations')
    .update({
      approval_status: transition.updated.approvalStatus,
      implementation_status: transition.updated.implementationStatus,
      approved_by_user_id:
        transition.updated.approvalStatus === 'approved' ? auth.user.id : null,
      approved_at: transition.updated.approvedAt ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq('rec_code', parsed.data.recCode);

  await recordSeoAuditLog({
    actorUserId: auth.user.id,
    action: 'RECOMMENDATION_UPDATED',
    resourceType: 'seo_optimization_recommendation',
    resourceId: parsed.data.recCode,
    metadata: {
      approvalStatus: transition.updated.approvalStatus,
      implementationStatus: transition.updated.implementationStatus,
    },
    requestId: auth.requestId,
  });

  return buildSeoApiResponse({ ok: true, recommendation: transition.updated }, auth.requestId);
}
