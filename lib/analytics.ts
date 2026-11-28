declare global {
  interface Window {
    gtag?: (
      command: 'event',
      eventName: string,
      params?: Record<string, string>
    ) => void;
  }
}

/**
 * Emits non-PII UI interaction events to the already-configured GA4 script when present.
 */
export function trackAnalyticsEvent(
  name: string,
  params?: Record<string, string>
): void {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', name, params);
  }
}
