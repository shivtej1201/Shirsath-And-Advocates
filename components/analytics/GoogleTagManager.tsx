import Script from 'next/script';

const GTM_CONTAINER_ID_REGEX = /^GTM-[A-Z0-9_-]+$/i;

export interface GoogleTagManagerProps {
  gtmId?: string;
}

/**
 * Resolves and validates the public Google Tag Manager container ID from
 * environment configuration so container IDs are never hardcoded across components.
 */
export function getConfiguredGtmId(): string | undefined {
  const raw = process.env.NEXT_PUBLIC_GTM_ID?.trim();
  if (!raw || !GTM_CONTAINER_ID_REGEX.test(raw)) {
    return undefined;
  }
  return raw;
}

/**
 * Loads Google Tag Manager non-blockingly using Next.js `Script` (`afterInteractive`)
 * and initializes `window.dataLayer` with `gtm.start` / `gtm.js`.
 * Renders nothing when `NEXT_PUBLIC_GTM_ID` is unset or invalid.
 */
export function GoogleTagManager({
  gtmId = getConfiguredGtmId(),
}: GoogleTagManagerProps) {
  const normalizedId = gtmId?.trim();
  if (!normalizedId || !GTM_CONTAINER_ID_REGEX.test(normalizedId)) {
    return null;
  }

  return (
    <>
      <Script id="google-tag-manager-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || []; window.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});`}
      </Script>
      <Script
        id="google-tag-manager"
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(normalizedId)}`}
      />
    </>
  );
}
