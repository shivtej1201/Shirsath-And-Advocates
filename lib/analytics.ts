declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (
      command: 'event',
      eventName: string,
      params?: Record<string, string | number | boolean>
    ) => void;
  }
}

export type ContactInteractionType = 'whatsapp_click' | 'call_click' | 'email_click';

const FORBIDDEN_PII_KEY_PATTERN =
  /^(?:name|full[-_]?name|email|mail|phone|mobile|telephone|tel|message|body|subject|case[-_]?details|documents?|consent[-_]?evidence|address|ip)$/i;
const EMAIL_VALUE_PATTERN = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const PHONE_VALUE_PATTERN = /\+?\d[\d\s()-]{6,}\d/;

/**
 * Strips any accidental PII fields or formatted email/phone values before pushing
 * non-sensitive metadata into GTM `dataLayer`.
 */
export function sanitizeAnalyticsParams(
  params?: Record<string, string | number | boolean | undefined>
): Record<string, string | number | boolean> {
  if (!params) {
    return {};
  }

  const sanitized: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || FORBIDDEN_PII_KEY_PATTERN.test(key.trim())) {
      continue;
    }
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed || EMAIL_VALUE_PATTERN.test(trimmed) || PHONE_VALUE_PATTERN.test(trimmed)) {
        continue;
      }
      sanitized[key] = trimmed;
    } else if (typeof value === 'number' || typeof value === 'boolean') {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

/**
 * Pushes a non-PII analytics event to GTM `window.dataLayer` (and `gtag` if present).
 * Analytics tracking is strictly separate from legal enquiry consent.
 */
export function trackAnalyticsEvent(
  name: string,
  params?: Record<string, string | number | boolean | undefined>
): void {
  if (typeof window === 'undefined') {
    return;
  }

  const safeParams = sanitizeAnalyticsParams(params);
  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({
      event: name,
      ...safeParams,
    });
  } else {
    window.dataLayer = [
      {
        event: name,
        ...safeParams,
      },
    ];
  }

  if (typeof window.gtag === 'function') {
    window.gtag('event', name, safeParams);
  }
}

/**
 * Tracks non-PII contact channel interactions without logging any user identity
 * or treating interaction telemetry as legal consent.
 */
export function trackContactInteraction(interactionType: ContactInteractionType): void {
  if (typeof window === 'undefined') {
    return;
  }

  trackAnalyticsEvent('contact_interaction', {
    interaction_type: interactionType,
    page_path: window.location.pathname,
    language: document.documentElement.lang,
  });
}
