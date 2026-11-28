import { NextResponse } from 'next/server';
import { getSiteUrl, type Locale } from '@/lib/constants';
import {
  EmailConfigurationError,
  EmailDeliveryError,
  EmailTimeoutError,
  sendContactEmails,
} from '@/lib/email';
import {
  ERROR_CODES,
  OPERATIONAL_EVENTS,
  errorCodeToHttpStatus,
  type ErrorCode,
} from '@/lib/observability/errors';
import { logger } from '@/lib/observability/logger';
import { REQUEST_ID_HEADER, resolveRequestId } from '@/lib/observability/request-id';
import { checkRateLimit, extractClientIp } from '@/lib/rate-limit';
import { isValidLocale } from '@/lib/utils';
import {
  createContactSchema,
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

  logger.info({
    event: OPERATIONAL_EVENTS.CONTACT_DELIVERY_STARTED,
    requestId,
    route: ROUTE_PATH,
    method: 'POST',
    dependency: 'resend',
  });

  try {
    await sendContactEmails(sanitized);
    logger.info({
      event: OPERATIONAL_EVENTS.CONTACT_DELIVERY_SUCCEEDED,
      requestId,
      route: ROUTE_PATH,
      method: 'POST',
      status: 200,
      durationMs: Date.now() - startedAt,
      dependency: 'resend',
    });
    return buildContactJsonResponse(
      { ok: true, message: messages.success, requestId },
      requestId,
      200
    );
  } catch (error) {
    if (error instanceof EmailConfigurationError) {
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
        dependency: 'resend',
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

    if (error instanceof EmailTimeoutError) {
      const code: ErrorCode = ERROR_CODES.DELIVERY_TIMEOUT;
      const status = errorCodeToHttpStatus(code);
      logger.error({
        event: OPERATIONAL_EVENTS.CONTACT_DELIVERY_TIMEOUT,
        requestId,
        route: ROUTE_PATH,
        method: 'POST',
        status,
        durationMs: Date.now() - startedAt,
        errorCode: code,
        dependency: 'resend',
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

    if (error instanceof EmailDeliveryError) {
      const code: ErrorCode = ERROR_CODES.DELIVERY_UNAVAILABLE;
      const status = errorCodeToHttpStatus(code);
      logger.error({
        event: OPERATIONAL_EVENTS.CONTACT_DELIVERY_FAILED,
        requestId,
        route: ROUTE_PATH,
        method: 'POST',
        status,
        durationMs: Date.now() - startedAt,
        errorCode: code,
        dependency: 'resend',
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
      event: OPERATIONAL_EVENTS.HTTP_REQUEST_FAILED,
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
        message: messages.requestFailed,
        requestId,
      },
      requestId,
      status
    );
  }
}
