import net from 'node:net';

const PRIVATE_HOSTNAME_PATTERN =
  /^(?:localhost|.*\.localhost|.*\.local|.*\.internal|metadata\.google\.internal|169\.254\.\d+\.\d+)$/i;

function isPrivateIpv4(ip: string): boolean {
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

function isPrivateIpv6(ip: string): boolean {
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
