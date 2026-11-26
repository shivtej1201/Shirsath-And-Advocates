import { render } from '@react-email/render';
import { Resend } from 'resend';
import { ContactAcknowledgementEmail } from '@/emails/ContactAcknowledgementEmail';
import { ContactAdminEmail } from '@/emails/ContactAdminEmail';
import type { ValidatedContactPayload } from './validation';

export interface EmailSendResult {
  adminId?: string;
  acknowledgementId?: string;
}

export class EmailConfigurationError extends Error {
  constructor(message = 'Email service is not configured.') {
    super(message);
    this.name = 'EmailConfigurationError';
  }
}

export class EmailDeliveryError extends Error {
  constructor(message = 'Unable to deliver email.') {
    super(message);
    this.name = 'EmailDeliveryError';
  }
}

function getEmailEnv() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const contactEmail = process.env.CONTACT_EMAIL?.trim();
  const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim();

  if (!apiKey || !contactEmail || !fromEmail) {
    throw new EmailConfigurationError();
  }

  return { apiKey, contactEmail, fromEmail };
}

export async function renderContactEmailHtml(
  payload: ValidatedContactPayload,
  submittedAt: string
): Promise<{ adminHtml: string; acknowledgementHtml: string }> {
  const [adminHtml, acknowledgementHtml] = await Promise.all([
    render(
      ContactAdminEmail({
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        subject: payload.subject,
        preferredLanguage: payload.preferredLanguage,
        message: payload.message,
        submittedAt,
      })
    ),
    render(
      ContactAcknowledgementEmail({
        name: payload.name,
        preferredLanguage: payload.preferredLanguage,
      })
    ),
  ]);

  return { adminHtml, acknowledgementHtml };
}

export async function sendContactEmails(
  payload: ValidatedContactPayload
): Promise<EmailSendResult> {
  const { apiKey, contactEmail, fromEmail } = getEmailEnv();
  const resend = new Resend(apiKey);
  const submittedAt = new Date().toISOString();

  const { adminHtml, acknowledgementHtml } = await renderContactEmailHtml(
    payload,
    submittedAt
  );

  const adminSubject = payload.subject
    ? `New website enquiry: ${payload.subject}`
    : `New website enquiry from ${payload.name}`;

  const ackSubject =
    payload.preferredLanguage === 'mr'
      ? 'संपर्क पोचपावती — शिरसाठ अँड अ‍ॅडव्होकेट्स'
      : 'Thank you for contacting Shirsath & Advocates';

  const adminResponse = await resend.emails.send({
    from: fromEmail,
    to: contactEmail,
    replyTo: payload.email,
    subject: adminSubject,
    html: adminHtml,
  });

  if (adminResponse.error) {
    throw new EmailDeliveryError('Failed to deliver chamber notification.');
  }

  const ackResponse = await resend.emails.send({
    from: fromEmail,
    to: payload.email,
    subject: ackSubject,
    html: acknowledgementHtml,
  });

  if (ackResponse.error) {
    throw new EmailDeliveryError('Failed to deliver visitor acknowledgement.');
  }

  return {
    adminId: adminResponse.data?.id,
    acknowledgementId: ackResponse.data?.id,
  };
}
