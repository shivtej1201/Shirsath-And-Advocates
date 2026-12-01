import { z } from 'zod';
import type { Locale } from './constants';
import { sanitizeText } from './utils';

const PHONE_REGEX = /^[+\d\s()-]{7,20}$/;

export function createContactSchema(locale: Locale = 'en') {
  const isMr = locale === 'mr';

  return z.object({
    name: z
      .string()
      .trim()
      .min(2, {
        error: isMr
          ? 'कृपया किमान २ अक्षरांचे पूर्ण नाव प्रविष्ट करा.'
          : 'Please enter your full name (at least 2 characters).',
      })
      .max(100, {
        error: isMr
          ? 'नाव १०० अक्षरांपेक्षा जास्त नसावे.'
          : 'Name must not exceed 100 characters.',
      }),
    email: z
      .string()
      .trim()
      .min(1, {
        error: isMr
          ? 'कृपया ईमेल पत्ता प्रविष्ट करा.'
          : 'Please enter your email address.',
      })
      .max(160, {
        error: isMr
          ? 'ईमेल पत्ता १६० अक्षरांपेक्षा जास्त नसावा.'
          : 'Email address must not exceed 160 characters.',
      })
      .pipe(
        z.email({
          error: isMr
            ? 'कृपया वैध ईमेल पत्ता प्रविष्ट करा.'
            : 'Please enter a valid email address.',
        })
      ),
    phone: z
      .string()
      .trim()
      .min(7, {
        error: isMr
          ? 'कृपया वैध संपर्क क्रमांक प्रविष्ट करा.'
          : 'Please enter a valid contact phone number.',
      })
      .max(20, {
        error: isMr
          ? 'संपर्क क्रमांक २० अक्षरांपेक्षा जास्त नसावा.'
          : 'Phone number must not exceed 20 characters.',
      })
      .regex(PHONE_REGEX, {
        error: isMr
          ? 'कृपया फक्त अंक, +, -, कंस किंवा मोकळी जागा वापरा.'
          : 'Please enter digits, spaces, parentheses, hyphens, or + only.',
      }),
    subject: z
      .string()
      .trim()
      .max(150, {
        error: isMr
          ? 'विषय १५० अक्षरांपेक्षा जास्त नसावा.'
          : 'Subject must not exceed 150 characters.',
      })
      .optional()
      .default(''),
    purpose: z
      .string()
      .trim()
      .max(150, {
        error: isMr
          ? 'विषय १५० अक्षरांपेक्षा जास्त नसावा.'
          : 'Purpose must not exceed 150 characters.',
      })
      .optional(),
    preferredLanguage: z.enum(['en', 'mr'], {
      error: isMr
        ? 'कृपया पसंतीची भाषा निवडा.'
        : 'Please select a preferred language.',
    }),
    message: z
      .string()
      .trim()
      .min(10, {
        error: isMr
          ? 'कृपया किमान १० अक्षरांचा संक्षिप्त संदेश प्रविष्ट करा.'
          : 'Please provide a brief enquiry message (at least 10 characters).',
      })
      .max(2000, {
        error: isMr
          ? 'संदेश २००० अक्षरांपेक्षा जास्त नसावा.'
          : 'Message must not exceed 2,000 characters.',
      }),
    consent: z.boolean().refine((val) => val === true, {
      error: isMr
        ? 'पुढे जाण्यासाठी कृपया संमती व गोपनीयता सूचना स्वीकारा.'
        : 'Please confirm acknowledgement of the informational notice before submitting.',
    }),
    honeypot: z.string().max(200).optional().default(''),
    locale: z.enum(['en', 'mr']).optional().default(locale),
  });
}

export const contactSchema = createContactSchema('en');

export type ContactFormValues = z.input<typeof contactSchema>;
export type ValidatedContactPayload = z.output<typeof contactSchema>;

export function sanitizeContactPayload(payload: ValidatedContactPayload): ValidatedContactPayload {
  return {
    ...payload,
    name: sanitizeText(payload.name),
    email: sanitizeText(payload.email).toLowerCase(),
    phone: sanitizeText(payload.phone),
    subject: sanitizeText(payload.subject ?? ''),
    ...(payload.purpose !== undefined ? { purpose: sanitizeText(payload.purpose) } : {}),
    message: sanitizeText(payload.message),
    honeypot: payload.honeypot ?? '',
  };
}

export function resolveEnquiryPurpose(payload: Pick<ValidatedContactPayload, 'purpose' | 'subject'>): string {
  const normalized = sanitizeText(payload.purpose || payload.subject || '');
  return normalized || 'General Website Enquiry';
}
