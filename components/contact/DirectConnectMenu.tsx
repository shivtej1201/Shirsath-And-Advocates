'use client';

import { useEffect, useRef, type KeyboardEvent } from 'react';
import { Mail, MessageCircle } from 'lucide-react';
import { trackAnalyticsEvent } from '@/lib/analytics';
import type { Locale } from '@/lib/constants';
import type { DirectConnectConfig } from '@/lib/contact-directory';
import type { DirectConnectContent } from '@/lib/types';
import { buildContextualWhatsAppHref } from '@/lib/whatsapp';

interface DirectConnectMenuProps {
  locale: Locale;
  copy: DirectConnectContent;
  config: DirectConnectConfig;
  pathname?: string | null;
  onClose: () => void;
}

export function DirectConnectMenu({
  locale,
  copy,
  config,
  pathname,
  onClose,
}: DirectConnectMenuProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  const hasWhatsApp = config.whatsapp.enabled && Boolean(config.whatsapp.href);
  const hasEmail = config.email.enabled && Boolean(config.email.href);
  const hasAnyChannel = hasWhatsApp || hasEmail;

  const whatsappHref =
    hasWhatsApp && config.whatsapp.href
      ? buildContextualWhatsAppHref({
          baseHref: config.whatsapp.href,
          locale,
          pathname,
        })
      : null;

  useEffect(() => {
    const firstMenuItem = panelRef.current?.querySelector<HTMLAnchorElement>('a[role="menuitem"]');
    if (firstMenuItem) {
      firstMenuItem.focus({ preventScroll: true });
    } else {
      panelRef.current?.focus({ preventScroll: true });
    }
  }, [hasAnyChannel]);

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const items = Array.from(
      event.currentTarget.querySelectorAll<HTMLAnchorElement>('a[role="menuitem"]')
    );
    if (items.length === 0) {
      return;
    }

    const currentIndex = items.indexOf(document.activeElement as HTMLAnchorElement);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const next = items[(currentIndex + 1) % items.length];
      next.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const prev = items[(currentIndex - 1 + items.length) % items.length];
      prev.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      items[0].focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      items[items.length - 1].focus();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    }
  };

  return (
    <div
      id="direct-connect-menu"
      ref={panelRef}
      role="region"
      aria-label={copy.menuAriaLabel}
      tabIndex={-1}
      className="hero-rise w-[min(17.5rem,calc(100vw-1.75rem))] rounded-lg border border-gold/65 bg-ivory p-3.5 text-charcoal shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:w-72"
    >
      <p className="border-b border-charcoal/12 pb-2 font-serif text-base font-medium text-charcoal">
        {copy.pillLabel}
      </p>

      {hasAnyChannel ? (
        <ul
          role="menu"
          aria-label={copy.menuAriaLabel}
          onKeyDown={handleMenuKeyDown}
          className="mt-2.5 space-y-1.5"
        >
          {whatsappHref ? (
            <li role="none">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                role="menuitem"
                aria-label={copy.whatsappAriaLabel}
                data-direct-connect-action="whatsapp"
                onClick={() => trackAnalyticsEvent('direct_connect_whatsapp', { locale })}
                className="flex min-h-[44px] w-full items-center gap-3 border border-charcoal/16 bg-white px-3.5 py-2 font-sans text-sm font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold motion-reduce:transition-none"
              >
                <MessageCircle
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-gold-accessible"
                />
                <span>{copy.whatsappLabel}</span>
              </a>
            </li>
          ) : null}

          {hasEmail && config.email.href ? (
            <li role="none">
              <a
                href={config.email.href}
                role="menuitem"
                aria-label={copy.emailAriaLabel}
                data-direct-connect-action="email"
                onClick={() => trackAnalyticsEvent('direct_connect_email', { locale })}
                className="flex min-h-[44px] w-full items-center gap-3 border border-charcoal/16 bg-white px-3.5 py-2 font-sans text-sm font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold motion-reduce:transition-none"
              >
                <Mail
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-gold-accessible"
                />
                <span>{copy.emailLabel}</span>
              </a>
            </li>
          ) : null}
        </ul>
      ) : null}

      {!hasAnyChannel ? (
        <p
          data-direct-connect-pending="true"
          className="mt-2.5 font-sans text-xs leading-relaxed text-charcoal/80"
        >
          {copy.channelsPendingNote}
        </p>
      ) : null}

      <p className="mt-2.5 border-l-2 border-gold pl-2.5 font-sans text-[11px] leading-snug text-charcoal/80">
        {copy.notice}
      </p>
    </div>
  );
}
