import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildOfficeEmailSubject,
  buildVisitorAcknowledgementSubject,
  dispatchTrackedContactEmails,
  EmailConfigurationError,
  EmailDeliveryError,
  EmailTimeoutError,
  isValidResendSenderAddress,
  renderContactEmailHtml,
  sendContactEmails,
} from '@/lib/email';

const sendMock = vi.fn();

vi.mock('resend', () => ({
  Resend: class MockResend {
    emails = {
      send: (...args: unknown[]) => sendMock(...args),
    };
  },
}));

describe('Contact email templates and delivery', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    sendMock.mockReset();
  });

  it('renders admin and English acknowledgement emails cleanly and escapes HTML', async () => {
    const { adminHtml, acknowledgementHtml } = await renderContactEmailHtml(
      {
        name: 'Asha Kulkarni',
        email: 'asha@example.com',
        phone: '+91 98230 00001',
        subject: 'General office query',
        preferredLanguage: 'en',
        message: 'Checking office correspondence hours <script>bad()</script>',
        consent: true,
        honeypot: '',
        locale: 'en',
      },
      '2026-11-26T15:30:00.000Z',
      {
        referenceNo: 'ENQ-2026-000123',
        purpose: 'General office query',
        consentEventId: 'consent_uuid_1',
      }
    );

    expect(adminHtml).toContain('New Website Enquiry');
    expect(adminHtml).toContain('ENQ-2026-000123');
    expect(adminHtml).toContain('consent_uuid_1');
    expect(adminHtml).toContain('Asha Kulkarni');
    expect(adminHtml).toContain('2026-11-26T15:30:00.000Z');
    expect(adminHtml).not.toContain('<script>bad()</script>');

    expect(acknowledgementHtml).toContain('Shirsath &amp; Associates');
    expect(acknowledgementHtml).toContain(
      'Your enquiry has been successfully submitted and has been received by our office.'
    );
    expect(acknowledgementHtml).toContain('ENQ-2026-000123');
    expect(acknowledgementHtml).toContain('General office query');
    expect(acknowledgementHtml).toContain('shirsathassociates@gmail.com');
    expect(acknowledgementHtml).toContain('does not establish an advocate-client relationship');
  });

  it('renders Marathi acknowledgement when preferredLanguage is mr', async () => {
    const { acknowledgementHtml } = await renderContactEmailHtml(
      {
        name: 'सुनील पाटील',
        email: 'sunil@example.com',
        phone: '9823000002',
        subject: '',
        preferredLanguage: 'mr',
        message: 'दिवाणी कामकाजाबाबत कार्यालयाशी संपर्क.',
        consent: true,
        honeypot: '',
        locale: 'mr',
      },
      '2026-11-26T15:30:00.000Z',
      {
        referenceNo: 'ENQ-2026-000124',
        purpose: 'General Website Enquiry',
      }
    );

    expect(acknowledgementHtml).toContain('शिरसाठ अँड असोसिएट्स');
    expect(acknowledgementHtml).toContain(
      'आपली चौकशी यशस्वीरित्या सादर झाली असून ती आमच्या कार्यालयास प्राप्त झाली आहे.'
    );
    expect(acknowledgementHtml).toContain('ENQ-2026-000124');
  });

  it('dispatches admin notification with replyTo and visitor acknowledgement via Resend', async () => {
    process.env.RESEND_API_KEY = 're_test_key';
    process.env.CONTACT_EMAIL = 'office@example.in';
    process.env.CONTACT_FROM_EMAIL = 'Shirsath & Associates <no-reply@example.in>';

    sendMock
      .mockResolvedValueOnce({ data: { id: 'adm_1' }, error: null })
      .mockResolvedValueOnce({ data: { id: 'ack_1' }, error: null });

    const result = await sendContactEmails({
      name: 'Ramesh Deshmukh',
      email: 'visitor@example.com',
      phone: '+91 98230 12345',
      subject: 'Office hours enquiry',
      preferredLanguage: 'en',
      message: 'Seeking office correspondence address and office timings.',
      consent: true,
      honeypot: '',
      locale: 'en',
    });

    expect(result).toEqual({ adminId: 'adm_1', acknowledgementId: 'ack_1' });
    expect(sendMock).toHaveBeenCalledTimes(2);
    expect(sendMock.mock.calls[0][0]).toMatchObject({
      from: 'Shirsath & Associates <no-reply@example.in>',
      to: 'office@example.in',
      replyTo: 'visitor@example.com',
    });
    expect(sendMock.mock.calls[1][0]).toMatchObject({
      from: 'Shirsath & Associates <no-reply@example.in>',
      to: 'visitor@example.com',
    });
  });

  it('throws safe configuration or delivery errors when env is missing or Resend fails', async () => {
    delete process.env.RESEND_API_KEY;
    await expect(
      sendContactEmails({
        name: 'Ramesh',
        email: 'visitor@example.com',
        phone: '+91 98230 12345',
        subject: '',
        preferredLanguage: 'en',
        message: 'General query about office timings.',
        consent: true,
        honeypot: '',
        locale: 'en',
      })
    ).rejects.toBeInstanceOf(EmailConfigurationError);

    process.env.RESEND_API_KEY = 're_test_key';
    process.env.CONTACT_EMAIL = 'office@example.in';
    process.env.CONTACT_FROM_EMAIL = 'no-reply@example.in';
    sendMock.mockResolvedValueOnce({ data: null, error: { message: 'provider down' } });

    await expect(
      sendContactEmails({
        name: 'Ramesh',
        email: 'visitor@example.com',
        phone: '+91 98230 12345',
        subject: '',
        preferredLanguage: 'en',
        message: 'General query about office timings.',
        consent: true,
        honeypot: '',
        locale: 'en',
      })
    ).rejects.toBeInstanceOf(EmailDeliveryError);

    sendMock.mockImplementationOnce(() => new Promise(() => {}));
    await expect(
      sendContactEmails(
        {
          name: 'Ramesh',
          email: 'visitor@example.com',
          phone: '+91 98230 12345',
          subject: '',
          preferredLanguage: 'en',
          message: 'General query about office timings.',
          consent: true,
          honeypot: '',
          locale: 'en',
        },
        { timeoutMs: 25 }
      )
    ).rejects.toBeInstanceOf(EmailTimeoutError);
  });

  it('routes office notifications to shirsathassociates@gmail.com while keeping sender identity separately configured and rejecting Gmail senders', async () => {
    expect(isValidResendSenderAddress('shirsathassociates@gmail.com')).toBe(false);
    expect(isValidResendSenderAddress('Shirsath <user@gmail.com>')).toBe(false);
    expect(isValidResendSenderAddress('office@yahoo.com')).toBe(false);
    expect(
      isValidResendSenderAddress('Shirsath & Associates <no-reply@shirsathassociates.in>')
    ).toBe(true);
    expect(
      isValidResendSenderAddress('Shirsath & Associates <onboarding@resend.dev>')
    ).toBe(true);
    expect(buildOfficeEmailSubject('ENQ-2026-000123')).toBe(
      'New Website Enquiry — ENQ-2026-000123'
    );
    expect(buildVisitorAcknowledgementSubject('en')).toBe(
      'Acknowledgement of your enquiry — Shirsath & Associates'
    );

    process.env.RESEND_API_KEY = 're_test_key';
    process.env.CONTACT_EMAIL = 'shirsathassociates@gmail.com';
    process.env.CONTACT_FROM_EMAIL = 'Shirsath & Associates <no-reply@shirsathassociates.in>';

    sendMock
      .mockResolvedValueOnce({ data: { id: 'adm_2' }, error: null })
      .mockResolvedValueOnce({ data: { id: 'ack_2' }, error: null });

    await sendContactEmails({
      name: 'Meera Deshmukh',
      email: 'meera@example.com',
      phone: '+91 98230 12346',
      subject: 'Office contact check',
      preferredLanguage: 'en',
      message: 'Confirming office correspondence details.',
      consent: true,
      honeypot: '',
      locale: 'en',
    });

    expect(sendMock.mock.calls[0][0]).toMatchObject({
      from: 'Shirsath & Associates <no-reply@shirsathassociates.in>',
      to: 'shirsathassociates@gmail.com',
      replyTo: 'meera@example.com',
    });
    expect(sendMock.mock.calls[1][0]).toMatchObject({
      from: 'Shirsath & Associates <no-reply@shirsathassociates.in>',
      to: 'meera@example.com',
    });
  });

  it('preserves valid SVG XML syntax on public SVG assets without stale email strings', () => {
    const svgPath = path.join(process.cwd(), 'public', 'favicon', 'favicon.svg');
    const svg = fs.readFileSync(svgPath, 'utf8');
    expect(svg).toMatch(/^<svg[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"[^>]*viewBox="0 0 64 64"/);
    expect(svg).toContain('</svg>');
    expect(svg).not.toMatch(/sonawaneshivtej|@example\./i);
  });

  it('tracks office and visitor acknowledgement delivery statuses independently', async () => {
    process.env.RESEND_API_KEY = 're_test_key';
    process.env.CONTACT_EMAIL = 'office@example.in';
    process.env.CONTACT_FROM_EMAIL = 'Shirsath & Associates <no-reply@example.in>';

    sendMock
      .mockResolvedValueOnce({ data: { id: 'office_msg_1' }, error: null })
      .mockResolvedValueOnce({ data: null, error: { message: 'visitor mailbox rejected' } });

    const partialResult = await dispatchTrackedContactEmails({
      payload: {
        name: 'Ramesh Deshmukh',
        email: 'visitor@example.com',
        phone: '+91 98230 12345',
        subject: 'Civil enquiry',
        preferredLanguage: 'en',
        message: 'Checking general office consultation procedure.',
        consent: true,
        honeypot: '',
        locale: 'en',
      },
      referenceNo: 'ENQ-2026-000045',
      purpose: 'Civil enquiry',
      submittedAt: '2026-12-01T00:00:00.000Z',
      consentEventId: 'consent_1',
    });

    expect(partialResult.officeEmail).toMatchObject({
      status: 'SENT',
      messageId: 'office_msg_1',
    });
    expect(partialResult.clientEmail).toEqual({
      status: 'FAILED',
      errorCode: 'DELIVERY_UNAVAILABLE',
    });
    expect(sendMock.mock.calls[0][0].subject).toBe('New Website Enquiry — ENQ-2026-000045');
  });
});
