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
  'inline-flex h-12 w-12 items-center justify-center rounded-full border border-gold/75 bg-charcoal text-ivory shadow-lg transition-colors duration-200 hover:border-gold hover:bg-[#1f2922] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:h-14 sm:w-14';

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
      className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] z-40 flex items-center gap-3 sm:right-6 sm:bottom-[calc(1.5rem+env(safe-area-inset-bottom,0px))] sm:gap-3.5"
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
            className="h-5 w-5 shrink-0 sm:h-6 sm:w-6"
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
            fill="currentColor"
            className="h-5 w-5 shrink-0 sm:h-6 sm:w-6"
          >
            <path d="M12.04 2C6.51 2 2.02 6.49 2.02 12.02c0 1.98.58 3.91 1.67 5.56L2 22l4.57-1.64a9.97 9.97 0 0 0 5.47 1.61h.01c5.53 0 10.02-4.49 10.02-10.02C22.07 6.49 17.57 2 12.04 2Zm5.83 14.17c-.24.69-1.42 1.32-1.97 1.4-.51.08-1.15.11-1.86-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07s.76-2.18 1.03-2.48c.27-.3.6-.37.8-.37.2 0 .4.01.57.01.18.01.43-.07.67.51.24.6.83 2.07.9 2.22.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.6.17.3.77 1.27 1.65 2.05 1.13 1.01 2.09 1.32 2.38 1.47.3.15.47.12.64-.08.18-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.96.3.15.49.22.56.34.08.12.08.7-.17 1.39Z" />
          </svg>
        </a>
      ) : null}
    </div>
  );
}

export { FloatingContactControls as FloatingContact };
