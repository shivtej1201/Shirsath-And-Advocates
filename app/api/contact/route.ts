import { NextResponse } from 'next/server';
import { getSiteUrl, type Locale } from '@/lib/constants';
import { dispatchTrackedContactEmails } from '@/lib/email';
import {
  ERROR_CODES,
  OPERATIONAL_EVENTS,
  errorCodeToHttpStatus,
  type ErrorCode,
} from '@/lib/observability/errors';
import { logger } from '@/lib/observability/logger';
import { REQUEST_ID_HEADER, resolveRequestId } from '@/lib/observability/request-id';
import { checkRateLimit, extractClientIp } from '@/lib/rate-limit';
import {
  isSupabaseConfigured,
  SupabaseConfigurationError,
  SupabasePersistenceError,
} from '@/lib/supabase/server';
import {
  persistEnquiryWithConsent,
  recordEnquiryEmailDeliveryStatus,
} from '@/lib/supabase/enquiries';
import { isValidLocale } from '@/lib/utils';
import {
  createContactSchema,
  resolveEnquiryPurpose,
  sanitizeContactPayload,
} from '@/lib/validation';

export const MAX_BODY_BYTES = 16 * 1024;
const ROUTE_PATH = '/api/contact';

function getLocalizedApiMessages(locale: Locale) {
  if (locale === 'mr') {
    return {
      invalidJson: 'अवैध विनंती स्वरूप. कृपया वैध JSON पाठवा.',
      unsupportedMediaType: 'अवैध विनंती प्रकार. कृपया application/json सामग्री प्रकार वापरा.',
      forbiddenOrigin: 'या स्रोतावरून विनंती स्वीकारली जाऊ शकत नाही.',
      payloadTooLarge: 'पाठवलेली माहिती अनुमत मर्यादेपेक्षा मोठी आहे.',
      validationFailed: 'कृपया अर्जातील आवश्यक माहिती तपासून दुरुस्त करा.',
      rateLimited: 'खूप जास्त विनंत्या पाठवल्या गेल्या आहेत. कृपया काही मिनिटांनंतर पुन्हा प्रयत्न करा.',
      serviceUnavailable: 'संपर्क सेवा सध्या तात्पुरती उपलब्ध नाही. कृपया नंतर पुन्हा प्रयत्न करा.',
      requestFailed: 'विनंती पूर्ण करता आली नाही. कृपया नंतर पुन्हा प्रयत्न करा.',
      success: 'आपली चौकशी यशस्वीरित्या प्राप्त झाली आहे.',
    };
  }

  return {
    invalidJson: 'Invalid request format. Please submit valid JSON.',
    unsupportedMediaType: 'Unsupported content type. Expected application/json.',
    forbiddenOrigin: 'Request origin is not permitted.',
    payloadTooLarge: 'Submitted enquiry exceeds maximum permitted size.',
    validationFailed: 'Please review the highlighted fields and try again.',
    rateLimited: 'Too many enquiries submitted from this address. Please try again later.',
    serviceUnavailable: 'We could not submit your enquiry at this time. Please try again later.',
    requestFailed: 'We could not process your request at this time. Please try again later.',
    success: 'Your enquiry has been received.',
  };
}

function buildContactJsonResponse(
  body: Record<string, unknown>,
  requestId: string,
  status: number,
  extraHeaders?: Record<string, string>
) {
  return NextResponse.json(body, {
    status,
    headers: {
      [REQUEST_ID_HEADER]: requestId,
      'Cache-Control': 'no-store, max-age=0',
      'X-Robots-Tag': 'noindex, nofollow',
      ...extraHeaders,
    },
  });
}

function getAllowedOriginsForRequest(request: Request): Set<string> {
  const allowed = new Set<string>([getSiteUrl()]);

  try {
    allowed.add(new URL(request.url).origin);
  } catch {
    // ignore invalid request.url in mocked environments
  }

  const hostHeader = request.headers.get('host')?.trim();
  if (hostHeader) {
    allowed.add(`https://${hostHeader}`);
    allowed.add(`http://${hostHeader}`);
  }

  const forwardedHost = request.headers.get('x-forwarded-host')?.trim();
  if (forwardedHost) {
    allowed.add(`https://${forwardedHost}`);
    allowed.add(`http://${forwardedHost}`);
  }

  return allowed;
}

function isAllowedRequestOrigin(request: Request): boolean {
  const allowedOrigins = getAllowedOriginsForRequest(request);
  const originHeader = request.headers.get('origin')?.trim();
  if (originHeader) {
    try {
      return allowedOrigins.has(new URL(originHeader).origin);
    } catch {
      return false;
    }
  }

  const refererHeader = request.headers.get('referer')?.trim();
  if (refererHeader) {
    try {
      return allowedOrigins.has(new URL(refererHeader).origin);
    } catch {
      return false;
    }
  }

  return true;
}

export async function POST(request: Request) {
  const startedAt = Date.now();
  const requestId = resolveRequestId(request.headers);

  logger.info({
    event: OPERATIONAL_EVENTS.CONTACT_REQUEST_RECEIVED,
    requestId,
    route: ROUTE_PATH,
    method: 'POST',
  });

  if (!isAllowedRequestOrigin(request)) {
    const code: ErrorCode = ERROR_CODES.FORBIDDEN_ORIGIN;
    const status = errorCodeToHttpStatus(code);
    logger.warn({
      event: OPERATIONAL_EVENTS.CONTACT_VALIDATION_FAILED,
      requestId,
      route: ROUTE_PATH,
      method: 'POST',
      status,
      durationMs: Date.now() - startedAt,
      errorCode: code,
    });
    return buildContactJsonResponse(
      {
        ok: false,
        error: code,
        message: getLocalizedApiMessages('en').forbiddenOrigin,
        requestId,
      },
      requestId,
      status
    );
  }

  const rawContentType = request.headers.get('content-type') || '';
  const mediaType = rawContentType.split(';')[0]?.trim().toLowerCase();
  if (mediaType !== 'application/json') {
    const code: ErrorCode = ERROR_CODES.UNSUPPORTED_MEDIA_TYPE;
    const status = errorCodeToHttpStatus(code);
    logger.warn({
      event: OPERATIONAL_EVENTS.CONTACT_VALIDATION_FAILED,
      requestId,
      route: ROUTE_PATH,
      method: 'POST',
      status,
      durationMs: Date.now() - startedAt,
      errorCode: code,
    });
    return buildContactJsonResponse(
      {
        ok: false,
        error: code,
        message: getLocalizedApiMessages('en').unsupportedMediaType,
        requestId,
      },
      requestId,
      status
    );
  }

  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader) {
    const parsedLength = Number(contentLengthHeader);
    if (Number.isFinite(parsedLength) && parsedLength > MAX_BODY_BYTES) {
      const code: ErrorCode = ERROR_CODES.PAYLOAD_TOO_LARGE;
      const status = errorCodeToHttpStatus(code);
      logger.warn({
        event: OPERATIONAL_EVENTS.CONTACT_VALIDATION_FAILED,
        requestId,
        route: ROUTE_PATH,
        method: 'POST',
        status,
        durationMs: Date.now() - startedAt,
        errorCode: code,
      });
      return buildContactJsonResponse(
        {
          ok: false,
          error: code,
          message: getLocalizedApiMessages('en').payloadTooLarge,
          requestId,
        },
        requestId,
        status
      );
    }
  }

  let rawText = '';
  try {
    rawText = await request.text();
  } catch {
    const code: ErrorCode = ERROR_CODES.VALIDATION_ERROR;
    const status = errorCodeToHttpStatus(code);
    logger.warn({
      event: OPERATIONAL_EVENTS.CONTACT_VALIDATION_FAILED,
      requestId,
      route: ROUTE_PATH,
      method: 'POST',
      status,
      durationMs: Date.now() - startedAt,
      errorCode: code,
    });
    return buildContactJsonResponse(
      {
        ok: false,
        error: code,
        message: getLocalizedApiMessages('en').invalidJson,
        requestId,
      },
      requestId,
      status
    );
  }

  if (Buffer.byteLength(rawText, 'utf8') > MAX_BODY_BYTES) {
    const code: ErrorCode = ERROR_CODES.PAYLOAD_TOO_LARGE;
    const status = errorCodeToHttpStatus(code);
    logger.warn({
      event: OPERATIONAL_EVENTS.CONTACT_VALIDATION_FAILED,
      requestId,
      route: ROUTE_PATH,
      method: 'POST',
      status,
      durationMs: Date.now() - startedAt,
      errorCode: code,
    });
    return buildContactJsonResponse(
      {
        ok: false,
        error: code,
        message: getLocalizedApiMessages('en').payloadTooLarge,
        requestId,
      },
      requestId,
      status
    );
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(rawText);
  } catch {
    const code: ErrorCode = ERROR_CODES.VALIDATION_ERROR;
    const status = errorCodeToHttpStatus(code);
    logger.warn({
      event: OPERATIONAL_EVENTS.CONTACT_VALIDATION_FAILED,
      requestId,
      route: ROUTE_PATH,
      method: 'POST',
      status,
      durationMs: Date.now() - startedAt,
      errorCode: code,
    });
    return buildContactJsonResponse(
      {
        ok: false,
        error: code,
        message: getLocalizedApiMessages('en').invalidJson,
        requestId,
      },
      requestId,
      status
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
    const code: ErrorCode = ERROR_CODES.VALIDATION_ERROR;
    const status = errorCodeToHttpStatus(code);
    logger.warn({
      event: OPERATIONAL_EVENTS.CONTACT_VALIDATION_FAILED,
      requestId,
      route: ROUTE_PATH,
      method: 'POST',
      status,
      durationMs: Date.now() - startedAt,
      errorCode: code,
    });
    return buildContactJsonResponse(
      {
        ok: false,
        error: code,
        message: messages.validationFailed,
        requestId,
        fieldErrors: validation.error.flatten().fieldErrors,
      },
      requestId,
      status
    );
  }

  // Silently accept honeypot triggers without invoking email delivery
  if (validation.data.honeypot && validation.data.honeypot.trim().length > 0) {
    return buildContactJsonResponse(
      { ok: true, message: messages.success, requestId },
      requestId,
      200
    );
  }

  const clientIp = extractClientIp(request.headers);
  const rateLimit = checkRateLimit(clientIp);
  if (!rateLimit.allowed) {
    const code: ErrorCode = ERROR_CODES.RATE_LIMITED;
    const status = errorCodeToHttpStatus(code);
    logger.warn({
      event: OPERATIONAL_EVENTS.CONTACT_RATE_LIMITED,
      requestId,
      route: ROUTE_PATH,
      method: 'POST',
      status,
      durationMs: Date.now() - startedAt,
      errorCode: code,
    });
    return buildContactJsonResponse(
      {
        ok: false,
        error: code,
        message: messages.rateLimited,
        requestId,
      },
      requestId,
      status,
      { 'Retry-After': String(rateLimit.retryAfterSeconds) }
    );
  }

  const sanitized = sanitizeContactPayload(validation.data);
  const purpose = resolveEnquiryPurpose(sanitized);

  if (!isSupabaseConfigured()) {
    const code: ErrorCode = ERROR_CODES.CONFIGURATION_ERROR;
    const status = errorCodeToHttpStatus(code);
    logger.error({
      event: OPERATIONAL_EVENTS.CONTACT_CONFIGURATION_ERROR,
      requestId,
      route: ROUTE_PATH,
      method: 'POST',
      status,
      durationMs: Date.now() - startedAt,
      errorCode: code,
      dependency: 'supabase',
    });
    return buildContactJsonResponse(
      {
        ok: false,
        error: code,
        message: messages.serviceUnavailable,
        requestId,
      },
      requestId,
      status
    );
  }

  let persisted;
  try {
    persisted = await persistEnquiryWithConsent({
      name: sanitized.name,
      email: sanitized.email,
      mobile: sanitized.phone,
      preferredLanguage: sanitized.preferredLanguage,
      purpose,
      message: sanitized.message,
    });
  } catch (error) {
    if (error instanceof SupabaseConfigurationError) {
      const code: ErrorCode = ERROR_CODES.CONFIGURATION_ERROR;
      const status = errorCodeToHttpStatus(code);
      logger.error({
        event: OPERATIONAL_EVENTS.CONTACT_CONFIGURATION_ERROR,
        requestId,
        route: ROUTE_PATH,
        method: 'POST',
        status,
        durationMs: Date.now() - startedAt,
        errorCode: code,
        dependency: 'supabase',
      });
      return buildContactJsonResponse(
        {
          ok: false,
          error: code,
          message: messages.serviceUnavailable,
          requestId,
        },
        requestId,
        status
      );
    }

    const code: ErrorCode = ERROR_CODES.REQUEST_FAILED;
    const status = errorCodeToHttpStatus(code);
    logger.error({
      event:
        error instanceof SupabasePersistenceError
          ? OPERATIONAL_EVENTS.CONTACT_PERSISTENCE_FAILED
          : OPERATIONAL_EVENTS.HTTP_REQUEST_FAILED,
      requestId,
      route: ROUTE_PATH,
      method: 'POST',
      status,
      durationMs: Date.now() - startedAt,
      errorCode: code,
      dependency: 'supabase',
    });
    return buildContactJsonResponse(
      {
        ok: false,
        error: code,
        message: messages.requestFailed,
        requestId,
      },
      requestId,
      status
    );
  }

  if (persisted.deduplicated) {
    logger.info({
      event: OPERATIONAL_EVENTS.CONTACT_ENQUIRY_RECEIVED,
      requestId,
      route: ROUTE_PATH,
      method: 'POST',
      status: 200,
      durationMs: Date.now() - startedAt,
      dependency: 'supabase',
      meta: {
        reference: persisted.referenceNo,
        deduplicated: true,
      },
    });
    return buildContactJsonResponse(
      {
        ok: true,
        success: true,
        reference: persisted.referenceNo,
        deduplicated: true,
        message: messages.success,
        requestId,
      },
      requestId,
      200
    );
  }

  logger.info({
    event: OPERATIONAL_EVENTS.CONTACT_DELIVERY_STARTED,
    requestId,
    route: ROUTE_PATH,
    method: 'POST',
    dependency: 'resend',
    meta: {
      reference: persisted.referenceNo,
    },
  });

  let dispatchResult: Awaited<ReturnType<typeof dispatchTrackedContactEmails>>;
  try {
    dispatchResult = await dispatchTrackedContactEmails({
      payload: sanitized,
      referenceNo: persisted.referenceNo,
      purpose,
      submittedAt: persisted.submittedAt,
      consentEventId: persisted.consentEventId,
    });
  } catch {
    dispatchResult = {
      officeEmail: {
        status: 'FAILED',
        errorCode: ERROR_CODES.DELIVERY_UNAVAILABLE,
      },
      clientEmail: {
        status: 'FAILED',
        errorCode: ERROR_CODES.DELIVERY_UNAVAILABLE,
      },
    };
  }

  try {
    await recordEnquiryEmailDeliveryStatus({
      enquiryId: persisted.enquiryId,
      officeEmailStatus: dispatchResult.officeEmail.status,
      clientEmailStatus: dispatchResult.clientEmail.status,
      officeEmailSentAt: dispatchResult.officeEmail.sentAt ?? null,
      clientEmailSentAt: dispatchResult.clientEmail.sentAt ?? null,
      officeEmailErrorCode: dispatchResult.officeEmail.errorCode ?? null,
      clientEmailErrorCode: dispatchResult.clientEmail.errorCode ?? null,
    });
  } catch {
    logger.error({
      event: OPERATIONAL_EVENTS.CONTACT_PERSISTENCE_FAILED,
      requestId,
      route: ROUTE_PATH,
      method: 'POST',
      status: 200,
      durationMs: Date.now() - startedAt,
      errorCode: ERROR_CODES.REQUEST_FAILED,
      dependency: 'supabase',
      meta: {
        reference: persisted.referenceNo,
      },
    });
  }

  const allSent =
    dispatchResult.officeEmail.status === 'SENT' &&
    dispatchResult.clientEmail.status === 'SENT';

  if (allSent) {
    logger.info({
      event: OPERATIONAL_EVENTS.CONTACT_DELIVERY_SUCCEEDED,
      requestId,
      route: ROUTE_PATH,
      method: 'POST',
      status: 200,
      durationMs: Date.now() - startedAt,
      dependency: 'resend',
      meta: {
        reference: persisted.referenceNo,
        officeEmailStatus: dispatchResult.officeEmail.status,
        clientEmailStatus: dispatchResult.clientEmail.status,
      },
    });
  } else {
    logger.warn({
      event: OPERATIONAL_EVENTS.CONTACT_DELIVERY_FAILED,
      requestId,
      route: ROUTE_PATH,
      method: 'POST',
      status: 200,
      durationMs: Date.now() - startedAt,
      errorCode:
        dispatchResult.officeEmail.errorCode ??
        dispatchResult.clientEmail.errorCode ??
        ERROR_CODES.DELIVERY_UNAVAILABLE,
      dependency: 'resend',
      meta: {
        reference: persisted.referenceNo,
        officeEmailStatus: dispatchResult.officeEmail.status,
        clientEmailStatus: dispatchResult.clientEmail.status,
      },
    });
  }

  logger.info({
    event: OPERATIONAL_EVENTS.CONTACT_ENQUIRY_RECEIVED,
    requestId,
    route: ROUTE_PATH,
    method: 'POST',
    status: 200,
    durationMs: Date.now() - startedAt,
    meta: {
      reference: persisted.referenceNo,
      officeEmailStatus: dispatchResult.officeEmail.status,
      clientEmailStatus: dispatchResult.clientEmail.status,
    },
  });

  return buildContactJsonResponse(
    {
      ok: true,
      success: true,
      reference: persisted.referenceNo,
      message: messages.success,
      requestId,
    },
    requestId,
    200
  );
}
