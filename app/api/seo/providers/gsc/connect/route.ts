import {
  authenticateSeoAdmin,
  buildAdminPanelDisabledResponse,
  buildSeoApiResponse,
  isAdminPanelEnabled,
} from '@/lib/seo-intelligence/auth';
import { recordSeoAuditLog } from '@/lib/seo-intelligence/db';
import {
  buildGscAuthorizationUrl,
  createSignedGscState,
  GscConfigurationError,
} from '@/lib/seo-intelligence/providers/gsc';

export async function POST(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canManageProviders' });
  if (!auth.ok) {
    return auth.response;
  }
  if (!isAdminPanelEnabled()) {
    return buildAdminPanelDisabledResponse(auth.requestId);
  }

  try {
    const state = createSignedGscState({ userId: auth.user.id });
    const authorizationUrl = buildGscAuthorizationUrl(state);

    await recordSeoAuditLog({
      actorUserId: auth.user.id,
      action: 'GSC_OAUTH_CONNECT_INITIATED',
      resourceType: 'seo_provider_connection',
      resourceId: 'google_search_console',
      requestId: auth.requestId,
    });

    return buildSeoApiResponse({ ok: true, authorizationUrl }, auth.requestId);
  } catch (err) {
    if (err instanceof GscConfigurationError) {
      return buildSeoApiResponse(
        { ok: false, errorCode: 'PROVIDER_NOT_CONFIGURED', message: err.message },
        auth.requestId,
        503
      );
    }
    return buildSeoApiResponse(
      { ok: false, errorCode: 'REQUEST_FAILED', message: 'Unable to initiate GSC OAuth connect.' },
      auth.requestId,
      500
    );
  }
}
