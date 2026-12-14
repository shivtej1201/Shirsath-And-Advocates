import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import nextConfig from '@/next.config';
import { renderContactEmailHtml } from '@/lib/email';
import { ERROR_CODES } from '@/lib/observability/errors';
import { createLogger, redactSensitiveValue } from '@/lib/observability/logger';
import {
  checkRateLimit,
  extractClientIp,
  getRateLimitConfig,
  resetRateLimitStore,
} from '@/lib/rate-limit';
import { proxy } from '@/proxy';

const isSupabaseConfiguredMock = vi.fn(() => true);
const persistEnquiryWithConsentMock = vi.fn();
const recordEnquiryEmailDeliveryStatusMock = vi.fn();
const dispatchTrackedContactEmailsMock = vi.fn();

vi.mock('@/lib/supabase/server', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/supabase/server')>();
  return {
    ...actual,
    isSupabaseConfigured: () => isSupabaseConfiguredMock(),
  };
});

vi.mock('@/lib/supabase/enquiries', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/supabase/enquiries')>();
  return {
    ...actual,
    persistEnquiryWithConsent: (
      ...args: Parameters<typeof actual.persistEnquiryWithConsent>
    ) => persistEnquiryWithConsentMock(...args),
    recordEnquiryEmailDeliveryStatus: (
      ...args: Parameters<typeof actual.recordEnquiryEmailDeliveryStatus>
    ) => recordEnquiryEmailDeliveryStatusMock(...args),
  };
});

vi.mock('@/lib/email', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/email')>();
  return {
    ...actual,
    dispatchTrackedContactEmails: (
      ...args: Parameters<typeof actual.dispatchTrackedContactEmails>
    ) => dispatchTrackedContactEmailsMock(...args),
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
    isSupabaseConfiguredMock.mockReset();
    isSupabaseConfiguredMock.mockReturnValue(true);
    persistEnquiryWithConsentMock.mockReset();
    persistEnquiryWithConsentMock.mockResolvedValue({
      clientId: 'cli_sec_1',
      enquiryId: 'enq_sec_1',
      referenceNo: 'ENQ-2026-000010',
      consentEventId: 'con_sec_1',
      submittedAt: '2026-12-01T00:00:00.000Z',
      deduplicated: false,
    });
    recordEnquiryEmailDeliveryStatusMock.mockReset();
    recordEnquiryEmailDeliveryStatusMock.mockResolvedValue({ status: 'COMPLETED' });
    dispatchTrackedContactEmailsMock.mockReset();
    dispatchTrackedContactEmailsMock.mockResolvedValue({
      officeEmail: { status: 'SENT', messageId: 'msg_admin_sec', sentAt: '2026-12-01T00:00:01.000Z' },
      clientEmail: { status: 'SENT', messageId: 'msg_ack_sec', sentAt: '2026-12-01T00:00:02.000Z' },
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
    expect(persistEnquiryWithConsentMock).toHaveBeenCalledTimes(1);
    expect(dispatchTrackedContactEmailsMock).toHaveBeenCalledTimes(1);

    const sanitizedPayload = dispatchTrackedContactEmailsMock.mock.calls[0][0].payload;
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
    expect(dispatchTrackedContactEmailsMock).toHaveBeenCalledTimes(1);
    expect(dispatchTrackedContactEmailsMock.mock.calls[0][0].payload.subject).toContain('DROP TABLE');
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
    expect(persistEnquiryWithConsentMock).not.toHaveBeenCalled();
    expect(dispatchTrackedContactEmailsMock).not.toHaveBeenCalled();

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
    const forwardedPayload = dispatchTrackedContactEmailsMock.mock.calls[0][0]
      .payload as Record<string, unknown>;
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
    expect(persistEnquiryWithConsentMock).not.toHaveBeenCalled();
    expect(dispatchTrackedContactEmailsMock).not.toHaveBeenCalled();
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

  it('enforces strict RLS, anon/authenticated privilege revocation, and immutable consent in Supabase SQL migration', () => {
    const sqlPath = path.join(
      process.cwd(),
      'supabase',
      'migrations',
      '202612010001_contact_enquiry_consent.sql'
    );
    const sql = fs.readFileSync(sqlPath, 'utf8');

    for (const table of [
      'public.clients',
      'public.enquiry_reference_counters',
      'public.enquiries',
      'public.consent_events',
      'public.interaction_events',
    ]) {
      expect(sql).toContain(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY`);
      expect(sql).toContain(`REVOKE ALL ON TABLE ${table} FROM PUBLIC, anon, authenticated`);
    }

    expect(sql).toContain('TO service_role');
    expect(sql).toContain('trg_consent_events_immutable');
    expect(sql).toContain('BEFORE UPDATE OR DELETE ON public.consent_events');
    expect(sql).toContain("SET search_path = ''");
    expect(sql).toContain('SECURITY INVOKER');
  });

  it('keeps SSR and browser Supabase helpers isolated from service-role credentials and public route redirects', () => {
    const browserClientSource = fs.readFileSync(
      path.join(process.cwd(), 'lib', 'supabase', 'client.ts'),
      'utf8'
    );
    const middlewareSource = fs.readFileSync(
      path.join(process.cwd(), 'lib', 'supabase', 'middleware.ts'),
      'utf8'
    );

    expect(browserClientSource).toContain('createBrowserClient');
    expect(browserClientSource).toContain('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');
    expect(browserClientSource).not.toContain('SUPABASE_SERVICE_ROLE_KEY');

    expect(middlewareSource).toContain('createServerClient');
    expect(middlewareSource).not.toContain('SUPABASE_SERVICE_ROLE_KEY');
    expect(middlewareSource).not.toContain('/auth/login');
  });

  it('confirms obsolete Admin UI login page and client component are removed and proxy rewrites anchor to request.url', () => {
    expect(
      fs.existsSync(path.join(process.cwd(), 'app', 'admin', 'login', 'page.tsx'))
    ).toBe(false);
    expect(
      fs.existsSync(path.join(process.cwd(), 'components', 'admin', 'AdminLoginClient.tsx'))
    ).toBe(false);
    const authModule = fs.readFileSync(
      path.join(process.cwd(), 'lib', 'seo-intelligence', 'auth.ts'),
      'utf8'
    );
    expect(authModule).not.toContain('requireSeoAdminSession');
    expect(authModule).not.toContain('getOptionalSeoSession');

    const rootReq = new NextRequest(new URL('http://127.0.0.1:3000/'), {
      headers: { host: '127.0.0.1:3000' },
    });
    const rootRes = proxy(rootReq);
    expect(rootRes.status).toBe(200);
    expect(rootRes.headers.get('x-middleware-rewrite')).toBe(
      new URL('/en', rootReq.url).toString()
    );

    // Simulate skipProxyUrlNormalize=true where request.nextUrl normalizes 127.0.0.1->localhost while request.url preserves initURL (127.0.0.1)
    process.env.__NEXT_NO_MIDDLEWARE_URL_NORMALIZE = '1';
    try {
      const splitOriginReq = new NextRequest('http://127.0.0.1:3000/about', {
        headers: { host: '127.0.0.1:3000' },
      });
      const splitOriginRes = proxy(splitOriginReq);
      expect(splitOriginReq.nextUrl.hostname).toBe('localhost');
      expect(splitOriginRes.status).toBe(200);
      expect(splitOriginRes.headers.get('x-middleware-rewrite')).toBe(
        'http://127.0.0.1:3000/en/about'
      );
    } finally {
      delete process.env.__NEXT_NO_MIDDLEWARE_URL_NORMALIZE;
    }

    const malformedHeaders = new Headers({
      'x-forwarded-for': '  <script>alert(1)</script> , 203.0.113.10 ',
      'x-real-ip': '198.51.100.77',
    });
    expect(extractClientIp(malformedHeaders)).toBe('198.51.100.77');
    expect(extractClientIp(new Headers({ 'x-forwarded-for': 'not an ip' }))).toBe('127.0.0.1');
  });

  it('Admin Panel removal regression: returns non-indexable 404 for all removed admin paths regardless of cookies', () => {
    expect(fs.existsSync(path.join(process.cwd(), 'app', 'admin'))).toBe(false);
    expect(fs.existsSync(path.join(process.cwd(), 'components', 'admin'))).toBe(false);

    for (const removedAdminPath of [
      '/admin',
      '/Admin',
      '/admin/',
      '/admin/login',
      '/admin/seo',
      '/admin/seo/drafts',
      '/admin/seo/drafts/P9_2-DRAFT-WILLS-SUCCESSION',
      '/admin/seo/operations',
      '/admin/seo/queries',
      '/admin//seo/drafts/',
    ]) {
      const req = new NextRequest(new URL(`https://shirsathassociates.in${removedAdminPath}`));
      const res = proxy(req);
      expect(res.status, removedAdminPath).toBe(404);
      expect(res.headers.get('location'), removedAdminPath).toBeNull();
      expect(res.headers.get('x-robots-tag')).toBe('noindex, nofollow');
      expect(res.headers.get('cache-control')).toBe('no-store, max-age=0');

      const withCookieRes = proxy(
        new NextRequest(new URL(`https://shirsathassociates.in${removedAdminPath}`), {
          headers: { cookie: 'sb-pdsszcbepiqfhdpdjzln-auth-token=forged-token' },
        })
      );
      expect(withCookieRes.status, `cookie:${removedAdminPath}`).toBe(404);
      expect(withCookieRes.headers.get('location')).toBeNull();
      expect(withCookieRes.headers.get('x-robots-tag')).toBe('noindex, nofollow');
      expect(withCookieRes.headers.get('cache-control')).toBe('no-store, max-age=0');
    }
  });
});
