import { createHmac, timingSafeEqual } from 'node:crypto';
import { getSiteUrl } from '@/lib/constants';
import { createSupabaseServiceClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { decryptCredentialPayload, encryptCredentialPayload } from '../crypto';
import type {
  PagePerformanceObservation,
  SearchQueryObservation,
  UrlInspectionRecord,
} from '../types';

export const GSC_READONLY_SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';
const OAUTH_STATE_TTL_MS = 10 * 60 * 1000;

export async function fetchWithTimeoutAndRetry(params: {
  url: string;
  init?: RequestInit;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  maxRetries?: number;
  retryDelayMs?: number;
}): Promise<Response> {
  const fetchFn = params.fetchImpl ?? fetch;
  const timeoutMs = params.timeoutMs ?? 12_000;
  const maxRetries = Math.max(0, Math.min(params.maxRetries ?? 2, 4));
  const retryDelayMs = params.retryDelayMs ?? 150;

  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      const res = await fetchFn(params.url, {
        ...params.init,
        signal: params.init?.signal ?? AbortSignal.timeout(timeoutMs),
      });
      if ((res.status === 429 || res.status >= 500) && attempt < maxRetries) {
        if (retryDelayMs > 0) {
          await new Promise((resolve) => setTimeout(resolve, retryDelayMs * (attempt + 1)));
        }
        continue;
      }
      return res;
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries && retryDelayMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, retryDelayMs * (attempt + 1)));
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Provider network request failed.');
}

export class GscConfigurationError extends Error {
  constructor(message = 'Google Search Console credentials are NOT_CONFIGURED.') {
    super(message);
    this.name = 'GscConfigurationError';
  }
}

export class GscApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly retryable: boolean;

  constructor(message: string, status: number, code: string, retryable = false) {
    super(message);
    this.name = 'GscApiError';
    this.status = status;
    this.code = code;
    this.retryable = retryable;
  }
}

export interface GscStoredCredentials {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  scope: string;
}

export function getGscOAuthConfig(): {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
} {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim() ?? '';
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() ?? '';
  const redirectUri =
    process.env.GOOGLE_OAUTH_REDIRECT_URI?.trim() ||
    `${getSiteUrl()}/api/seo/providers/gsc/callback`;

  if (!clientId || !clientSecret) {
    throw new GscConfigurationError();
  }

  return { clientId, clientSecret, redirectUri };
}

function getOAuthStateSecret(): string {
  const secret =
    process.env.SEO_TOKEN_ENCRYPTION_KEY?.trim() ||
    process.env.GOOGLE_CLIENT_SECRET?.trim() ||
    '';
  if (!secret) {
    throw new GscConfigurationError('OAuth state signing key is not configured.');
  }
  return secret;
}

export function createSignedGscState(params: {
  userId: string;
  nowMs?: number;
  secret?: string;
}): string {
  const nowMs = params.nowMs ?? Date.now();
  const secret = params.secret ?? getOAuthStateSecret();
  const payload = JSON.stringify({
    uid: params.userId,
    ts: nowMs,
    exp: nowMs + OAUTH_STATE_TTL_MS,
  });
  const encoded = Buffer.from(payload, 'utf8').toString('base64url');
  const sig = createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySignedGscState(params: {
  state: string;
  nowMs?: number;
  secret?: string;
}): { userId: string } {
  const secret = params.secret ?? getOAuthStateSecret();
  const parts = params.state.split('.');
  if (parts.length !== 2) {
    throw new GscApiError('Invalid OAuth state parameter.', 400, 'INVALID_STATE', false);
  }
  const [encoded, sig] = parts;
  const expectedSig = createHmac('sha256', secret).update(encoded).digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    throw new GscApiError('OAuth state signature mismatch.', 403, 'INVALID_STATE', false);
  }

  const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
    uid?: string;
    exp?: number;
  };
  const nowMs = params.nowMs ?? Date.now();
  if (!parsed.uid || !parsed.exp || nowMs > parsed.exp) {
    throw new GscApiError('OAuth state token has expired.', 400, 'EXPIRED_STATE', false);
  }

  return { userId: parsed.uid };
}

export function buildGscAuthorizationUrl(state: string): string {
  const { clientId, redirectUri } = getGscOAuthConfig();
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', GSC_READONLY_SCOPE);
  url.searchParams.set('access_type', 'offline');
  url.searchParams.set('prompt', 'consent');
  url.searchParams.set('state', state);
  return url.toString();
}

export async function exchangeGscCodeForTokens(params: {
  code: string;
  fetchImpl?: typeof fetch;
}): Promise<GscStoredCredentials> {
  const { clientId, clientSecret, redirectUri } = getGscOAuthConfig();
  const fetchFn = params.fetchImpl ?? fetch;

  const body = new URLSearchParams({
    code: params.code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: redirectUri,
    grant_type: 'authorization_code',
  });

  const res = await fetchFn('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });

  if (!res.ok) {
    throw new GscApiError('Failed to exchange Google OAuth code.', res.status, 'OAUTH_EXCHANGE_FAILED');
  }

  const json = (await res.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    scope?: string;
  };

  if (!json.access_token) {
    throw new GscApiError('Missing access token in Google OAuth response.', 502, 'OAUTH_EXCHANGE_FAILED');
  }

  const expiresInSec = typeof json.expires_in === 'number' ? json.expires_in : 3600;
  return {
    accessToken: json.access_token,
    refreshToken: json.refresh_token ?? '',
    expiresAt: new Date(Date.now() + expiresInSec * 1000).toISOString(),
    scope: json.scope ?? GSC_READONLY_SCOPE,
  };
}

export async function refreshGscAccessToken(params: {
  credentials: GscStoredCredentials;
  fetchImpl?: typeof fetch;
}): Promise<GscStoredCredentials> {
  if (!params.credentials.refreshToken) {
    throw new GscApiError('No Google OAuth refresh token available.', 401, 'REFRESH_UNAVAILABLE');
  }
  const { clientId, clientSecret } = getGscOAuthConfig();
  const fetchFn = params.fetchImpl ?? fetch;

  const body = new URLSearchParams({
    refresh_token: params.credentials.refreshToken,
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: 'refresh_token',
  });

  const res = await fetchFn('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });

  if (!res.ok) {
    throw new GscApiError('Failed to refresh Google OAuth token.', res.status, 'OAUTH_REFRESH_FAILED');
  }

  const json = (await res.json()) as { access_token?: string; expires_in?: number; scope?: string };
  if (!json.access_token) {
    throw new GscApiError('Missing refreshed access token.', 502, 'OAUTH_REFRESH_FAILED');
  }

  const expiresInSec = typeof json.expires_in === 'number' ? json.expires_in : 3600;
  return {
    accessToken: json.access_token,
    refreshToken: params.credentials.refreshToken,
    expiresAt: new Date(Date.now() + expiresInSec * 1000).toISOString(),
    scope: json.scope ?? params.credentials.scope,
  };
}

export function normalizeObservedCanonicalPath(rawPageUrl: string): string {
  try {
    const parsed = new URL(rawPageUrl);
    const cleaned = parsed.pathname.replace(/\/{2,}/g, '/').replace(/\/+$/, '');
    return cleaned || '/';
  } catch {
    const cleaned = rawPageUrl.trim().replace(/\/{2,}/g, '/').replace(/\/+$/, '');
    return cleaned.startsWith('/') ? cleaned || '/' : `/${cleaned}`;
  }
}

export async function fetchGscSearchAnalytics(params: {
  accessToken: string;
  siteUrl: string;
  startDate: string;
  endDate: string;
  dimensions: Array<'date' | 'query' | 'page' | 'country' | 'device' | 'searchAppearance'>;
  rowLimit?: number;
  maxPages?: number;
  fetchImpl?: typeof fetch;
}): Promise<
  Array<{
    keys: string[];
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  }>
> {
  const fetchFn = params.fetchImpl ?? fetch;
  const rowLimit = Math.min(Math.max(params.rowLimit ?? 5000, 1), 25000);
  const maxPages = params.maxPages ?? 5;
  const endpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(
    params.siteUrl
  )}/searchAnalytics/query`;

  const allRows: Array<{
    keys: string[];
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  }> = [];

  for (let pageIdx = 0; pageIdx < maxPages; pageIdx += 1) {
    const startRow = pageIdx * rowLimit;
    const res = await fetchWithTimeoutAndRetry({
      url: endpoint,
      init: {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${params.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          startDate: params.startDate,
          endDate: params.endDate,
          dimensions: params.dimensions,
          rowLimit,
          startRow,
        }),
      },
      fetchImpl: fetchFn,
      retryDelayMs: params.fetchImpl ? 0 : 200,
    });

    if (res.status === 429) {
      throw new GscApiError('Google Search Console API rate limit reached.', 429, 'RATE_LIMITED', true);
    }
    if (!res.ok) {
      throw new GscApiError(
        `Google Search Console API error (${res.status}).`,
        res.status,
        'GSC_QUERY_FAILED',
        res.status >= 500
      );
    }

    const payload = (await res.json()) as {
      rows?: Array<{
        keys?: string[];
        clicks?: number;
        impressions?: number;
        ctr?: number;
        position?: number;
      }>;
    };

    const batch = payload.rows ?? [];
    for (const row of batch) {
      allRows.push({
        keys: row.keys ?? [],
        clicks: Number(row.clicks ?? 0),
        impressions: Number(row.impressions ?? 0),
        ctr: Number(row.ctr ?? 0),
        position: Number(row.position ?? 0),
      });
    }

    if (batch.length < rowLimit) {
      break;
    }
  }

  return allRows;
}

export function mapGscRowsToQueryObservations(
  rows: Array<{
    keys: string[];
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  }>
): SearchQueryObservation[] {
  return rows.map((row) => {
    const [observedDate = '', queryText = '', pageUrl = '/', country = 'ind', device = 'all', searchAppearance = 'standard'] =
      row.keys;
    return {
      providerCode: 'google_search_console',
      observedDate,
      queryText: queryText.trim(),
      canonicalPath: normalizeObservedCanonicalPath(pageUrl),
      country: country.toLowerCase() || 'ind',
      device: device.toLowerCase() || 'all',
      searchAppearance: searchAppearance || 'standard',
      clicks: Math.max(0, Math.round(row.clicks)),
      impressions: Math.max(0, Math.round(row.impressions)),
      ctr: Math.min(1, Math.max(0, Number(row.ctr))),
      position: Math.max(0, Number(row.position)),
    };
  });
}

export function mapGscRowsToPageObservations(
  rows: Array<{
    keys: string[];
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  }>
): PagePerformanceObservation[] {
  return rows.map((row) => {
    const [observedDate = '', pageUrl = '/'] = row.keys;
    return {
      providerCode: 'google_search_console',
      observedDate,
      canonicalPath: normalizeObservedCanonicalPath(pageUrl),
      clicks: Math.max(0, Math.round(row.clicks)),
      impressions: Math.max(0, Math.round(row.impressions)),
      ctr: Math.min(1, Math.max(0, Number(row.ctr))),
      position: Math.max(0, Number(row.position)),
    };
  });
}

export async function runQuotaBoundedUrlInspectionBatch(params: {
  accessToken: string;
  siteUrl: string;
  canonicalPaths: string[];
  quotaLimit?: number;
  quotaBatchId: string;
  fetchImpl?: typeof fetch;
}): Promise<{
  records: UrlInspectionRecord[];
  haltedByQuota: boolean;
}> {
  const fetchFn = params.fetchImpl ?? fetch;
  const maxBatch = Math.min(Math.max(params.quotaLimit ?? 50, 1), 200);
  const queue = params.canonicalPaths.slice(0, maxBatch);
  const records: UrlInspectionRecord[] = [];
  let haltedByQuota = false;

  const baseSite = params.siteUrl.startsWith('sc-domain:')
    ? `https://${params.siteUrl.slice('sc-domain:'.length)}`
    : params.siteUrl.replace(/\/+$/, '');

  for (const canonicalPath of queue) {
    const inspectionUrl = canonicalPath === '/' ? `${baseSite}/` : `${baseSite}${canonicalPath}`;
    const res = await fetchFn('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inspectionUrl,
        siteUrl: params.siteUrl,
      }),
    });

    if (res.status === 429) {
      haltedByQuota = true;
      break;
    }

    if (!res.ok) {
      continue;
    }

    const payload = (await res.json()) as {
      inspectionResult?: {
        indexStatusResult?: {
          verdict?: string;
          coverageState?: string;
          indexingState?: string;
          lastCrawlTime?: string;
          googleCanonical?: string;
          userCanonical?: string;
          robotsTxtState?: string;
        };
        mobileUsabilityResult?: {
          verdict?: string;
        };
      };
    };

    const idx = payload.inspectionResult?.indexStatusResult;
    records.push({
      canonicalPath,
      inspectedAt: new Date().toISOString(),
      verdict: idx?.verdict ?? 'UNKNOWN',
      coverageState: idx?.coverageState ?? 'UNKNOWN',
      indexingState: idx?.indexingState ?? 'UNKNOWN',
      lastCrawlTime: idx?.lastCrawlTime ?? null,
      googleCanonical: idx?.googleCanonical ?? null,
      userCanonical: idx?.userCanonical ?? null,
      robotsTxtState: idx?.robotsTxtState ?? null,
      mobileUsabilityVerdict: payload.inspectionResult?.mobileUsabilityResult?.verdict ?? null,
      quotaBatchId: params.quotaBatchId,
    });
  }

  return { records, haltedByQuota };
}

export async function saveEncryptedGscConnection(params: {
  credentials: GscStoredCredentials;
  connectedByUserId: string;
}): Promise<void> {
  if (!isSupabaseConfigured()) {
    throw new GscConfigurationError('Database service is not configured.');
  }
  const encrypted = encryptCredentialPayload(params.credentials, {
    keyVersion: 'v1',
    aad: 'google_search_console',
  });
  const service = createSupabaseServiceClient();
  const nowIso = new Date().toISOString();

  const connWriteRes = await service.from('seo_provider_connections').upsert(
    {
      provider_code: 'google_search_console',
      status: 'connected',
      encrypted_credentials: encrypted,
      key_version: 'v1',
      token_expires_at: params.credentials.expiresAt,
      scopes: [params.credentials.scope],
      connected_by_user_id: params.connectedByUserId,
      last_verified_at: nowIso,
      last_error_code: null,
      updated_at: nowIso,
    },
    { onConflict: 'provider_code' }
  );
  if (connWriteRes?.error) {
    throw new GscApiError('Failed to persist GSC provider connection.', 500, 'GSC_DB_ERROR', true);
  }
}

export async function loadEncryptedGscCredentials(): Promise<GscStoredCredentials | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }
  const service = createSupabaseServiceClient();
  const { data } = await service
    .from('seo_provider_connections')
    .select('status, encrypted_credentials')
    .eq('provider_code', 'google_search_console')
    .maybeSingle();

  if (!data?.encrypted_credentials || data.status !== 'connected') {
    return null;
  }

  const decrypted = decryptCredentialPayload<GscStoredCredentials>(data.encrypted_credentials, {
    aad: 'google_search_console',
  });
  return decrypted.data;
}

export interface GscVerifiedSiteEntry {
  siteUrl: string;
  permissionLevel: string;
  verified: boolean;
}

export async function fetchGscVerifiedSites(params: {
  accessToken: string;
  fetchImpl?: typeof fetch;
}): Promise<GscVerifiedSiteEntry[]> {
  const fetchFn = params.fetchImpl ?? fetch;
  const res = await fetchWithTimeoutAndRetry({
    url: 'https://www.googleapis.com/webmasters/v3/sites',
    init: {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
      },
    },
    fetchImpl: fetchFn,
    retryDelayMs: params.fetchImpl ? 0 : 200,
  });

  if (res.status === 429) {
    throw new GscApiError('Google Search Console API rate limit reached.', 429, 'RATE_LIMITED', true);
  }
  if (!res.ok) {
    throw new GscApiError(
      `Failed to list GSC verified properties (${res.status}).`,
      res.status,
      'GSC_SITES_LIST_FAILED',
      res.status >= 500
    );
  }

  const json = (await res.json()) as {
    siteEntry?: Array<{ siteUrl?: string; permissionLevel?: string }>;
  };

  return (json.siteEntry ?? [])
    .filter((entry) => Boolean(entry.siteUrl))
    .map((entry) => {
      const level = entry.permissionLevel ?? 'siteUnverifiedUser';
      return {
        siteUrl: String(entry.siteUrl),
        permissionLevel: level,
        verified: level !== 'siteUnverifiedUser',
      };
    });
}

export async function selectPrimaryGscProperty(params: {
  siteUrl: string;
}): Promise<void> {
  if (!isSupabaseConfigured()) {
    throw new GscConfigurationError('Database service is not configured.');
  }
  const normalizedSite = params.siteUrl.trim();
  if (!normalizedSite) {
    throw new GscApiError('Verified property URI is required.', 400, 'VALIDATION_ERROR');
  }

  const service = createSupabaseServiceClient();
  const { data: conn } = await service
    .from('seo_provider_connections')
    .select('id, status')
    .eq('provider_code', 'google_search_console')
    .maybeSingle();

  if (!conn?.id || conn.status !== 'connected') {
    throw new GscApiError('Google Search Console is not connected yet.', 400, 'PROVIDER_NOT_CONNECTED');
  }

  const nowIso = new Date().toISOString();
  const clearPrimaryRes = await service
    .from('seo_search_properties')
    .update({ is_primary: false, updated_at: nowIso })
    .eq('provider_code', 'google_search_console');
  if (clearPrimaryRes?.error) {
    throw new GscApiError('Failed to update primary GSC properties.', 500, 'GSC_DB_ERROR', true);
  }

  const upsertPropRes = await service.from('seo_search_properties').upsert(
    {
      connection_id: conn.id,
      provider_code: 'google_search_console',
      property_uri: normalizedSite,
      verification_state: 'verified',
      is_primary: true,
      updated_at: nowIso,
    },
    { onConflict: 'provider_code,property_uri' }
  );
  if (upsertPropRes?.error) {
    throw new GscApiError('Failed to persist selected GSC property.', 500, 'GSC_DB_ERROR', true);
  }
}
