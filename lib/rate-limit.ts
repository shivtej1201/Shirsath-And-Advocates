export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

interface RateLimitEntry {
  timestamps: number[];
}

const DEFAULT_WINDOW_MS = 10 * 60 * 1000;
const DEFAULT_MAX_REQUESTS = 5;
const MIN_WINDOW_MS = 10_000;
const MAX_WINDOW_MS = 24 * 60 * 60 * 1000;
const MIN_MAX_REQUESTS = 1;
const MAX_ALLOWED_REQUESTS = 1000;
const MAX_RATE_LIMIT_KEYS = 2000;

function parseBoundedIntEnv(
  raw: string | undefined,
  fallback: number,
  min: number,
  max: number
): number {
  const trimmed = raw?.trim();
  if (!trimmed || !/^\d+$/.test(trimmed)) {
    return fallback;
  }
  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max) {
    return fallback;
  }
  return parsed;
}

/**
 * Resolves server-side rate-limit thresholds from optional environment overrides
 * (`CONTACT_RATE_LIMIT_WINDOW_MS`, `CONTACT_RATE_LIMIT_MAX`) within safe bounds.
 */
export function getRateLimitConfig(): { windowMs: number; maxRequests: number } {
  return {
    windowMs: parseBoundedIntEnv(
      process.env.CONTACT_RATE_LIMIT_WINDOW_MS,
      DEFAULT_WINDOW_MS,
      MIN_WINDOW_MS,
      MAX_WINDOW_MS
    ),
    maxRequests: parseBoundedIntEnv(
      process.env.CONTACT_RATE_LIMIT_MAX,
      DEFAULT_MAX_REQUESTS,
      MIN_MAX_REQUESTS,
      MAX_ALLOWED_REQUESTS
    ),
  };
}

/**
 * Best-effort per-instance in-memory rate-limit bucket store.
 * Resets across cold starts and is not globally synchronized across serverless workers.
 */
const store = new Map<string, RateLimitEntry>();

function pruneRateLimitStore(windowStart: number): void {
  for (const [key, entry] of store.entries()) {
    const active = entry.timestamps.filter((ts) => ts > windowStart);
    if (active.length === 0) {
      store.delete(key);
    } else if (active.length !== entry.timestamps.length) {
      store.set(key, { timestamps: active });
    }
  }
  while (store.size >= MAX_RATE_LIMIT_KEYS) {
    const oldestKey = store.keys().next().value;
    if (oldestKey === undefined) break;
    store.delete(oldestKey);
  }
}

export function checkRateLimit(
  identifier: string,
  options?: { windowMs?: number; maxRequests?: number; now?: number }
): RateLimitResult {
  const defaults = getRateLimitConfig();
  const windowMs = options?.windowMs ?? defaults.windowMs;
  const maxRequests = options?.maxRequests ?? defaults.maxRequests;
  const now = options?.now ?? Date.now();
  const windowStart = now - windowMs;

  if (!store.has(identifier) && store.size >= MAX_RATE_LIMIT_KEYS) {
    pruneRateLimitStore(windowStart);
  }

  const existing = store.get(identifier);
  const recent = existing
    ? existing.timestamps.filter((ts) => ts > windowStart)
    : [];

  if (recent.length >= maxRequests) {
    const oldestInWindow = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldestInWindow + windowMs - now) / 1000)
    );
    store.set(identifier, { timestamps: recent });
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  recent.push(now);
  store.set(identifier, { timestamps: recent });

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - recent.length),
    retryAfterSeconds: 0,
  };
}

export function resetRateLimitStore(): void {
  store.clear();
}

function normalizeIpToken(raw?: string | null): string | null {
  const cleaned = raw
    ?.replace(/[\u0000-\u001F\u007F\s]/g, '')
    .slice(0, 64)
    .trim();
  if (!cleaned || !/^[0-9a-fA-F:.]+$/.test(cleaned)) {
    return null;
  }
  return cleaned;
}

export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    const first = normalizeIpToken(forwarded.split(',')[0]);
    if (first) {
      return first;
    }
  }

  const realIp = normalizeIpToken(headers.get('x-real-ip'));
  if (realIp) {
    return realIp;
  }

  const cfConnectingIp = normalizeIpToken(headers.get('cf-connecting-ip'));
  if (cfConnectingIp) {
    return cfConnectingIp;
  }

  return '127.0.0.1';
}
