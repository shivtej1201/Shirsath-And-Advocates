import { render } from '@react-email/render';
import { Resend } from 'resend';
import { ContactAcknowledgementEmail } from '@/emails/ContactAcknowledgementEmail';
import { ContactAdminEmail } from '@/emails/ContactAdminEmail';
import { ERROR_CODES, type ErrorCode } from './observability/errors';
import { resolveEnquiryPurpose, type ValidatedContactPayload } from './validation';

export const DEFAULT_EMAIL_TIMEOUT_MS = 10_000;

const BLOCKED_FREEMAIL_SENDER_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'yahoo.in',
  'hotmail.com',
  'outlook.com',
  'live.com',
  'aol.com',
]);

export interface EmailSendResult {
  adminId?: string;
  acknowledgementId?: string;
}

export interface EmailSendOptions {
  timeoutMs?: number;
}

export interface EmailRenderMetadata {
  referenceNo?: string;
  purpose?: string;
  consentEventId?: string;
}

export interface SingleEmailDispatchResult {
  status: 'SENT' | 'FAILED';
  messageId?: string;
  sentAt?: string;
  errorCode?: ErrorCode;
}

export interface TrackedEmailDispatchResult {
  officeEmail: SingleEmailDispatchResult;
  clientEmail: SingleEmailDispatchResult;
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

function extractEmailAddress(rawValue: string): string | null {
  const trimmed = rawValue.trim();
  const bracketMatch = trimmed.match(/<([^<>\s]+@[^<>\s]+)>$/);
  const candidate = bracketMatch ? bracketMatch[1] : trimmed;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidate)) {
    return null;
  }
  return candidate.toLowerCase();
}

export function isValidResendSenderAddress(fromEmail: string): boolean {
  const address = extractEmailAddress(fromEmail);
  if (!address) {
    return false;
  }
  const domain = address.split('@')[1]?.toLowerCase() || '';
  if (BLOCKED_FREEMAIL_SENDER_DOMAINS.has(domain)) {
    return false;
  }
  return true;
}

/**
 * Checks whether required Resend server environment variables are populated and valid
 * without exposing credential values or variable names in public responses.
 */
export function isEmailConfigured(): boolean {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const contactEmail = process.env.CONTACT_EMAIL?.trim();
  const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim();

  if (!apiKey || !contactEmail || !fromEmail) {
    return false;
  }

  return Boolean(
    extractEmailAddress(contactEmail) && isValidResendSenderAddress(fromEmail)
  );
}

function getEmailEnv() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const contactEmail = process.env.CONTACT_EMAIL?.trim();
  const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim();

  if (!apiKey || !contactEmail || !fromEmail) {
    throw new EmailConfigurationError();
  }

  if (!extractEmailAddress(contactEmail) || !isValidResendSenderAddress(fromEmail)) {
    throw new EmailConfigurationError('Email sender or recipient configuration is invalid.');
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
  submittedAt: string,
  metadata?: EmailRenderMetadata
): Promise<{ adminHtml: string; acknowledgementHtml: string }> {
  const statedPurpose = metadata?.purpose ?? resolveEnquiryPurpose(payload);

  const [adminHtml, acknowledgementHtml] = await Promise.all([
    render(
      ContactAdminEmail({
        referenceNo: metadata?.referenceNo,
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        purpose: statedPurpose,
        subject: payload.subject,
        preferredLanguage: payload.preferredLanguage,
        message: payload.message,
        submittedAt,
        consentEventId: metadata?.consentEventId,
      })
    ),
    render(
      ContactAcknowledgementEmail({
        name: payload.name,
        preferredLanguage: payload.preferredLanguage,
        referenceNo: metadata?.referenceNo,
        purpose: statedPurpose,
        submittedAt,
      })
    ),
  ]);

  return { adminHtml, acknowledgementHtml };
}

export function buildOfficeEmailSubject(referenceNo?: string): string {
  return referenceNo
    ? `New Website Enquiry — ${referenceNo}`
    : 'New Website Enquiry';
}

export function buildVisitorAcknowledgementSubject(preferredLanguage: 'en' | 'mr'): string {
  return preferredLanguage === 'mr'
    ? 'आपल्या चौकशीची पोचपावती — शिरसाठ अँड असोसिएट्स'
    : 'Acknowledgement of your enquiry — Shirsath & Associates';
}

function classifyEmailFailureCode(error: unknown): ErrorCode {
  if (error instanceof EmailConfigurationError) return ERROR_CODES.CONFIGURATION_ERROR;
  if (error instanceof EmailTimeoutError) return ERROR_CODES.DELIVERY_TIMEOUT;
  return ERROR_CODES.DELIVERY_UNAVAILABLE;
}

/**
 * Sends only the office notification email with bounded timeout.
 */
export async function sendOfficeNotificationEmail(params: {
  payload: ValidatedContactPayload;
  submittedAt: string;
  referenceNo?: string;
  purpose?: string;
  consentEventId?: string;
  html?: string;
  options?: EmailSendOptions;
}): Promise<{ id?: string; sentAt: string }> {
  const { apiKey, contactEmail, fromEmail } = getEmailEnv();
  const resend = new Resend(apiKey);
  const timeoutMs = params.options?.timeoutMs ?? DEFAULT_EMAIL_TIMEOUT_MS;
  const html =
    params.html ??
    (
      await runWithTimeout(
        render(
          ContactAdminEmail({
            referenceNo: params.referenceNo,
            name: params.payload.name,
            email: params.payload.email,
            phone: params.payload.phone,
            purpose: params.purpose ?? resolveEnquiryPurpose(params.payload),
            subject: params.payload.subject,
            preferredLanguage: params.payload.preferredLanguage,
            message: params.payload.message,
            submittedAt: params.submittedAt,
            consentEventId: params.consentEventId,
          })
        ),
        timeoutMs
      )
    );

  const response = await runWithTimeout(
    resend.emails.send({
      from: fromEmail,
      to: contactEmail,
      replyTo: params.payload.email,
      subject: buildOfficeEmailSubject(params.referenceNo),
      html,
    }),
    timeoutMs
  );

  if (response.error) {
    throw new EmailDeliveryError('Failed to deliver office notification.');
  }

  return {
    id: response.data?.id,
    sentAt: new Date().toISOString(),
  };
}

/**
 * Sends only the visitor acknowledgement email with bounded timeout.
 */
export async function sendVisitorAcknowledgementEmail(params: {
  payload: ValidatedContactPayload;
  submittedAt: string;
  referenceNo?: string;
  purpose?: string;
  html?: string;
  options?: EmailSendOptions;
}): Promise<{ id?: string; sentAt: string }> {
  const { apiKey, fromEmail } = getEmailEnv();
  const resend = new Resend(apiKey);
  const timeoutMs = params.options?.timeoutMs ?? DEFAULT_EMAIL_TIMEOUT_MS;
  const html =
    params.html ??
    (
      await runWithTimeout(
        render(
          ContactAcknowledgementEmail({
            name: params.payload.name,
            preferredLanguage: params.payload.preferredLanguage,
            referenceNo: params.referenceNo,
            purpose: params.purpose ?? resolveEnquiryPurpose(params.payload),
            submittedAt: params.submittedAt,
          })
        ),
        timeoutMs
      )
    );

  const response = await runWithTimeout(
    resend.emails.send({
      from: fromEmail,
      to: params.payload.email,
      subject: buildVisitorAcknowledgementSubject(params.payload.preferredLanguage),
      html,
    }),
    timeoutMs
  );

  if (response.error) {
    throw new EmailDeliveryError('Failed to deliver visitor acknowledgement.');
  }

  return {
    id: response.data?.id,
    sentAt: new Date().toISOString(),
  };
}

/**
 * Independently dispatches office notification and visitor acknowledgement emails
 * after enquiry persistence. Failures are captured separately per email without
 * rejecting or rolling back the persisted enquiry record.
 */
export async function dispatchTrackedContactEmails(params: {
  payload: ValidatedContactPayload;
  referenceNo: string;
  purpose: string;
  submittedAt: string;
  consentEventId: string;
  options?: EmailSendOptions;
}): Promise<TrackedEmailDispatchResult> {
  const timeoutMs = params.options?.timeoutMs ?? DEFAULT_EMAIL_TIMEOUT_MS;
  let adminHtml: string | undefined;
  let acknowledgementHtml: string | undefined;

  try {
    const rendered = await runWithTimeout(
      renderContactEmailHtml(params.payload, params.submittedAt, {
        referenceNo: params.referenceNo,
        purpose: params.purpose,
        consentEventId: params.consentEventId,
      }),
      timeoutMs
    );
    adminHtml = rendered.adminHtml;
    acknowledgementHtml = rendered.acknowledgementHtml;
  } catch {
    // Allow each send attempt to surface sanitized status independently below
  }

  let officeEmail: SingleEmailDispatchResult;
  try {
    const res = await sendOfficeNotificationEmail({
      payload: params.payload,
      submittedAt: params.submittedAt,
      referenceNo: params.referenceNo,
      purpose: params.purpose,
      consentEventId: params.consentEventId,
      html: adminHtml,
      options: params.options,
    });
    officeEmail = {
      status: 'SENT',
      messageId: res.id,
      sentAt: res.sentAt,
    };
  } catch (error) {
    officeEmail = {
      status: 'FAILED',
      errorCode: classifyEmailFailureCode(error),
    };
  }

  let clientEmail: SingleEmailDispatchResult;
  try {
    const res = await sendVisitorAcknowledgementEmail({
      payload: params.payload,
      submittedAt: params.submittedAt,
      referenceNo: params.referenceNo,
      purpose: params.purpose,
      html: acknowledgementHtml,
      options: params.options,
    });
    clientEmail = {
      status: 'SENT',
      messageId: res.id,
      sentAt: res.sentAt,
    };
  } catch (error) {
    clientEmail = {
      status: 'FAILED',
      errorCode: classifyEmailFailureCode(error),
    };
  }

  return { officeEmail, clientEmail };
}

/**
 * Legacy helper performing synchronous dispatch for tests/callers expecting
 * configuration/delivery exceptions to reject.
 */
export async function sendContactEmails(
  payload: ValidatedContactPayload,
  options?: EmailSendOptions,
  metadata?: EmailRenderMetadata
): Promise<EmailSendResult> {
  const timeoutMs = options?.timeoutMs ?? DEFAULT_EMAIL_TIMEOUT_MS;
  const submittedAt = new Date().toISOString();
  const { adminHtml, acknowledgementHtml } = await runWithTimeout(
    renderContactEmailHtml(payload, submittedAt, metadata),
    timeoutMs
  );

  const adminRes = await sendOfficeNotificationEmail({
    payload,
    submittedAt,
    referenceNo: metadata?.referenceNo,
    purpose: metadata?.purpose,
    consentEventId: metadata?.consentEventId,
    html: adminHtml,
    options,
  });

  const ackRes = await sendVisitorAcknowledgementEmail({
    payload,
    submittedAt,
    referenceNo: metadata?.referenceNo,
    purpose: metadata?.purpose,
    html: acknowledgementHtml,
    options,
  });

  return {
    adminId: adminRes.id,
    acknowledgementId: ackRes.id,
  };
}
