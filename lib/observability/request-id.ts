import { randomUUID } from 'node:crypto';

export const REQUEST_ID_HEADER = 'x-request-id';
export const MAX_REQUEST_ID_LENGTH = 64;
const SAFE_REQUEST_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

/**
 * Validates whether a caller-supplied correlation identifier matches the safe
 * character set and maximum length bounds.
 */
export function isValidRequestId(raw: string | null | undefined): raw is string {
  if (!raw) {
    return false;
  }
  return SAFE_REQUEST_ID_REGEX.test(raw);
}

export function generateRequestId(): string {
  return randomUUID();
}

/**
 * Reuses a strictly validated incoming `x-request-id` or generates a fresh
 * cryptographically random correlation ID when missing or malformed.
 */
export function resolveRequestId(headers?: Pick<Headers, 'get'> | null): string {
  const incoming = headers?.get(REQUEST_ID_HEADER)?.trim();
  if (isValidRequestId(incoming)) {
    return incoming;
  }
  return generateRequestId();
}
