import { NextResponse } from 'next/server';
import { getSiteUrl } from '@/lib/constants';
import {
  authenticateSeoAdmin,
  buildAdminPanelDisabledResponse,
  buildSeoApiResponse,
  isAdminPanelEnabled,
  SEO_ADMIN_NOINDEX_HEADER,
} from '@/lib/seo-intelligence/auth';
import { recordSeoAuditLog } from '@/lib/seo-intelligence/db';
import {
  exchangeGscCodeForTokens,
  GscApiError,
  GscConfigurationError,
  saveEncryptedGscConnection,
  verifySignedGscState,
} from '@/lib/seo-intelligence/providers/gsc';

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canManageProviders' });
  if (!auth.ok) {
    return auth.response;
  }
  if (!isAdminPanelEnabled()) {
    return buildAdminPanelDisabledResponse(auth.requestId);
  }

  const reqUrl = new URL(request.url);
  const code = reqUrl.searchParams.get('code')?.trim() ?? '';
  const state = reqUrl.searchParams.get('state')?.trim() ?? '';
  const oauthError = reqUrl.searchParams.get('error')?.trim() ?? '';

  if (oauthError) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'OAUTH_DENIED', message: 'Google Search Console authorization was declined.' },
      auth.requestId,
      400
    );
  }

  if (!code || !state) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Missing OAuth code or state.' },
      auth.requestId,
      400
    );
  }

  try {
    const verified = verifySignedGscState({ state });
    if (verified.userId !== auth.user.id) {
      return buildSeoApiResponse(
        { ok: false, errorCode: 'FORBIDDEN', message: 'OAuth state user mismatch.' },
        auth.requestId,
        403
      );
    }

    const credentials = await exchangeGscCodeForTokens({ code });
    await saveEncryptedGscConnection({
      credentials,
      connectedByUserId: auth.user.id,
    });

    await recordSeoAuditLog({
      actorUserId: auth.user.id,
      action: 'GSC_OAUTH_CONNECTED',
      resourceType: 'seo_provider_connection',
      resourceId: 'google_search_console',
      requestId: auth.requestId,
    });

    return NextResponse.redirect(new URL('/admin/seo/operations?connected=gsc', getSiteUrl()), {
      status: 302,
      headers: {
        'X-Robots-Tag': SEO_ADMIN_NOINDEX_HEADER,
        'Cache-Control': 'no-store, max-age=0',
      },
    });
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
      { ok: false, errorCode: 'REQUEST_FAILED', message: 'Failed to finalize GSC OAuth callback.' },
      auth.requestId,
      500
    );
  }
}
