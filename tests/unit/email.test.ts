import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  EmailConfigurationError,
  EmailDeliveryError,
  EmailTimeoutError,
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
      '2026-11-26T15:30:00.000Z'
    );

    expect(adminHtml).toContain('New website enquiry');
    expect(adminHtml).toContain('Asha Kulkarni');
    expect(adminHtml).toContain('2026-11-26T15:30:00.000Z');
    expect(adminHtml).not.toContain('<script>bad()</script>');

    expect(acknowledgementHtml).toContain(
      'Thank you for contacting Shirsath &amp; Advocates.'
    );
    expect(acknowledgementHtml).toContain('Your message has been received.');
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
      '2026-11-26T15:30:00.000Z'
    );

    expect(acknowledgementHtml).toContain('शिरसाठ अँड अ‍ॅडव्होकेट्स');
    expect(acknowledgementHtml).toContain('आपला संदेश प्राप्त झाला आहे.');
  });

  it('dispatches admin notification with replyTo and visitor acknowledgement via Resend', async () => {
    process.env.RESEND_API_KEY = 're_test_key';
    process.env.CONTACT_EMAIL = 'chamber@example.in';
    process.env.CONTACT_FROM_EMAIL = 'Shirsath & Advocates <no-reply@example.in>';

    sendMock
      .mockResolvedValueOnce({ data: { id: 'adm_1' }, error: null })
      .mockResolvedValueOnce({ data: { id: 'ack_1' }, error: null });

    const result = await sendContactEmails({
      name: 'Ramesh Deshmukh',
      email: 'visitor@example.com',
      phone: '+91 98230 12345',
      subject: 'Office hours enquiry',
      preferredLanguage: 'en',
      message: 'Seeking chamber correspondence address and office timings.',
      consent: true,
      honeypot: '',
      locale: 'en',
    });

    expect(result).toEqual({ adminId: 'adm_1', acknowledgementId: 'ack_1' });
    expect(sendMock).toHaveBeenCalledTimes(2);
    expect(sendMock.mock.calls[0][0]).toMatchObject({
      from: 'Shirsath & Advocates <no-reply@example.in>',
      to: 'chamber@example.in',
      replyTo: 'visitor@example.com',
    });
    expect(sendMock.mock.calls[1][0]).toMatchObject({
      from: 'Shirsath & Advocates <no-reply@example.in>',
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
        message: 'General query about chamber timings.',
        consent: true,
        honeypot: '',
        locale: 'en',
      })
    ).rejects.toBeInstanceOf(EmailConfigurationError);

    process.env.RESEND_API_KEY = 're_test_key';
    process.env.CONTACT_EMAIL = 'chamber@example.in';
    process.env.CONTACT_FROM_EMAIL = 'no-reply@example.in';
    sendMock.mockResolvedValueOnce({ data: null, error: { message: 'provider down' } });

    await expect(
      sendContactEmails({
        name: 'Ramesh',
        email: 'visitor@example.com',
        phone: '+91 98230 12345',
        subject: '',
        preferredLanguage: 'en',
        message: 'General query about chamber timings.',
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
          message: 'General query about chamber timings.',
          consent: true,
          honeypot: '',
          locale: 'en',
        },
        { timeoutMs: 25 }
      )
    ).rejects.toBeInstanceOf(EmailTimeoutError);
  });
});
