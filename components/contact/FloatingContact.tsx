'use client';

import { Phone } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { trackContactInteraction } from '@/lib/analytics';
import type { Locale } from '@/lib/constants';
import { localizedPath, normalizePublicPathname } from '@/lib/utils';
import { buildContextualWhatsAppHref } from '@/lib/whatsapp';

interface FloatingContactProps {
  locale: Locale;
  phoneHref: string | null;
  whatsappBaseHref: string | null;
  callAriaLabel: string;
  whatsappAriaLabel: string;
}

const CONTROL_CLASS_NAME =
  'inline-flex h-11 w-11 items-center justify-center rounded-full border border-gold/75 bg-charcoal text-ivory shadow-lg transition-colors duration-200 hover:border-gold hover:bg-[#1f2922] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:h-12 sm:w-12';

export function FloatingContactControls({
  locale,
  phoneHref,
  whatsappBaseHref,
  callAriaLabel,
  whatsappAriaLabel,
}: FloatingContactProps) {
  const rawPathname = usePathname();
  const pathname = rawPathname
    ? normalizePublicPathname(rawPathname)
    : localizedPath(locale);

  const whatsappHref = whatsappBaseHref
    ? buildContextualWhatsAppHref({
        baseHref: whatsappBaseHref,
        locale,
        pathname,
      })
    : null;

  if (!phoneHref && !whatsappHref) {
    return null;
  }

  return (
    <div
      data-floating-controls="true"
      data-floating-inert="true"
      className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] z-40 flex items-center gap-2.5 sm:right-6 sm:bottom-[calc(1.5rem+env(safe-area-inset-bottom,0px))] sm:gap-3"
    >
      {phoneHref ? (
        <a
          href={phoneHref}
          data-floating-call="true"
          aria-label={callAriaLabel}
          title={callAriaLabel}
          onClick={() => trackContactInteraction('call_click')}
          className={CONTROL_CLASS_NAME}
        >
          <Phone
            aria-hidden="true"
            className="h-5 w-5 shrink-0"
            strokeWidth={1.75}
          />
        </a>
      ) : null}

      {whatsappHref ? (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          data-floating-whatsapp="true"
          aria-label={whatsappAriaLabel}
          title={whatsappAriaLabel}
          onClick={() => trackContactInteraction('whatsapp_click')}
          className={CONTROL_CLASS_NAME}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5 shrink-0"
          >
            <path d="M3 20l1.35-3.95A8.5 8.5 0 1 1 7.95 19.65L3 20z" />
            <path d="M9.6 8.9c.2-.4.45-.45.75-.45h.4c.18 0 .4.07.52.35l.55 1.32c.1.24.06.46-.1.63l-.42.45a.42.42 0 0 0-.06.48c.46.84 1.15 1.53 1.99 1.99a.42.42 0 0 0 .48-.06l.45-.42c.17-.16.39-.2.63-.1l1.32.55c.28.12.35.34.35.52v.4c0 .3-.05.55-.45.75-.48.24-1.3.42-2.2.1-1.3-.47-2.63-1.45-3.65-2.47s-2-2.35-2.47-3.65c-.32-.9-.14-1.72.1-2.2z" />
          </svg>
        </a>
      ) : null}
    </div>
  );
}

export { FloatingContactControls as FloatingContact };
