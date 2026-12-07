import { createSupabaseServiceClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { isEncryptionConfigured } from '../crypto';
import type {
  OperationalProviderState,
  ProviderStatusSummary,
  SearchProviderCode,
} from '../types';

export function resolveOperationalProviderState(params: {
  status: ProviderStatusSummary['status'];
  envConfigured: boolean;
  tokenExpiresAt?: string | null;
  nowMs?: number;
}): OperationalProviderState {
  if (!params.envConfigured || params.status === 'not_configured' || params.status === 'disconnected') {
    return 'NOT_CONFIGURED';
  }
  if (params.status === 'error') {
    return 'ERROR';
  }
  if (params.tokenExpiresAt) {
    const expMs = Date.parse(params.tokenExpiresAt);
    if (!Number.isNaN(expMs) && expMs <= (params.nowMs ?? Date.now())) {
      return 'EXPIRED';
    }
  }
  return params.status === 'connected' ? 'CONNECTED' : 'NOT_CONFIGURED';
}

export function getProviderEnvStatus(): {
  supabaseConfigured: boolean;
  encryptionConfigured: boolean;
  gscConfigured: boolean;
  gscMissingKeys: string[];
  bingConfigured: boolean;
  bingMissingKeys: string[];
} {
  const supabaseConfigured = isSupabaseConfigured();
  const encryptionConfigured = isEncryptionConfigured();

  const gscMissingKeys: string[] = [];
  if (!process.env.GOOGLE_CLIENT_ID?.trim()) gscMissingKeys.push('GOOGLE_CLIENT_ID');
  if (!process.env.GOOGLE_CLIENT_SECRET?.trim()) gscMissingKeys.push('GOOGLE_CLIENT_SECRET');
  if (!process.env.SEO_TOKEN_ENCRYPTION_KEY?.trim()) gscMissingKeys.push('SEO_TOKEN_ENCRYPTION_KEY');

  const bingMissingKeys: string[] = [];
  if (!process.env.BING_WEBMASTER_API_KEY?.trim()) bingMissingKeys.push('BING_WEBMASTER_API_KEY');
  if (!process.env.BING_WEBMASTER_SITE_URL?.trim()) bingMissingKeys.push('BING_WEBMASTER_SITE_URL');
  if (!process.env.SEO_TOKEN_ENCRYPTION_KEY?.trim()) bingMissingKeys.push('SEO_TOKEN_ENCRYPTION_KEY');

  return {
    supabaseConfigured,
    encryptionConfigured,
    gscConfigured: gscMissingKeys.length === 0,
    gscMissingKeys,
    bingConfigured: bingMissingKeys.length === 0,
    bingMissingKeys,
  };
}

export async function getAllProviderStatuses(): Promise<ProviderStatusSummary[]> {
  const env = getProviderEnvStatus();

  const defaults: Record<SearchProviderCode, ProviderStatusSummary> = {
    google_search_console: {
      providerCode: 'google_search_console',
      displayName: 'Google Search Console',
      status: 'not_configured',
      operationalState: 'NOT_CONFIGURED',
      envConfigured: env.gscConfigured,
      propertyUri: null,
      lastVerifiedAt: null,
      lastErrorCode: null,
      missingEnvKeys: env.gscMissingKeys,
      note: env.gscConfigured
        ? 'OAuth credentials configured; authorize property connection when live.'
        : 'NOT_CONFIGURED: Awaiting live GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and SEO_TOKEN_ENCRYPTION_KEY.',
    },
    bing_webmaster: {
      providerCode: 'bing_webmaster',
      displayName: 'Bing Webmaster Tools',
      status: 'not_configured',
      operationalState: 'NOT_CONFIGURED',
      envConfigured: env.bingConfigured,
      propertyUri: process.env.BING_WEBMASTER_SITE_URL?.trim() || null,
      lastVerifiedAt: null,
      lastErrorCode: null,
      missingEnvKeys: env.bingMissingKeys,
      note: env.bingConfigured
        ? 'API credentials configured; connect verified Bing property to ingest separate Bing data.'
        : 'NOT_CONFIGURED: Awaiting live BING_WEBMASTER_API_KEY, BING_WEBMASTER_SITE_URL, and SEO_TOKEN_ENCRYPTION_KEY.',
    },
    geo_manual: {
      providerCode: 'geo_manual',
      displayName: 'GEO / AI Search Verification Ledger',
      status: 'connected',
      operationalState: 'CONNECTED',
      envConfigured: true,
      propertyUri: null,
      lastVerifiedAt: null,
      lastErrorCode: null,
      missingEnvKeys: [],
      note: 'Manual benchmark evidence log active (crawlability & SSR retrieval checks verified; AI citations strictly manual).',
    },
  };

  if (!env.supabaseConfigured) {
    return Object.values(defaults);
  }

  try {
    const service = createSupabaseServiceClient();
    const [{ data: connections }, { data: properties }] = await Promise.all([
      service
        .from('seo_provider_connections')
        .select('provider_code, status, token_expires_at, last_verified_at, last_error_code'),
      service
        .from('seo_search_properties')
        .select('provider_code, property_uri, is_primary'),
    ]);

    const propByProvider = new Map<string, string>();
    for (const p of properties ?? []) {
      const code = p.provider_code as string;
      if (!propByProvider.has(code) || p.is_primary) {
        propByProvider.set(code, p.property_uri as string);
      }
    }

    for (const c of connections ?? []) {
      const code = c.provider_code as SearchProviderCode;
      if (defaults[code]) {
        defaults[code].status = c.status as ProviderStatusSummary['status'];
        defaults[code].tokenExpiresAt = (c.token_expires_at as string | null) ?? null;
        defaults[code].lastVerifiedAt = (c.last_verified_at as string | null) ?? null;
        defaults[code].lastErrorCode = (c.last_error_code as string | null) ?? null;
        defaults[code].propertyUri = propByProvider.get(code) ?? defaults[code].propertyUri;
        defaults[code].operationalState = resolveOperationalProviderState({
          status: defaults[code].status,
          envConfigured: defaults[code].envConfigured,
          tokenExpiresAt: defaults[code].tokenExpiresAt,
        });
      }
    }
  } catch {
    // Graceful fallback when migration is not applied yet
  }

  return Object.values(defaults);
}
