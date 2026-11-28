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
const MAX_RATE_LIMIT_KEYS = 2000;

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
  const windowMs = options?.windowMs ?? DEFAULT_WINDOW_MS;
  const maxRequests = options?.maxRequests ?? DEFAULT_MAX_REQUESTS;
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

export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) {
      return first;
    }
  }

  const realIp = headers.get('x-real-ip')?.trim();
  if (realIp) {
    return realIp;
  }

  const cfConnectingIp = headers.get('cf-connecting-ip')?.trim();
  if (cfConnectingIp) {
    return cfConnectingIp;
  }

  return '127.0.0.1';
}
