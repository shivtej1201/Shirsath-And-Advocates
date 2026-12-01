import { afterEach, describe, expect, it } from 'vitest';
import { GET as healthGet } from '@/app/api/health/route';
import { GET as readyGet } from '@/app/api/ready/route';
import { ERROR_CODES, errorCodeToHttpStatus } from '@/lib/observability/errors';
import { createLogger, redactSensitiveValue } from '@/lib/observability/logger';
import { isValidRequestId, resolveRequestId } from '@/lib/observability/request-id';

describe('US-09 Observability, request IDs, PII redaction, and health endpoints', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('reuses valid x-request-id and regenerates malformed, oversized, or missing identifiers', () => {
    expect(isValidRequestId('req_abc-123456')).toBe(true);
    expect(isValidRequestId('<script>alert(1)</script>')).toBe(false);
    expect(isValidRequestId('x'.repeat(65))).toBe(false);
    expect(isValidRequestId('space invalid')).toBe(false);

    const reused = resolveRequestId(new Headers({ 'x-request-id': 'req_valid-id_01' }));
    expect(reused).toBe('req_valid-id_01');

    const replacedOversized = resolveRequestId(new Headers({ 'x-request-id': 'a'.repeat(100) }));
    expect(replacedOversized).not.toBe('a'.repeat(100));
    expect(isValidRequestId(replacedOversized)).toBe(true);

    const replacedMalformed = resolveRequestId(new Headers({ 'x-request-id': 'bad/path;id' }));
    expect(isValidRequestId(replacedMalformed)).toBe(true);

    const generated = resolveRequestId(new Headers());
    expect(isValidRequestId(generated)).toBe(true);
  });

  it('redacts PII, email addresses, phones, form bodies, and API keys before emitting structured logs', () => {
    const captured: string[] = [];
    const customLogger = createLogger((_level, serialized) => captured.push(serialized));

    const dirtyInput = {
      name: 'Test User',
      email: 'test@example.com',
      phone: '9999999999',
      message: 'confidential test message with key re_secret_AbCdEfGhIjKl123',
      authorization: 'Bearer secret_token_xyz',
      stack: 'Error: boom at /app/secret/file.ts:10',
      safeCount: 2,
    };

    const redactedObj = redactSensitiveValue(dirtyInput) as Record<string, unknown>;
    expect(redactedObj.name).toBe('[REDACTED]');
    expect(redactedObj.email).toBe('[REDACTED]');
    expect(redactedObj.phone).toBe('[REDACTED]');
    expect(redactedObj.message).toBe('[REDACTED]');
    expect(redactedObj.authorization).toBe('[REDACTED]');
    expect(redactedObj.stack).toBe('[REDACTED]');
    expect(redactedObj.safeCount).toBe(2);

    customLogger.error({
      event: 'CONTACT_DELIVERY_FAILED',
      requestId: 'req-redaction-1',
      route: '/api/contact',
      method: 'POST',
      status: 503,
      durationMs: 42,
      errorCode: ERROR_CODES.DELIVERY_UNAVAILABLE,
      dependency: 'resend',
      meta: {
        ...dirtyInput,
        note: 'Contact visitor test@example.com on 9999999999 re_secret_AbCdEfGhIjKl123',
      },
    });

    expect(captured).toHaveLength(1);
    const loggedJson = captured[0];
    expect(loggedJson).not.toContain('Test User');
    expect(loggedJson).not.toContain('test@example.com');
    expect(loggedJson).not.toContain('9999999999');
    expect(loggedJson).not.toContain('confidential test message');
    expect(loggedJson).not.toContain('re_secret_AbCdEfGhIjKl123');
    expect(loggedJson).not.toContain('secret_token_xyz');
    expect(loggedJson).not.toContain('/app/secret/file.ts');
  });

  it('maps error taxonomy codes to expected non-200 HTTP statuses', () => {
    expect(errorCodeToHttpStatus(ERROR_CODES.VALIDATION_ERROR)).toBe(400);
    expect(errorCodeToHttpStatus(ERROR_CODES.FORBIDDEN_ORIGIN)).toBe(403);
    expect(errorCodeToHttpStatus(ERROR_CODES.PAYLOAD_TOO_LARGE)).toBe(413);
    expect(errorCodeToHttpStatus(ERROR_CODES.UNSUPPORTED_MEDIA_TYPE)).toBe(415);
    expect(errorCodeToHttpStatus(ERROR_CODES.RATE_LIMITED)).toBe(429);
    expect(errorCodeToHttpStatus(ERROR_CODES.REQUEST_FAILED)).toBe(500);
    expect(errorCodeToHttpStatus(ERROR_CODES.DELIVERY_UNAVAILABLE)).toBe(503);
    expect(errorCodeToHttpStatus(ERROR_CODES.DELIVERY_TIMEOUT)).toBe(503);
    expect(errorCodeToHttpStatus(ERROR_CODES.CONFIGURATION_ERROR)).toBe(503);
  });

  it('serves /api/health with 200, no-store cache, x-request-id, and zero secrets, and gates /api/ready on config', async () => {
    const prevEnv = {
      RESEND_API_KEY: process.env.RESEND_API_KEY,
      CONTACT_EMAIL: process.env.CONTACT_EMAIL,
      CONTACT_FROM_EMAIL: process.env.CONTACT_FROM_EMAIL,
      NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
      SUPABASE_URL: process.env.SUPABASE_URL,
      SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    };

    try {
      delete process.env.RESEND_API_KEY;
      delete process.env.CONTACT_EMAIL;
      delete process.env.CONTACT_FROM_EMAIL;
      delete process.env.NEXT_PUBLIC_SUPABASE_URL;
      delete process.env.SUPABASE_URL;
      delete process.env.SUPABASE_SERVICE_ROLE_KEY;

      const healthRes = await healthGet(
        new Request('http://localhost:3000/api/health', {
          headers: { 'x-request-id': 'health-check-01' },
        })
      );
      const healthJson = await healthRes.json();

      expect(healthRes.status).toBe(200);
      expect(healthRes.headers.get('cache-control')).toContain('no-store');
      expect(healthRes.headers.get('x-robots-tag')).toContain('noindex');
      expect(healthRes.headers.get('x-request-id')).toBe('health-check-01');
      expect(healthJson.ok).toBe(true);
      expect(healthJson.status).toBe('healthy');
      expect(JSON.stringify(healthJson)).not.toMatch(/RESEND|CONTACT_EMAIL|SUPABASE|password|secret/i);

      const notReadyRes = await readyGet(new Request('http://localhost:3000/api/ready'));
      const notReadyJson = await notReadyRes.json();
      expect(notReadyRes.status).toBe(503);
      expect(notReadyJson.ok).toBe(false);
      expect(JSON.stringify(notReadyJson)).not.toContain('RESEND_API_KEY');
      expect(JSON.stringify(notReadyJson)).not.toContain('SUPABASE_SERVICE_ROLE_KEY');

      process.env.RESEND_API_KEY = 're_mock_ready';
      process.env.CONTACT_EMAIL = 'office@example.in';
      process.env.CONTACT_FROM_EMAIL = 'no-reply@example.in';

      const partialReadyRes = await readyGet(new Request('http://localhost:3000/api/ready'));
      const partialReadyJson = await partialReadyRes.json();
      expect(partialReadyRes.status).toBe(503);
      expect(partialReadyJson.checks.emailTransport).toBe('configured');
      expect(partialReadyJson.checks.databasePersistence).toBe('unconfigured');

      process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example-project.supabase.co';
      process.env.SUPABASE_SERVICE_ROLE_KEY = 'sb_secret_mock_ready_key';

      const readyRes = await readyGet(new Request('http://localhost:3000/api/ready'));
      const readyJson = await readyRes.json();
      expect(readyRes.status).toBe(200);
      expect(readyJson.ok).toBe(true);
      expect(readyJson.status).toBe('ready');
      expect(readyJson.checks).toEqual({
        emailTransport: 'configured',
        databasePersistence: 'configured',
      });
      expect(JSON.stringify(readyJson)).not.toContain('re_mock_ready');
      expect(JSON.stringify(readyJson)).not.toContain('sb_secret_mock_ready_key');
      expect(JSON.stringify(readyJson)).not.toContain('office@example.in');
    } finally {
      Object.entries(prevEnv).forEach(([key, value]) => {
        if (value === undefined) {
          delete process.env[key];
        } else {
          process.env[key] = value;
        }
      });
    }
  });
});
