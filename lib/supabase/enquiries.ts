import { createHash } from 'node:crypto';
import type { Locale } from '@/lib/constants';
import {
  createSupabaseServiceClient,
  SupabasePersistenceError,
} from './server';

export const ENQUIRY_NOTICE_VERSION = 'v1';
export const ENQUIRY_CONSENT_TEXT_VERSION = 'v1';
export const ENQUIRY_CONSENT_SOURCE = 'website_contact_form';
const REFERENCE_NO_REGEX = /^ENQ-\d{4}-\d{6,}$/;

export type EmailDeliveryStatus = 'PENDING' | 'SENT' | 'FAILED';
export type EnquiryLifecycleStatus =
  | 'RECEIVED'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'EMAIL_PARTIAL'
  | 'FAILED';

export interface PersistEnquiryInput {
  name: string;
  email: string;
  mobile: string;
  preferredLanguage: Locale;
  purpose: string;
  message: string;
}

export interface PersistedEnquiryRecord {
  clientId: string;
  enquiryId: string;
  referenceNo: string;
  consentEventId: string;
  submittedAt: string;
  deduplicated: boolean;
}

export interface EmailDeliveryUpdateInput {
  enquiryId: string;
  officeEmailStatus: Exclude<EmailDeliveryStatus, 'PENDING'>;
  clientEmailStatus: Exclude<EmailDeliveryStatus, 'PENDING'>;
  officeEmailSentAt?: string | null;
  clientEmailSentAt?: string | null;
  officeEmailErrorCode?: string | null;
  clientEmailErrorCode?: string | null;
}

/**
 * Generates a deterministic SHA-256 hash of normalized enquiry content so accidental
 * duplicate form retries within the deduplication window reuse the existing reference.
 */
export function computeEnquirySubmissionHash(input: PersistEnquiryInput): string {
  const canonicalPayload = [
    input.email.trim().toLowerCase(),
    input.mobile.replace(/\s+/g, ' ').trim(),
    input.purpose.replace(/\s+/g, ' ').trim(),
    input.message.replace(/\s+/g, ' ').trim(),
  ].join('|');

  return createHash('sha256').update(canonicalPayload, 'utf8').digest('hex');
}

/**
 * Atomically persists client, enquiry (RECEIVED), sequential ENQ-YYYY-000001 reference,
 * and immutable consent evidence before any external Resend call occurs.
 */
export async function persistEnquiryWithConsent(
  input: PersistEnquiryInput
): Promise<PersistedEnquiryRecord> {
  const client = createSupabaseServiceClient();
  const submissionHash = computeEnquirySubmissionHash(input);

  const { data, error } = await client.rpc('submit_website_enquiry', {
    p_name: input.name,
    p_email: input.email,
    p_mobile: input.mobile,
    p_preferred_language: input.preferredLanguage,
    p_purpose: input.purpose,
    p_message: input.message,
    p_submission_hash: submissionHash,
    p_notice_version: ENQUIRY_NOTICE_VERSION,
    p_consent_text_version: ENQUIRY_CONSENT_TEXT_VERSION,
    p_source: ENQUIRY_CONSENT_SOURCE,
  });

  if (error) {
    throw new SupabasePersistenceError('Failed to persist enquiry.');
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (
    !row ||
    typeof row !== 'object' ||
    typeof row.enquiry_id !== 'string' ||
    typeof row.client_id !== 'string' ||
    typeof row.reference_no !== 'string' ||
    !REFERENCE_NO_REGEX.test(row.reference_no) ||
    typeof row.consent_event_id !== 'string'
  ) {
    throw new SupabasePersistenceError('Invalid enquiry persistence result.');
  }

  return {
    clientId: row.client_id,
    enquiryId: row.enquiry_id,
    referenceNo: row.reference_no,
    consentEventId: row.consent_event_id,
    submittedAt:
      typeof row.submitted_at === 'string' && row.submitted_at
        ? row.submitted_at
        : new Date().toISOString(),
    deduplicated: Boolean(row.deduplicated),
  };
}

/**
 * Updates independent office and visitor email delivery statuses on an already-persisted
 * enquiry record without ever deleting the enquiry if email delivery fails.
 */
export async function recordEnquiryEmailDeliveryStatus(
  input: EmailDeliveryUpdateInput
): Promise<{ status: EnquiryLifecycleStatus }> {
  const client = createSupabaseServiceClient();
  const nowIso = new Date().toISOString();
  const finalStatus: EnquiryLifecycleStatus =
    input.officeEmailStatus === 'SENT' && input.clientEmailStatus === 'SENT'
      ? 'COMPLETED'
      : 'EMAIL_PARTIAL';

  const { error } = await client
    .from('enquiries')
    .update({
      status: finalStatus,
      office_email_status: input.officeEmailStatus,
      client_email_status: input.clientEmailStatus,
      office_email_sent_at:
        input.officeEmailStatus === 'SENT' ? input.officeEmailSentAt ?? nowIso : null,
      client_email_sent_at:
        input.clientEmailStatus === 'SENT' ? input.clientEmailSentAt ?? nowIso : null,
      office_email_error_code:
        input.officeEmailStatus === 'FAILED'
          ? input.officeEmailErrorCode ?? 'DELIVERY_UNAVAILABLE'
          : null,
      client_email_error_code:
        input.clientEmailStatus === 'FAILED'
          ? input.clientEmailErrorCode ?? 'DELIVERY_UNAVAILABLE'
          : null,
      updated_at: nowIso,
    })
    .eq('id', input.enquiryId);

  if (error) {
    throw new SupabasePersistenceError('Failed to update enquiry delivery status.');
  }

  return { status: finalStatus };
}
