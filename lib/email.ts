import { render } from '@react-email/render';
import { Resend } from 'resend';
import { ContactAcknowledgementEmail } from '@/emails/ContactAcknowledgementEmail';
import { ContactAdminEmail } from '@/emails/ContactAdminEmail';
import type { ValidatedContactPayload } from './validation';

export const DEFAULT_EMAIL_TIMEOUT_MS = 10_000;

export interface EmailSendResult {
  adminId?: string;
  acknowledgementId?: string;
}

export interface EmailSendOptions {
  timeoutMs?: number;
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

export class EmailTimeoutError extends Error {
  constructor(message = 'Email delivery timed out.') {
    super(message);
    this.name = 'EmailTimeoutError';
  }
}

/**
 * Checks whether required email transport environment variables are populated
 * without exposing credential values or variable names in public responses.
 */
export function isEmailConfigured(): boolean {
  return Boolean(
    process.env.RESEND_API_KEY?.trim() &&
      process.env.CONTACT_EMAIL?.trim() &&
      process.env.CONTACT_FROM_EMAIL?.trim()
  );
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

async function runWithTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  const signal = AbortSignal.timeout(timeoutMs);

  return new Promise<T>((resolve, reject) => {
    const onAbort = () => {
      reject(new EmailTimeoutError());
    };

    if (signal.aborted) {
      onAbort();
      return;
    }

    signal.addEventListener('abort', onAbort, { once: true });

    promise.then(
      (value) => {
        signal.removeEventListener('abort', onAbort);
        resolve(value);
      },
      (err) => {
        signal.removeEventListener('abort', onAbort);
        reject(err);
      }
    );
  });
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

/**
 * Performs a single controlled dispatch attempt (no blind retries to avoid
 * duplicate client/chamber emails) protected by an explicit bounded timeout.
 */
export async function sendContactEmails(
  payload: ValidatedContactPayload,
  options?: EmailSendOptions
): Promise<EmailSendResult> {
  const { apiKey, contactEmail, fromEmail } = getEmailEnv();
  const resend = new Resend(apiKey);
  const timeoutMs = options?.timeoutMs ?? DEFAULT_EMAIL_TIMEOUT_MS;
  const submittedAt = new Date().toISOString();

  const { adminHtml, acknowledgementHtml } = await runWithTimeout(
    renderContactEmailHtml(payload, submittedAt),
    timeoutMs
  );

  const adminSubject = payload.subject
    ? `New website enquiry: ${payload.subject}`
    : `New website enquiry from ${payload.name}`;

  const ackSubject =
    payload.preferredLanguage === 'mr'
      ? 'संपर्क पोचपावती — शिरसाठ अँड अ‍ॅडव्होकेट्स'
      : 'Thank you for contacting Shirsath & Advocates';

  const adminResponse = await runWithTimeout(
    resend.emails.send({
      from: fromEmail,
      to: contactEmail,
      replyTo: payload.email,
      subject: adminSubject,
      html: adminHtml,
    }),
    timeoutMs
  );

  if (adminResponse.error) {
    throw new EmailDeliveryError('Failed to deliver chamber notification.');
  }

  const ackResponse = await runWithTimeout(
    resend.emails.send({
      from: fromEmail,
      to: payload.email,
      subject: ackSubject,
      html: acknowledgementHtml,
    }),
    timeoutMs
  );

  if (ackResponse.error) {
    throw new EmailDeliveryError('Failed to deliver visitor acknowledgement.');
  }

  return {
    adminId: adminResponse.data?.id,
    acknowledgementId: ackResponse.data?.id,
  };
}
