import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import nextConfig from '@/next.config';
import { renderContactEmailHtml } from '@/lib/email';
import { ERROR_CODES } from '@/lib/observability/errors';
import { createLogger, redactSensitiveValue } from '@/lib/observability/logger';
import {
  checkRateLimit,
  getRateLimitConfig,
  resetRateLimitStore,
} from '@/lib/rate-limit';

const sendContactEmailsMock = vi.fn();

vi.mock('@/lib/email', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/email')>();
  return {
    ...actual,
    sendContactEmails: (...args: Parameters<typeof actual.sendContactEmails>) =>
      sendContactEmailsMock(...args),
  };
});

import { POST } from '@/app/api/contact/route';

const basePayload = {
  name: 'Nikhil Joshi',
  email: 'nikhil@example.com',
  phone: '+91 98220 11223',
  subject: 'Office enquiry',
  preferredLanguage: 'en',
  message: 'Enquiring regarding general office correspondence hours.',
  consent: true,
  honeypot: '',
  locale: 'en',
};

function makeContactRequest(body: unknown, ip = '203.0.113.88'): Request {
  return new Request('http://localhost:3000/api/contact', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': ip,
    },
    body: JSON.stringify(body),
  });
}

describe('Phase 4 API Security, Rate Limiting, Privacy & Header Hardening', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
    resetRateLimitStore();
    sendContactEmailsMock.mockReset();
    sendContactEmailsMock.mockResolvedValue({
      adminId: 'msg_admin_sec',
      acknowledgementId: 'msg_ack_sec',
    });
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it('neutralizes HTML and script injection payloads and escapes rendered email HTML', async () => {
    const res = await POST(
      makeContactRequest({
        ...basePayload,
        name: '<img src=x onerror=alert(1)>Asha',
        subject: '<script>alert(document.cookie)</script>Query',
        message: 'Testing <svg onload=alert(1)> handling in enquiry body.',
      })
    );
    expect(res.status).toBe(200);
    expect(sendContactEmailsMock).toHaveBeenCalledTimes(1);

    const sanitizedPayload = sendContactEmailsMock.mock.calls[0][0];
    expect(sanitizedPayload.name).not.toContain('<');
    expect(sanitizedPayload.name).not.toContain('>');
    expect(sanitizedPayload.subject).not.toContain('<script>');
    expect(sanitizedPayload.message).not.toContain('<svg');

    const rendered = await renderContactEmailHtml(
      sanitizedPayload,
      '2026-11-30T17:15:00.000Z'
    );
    expect(rendered.adminHtml).not.toContain('<script>');
    expect(rendered.adminHtml).not.toContain('<img ');
    expect(rendered.adminHtml).not.toContain('<svg ');
  });

  it('rejects SQL injection payloads in structured fields and keeps message text inert', async () => {
    const sqliEmailRes = await POST(
      makeContactRequest({
        ...basePayload,
        email: "' OR '1'='1",
      })
    );
    expect(sqliEmailRes.status).toBe(400);
    expect((await sqliEmailRes.json()).error).toBe(ERROR_CODES.VALIDATION_ERROR);

    const sqliPhoneRes = await POST(
      makeContactRequest({
        ...basePayload,
        phone: "1; DROP TABLE enquiries;--",
      })
    );
    expect(sqliPhoneRes.status).toBe(400);
    expect((await sqliPhoneRes.json()).error).toBe(ERROR_CODES.VALIDATION_ERROR);

    const sqliTextRes = await POST(
      makeContactRequest({
        ...basePayload,
        subject: "Robert'); DROP TABLE enquiries;--",
        message: "General office enquiry ' UNION SELECT * FROM clients;--",
      })
    );
    expect(sqliTextRes.status).toBe(200);
    expect(sendContactEmailsMock).toHaveBeenCalledTimes(1);
    expect(sendContactEmailsMock.mock.calls[0][0].subject).toContain('DROP TABLE');
  });

  it('rejects missing or false consent and strips spoofed reference/status fields', async () => {
    const falseConsent = await POST(
      makeContactRequest({ ...basePayload, consent: false })
    );
    expect(falseConsent.status).toBe(400);
    expect((await falseConsent.json()).error).toBe(ERROR_CODES.VALIDATION_ERROR);

    const missingConsent = await POST(
      makeContactRequest({
        name: basePayload.name,
        email: basePayload.email,
        phone: basePayload.phone,
        preferredLanguage: basePayload.preferredLanguage,
        message: basePayload.message,
      })
    );
    expect(missingConsent.status).toBe(400);
    expect(sendContactEmailsMock).not.toHaveBeenCalled();

    const spoofedRes = await POST(
      makeContactRequest({
        ...basePayload,
        reference: 'ENQ-2026-999999',
        reference_no: 'ENQ-FORGED',
        status: 'SENT',
        enquiry_status: 'APPROVED',
        office_email_status: 'SENT',
      })
    );
    expect(spoofedRes.status).toBe(200);
    const forwardedPayload = sendContactEmailsMock.mock.calls[0][0] as Record<
      string,
      unknown
    >;
    expect(forwardedPayload).not.toHaveProperty('reference');
    expect(forwardedPayload).not.toHaveProperty('reference_no');
    expect(forwardedPayload).not.toHaveProperty('status');
    expect(forwardedPayload).not.toHaveProperty('enquiry_status');
    expect(forwardedPayload).not.toHaveProperty('office_email_status');
  });

  it('rejects forged Referer origins in addition to Origin headers', async () => {
    const res = await POST(
      new Request('http://localhost:3000/api/contact', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          referer: 'https://untrusted.example.org/spoof',
        },
        body: JSON.stringify(basePayload),
      })
    );
    expect(res.status).toBe(403);
    expect((await res.json()).error).toBe(ERROR_CODES.FORBIDDEN_ORIGIN);
    expect(sendContactEmailsMock).not.toHaveBeenCalled();
  });

  it('supports configurable server-side rate-limit thresholds without leaking config details', async () => {
    process.env.CONTACT_RATE_LIMIT_MAX = '2';
    process.env.CONTACT_RATE_LIMIT_WINDOW_MS = '60000';
    expect(getRateLimitConfig()).toEqual({ windowMs: 60_000, maxRequests: 2 });

    const first = await POST(makeContactRequest(basePayload, '198.51.100.90'));
    const second = await POST(makeContactRequest(basePayload, '198.51.100.90'));
    const third = await POST(makeContactRequest(basePayload, '198.51.100.90'));
    const thirdBody = await third.json();

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(third.status).toBe(429);
    expect(thirdBody.error).toBe(ERROR_CODES.RATE_LIMITED);
    expect(third.headers.get('Retry-After')).toBeTruthy();
    expect(JSON.stringify(thirdBody)).not.toMatch(/CONTACT_RATE_LIMIT|60000|windowMs/);

    // Invalid overrides safely fall back to hardened defaults (5 per 600_000 ms)
    process.env.CONTACT_RATE_LIMIT_MAX = '-5';
    process.env.CONTACT_RATE_LIMIT_WINDOW_MS = 'invalid';
    expect(getRateLimitConfig()).toEqual({ windowMs: 600_000, maxRequests: 5 });

    const bucket = checkRateLimit('198.51.100.91', { now: 1000 });
    expect(bucket.allowed).toBe(true);
    expect(bucket.remaining).toBe(4);
  });

  it('redacts Supabase keys, JWT tokens, and user-agent/IP metadata from logs', () => {
    const fakeResendKey = ['re', 'mockSecretKey12345'].join('_');
    const fakeSupabaseSecret = ['sb', 'secret', 'mockSupabaseKey99'].join('_');
    const fakeJwt = [
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9',
      'eyJyb2xlIjoic2VydmljZV9yb2xlIn0',
      'signature1234567890',
    ].join('.');

    const captured: string[] = [];
    const secLogger = createLogger((_level, serialized) => captured.push(serialized));

    const scrubbed = redactSensitiveValue({
      supabaseServiceRoleKey: fakeSupabaseSecret,
      supabase_service_role_key: fakeJwt,
      userAgent: 'Mozilla/5.0 Test',
      ip: '203.0.113.55',
    }) as Record<string, unknown>;

    expect(scrubbed.supabaseServiceRoleKey).toBe('[REDACTED]');
    expect(scrubbed.supabase_service_role_key).toBe('[REDACTED]');
    expect(scrubbed.userAgent).toBe('[REDACTED]');
    expect(scrubbed.ip).toBe('[REDACTED]');

    secLogger.error({
      event: 'SECURITY_TEST',
      requestId: 'req-sec-01',
      meta: {
        detail: `leak ${fakeResendKey} ${fakeSupabaseSecret} ${fakeJwt}`,
      },
    });

    expect(captured[0]).not.toContain(fakeResendKey);
    expect(captured[0]).not.toContain(fakeSupabaseSecret);
    expect(captured[0]).not.toContain(fakeJwt);
  });

  it('defines restrictive security headers in Next config', async () => {
    expect(nextConfig.poweredByHeader).toBe(false);
    const headerRules = await nextConfig.headers?.();
    const globalRule = headerRules?.find((r) => r.source === '/(.*)');
    const headerMap = new Map(
      (globalRule?.headers ?? []).map((h) => [h.key.toLowerCase(), h.value])
    );

    expect(headerMap.get('content-security-policy')).toContain("default-src 'self'");
    expect(headerMap.get('content-security-policy')).toContain("object-src 'none'");
    expect(headerMap.get('content-security-policy')).toContain("frame-ancestors 'none'");
    expect(headerMap.get('content-security-policy')).toContain("form-action 'self'");
    expect(headerMap.get('x-content-type-options')).toBe('nosniff');
    expect(headerMap.get('x-frame-options')).toBe('DENY');
    expect(headerMap.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
    expect(headerMap.get('permissions-policy')).toContain('camera=()');
  });
});
