'use client';

import { Phone } from 'lucide-react';
import { usePathname } from 'next/navigation';
import type { Locale } from '@/lib/constants';
import { localizedPath, normalizePublicPathname } from '@/lib/utils';
import { buildContextualWhatsAppHref } from '@/lib/whatsapp';

interface HeaderContactControlsProps {
  locale: Locale;
  phoneHref: string | null;
  whatsappBaseHref: string | null;
  callAriaLabel: string;
  whatsappAriaLabel: string;
}

export function HeaderContactControls({
  locale,
  phoneHref,
  whatsappBaseHref,
  callAriaLabel,
  whatsappAriaLabel,
}: HeaderContactControlsProps) {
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
    <div className="flex items-center gap-1.5">
      {phoneHref ? (
        <a
          href={phoneHref}
          data-header-contact="phone"
          aria-label={callAriaLabel}
          title={callAriaLabel}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-charcoal/18 bg-white/75 text-charcoal transition-colors duration-200 hover:border-gold hover:text-gold-accessible focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <Phone aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={1.75} />
        </a>
      ) : null}

      {whatsappHref ? (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          data-header-contact="whatsapp"
          aria-label={whatsappAriaLabel}
          title={whatsappAriaLabel}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-charcoal/18 bg-white/75 text-charcoal transition-colors duration-200 hover:border-gold hover:text-gold-accessible focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-[18px] w-[18px] shrink-0"
          >
            <path d="M12.04 2C6.51 2 2.02 6.49 2.02 12.02c0 1.98.58 3.91 1.67 5.56L2 22l4.57-1.64a9.97 9.97 0 0 0 5.47 1.61h.01c5.53 0 10.02-4.49 10.02-10.02C22.07 6.49 17.57 2 12.04 2Zm5.83 14.17c-.24.69-1.42 1.32-1.97 1.4-.51.08-1.15.11-1.86-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07s.76-2.18 1.03-2.48c.27-.3.6-.37.8-.37.2 0 .4.01.57.01.18.01.43-.07.67.51.24.6.83 2.07.9 2.22.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.6.17.3.77 1.27 1.65 2.05 1.13 1.01 2.09 1.32 2.38 1.47.3.15.47.12.64-.08.18-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.96.3.15.49.22.56.34.08.12.08.7-.17 1.39Z" />
          </svg>
        </a>
      ) : null}
    </div>
  );
}
