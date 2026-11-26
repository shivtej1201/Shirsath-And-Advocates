import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resetRateLimitStore } from '@/lib/rate-limit';
import { EmailConfigurationError, EmailDeliveryError } from '@/lib/email';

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

function makeRequest(
  body: unknown,
  options?: { ip?: string; rawBody?: string }
): Request {
  const payloadText =
    options?.rawBody !== undefined ? options.rawBody : JSON.stringify(body);
  return new Request('http://localhost:3000/api/contact/', {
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
  subject: 'Chamber enquiry',
  preferredLanguage: 'en',
  message: 'Requesting chamber correspondence details for a civil matter.',
  consent: true,
  honeypot: '',
  locale: 'en',
};

describe('POST /api/contact integration', () => {
  beforeEach(() => {
    resetRateLimitStore();
    sendContactEmailsMock.mockReset();
    sendContactEmailsMock.mockResolvedValue({
      adminId: 'msg_admin_1',
      acknowledgementId: 'msg_ack_1',
    });
  });

  it('delivers sanitized enquiry on valid request', async () => {
    const response = await POST(
      makeRequest({
        ...validBody,
        name: '  <b>Nikhil</b> Joshi  ',
      })
    );
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.ok).toBe(true);
    expect(sendContactEmailsMock).toHaveBeenCalledTimes(1);
    expect(sendContactEmailsMock.mock.calls[0][0].name).toBe('bNikhil/b Joshi');
  });

  it('rejects invalid JSON gracefully', async () => {
    const response = await POST(makeRequest(null, { rawBody: '{invalid-json' }));
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.ok).toBe(false);
    expect(sendContactEmailsMock).not.toHaveBeenCalled();
  });

  it('rejects missing or invalid email', async () => {
    const missing = await POST(makeRequest({ ...validBody, email: '' }));
    expect(missing.status).toBe(400);

    const invalid = await POST(makeRequest({ ...validBody, email: 'bad@' }));
    const invalidJson = await invalid.json();
    expect(invalid.status).toBe(400);
    expect(invalidJson.fieldErrors?.email).toBeDefined();
    expect(sendContactEmailsMock).not.toHaveBeenCalled();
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
    expect(sendContactEmailsMock).not.toHaveBeenCalled();
  });

  it('rejects oversized payloads with 413', async () => {
    const oversized = JSON.stringify({
      ...validBody,
      message: 'x'.repeat(20_000),
    });
    const response = await POST(makeRequest(null, { rawBody: oversized }));

    expect(response.status).toBe(413);
    expect(sendContactEmailsMock).not.toHaveBeenCalled();
  });

  it('accepts honeypot submissions silently without invoking email provider', async () => {
    const response = await POST(
      makeRequest({ ...validBody, honeypot: 'https://spam.example.com' })
    );
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.ok).toBe(true);
    expect(sendContactEmailsMock).not.toHaveBeenCalled();
  });

  it('enforces rate limit per IP after 5 submissions', async () => {
    for (let i = 0; i < 5; i += 1) {
      const okRes = await POST(makeRequest(validBody, { ip: '198.51.100.7' }));
      expect(okRes.status).toBe(200);
    }

    const blockedRes = await POST(makeRequest(validBody, { ip: '198.51.100.7' }));
    const blockedJson = await blockedRes.json();

    expect(blockedRes.status).toBe(429);
    expect(blockedJson.ok).toBe(false);
    expect(blockedRes.headers.get('Retry-After')).toBeTruthy();
  });

  it('returns safe 503 error without leaking credentials on email failure', async () => {
    process.env.RESEND_API_KEY = 're_secret_test_key_should_never_leak';
    sendContactEmailsMock.mockRejectedValueOnce(
      new EmailDeliveryError('Resend failure with re_secret_test_key_should_never_leak')
    );

    const response = await POST(makeRequest(validBody));
    const text = await response.text();

    expect(response.status).toBe(503);
    expect(text).not.toContain('re_secret_test_key_should_never_leak');
    expect(text).not.toContain('RESEND_API_KEY');

    sendContactEmailsMock.mockRejectedValueOnce(new EmailConfigurationError());
    const configResponse = await POST(makeRequest(validBody, { ip: '198.51.100.8' }));
    expect(configResponse.status).toBe(503);
  });
});
