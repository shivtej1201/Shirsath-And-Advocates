import { createSupabaseServiceClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { decryptCredentialPayload, encryptCredentialPayload } from '../crypto';
import type { PagePerformanceObservation, SearchQueryObservation } from '../types';
import { fetchWithTimeoutAndRetry, normalizeObservedCanonicalPath } from './gsc';

export class BingConfigurationError extends Error {
  constructor(message = 'Bing Webmaster API credentials are NOT_CONFIGURED.') {
    super(message);
    this.name = 'BingConfigurationError';
  }
}

export class BingApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly retryable: boolean;

  constructor(message: string, status: number, code: string, retryable = false) {
    super(message);
    this.name = 'BingApiError';
    this.status = status;
    this.code = code;
    this.retryable = retryable;
  }
}

export function getBingConfig(overrides?: { apiKey?: string; siteUrl?: string }): {
  apiKey: string;
  siteUrl: string;
} {
  const apiKey = (overrides?.apiKey ?? process.env.BING_WEBMASTER_API_KEY ?? '').trim();
  const siteUrl = (overrides?.siteUrl ?? process.env.BING_WEBMASTER_SITE_URL ?? '').trim();
  if (!apiKey || !siteUrl) {
    throw new BingConfigurationError();
  }
  return { apiKey, siteUrl };
}

export function parseBingDateString(raw: string): string {
  const msMatch = raw.match(/\/Date\((\d+)(?:[+-]\d{4})?\)\//);
  if (msMatch) {
    const ms = Number.parseInt(msMatch[1], 10);
    return new Date(ms).toISOString().slice(0, 10);
  }
  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

interface BingRawQueryStat {
  Query?: string;
  Date?: string;
  Clicks?: number;
  Impressions?: number;
  AvgClickPosition?: number;
  AvgImpressionPosition?: number;
}

interface BingRawPageStat {
  Page?: string;
  Date?: string;
  Clicks?: number;
  Impressions?: number;
  AvgClickPosition?: number;
  AvgImpressionPosition?: number;
}

export interface BingCrawlStatsSummary {
  date: string;
  crawledPages: number;
  crawlErrors: number;
  inIndex: number;
  blockedByRobots: number;
}

async function callBingEndpoint<T>(params: {
  methodName: 'GetQueryStats' | 'GetPageStats' | 'GetCrawlStats' | 'GetUrlInfo' | 'GetFeeds';
  apiKey: string;
  siteUrl: string;
  extraParams?: Record<string, string>;
  fetchImpl?: typeof fetch;
}): Promise<T> {
  const fetchFn = params.fetchImpl ?? fetch;
  const endpoint = new URL(
    `https://ssl.bing.com/webmaster/api.svc/json/${params.methodName}`
  );
  endpoint.searchParams.set('apikey', params.apiKey);
  endpoint.searchParams.set('siteUrl', params.siteUrl);
  for (const [k, v] of Object.entries(params.extraParams ?? {})) {
    endpoint.searchParams.set(k, v);
  }

  const res = await fetchWithTimeoutAndRetry({
    url: endpoint.toString(),
    init: { method: 'GET' },
    fetchImpl: fetchFn,
    retryDelayMs: params.fetchImpl ? 0 : 200,
  });
  if (res.status === 429) {
    throw new BingApiError('Bing Webmaster API rate limit reached.', 429, 'RATE_LIMITED', true);
  }
  if (!res.ok) {
    throw new BingApiError(
      `Bing Webmaster API error (${res.status}).`,
      res.status,
      'BING_API_FAILED',
      res.status >= 500
    );
  }

  const json = (await res.json()) as { d?: T; ErrorCode?: number; Message?: string };
  if (json.ErrorCode && json.ErrorCode !== 0) {
    throw new BingApiError(
      json.Message ?? `Bing error code ${json.ErrorCode}`,
      502,
      'BING_API_ERROR',
      false
    );
  }
  return (json.d ?? (json as unknown as T)) as T;
}

export async function fetchBingQueryObservations(params: {
  apiKey: string;
  siteUrl: string;
  fetchImpl?: typeof fetch;
}): Promise<SearchQueryObservation[]> {
  const rawList = await callBingEndpoint<BingRawQueryStat[]>({
    methodName: 'GetQueryStats',
    apiKey: params.apiKey,
    siteUrl: params.siteUrl,
    fetchImpl: params.fetchImpl,
  });

  if (!Array.isArray(rawList)) {
    return [];
  }

  return rawList.map((row) => {
    const clicks = Math.max(0, Math.round(Number(row.Clicks ?? 0)));
    const impressions = Math.max(0, Math.round(Number(row.Impressions ?? 0)));
    const ctr = impressions > 0 ? Math.min(1, clicks / impressions) : 0;
    const position = Math.max(
      0,
      Number(row.AvgImpressionPosition ?? row.AvgClickPosition ?? 0)
    );

    return {
      providerCode: 'bing_webmaster',
      observedDate: row.Date ? parseBingDateString(row.Date) : new Date().toISOString().slice(0, 10),
      queryText: (row.Query ?? '').trim(),
      canonicalPath: '/',
      country: 'ind',
      device: 'all',
      searchAppearance: 'bing_organic',
      clicks,
      impressions,
      ctr,
      position,
    };
  });
}

export async function fetchBingPageObservations(params: {
  apiKey: string;
  siteUrl: string;
  fetchImpl?: typeof fetch;
}): Promise<PagePerformanceObservation[]> {
  const rawList = await callBingEndpoint<BingRawPageStat[]>({
    methodName: 'GetPageStats',
    apiKey: params.apiKey,
    siteUrl: params.siteUrl,
    fetchImpl: params.fetchImpl,
  });

  if (!Array.isArray(rawList)) {
    return [];
  }

  return rawList.map((row) => {
    const clicks = Math.max(0, Math.round(Number(row.Clicks ?? 0)));
    const impressions = Math.max(0, Math.round(Number(row.Impressions ?? 0)));
    const ctr = impressions > 0 ? Math.min(1, clicks / impressions) : 0;
    const position = Math.max(
      0,
      Number(row.AvgImpressionPosition ?? row.AvgClickPosition ?? 0)
    );

    return {
      providerCode: 'bing_webmaster',
      observedDate: row.Date ? parseBingDateString(row.Date) : new Date().toISOString().slice(0, 10),
      canonicalPath: normalizeObservedCanonicalPath(row.Page ?? '/'),
      clicks,
      impressions,
      ctr,
      position,
    };
  });
}

export async function fetchBingCrawlStats(params: {
  apiKey: string;
  siteUrl: string;
  fetchImpl?: typeof fetch;
}): Promise<BingCrawlStatsSummary[]> {
  const rawList = await callBingEndpoint<
    Array<{
      Date?: string;
      CrawledPages?: number;
      CrawlErrors?: number;
      InIndex?: number;
      BlockedByRobotsTxt?: number;
    }>
  >({
    methodName: 'GetCrawlStats',
    apiKey: params.apiKey,
    siteUrl: params.siteUrl,
    fetchImpl: params.fetchImpl,
  });

  if (!Array.isArray(rawList)) {
    return [];
  }

  return rawList.map((row) => ({
    date: row.Date ? parseBingDateString(row.Date) : new Date().toISOString().slice(0, 10),
    crawledPages: Number(row.CrawledPages ?? 0),
    crawlErrors: Number(row.CrawlErrors ?? 0),
    inIndex: Number(row.InIndex ?? 0),
    blockedByRobots: Number(row.BlockedByRobotsTxt ?? 0),
  }));
}

export async function saveEncryptedBingConnection(params: {
  apiKey: string;
  siteUrl: string;
  connectedByUserId: string;
}): Promise<void> {
  if (!isSupabaseConfigured()) {
    throw new BingConfigurationError('Database service is not configured.');
  }
  const encrypted = encryptCredentialPayload(
    { apiKey: params.apiKey, siteUrl: params.siteUrl },
    { keyVersion: 'v1', aad: 'bing_webmaster' }
  );
  const service = createSupabaseServiceClient();
  const nowIso = new Date().toISOString();

  const { data: connRow, error: connErr } = await service
    .from('seo_provider_connections')
    .upsert(
      {
        provider_code: 'bing_webmaster',
        status: 'connected',
        encrypted_credentials: encrypted,
        key_version: 'v1',
        scopes: ['webmaster.readonly'],
        connected_by_user_id: params.connectedByUserId,
        last_verified_at: nowIso,
        last_error_code: null,
        updated_at: nowIso,
      },
      { onConflict: 'provider_code' }
    )
    .select('id')
    .single();

  if (connErr || !connRow?.id) {
    throw new Error('Failed to persist Bing Webmaster provider connection.');
  }

  const propWriteRes = await service.from('seo_search_properties').upsert(
    {
      connection_id: connRow.id,
      provider_code: 'bing_webmaster',
      property_uri: params.siteUrl,
      verification_state: 'verified',
      is_primary: true,
      updated_at: nowIso,
    },
    { onConflict: 'provider_code,property_uri' }
  );
  if (propWriteRes?.error) {
    throw new Error('Failed to persist Bing Webmaster site property.');
  }
}

export async function loadEncryptedBingCredentials(): Promise<{
  apiKey: string;
  siteUrl: string;
} | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }
  const service = createSupabaseServiceClient();
  const { data } = await service
    .from('seo_provider_connections')
    .select('status, encrypted_credentials')
    .eq('provider_code', 'bing_webmaster')
    .maybeSingle();

  if (!data?.encrypted_credentials || data.status !== 'connected') {
    return null;
  }
  return decryptCredentialPayload<{ apiKey: string; siteUrl: string }>(
    data.encrypted_credentials,
    { aad: 'bing_webmaster' }
  ).data;
}

export interface BingSitemapSummary {
  sitemapUrl: string;
  status: string;
  urlCount: number | null;
  lastCrawledAt: string | null;
  submittedAt: string | null;
}

export async function fetchBingSitemapInfo(params: {
  apiKey: string;
  siteUrl: string;
  fetchImpl?: typeof fetch;
}): Promise<BingSitemapSummary[]> {
  const rawList = await callBingEndpoint<
    Array<{
      Url?: string;
      Status?: string;
      UrlCount?: number;
      LastCrawled?: string;
      Submitted?: string;
    }>
  >({
    methodName: 'GetFeeds',
    apiKey: params.apiKey,
    siteUrl: params.siteUrl,
    fetchImpl: params.fetchImpl,
  });

  if (!Array.isArray(rawList)) {
    return [];
  }

  return rawList
    .filter((item) => Boolean(item.Url))
    .map((item) => ({
      sitemapUrl: String(item.Url),
      status: item.Status?.trim() || 'unknown',
      urlCount: typeof item.UrlCount === 'number' ? item.UrlCount : null,
      lastCrawledAt: item.LastCrawled ? parseBingDateString(item.LastCrawled) : null,
      submittedAt: item.Submitted ? parseBingDateString(item.Submitted) : null,
    }));
}
