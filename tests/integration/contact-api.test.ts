import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ERROR_CODES } from '@/lib/observability/errors';
import { resetRateLimitStore } from '@/lib/rate-limit';
import { SupabaseConfigurationError } from '@/lib/supabase/server';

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

function makeRequest(
  body: unknown,
  options?: { ip?: string; rawBody?: string }
): Request {
  const payloadText =
    options?.rawBody !== undefined ? options.rawBody : JSON.stringify(body);
  return new Request('http://localhost:3000/api/contact', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': options?.ip ?? '203.0.113.10',
    },
    body: payloadText,
  });
}

const validBody = {
  name: 'Nikhil Joshi',
  email: 'nikhil@example.com',
  phone: '+91 98220 11223',
  subject: 'Office enquiry',
  preferredLanguage: 'en',
  message: 'Requesting office correspondence details for a civil matter.',
  consent: true,
  honeypot: '',
  locale: 'en',
};

describe('POST /api/contact integration', () => {
  beforeEach(() => {
    resetRateLimitStore();
    isSupabaseConfiguredMock.mockReset();
    isSupabaseConfiguredMock.mockReturnValue(true);
    persistEnquiryWithConsentMock.mockReset();
    persistEnquiryWithConsentMock.mockResolvedValue({
      clientId: 'cli_int_1',
      enquiryId: 'enq_int_1',
      referenceNo: 'ENQ-2026-000123',
      consentEventId: 'con_int_1',
      submittedAt: '2026-12-01T00:00:00.000Z',
      deduplicated: false,
    });
    recordEnquiryEmailDeliveryStatusMock.mockReset();
    recordEnquiryEmailDeliveryStatusMock.mockResolvedValue({ status: 'COMPLETED' });
    dispatchTrackedContactEmailsMock.mockReset();
    dispatchTrackedContactEmailsMock.mockResolvedValue({
      officeEmail: {
        status: 'SENT',
        messageId: 'msg_admin_1',
        sentAt: '2026-12-01T00:00:01.000Z',
      },
      clientEmail: {
        status: 'SENT',
        messageId: 'msg_ack_1',
        sentAt: '2026-12-01T00:00:02.000Z',
      },
    });
  });

  it('Test 1: delivers sanitized enquiry, persists consent/reference, updates delivery statuses, and hides internal IDs', async () => {
    const response = await POST(
      makeRequest({
        ...validBody,
        name: '  <b>Nikhil</b> Joshi  ',
      })
    );
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.ok).toBe(true);
    expect(data.success).toBe(true);
    expect(data.reference).toBe('ENQ-2026-000123');
    expect(data).not.toHaveProperty('clientId');
    expect(data).not.toHaveProperty('enquiryId');
    expect(data).not.toHaveProperty('consentEventId');

    expect(persistEnquiryWithConsentMock).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'bNikhil/b Joshi',
        email: 'nikhil@example.com',
        preferredLanguage: 'en',
        purpose: 'Office enquiry',
      })
    );
    expect(dispatchTrackedContactEmailsMock).toHaveBeenCalledWith(
      expect.objectContaining({
        referenceNo: 'ENQ-2026-000123',
        purpose: 'Office enquiry',
        consentEventId: 'con_int_1',
      })
    );
    expect(recordEnquiryEmailDeliveryStatusMock).toHaveBeenCalledWith(
      expect.objectContaining({
        enquiryId: 'enq_int_1',
        officeEmailStatus: 'SENT',
        clientEmailStatus: 'SENT',
      })
    );
  });

  it('Test 1b: supports Marathi contact submission without exposing internal IDs', async () => {
    persistEnquiryWithConsentMock.mockResolvedValueOnce({
      clientId: 'cli_mr_1',
      enquiryId: 'enq_mr_1',
      referenceNo: 'ENQ-2026-000124',
      consentEventId: 'con_mr_1',
      submittedAt: '2026-12-01T00:00:00.000Z',
      deduplicated: false,
    });

    const response = await POST(
      makeRequest(
        {
          ...validBody,
          preferredLanguage: 'mr',
          locale: 'mr',
          subject: '',
          message: 'कार्यालयीन वेळेबाबत चौकशी करत आहे.',
        },
        { ip: '198.51.100.12' }
      )
    );
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.ok).toBe(true);
    expect(data.success).toBe(true);
    expect(data.reference).toBe('ENQ-2026-000124');
    expect(persistEnquiryWithConsentMock).toHaveBeenCalledWith(
      expect.objectContaining({
        preferredLanguage: 'mr',
        purpose: 'General Website Enquiry',
      })
    );
  });

  it('rejects invalid JSON gracefully', async () => {
    const response = await POST(makeRequest(null, { rawBody: '{invalid-json' }));
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.ok).toBe(false);
    expect(persistEnquiryWithConsentMock).not.toHaveBeenCalled();
    expect(dispatchTrackedContactEmailsMock).not.toHaveBeenCalled();
  });

  it('Test 2: rejects missing or invalid email without calling Supabase or Resend', async () => {
    const missing = await POST(makeRequest({ ...validBody, email: '' }));
    expect(missing.status).toBe(400);

    const invalid = await POST(makeRequest({ ...validBody, email: 'bad@' }));
    const invalidJson = await invalid.json();
    expect(invalid.status).toBe(400);
    expect(invalidJson.fieldErrors?.email).toBeDefined();
    expect(persistEnquiryWithConsentMock).not.toHaveBeenCalled();
    expect(dispatchTrackedContactEmailsMock).not.toHaveBeenCalled();
  });

  it('rejects missing name, invalid phone, and empty message', async () => {
    const missingName = await POST(makeRequest({ ...validBody, name: '' }));
    const missingNameJson = await missingName.json();
    expect(missingName.status).toBe(400);
    expect(missingNameJson.fieldErrors?.name).toBeDefined();

    const invalidPhone = await POST(makeRequest({ ...validBody, phone: 'not-a-phone' }));
    const invalidPhoneJson = await invalidPhone.json();
    expect(invalidPhone.status).toBe(400);
    expect(invalidPhoneJson.fieldErrors?.phone).toBeDefined();

    const emptyMessage = await POST(makeRequest({ ...validBody, message: '   ' }));
    const emptyMessageJson = await emptyMessage.json();
    expect(emptyMessage.status).toBe(400);
    expect(emptyMessageJson.fieldErrors?.message).toBeDefined();
    expect(persistEnquiryWithConsentMock).not.toHaveBeenCalled();
    expect(dispatchTrackedContactEmailsMock).not.toHaveBeenCalled();
  });

  it('rejects oversized payloads with 413', async () => {
    const oversized = JSON.stringify({
      ...validBody,
      message: 'x'.repeat(20_000),
    });
    const response = await POST(makeRequest(null, { rawBody: oversized }));

    expect(response.status).toBe(413);
    expect(persistEnquiryWithConsentMock).not.toHaveBeenCalled();
    expect(dispatchTrackedContactEmailsMock).not.toHaveBeenCalled();
  });

  it('Test 3: accepts honeypot submissions silently without creating DB records or invoking email provider', async () => {
    const response = await POST(
      makeRequest({ ...validBody, honeypot: 'https://spam.example.com' })
    );
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.ok).toBe(true);
    expect(persistEnquiryWithConsentMock).not.toHaveBeenCalled();
    expect(dispatchTrackedContactEmailsMock).not.toHaveBeenCalled();
  });

  it('Test 4: enforces rate limit per IP after 5 submissions and blocks DB writes once limited', async () => {
    for (let i = 0; i < 5; i += 1) {
      const okRes = await POST(makeRequest(validBody, { ip: '198.51.100.7' }));
      expect(okRes.status).toBe(200);
    }

    const callsBeforeBlocked = persistEnquiryWithConsentMock.mock.calls.length;
    const blockedRes = await POST(makeRequest(validBody, { ip: '198.51.100.7' }));
    const blockedJson = await blockedRes.json();

    expect(blockedRes.status).toBe(429);
    expect(blockedJson.ok).toBe(false);
    expect(blockedRes.headers.get('Retry-After')).toBeTruthy();
    expect(persistEnquiryWithConsentMock).toHaveBeenCalledTimes(callsBeforeBlocked);
  });

  it('Test 5 & Test 6: keeps DB enquiry/consent on Resend failure, records partial status separately, and never leaks credentials', async () => {
    process.env.RESEND_API_KEY = 're_secret_test_key_should_never_leak';

    // Test 5: Complete Resend failure keeps persisted enquiry and records FAILED/FAILED -> EMAIL_PARTIAL
    dispatchTrackedContactEmailsMock.mockResolvedValueOnce({
      officeEmail: { status: 'FAILED', errorCode: ERROR_CODES.DELIVERY_UNAVAILABLE },
      clientEmail: { status: 'FAILED', errorCode: ERROR_CODES.DELIVERY_UNAVAILABLE },
    });

    const resendFailedResponse = await POST(
      makeRequest(validBody, { ip: '198.51.100.21' })
    );
    const resendFailedText = await resendFailedResponse.text();
    const resendFailedJson = JSON.parse(resendFailedText);

    expect(resendFailedResponse.status).toBe(200);
    expect(resendFailedJson.ok).toBe(true);
    expect(resendFailedJson.success).toBe(true);
    expect(resendFailedJson.reference).toBe('ENQ-2026-000123');
    expect(resendFailedText).not.toContain('re_secret_test_key_should_never_leak');
    expect(resendFailedText).not.toContain('RESEND_API_KEY');
    expect(recordEnquiryEmailDeliveryStatusMock).toHaveBeenCalledWith(
      expect.objectContaining({
        enquiryId: 'enq_int_1',
        officeEmailStatus: 'FAILED',
        clientEmailStatus: 'FAILED',
        officeEmailErrorCode: ERROR_CODES.DELIVERY_UNAVAILABLE,
        clientEmailErrorCode: ERROR_CODES.DELIVERY_UNAVAILABLE,
      })
    );

    // Test 6: Office succeeds while visitor acknowledgement fails -> independent SENT / FAILED statuses recorded
    dispatchTrackedContactEmailsMock.mockResolvedValueOnce({
      officeEmail: { status: 'SENT', messageId: 'off_ok', sentAt: '2026-12-01T00:00:05.000Z' },
      clientEmail: { status: 'FAILED', errorCode: ERROR_CODES.DELIVERY_UNAVAILABLE },
    });

    const partialResponse = await POST(
      makeRequest(validBody, { ip: '198.51.100.22' })
    );
    const partialJson = await partialResponse.json();
    expect(partialResponse.status).toBe(200);
    expect(partialJson.reference).toBe('ENQ-2026-000123');
    expect(recordEnquiryEmailDeliveryStatusMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        enquiryId: 'enq_int_1',
        officeEmailStatus: 'SENT',
        clientEmailStatus: 'FAILED',
      })
    );

    // Unconfigured Supabase returns safe 503 without leaking credentials
    persistEnquiryWithConsentMock.mockRejectedValueOnce(new SupabaseConfigurationError());
    const configResponse = await POST(makeRequest(validBody, { ip: '198.51.100.8' }));
    expect(configResponse.status).toBe(503);
  });

  it('Test 7: deduplicates rapid identical retries without creating duplicate emails', async () => {
    persistEnquiryWithConsentMock.mockResolvedValueOnce({
      clientId: 'cli_int_1',
      enquiryId: 'enq_int_1',
      referenceNo: 'ENQ-2026-000123',
      consentEventId: 'con_int_1',
      submittedAt: '2026-12-01T00:00:00.000Z',
      deduplicated: true,
    });

    const duplicateResponse = await POST(
      makeRequest(validBody, { ip: '198.51.100.30' })
    );
    const duplicateJson = await duplicateResponse.json();

    expect(duplicateResponse.status).toBe(200);
    expect(duplicateJson.ok).toBe(true);
    expect(duplicateJson.success).toBe(true);
    expect(duplicateJson.reference).toBe('ENQ-2026-000123');
    expect(duplicateJson.deduplicated).toBe(true);
    expect(dispatchTrackedContactEmailsMock).not.toHaveBeenCalled();
    expect(recordEnquiryEmailDeliveryStatusMock).not.toHaveBeenCalled();
  });
});
