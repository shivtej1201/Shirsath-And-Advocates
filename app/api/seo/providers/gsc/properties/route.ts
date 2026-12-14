import { z } from 'zod';
import {
  authenticateSeoAdmin,
  buildAdminPanelDisabledResponse,
  buildSeoApiResponse,
  isAdminPanelEnabled,
} from '@/lib/seo-intelligence/auth';
import { recordSeoAuditLog } from '@/lib/seo-intelligence/db';
import {
  GscApiError,
  GscConfigurationError,
  fetchGscVerifiedSites,
  loadEncryptedGscCredentials,
  refreshGscAccessToken,
  saveEncryptedGscConnection,
  selectPrimaryGscProperty,
} from '@/lib/seo-intelligence/providers/gsc';

const SelectPropertySchema = z
  .object({
    siteUrl: z.string().trim().min(4).max(300),
  })
  .strict();

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canManageProviders' });
  if (!auth.ok) {
    return auth.response;
  }
  if (!isAdminPanelEnabled()) {
    return buildAdminPanelDisabledResponse(auth.requestId);
  }

  try {
    let creds = await loadEncryptedGscCredentials();
    if (!creds) {
      return buildSeoApiResponse(
        {
          ok: false,
          errorCode: 'PROVIDER_NOT_CONNECTED',
          message: 'Google Search Console is NOT_CONFIGURED or not yet authorized.',
        },
        auth.requestId,
        503
      );
    }

    if (new Date(creds.expiresAt).getTime() <= Date.now() + 60_000) {
      creds = await refreshGscAccessToken({ credentials: creds });
      await saveEncryptedGscConnection({
        credentials: creds,
        connectedByUserId: auth.user.id,
      });
    }

    const properties = await fetchGscVerifiedSites({ accessToken: creds.accessToken });
    return buildSeoApiResponse({ ok: true, properties }, auth.requestId);
  } catch (err) {
    if (err instanceof GscConfigurationError) {
      return buildSeoApiResponse(
        { ok: false, errorCode: 'PROVIDER_NOT_CONFIGURED', message: err.message },
        auth.requestId,
        503
      );
    }
    if (err instanceof GscApiError) {
      return buildSeoApiResponse(
        { ok: false, errorCode: err.code, message: err.message },
        auth.requestId,
        err.status
      );
    }
    return buildSeoApiResponse(
      { ok: false, errorCode: 'REQUEST_FAILED', message: 'Unable to fetch GSC site properties.' },
      auth.requestId,
      500
    );
  }
}

export async function POST(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canManageProviders' });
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

  const parsed = SelectPropertySchema.safeParse(body);
  if (!parsed.success) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Valid verified siteUrl is required.' },
      auth.requestId,
      400
    );
  }

  try {
    await selectPrimaryGscProperty({ siteUrl: parsed.data.siteUrl });

    await recordSeoAuditLog({
      actorUserId: auth.user.id,
      action: 'GSC_PRIMARY_PROPERTY_SELECTED',
      resourceType: 'seo_search_properties',
      resourceId: parsed.data.siteUrl,
      requestId: auth.requestId,
    });

    return buildSeoApiResponse(
      { ok: true, providerCode: 'google_search_console', primarySiteUrl: parsed.data.siteUrl },
      auth.requestId
    );
  } catch (err) {
    if (err instanceof GscConfigurationError) {
      return buildSeoApiResponse(
        { ok: false, errorCode: 'PROVIDER_NOT_CONFIGURED', message: err.message },
        auth.requestId,
        503
      );
    }
    if (err instanceof GscApiError) {
      return buildSeoApiResponse(
        { ok: false, errorCode: err.code, message: err.message },
        auth.requestId,
        err.status
      );
    }
    return buildSeoApiResponse(
      { ok: false, errorCode: 'REQUEST_FAILED', message: 'Unable to select GSC site property.' },
      auth.requestId,
      500
    );
  }
}
