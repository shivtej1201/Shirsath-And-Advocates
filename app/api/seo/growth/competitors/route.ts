import { z } from 'zod';
import {
  authenticateSeoAdmin,
  buildAdminPanelDisabledResponse,
  buildSeoApiResponse,
  isAdminPanelEnabled,
} from '@/lib/seo-intelligence/auth';
import { recordSeoAuditLog } from '@/lib/seo-intelligence/db';
import { validateCompetitorSiteInput } from '@/lib/seo-intelligence/growth/sources-and-links';
import { createSupabaseServiceClient, isSupabaseConfigured } from '@/lib/supabase/server';

const AddCompetitorSchema = z.object({
  domainOrUrl: z.string().trim().min(4).max(255),
  displayName: z.string().trim().min(2).max(160),
  regionScope: z.string().trim().min(2).max(120).default('Maharashtra'),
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
    return buildSeoApiResponse(
      { ok: true, persisted: false, competitors: [] },
      auth.requestId
    );
  }

  const service = createSupabaseServiceClient();
  const { data } = await service
    .from('seo_competitor_sites')
    .select('*')
    .order('created_at', { ascending: false });

  return buildSeoApiResponse(
    { ok: true, persisted: true, competitors: data ?? [] },
    auth.requestId
  );
}

export async function POST(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canGenerateProposals' });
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

  const parsed = AddCompetitorSchema.safeParse(body);
  if (!parsed.success) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid competitor input.' },
      auth.requestId,
      400
    );
  }

  const checked = validateCompetitorSiteInput(parsed.data);
  if (!checked.ok) {
    return buildSeoApiResponse(
      { ok: false, errorCode: checked.errorCode, message: checked.message },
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
  await service.from('seo_competitor_sites').upsert(
    {
      domain: checked.site.domain,
      display_name: checked.site.displayName,
      region_scope: checked.site.regionScope,
      tracking_enabled: checked.site.trackingEnabled,
      added_by_user_id: auth.user.id,
    },
    { onConflict: 'domain' }
  );

  await recordSeoAuditLog({
    actorUserId: auth.user.id,
    action: 'COMPETITOR_SITE_ADDED',
    resourceType: 'seo_competitor_sites',
    resourceId: checked.site.domain,
    metadata: { regionScope: checked.site.regionScope },
    requestId: auth.requestId,
  });

  return buildSeoApiResponse({ ok: true, competitor: checked.site }, auth.requestId, 201);
}
