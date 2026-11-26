import { NextResponse } from 'next/server';
import type { Locale } from '@/lib/constants';
import {
  EmailConfigurationError,
  EmailDeliveryError,
  sendContactEmails,
} from '@/lib/email';
import { checkRateLimit, extractClientIp } from '@/lib/rate-limit';
import { isValidLocale } from '@/lib/utils';
import {
  createContactSchema,
  sanitizeContactPayload,
} from '@/lib/validation';

const MAX_BODY_BYTES = 16 * 1024;

function getLocalizedApiMessages(locale: Locale) {
  if (locale === 'mr') {
    return {
      invalidJson: 'अवैध विनंती स्वरूप. कृपया वैध JSON पाठवा.',
      payloadTooLarge: 'पाठवलेली माहिती अनुमत मर्यादेपेक्षा मोठी आहे.',
      validationFailed: 'कृपया अर्जातील आवश्यक माहिती तपासून दुरुस्त करा.',
      rateLimited: 'खूप जास्त विनंत्या पाठवल्या गेल्या आहेत. कृपया काही मिनिटांनंतर पुन्हा प्रयत्न करा.',
      serviceUnavailable: 'संपर्क सेवा सध्या तात्पुरती उपलब्ध नाही. कृपया नंतर पुन्हा प्रयत्न करा.',
      success: 'आपली चौकशी यशस्वीरित्या प्राप्त झाली आहे.',
    };
  }

  return {
    invalidJson: 'Invalid request format. Please submit valid JSON.',
    payloadTooLarge: 'Submitted enquiry exceeds maximum permitted size.',
    validationFailed: 'Please review the highlighted fields and try again.',
    rateLimited: 'Too many enquiries submitted from this address. Please try again later.',
    serviceUnavailable: 'Contact delivery is temporarily unavailable. Please try again later.',
    success: 'Your enquiry has been received.',
  };
}

export async function POST(request: Request) {
  let rawText = '';
  try {
    rawText = await request.text();
  } catch {
    return NextResponse.json(
      { ok: false, error: getLocalizedApiMessages('en').invalidJson },
      { status: 400 }
    );
  }

  if (Buffer.byteLength(rawText, 'utf8') > MAX_BODY_BYTES) {
    return NextResponse.json(
      { ok: false, error: getLocalizedApiMessages('en').payloadTooLarge },
      { status: 413 }
    );
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(rawText);
  } catch {
    return NextResponse.json(
      { ok: false, error: getLocalizedApiMessages('en').invalidJson },
      { status: 400 }
    );
  }

  const rawLocale =
    parsedBody &&
    typeof parsedBody === 'object' &&
    'locale' in parsedBody &&
    typeof (parsedBody as { locale?: unknown }).locale === 'string' &&
    isValidLocale((parsedBody as { locale: string }).locale)
      ? ((parsedBody as { locale: Locale }).locale)
      : 'en';

  const messages = getLocalizedApiMessages(rawLocale);
  const schema = createContactSchema(rawLocale);
  const validation = schema.safeParse(parsedBody);

  if (!validation.success) {
    return NextResponse.json(
      {
        ok: false,
        error: messages.validationFailed,
        fieldErrors: validation.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  // Silently accept honeypot triggers without calling the email provider
  if (validation.data.honeypot && validation.data.honeypot.trim().length > 0) {
    return NextResponse.json({ ok: true, message: messages.success }, { status: 200 });
  }

  const clientIp = extractClientIp(request.headers);
  const rateLimit = checkRateLimit(clientIp);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { ok: false, error: messages.rateLimited },
      {
        status: 429,
        headers: {
          'Retry-After': String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  const sanitized = sanitizeContactPayload(validation.data);

  try {
    await sendContactEmails(sanitized);
    return NextResponse.json(
      { ok: true, message: messages.success },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof EmailConfigurationError || error instanceof EmailDeliveryError) {
      return NextResponse.json(
        { ok: false, error: messages.serviceUnavailable },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { ok: false, error: messages.serviceUnavailable },
      { status: 503 }
    );
  }
}
