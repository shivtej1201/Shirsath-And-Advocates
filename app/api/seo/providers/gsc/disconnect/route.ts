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
      token_expires_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq('provider_code', 'google_search_console');

  await recordSeoAuditLog({
    actorUserId: auth.user.id,
    action: 'GSC_DISCONNECTED',
    resourceType: 'seo_provider_connection',
    resourceId: 'google_search_console',
    requestId: auth.requestId,
  });

  return buildSeoApiResponse({ ok: true, providerCode: 'google_search_console', status: 'disconnected' }, auth.requestId);
}
