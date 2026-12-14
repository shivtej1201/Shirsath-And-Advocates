import {
  authenticateSeoAdmin,
  buildAdminPanelDisabledResponse,
  buildSeoApiResponse,
  isAdminPanelEnabled,
} from '@/lib/seo-intelligence/auth';
import { recordSeoAuditLog } from '@/lib/seo-intelligence/db';
import {
  BingConfigurationError,
  getBingConfig,
  saveEncryptedBingConnection,
} from '@/lib/seo-intelligence/providers/bing';

export async function POST(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canManageProviders' });
  if (!auth.ok) {
    return auth.response;
  }
  if (!isAdminPanelEnabled()) {
    return buildAdminPanelDisabledResponse(auth.requestId);
  }

  try {
    const config = getBingConfig();
    await saveEncryptedBingConnection({
      apiKey: config.apiKey,
      siteUrl: config.siteUrl,
      connectedByUserId: auth.user.id,
    });

    await recordSeoAuditLog({
      actorUserId: auth.user.id,
      action: 'BING_CONNECTED',
      resourceType: 'seo_provider_connection',
      resourceId: 'bing_webmaster',
      requestId: auth.requestId,
    });

    return buildSeoApiResponse(
      { ok: true, providerCode: 'bing_webmaster', status: 'connected' },
      auth.requestId
    );
  } catch (err) {
    if (err instanceof BingConfigurationError) {
      return buildSeoApiResponse(
        { ok: false, errorCode: 'PROVIDER_NOT_CONFIGURED', message: err.message },
        auth.requestId,
        503
      );
    }
    return buildSeoApiResponse(
      { ok: false, errorCode: 'REQUEST_FAILED', message: 'Unable to store Bing connection.' },
      auth.requestId,
      500
    );
  }
}
