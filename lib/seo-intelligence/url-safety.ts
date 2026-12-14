import dns from 'node:dns/promises';
import net from 'node:net';
import { CURRENT_DEPLOYED_PRODUCTION_ORIGIN } from '@/lib/constants';

const PRIVATE_HOSTNAME_PATTERN =
  /^(?:localhost|.*\.localhost|.*\.local|.*\.internal|metadata\.google\.internal|169\.254\.\d+\.\d+)$/i;

export function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split('.').map((n) => Number.parseInt(n, 10));
  if (parts.length !== 4 || parts.some((p) => Number.isNaN(p) || p < 0 || p > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 10 || a === 127 || a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 192 && b === 168) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a >= 224) return true;
  return false;
}

export function isPrivateIpv6(ip: string): boolean {
  const normalized = ip.toLowerCase();
  if (normalized === '::1' || normalized === '::') return true;
  if (normalized.startsWith('fe80:') || normalized.startsWith('fc') || normalized.startsWith('fd')) {
    return true;
  }
  if (normalized.startsWith('::ffff:')) {
    const mapped = normalized.slice('::ffff:'.length);
    if (net.isIPv4(mapped)) {
      return isPrivateIpv4(mapped);
    }
  }
  return false;
}

export function isPrivateIpAddress(ip: string): boolean {
  const ipType = net.isIP(ip);
  if (ipType === 4) return isPrivateIpv4(ip);
  if (ipType === 6) return isPrivateIpv6(ip);
  return true;
}

export function validateExternalHttpsUrl(rawUrl: string): {
  valid: boolean;
  normalizedUrl: string | null;
  reason?: string;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, normalizedUrl: null, reason: 'Empty URL.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, normalizedUrl: null, reason: 'Malformed URL.' };
  }

  if (parsed.protocol !== 'https:') {
    return { valid: false, normalizedUrl: null, reason: 'Only HTTPS external URLs are permitted.' };
  }

  if (parsed.username || parsed.password) {
    return { valid: false, normalizedUrl: null, reason: 'Embedded URL credentials are forbidden.' };
  }

  const host = parsed.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (!host || PRIVATE_HOSTNAME_PATTERN.test(host)) {
    return { valid: false, normalizedUrl: null, reason: 'Internal or loopback host is blocked.' };
  }

  const ipType = net.isIP(host);
  if (ipType === 4 && isPrivateIpv4(host)) {
    return { valid: false, normalizedUrl: null, reason: 'Private IPv4 address blocked by SSRF guard.' };
  }
  if (ipType === 6 && isPrivateIpv6(host)) {
    return { valid: false, normalizedUrl: null, reason: 'Private IPv6 address blocked by SSRF guard.' };
  }

  return { valid: true, normalizedUrl: parsed.toString() };
}

export type DnsLookupAllFn = (
  hostname: string
) => Promise<Array<{ address: string; family: number }>>;

const defaultDnsLookupAll: DnsLookupAllFn = async (hostname) => {
  const rows = await dns.lookup(hostname, { all: true });
  return rows.map((r) => ({ address: r.address, family: r.family }));
};

/**
 * Resolves DNS before HTTP fetch to block DNS rebinding or split-horizon internal A/AAAA records.
 */
export async function resolveAndValidateExternalUrl(
  rawUrl: string,
  lookupFn: DnsLookupAllFn = defaultDnsLookupAll
): Promise<{
  valid: boolean;
  normalizedUrl: string | null;
  resolvedIps: string[];
  reason?: string;
}> {
  const syntaxCheck = validateExternalHttpsUrl(rawUrl);
  if (!syntaxCheck.valid || !syntaxCheck.normalizedUrl) {
    return {
      valid: false,
      normalizedUrl: null,
      resolvedIps: [],
      reason: syntaxCheck.reason,
    };
  }

  const host = new URL(syntaxCheck.normalizedUrl).hostname.replace(/^\[|\]$/g, '');
  if (net.isIP(host)) {
    return {
      valid: true,
      normalizedUrl: syntaxCheck.normalizedUrl,
      resolvedIps: [host],
    };
  }

  let records: Array<{ address: string; family: number }>;
  try {
    records = await lookupFn(host);
  } catch {
    return {
      valid: false,
      normalizedUrl: null,
      resolvedIps: [],
      reason: 'DNS resolution failed or timed out.',
    };
  }

  if (!records || records.length === 0) {
    return {
      valid: false,
      normalizedUrl: null,
      resolvedIps: [],
      reason: 'No DNS records returned for host.',
    };
  }

  const resolvedIps = records.map((r) => r.address);
  for (const ip of resolvedIps) {
    if (isPrivateIpAddress(ip)) {
      return {
        valid: false,
        normalizedUrl: null,
        resolvedIps,
        reason: `Resolved IP ${ip} belongs to private/reserved range (DNS rebinding guard).`,
      };
    }
  }

  return {
    valid: true,
    normalizedUrl: syntaxCheck.normalizedUrl,
    resolvedIps,
  };
}

/**
 * SSRF-hardened external fetcher with DNS revalidation, manual redirect validation (max 2 hops),
 * strict timeout (5s default), and bounded response byte limit (256KB default).
 */
export async function fetchSafeExternalResource(params: {
  url: string;
  method?: 'HEAD' | 'GET';
  timeoutMs?: number;
  maxBytes?: number;
  maxRedirects?: number;
  fetchImpl?: typeof fetch;
  dnsLookupFn?: DnsLookupAllFn;
}): Promise<{
  ok: boolean;
  status: number | null;
  finalUrl: string | null;
  truncated: boolean;
  bodyText: string;
  errorReason?: string;
}> {
  const method = params.method ?? 'GET';
  const timeoutMs = Math.min(Math.max(params.timeoutMs ?? 5000, 500), 15_000);
  const maxBytes = Math.min(Math.max(params.maxBytes ?? 256 * 1024, 1024), 1024 * 1024);
  const maxRedirects = Math.min(Math.max(params.maxRedirects ?? 2, 0), 3);
  const fetchFn = params.fetchImpl ?? fetch;

  let currentUrl = params.url;

  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    const preflight = await resolveAndValidateExternalUrl(currentUrl, params.dnsLookupFn);
    if (!preflight.valid || !preflight.normalizedUrl) {
      return {
        ok: false,
        status: null,
        finalUrl: null,
        truncated: false,
        bodyText: '',
        errorReason: preflight.reason ?? 'Blocked by SSRF preflight.',
      };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetchFn(preflight.normalizedUrl, {
        method,
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': `ShirsathAssociatesAuthorityAudit/1.0 (+${CURRENT_DEPLOYED_PRODUCTION_ORIGIN})`,
        },
      });
      clearTimeout(timer);

      if (response.status >= 300 && response.status < 400) {
        const loc = response.headers.get('location');
        if (!loc) {
          return {
            ok: false,
            status: response.status,
            finalUrl: preflight.normalizedUrl,
            truncated: false,
            bodyText: '',
            errorReason: 'Redirect missing Location header.',
          };
        }
        currentUrl = new URL(loc, preflight.normalizedUrl).toString();
        continue;
      }

      if (method === 'HEAD' || !response.body) {
        return {
          ok: response.ok,
          status: response.status,
          finalUrl: preflight.normalizedUrl,
          truncated: false,
          bodyText: '',
        };
      }

      const reader = response.body.getReader();
      const chunks: Uint8Array[] = [];
      let received = 0;
      let truncated = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!value) continue;

        if (received + value.byteLength > maxBytes) {
          const sliceLen = Math.max(0, maxBytes - received);
          if (sliceLen > 0) {
            chunks.push(value.subarray(0, sliceLen));
            received += sliceLen;
          }
          truncated = true;
          await reader.cancel().catch(() => undefined);
          break;
        }
        chunks.push(value);
        received += value.byteLength;
      }

      const combined = Buffer.concat(chunks);
      return {
        ok: response.ok,
        status: response.status,
        finalUrl: preflight.normalizedUrl,
        truncated,
        bodyText: combined.toString('utf8'),
      };
    } catch (err) {
      clearTimeout(timer);
      return {
        ok: false,
        status: null,
        finalUrl: preflight.normalizedUrl,
        truncated: false,
        bodyText: '',
        errorReason: err instanceof Error ? err.message : 'Network fetch error',
      };
    }
  }

  return {
    ok: false,
    status: null,
    finalUrl: null,
    truncated: false,
    bodyText: '',
    errorReason: `Exceeded maximum redirect hops (${maxRedirects}).`,
  };
}
