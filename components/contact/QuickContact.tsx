'use client';

import { useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Mail } from 'lucide-react';
import type { Locale } from '@/lib/constants';
import { resolveQuickContactContext } from '@/lib/contact-directory';
import type { QuickContactContent } from '@/lib/types';
import { localizedPath, normalizePublicPathname } from '@/lib/utils';
import { QuickContactModal } from '@/components/contact/QuickContactModal';

interface QuickContactProps {
  locale: Locale;
  copy: QuickContactContent;
}

export function QuickContact({ locale, copy }: QuickContactProps) {
  const rawPathname = usePathname();
  const pathname = rawPathname
    ? normalizePublicPathname(rawPathname)
    : localizedPath(locale);
  const [openedForPath, setOpenedForPath] = useState<string | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const isOpen = openedForPath === pathname;

  const context = useMemo(
    () => resolveQuickContactContext({ locale, pathname }),
    [locale, pathname]
  );

  return (
    <>
      <div
        data-quick-contact="true"
        className="fixed right-3.5 z-40 sm:right-6"
        style={{ bottom: 'calc(0.875rem + env(safe-area-inset-bottom, 0px))' }}
      >
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpenedForPath(pathname)}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gold/70 bg-charcoal px-3.5 py-2 font-sans text-xs font-medium tracking-wide text-ivory shadow-sm transition-colors duration-200 hover:border-gold hover:bg-charcoal/95 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-gold motion-reduce:transition-none sm:px-4"
        >
          <Mail aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-gold" />
          <span>{copy.pillLabel}</span>
        </button>
      </div>

      <QuickContactModal
        isOpen={isOpen}
        onClose={() => setOpenedForPath(null)}
        context={context}
        copy={copy}
        returnFocusRef={triggerRef}
      />
    </>
  );
}
