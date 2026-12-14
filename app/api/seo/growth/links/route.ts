import { z } from 'zod';
import {
  authenticateSeoAdmin,
  buildAdminPanelDisabledResponse,
  buildSeoApiResponse,
  isAdminPanelEnabled,
} from '@/lib/seo-intelligence/auth';
import { recordSeoAuditLog } from '@/lib/seo-intelligence/db';
import { generateInternalLinkRecommendations } from '@/lib/seo-intelligence/growth/sources-and-links';
import { createSupabaseServiceClient, isSupabaseConfigured } from '@/lib/supabase/server';

const PatchLinkSchema = z.object({
  sourcePath: z.string().trim().min(1),
  targetPath: z.string().trim().min(1),
  anchorText: z.string().trim().min(2),
  status: z.enum(['proposed', 'approved', 'applied', 'dismissed']),
});

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canViewDashboard' });
  if (!auth.ok) {
    return auth.response;
  }
  if (!isAdminPanelEnabled()) {
    return buildAdminPanelDisabledResponse(auth.requestId);
  }

  const recommendations = generateInternalLinkRecommendations(50);
  if (!isSupabaseConfigured()) {
    return buildSeoApiResponse(
      { ok: true, persisted: false, links: recommendations },
      auth.requestId
    );
  }

  const service = createSupabaseServiceClient();
  const { data } = await service
    .from('seo_link_recommendations')
    .select('*')
    .order('priority_score', { ascending: false })
    .limit(100);

  return buildSeoApiResponse(
    { ok: true, persisted: true, links: data?.length ? data : recommendations },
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
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid JSON request body.' },
      auth.requestId,
      400
    );
  }

  const parsed = PatchLinkSchema.safeParse(body);
  if (!parsed.success) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid link transition payload.' },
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
  await service
    .from('seo_link_recommendations')
    .update({
      status: parsed.data.status,
      reviewed_by_user_id: auth.user.id,
      updated_at: new Date().toISOString(),
    })
    .eq('source_path', parsed.data.sourcePath)
    .eq('target_path', parsed.data.targetPath)
    .eq('anchor_text', parsed.data.anchorText);

  await recordSeoAuditLog({
    actorUserId: auth.user.id,
    action: 'INTERNAL_LINK_STATUS_UPDATED',
    resourceType: 'seo_link_recommendations',
    resourceId: `${parsed.data.sourcePath}->${parsed.data.targetPath}`,
    metadata: { status: parsed.data.status },
    requestId: auth.requestId,
  });

  return buildSeoApiResponse({ ok: true, updated: parsed.data }, auth.requestId);
}
