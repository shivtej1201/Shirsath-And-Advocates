import {
  authenticateSeoAdmin,
  buildAdminPanelDisabledResponse,
  buildSeoApiResponse,
  isAdminPanelEnabled,
} from '@/lib/seo-intelligence/auth';
import { recordSeoAuditLog } from '@/lib/seo-intelligence/db';
import { createSupabaseServiceClient, isSupabaseConfigured } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canManageProviders' });
  if (!auth.ok) {
    return auth.response;
  }
  if (!isAdminPanelEnabled()) {
    return buildAdminPanelDisabledResponse(auth.requestId);
  }

  if (!isSupabaseConfigured()) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'CONFIGURATION_ERROR', message: 'Database not configured.' },
      auth.requestId,
      503
    );
  }

  const service = createSupabaseServiceClient();
  await service
    .from('seo_provider_connections')
    .update({
      status: 'disconnected',
      encrypted_credentials: null,
      updated_at: new Date().toISOString(),
    })
    .eq('provider_code', 'bing_webmaster');

  await recordSeoAuditLog({
    actorUserId: auth.user.id,
    action: 'BING_DISCONNECTED',
    resourceType: 'seo_provider_connection',
    resourceId: 'bing_webmaster',
    requestId: auth.requestId,
  });

  return buildSeoApiResponse({ ok: true, providerCode: 'bing_webmaster', status: 'disconnected' }, auth.requestId);
}
