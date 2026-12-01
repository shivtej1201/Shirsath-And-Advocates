import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ERROR_CODES } from '@/lib/observability/errors';
import { checkRateLimit, resetRateLimitStore } from '@/lib/rate-limit';
import {
  SupabaseConfigurationError,
  SupabasePersistenceError,
} from '@/lib/supabase/server';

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

const validPayload = {
  name: 'Ramesh Deshmukh',
  email: 'ramesh@example.com',
  phone: '+91 98230 12345',
  subject: 'Office correspondence',
  preferredLanguage: 'en',
  message: 'Enquiring regarding general office timings for filing review.',
  consent: true,
  honeypot: '',
  locale: 'en',
};

describe('US-09 Contact API reliability, content-type, origin, timeout, and rate limits', () => {
  beforeEach(() => {
    resetRateLimitStore();
    isSupabaseConfiguredMock.mockReset();
    isSupabaseConfiguredMock.mockReturnValue(true);
    persistEnquiryWithConsentMock.mockReset();
    persistEnquiryWithConsentMock.mockResolvedValue({
      clientId: 'client_1',
      enquiryId: 'enquiry_1',
      referenceNo: 'ENQ-2026-000001',
      consentEventId: 'consent_1',
      submittedAt: '2026-12-01T00:00:00.000Z',
      deduplicated: false,
    });
    recordEnquiryEmailDeliveryStatusMock.mockReset();
    recordEnquiryEmailDeliveryStatusMock.mockResolvedValue({ status: 'COMPLETED' });
    dispatchTrackedContactEmailsMock.mockReset();
    dispatchTrackedContactEmailsMock.mockResolvedValue({
      officeEmail: { status: 'SENT', messageId: 'msg_1', sentAt: '2026-12-01T00:00:01.000Z' },
      clientEmail: { status: 'SENT', messageId: 'msg_2', sentAt: '2026-12-01T00:00:02.000Z' },
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects unsupported content types with 415 UNSUPPORTED_MEDIA_TYPE and requestId', async () => {
    const res = await POST(
      new Request('http://localhost:3000/api/contact/', {
        method: 'POST',
        headers: { 'content-type': 'text/plain' },
        body: JSON.stringify(validPayload),
      })
    );
    const json = await res.json();

    expect(res.status).toBe(415);
    expect(json.ok).toBe(false);
    expect(json.error).toBe(ERROR_CODES.UNSUPPORTED_MEDIA_TYPE);
    expect(json.requestId).toBeTruthy();
    expect(res.headers.get('x-request-id')).toBe(json.requestId);
    expect(persistEnquiryWithConsentMock).not.toHaveBeenCalled();
    expect(dispatchTrackedContactEmailsMock).not.toHaveBeenCalled();
  });

  it('blocks forged cross-origin browser requests with 403 FORBIDDEN_ORIGIN while allowing valid same-origin', async () => {
    const blockedRes = await POST(
      new Request('http://localhost:3000/api/contact/', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          origin: 'https://evil-site.example.org',
        },
        body: JSON.stringify(validPayload),
      })
    );
    const blockedJson = await blockedRes.json();
    expect(blockedRes.status).toBe(403);
    expect(blockedJson.error).toBe(ERROR_CODES.FORBIDDEN_ORIGIN);

    const sameOriginRes = await POST(
      new Request('http://localhost:3000/api/contact/', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          origin: 'http://localhost:3000',
          'x-forwarded-for': '198.51.100.44',
        },
        body: JSON.stringify(validPayload),
      })
    );
    expect(sameOriginRes.status).toBe(200);
  });

  it('rejects oversized Content-Length and payloads with 413 PAYLOAD_TOO_LARGE', async () => {
    const headerOversized = await POST(
      new Request('http://localhost:3000/api/contact/', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'content-length': String(32 * 1024),
        },
        body: JSON.stringify(validPayload),
      })
    );
    expect(headerOversized.status).toBe(413);
    expect((await headerOversized.json()).error).toBe(ERROR_CODES.PAYLOAD_TOO_LARGE);
  });

  it('distinguishes configuration, persistence failure, Resend degradation without DB loss, and unexpected 500 errors', async () => {
    isSupabaseConfiguredMock.mockReturnValueOnce(false);
    const configRes = await POST(
      new Request('http://localhost:3000/api/contact/', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.21' },
        body: JSON.stringify(validPayload),
      })
    );
    const configJson = await configRes.json();
    expect(configRes.status).toBe(503);
    expect(configJson.ok).toBe(false);
    expect(configJson.error).toBe(ERROR_CODES.CONFIGURATION_ERROR);

    persistEnquiryWithConsentMock.mockRejectedValueOnce(new SupabaseConfigurationError());
    const missingEnvRes = await POST(
      new Request('http://localhost:3000/api/contact/', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.22' },
        body: JSON.stringify(validPayload),
      })
    );
    expect(missingEnvRes.status).toBe(503);
    expect((await missingEnvRes.json()).error).toBe(ERROR_CODES.CONFIGURATION_ERROR);

    dispatchTrackedContactEmailsMock.mockResolvedValueOnce({
      officeEmail: { status: 'FAILED', errorCode: ERROR_CODES.DELIVERY_TIMEOUT },
      clientEmail: { status: 'FAILED', errorCode: ERROR_CODES.DELIVERY_TIMEOUT },
    });
    const degradedEmailRes = await POST(
      new Request('http://localhost:3000/api/contact/', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.23' },
        body: JSON.stringify(validPayload),
      })
    );
    const degradedEmailJson = await degradedEmailRes.json();
    expect(degradedEmailRes.status).toBe(200);
    expect(degradedEmailJson.ok).toBe(true);
    expect(degradedEmailJson.reference).toBe('ENQ-2026-000001');
    expect(recordEnquiryEmailDeliveryStatusMock).toHaveBeenCalledWith(
      expect.objectContaining({
        enquiryId: 'enquiry_1',
        officeEmailStatus: 'FAILED',
        clientEmailStatus: 'FAILED',
        officeEmailErrorCode: ERROR_CODES.DELIVERY_TIMEOUT,
      })
    );

    persistEnquiryWithConsentMock.mockRejectedValueOnce(
      new SupabasePersistenceError('Unexpected crash details /app/internal')
    );
    const crashRes = await POST(
      new Request('http://localhost:3000/api/contact/', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.24' },
        body: JSON.stringify(validPayload),
      })
    );
    const crashText = await crashRes.text();
    const crashJson = JSON.parse(crashText);
    expect(crashRes.status).toBe(500);
    expect(crashJson.error).toBe(ERROR_CODES.REQUEST_FAILED);
    expect(crashText).not.toContain('Unexpected crash details');
  });

  it('enforces sliding-window rate limits cleanly and resets after window expiration', () => {
    const start = 1_000_000;
    for (let i = 0; i < 5; i += 1) {
      expect(checkRateLimit('192.0.2.50', { now: start + i * 100 }).allowed).toBe(true);
    }

    const sixth = checkRateLimit('192.0.2.50', { now: start + 1000 });
    expect(sixth.allowed).toBe(false);
    expect(sixth.retryAfterSeconds).toBeGreaterThan(0);

    // Different identifier remains unaffected
    expect(checkRateLimit('192.0.2.51', { now: start + 1000 }).allowed).toBe(true);

    // Original identifier recovers cleanly after window elapses
    const afterWindow = checkRateLimit('192.0.2.50', { now: start + 10 * 60 * 1000 + 50 });
    expect(afterWindow.allowed).toBe(true);
  });

  it('never leaks submitted message, phone, name, subject, or email in application logs', async () => {
    const logSpy = vi.spyOn(console, 'info').mockImplementation(() => {});
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await POST(
      new Request('http://localhost:3000/api/contact/', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.99' },
        body: JSON.stringify(validPayload),
      })
    );

    const allLogs = [...logSpy.mock.calls.flat(), ...errSpy.mock.calls.flat()].join(' ');
    expect(allLogs).toContain('CONTACT_REQUEST_RECEIVED');
    expect(allLogs).toContain('CONTACT_DELIVERY_SUCCEEDED');
    expect(allLogs).toContain('CONTACT_ENQUIRY_RECEIVED');
    expect(allLogs).toContain('ENQ-2026-000001');
    expect(allLogs).not.toContain(validPayload.email);
    expect(allLogs).not.toContain(validPayload.phone);
    expect(allLogs).not.toContain(validPayload.message);
    expect(allLogs).not.toContain(validPayload.name);
    expect(allLogs).not.toContain(validPayload.subject);
  });
});
