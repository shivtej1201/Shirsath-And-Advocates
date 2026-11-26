import { describe, expect, it } from 'vitest';
import {
  createContactSchema,
  sanitizeContactPayload,
} from '@/lib/validation';

const validPayload = {
  name: 'Ramesh Deshmukh',
  email: 'ramesh.deshmukh@example.com',
  phone: '+91 98230 12345',
  subject: 'Property documentation query',
  preferredLanguage: 'en' as const,
  message: 'Requesting office timings regarding a property verification enquiry.',
  consent: true,
  honeypot: '',
  locale: 'en' as const,
};

describe('Contact validation schema', () => {
  it('accepts valid English and Marathi payloads', () => {
    const enResult = createContactSchema('en').safeParse(validPayload);
    expect(enResult.success).toBe(true);

    const mrResult = createContactSchema('mr').safeParse({
      ...validPayload,
      preferredLanguage: 'mr',
      locale: 'mr',
    });
    expect(mrResult.success).toBe(true);
  });

  it('rejects missing or invalid email addresses', () => {
    const missingEmail = createContactSchema('en').safeParse({
      ...validPayload,
      email: '',
    });
    expect(missingEmail.success).toBe(false);

    const malformedEmail = createContactSchema('en').safeParse({
      ...validPayload,
      email: 'not-an-email',
    });
    expect(malformedEmail.success).toBe(false);
  });

  it('rejects missing consent and overly short messages', () => {
    const noConsent = createContactSchema('en').safeParse({
      ...validPayload,
      consent: false,
    });
    expect(noConsent.success).toBe(false);

    const shortMessage = createContactSchema('en').safeParse({
      ...validPayload,
      message: 'Hi',
    });
    expect(shortMessage.success).toBe(false);
  });

  it('rejects invalid phone formats and oversized inputs', () => {
    const invalidPhone = createContactSchema('en').safeParse({
      ...validPayload,
      phone: 'abc123',
    });
    expect(invalidPhone.success).toBe(false);

    const hugeMessage = createContactSchema('en').safeParse({
      ...validPayload,
      message: 'a'.repeat(2005),
    });
    expect(hugeMessage.success).toBe(false);
  });

  it('sanitizes control characters and angle brackets', () => {
    const parsed = createContactSchema('en').parse({
      ...validPayload,
      name: '  <script>alert(1)</script> Ramesh\u0007  ',
      email: 'USER@EXAMPLE.COM',
      message: 'Enquiry about <img src=x> civil suit procedure.',
    });

    const sanitized = sanitizeContactPayload(parsed);
    expect(sanitized.name).not.toContain('<');
    expect(sanitized.name).not.toContain('>');
    expect(sanitized.name).not.toContain('\u0007');
    expect(sanitized.email).toBe('user@example.com');
    expect(sanitized.message).not.toContain('<');
    expect(sanitized.message).not.toContain('>');
  });
});
