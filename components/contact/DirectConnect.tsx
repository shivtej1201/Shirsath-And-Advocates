'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ChevronUp, MessageSquare } from 'lucide-react';
import { trackAnalyticsEvent } from '@/lib/analytics';
import type { Locale } from '@/lib/constants';
import type { DirectConnectConfig } from '@/lib/contact-directory';
import type { DirectConnectContent } from '@/lib/types';
import { localizedPath, normalizePublicPathname } from '@/lib/utils';

const DynamicDirectConnectMenu = dynamic(
  () => import('@/components/contact/DirectConnectMenu').then((mod) => mod.DirectConnectMenu),
  { ssr: false }
);

interface DirectConnectProps {
  locale: Locale;
  copy: DirectConnectContent;
  config: DirectConnectConfig;
}

export function DirectConnect({ locale, copy, config }: DirectConnectProps) {
  const rawPathname = usePathname();
  const pathname = rawPathname
    ? normalizePublicPathname(rawPathname)
    : localizedPath(locale);

  const [openedForPath, setOpenedForPath] = useState<string | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const isOpen = openedForPath === pathname;
  const hasAnyChannel = config.whatsapp.enabled || config.email.enabled;

  const preloadMenu = () => {
    void import('@/components/contact/DirectConnectMenu');
  };

  const closeMenu = useCallback((restoreFocus: boolean) => {
    setOpenedForPath(null);
    if (restoreFocus) {
      triggerRef.current?.focus({ preventScroll: true });
    }
  }, []);

  const handleToggle = () => {
    setHasInteracted(true);
    if (isOpen) {
      closeMenu(false);
    } else {
      setOpenedForPath(pathname);
      trackAnalyticsEvent('direct_connect_open', { locale });
    }
  };

  useEffect(() => {
    void import('@/components/contact/DirectConnectMenu');
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        closeMenu(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu(true);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, closeMenu]);

  return (
    <div
      ref={containerRef}
      data-direct-connect="true"
      className="fixed right-3.5 z-40 flex flex-col items-end gap-2 sm:right-6"
      style={{ bottom: 'calc(0.875rem + env(safe-area-inset-bottom, 0px))' }}
    >
      {hasInteracted && isOpen ? (
        <DynamicDirectConnectMenu
          locale={locale}
          copy={copy}
          config={config}
          pathname={pathname}
          onClose={() => closeMenu(true)}
        />
      ) : null}

      <button
        ref={triggerRef}
        type="button"
        onMouseEnter={preloadMenu}
        onFocus={preloadMenu}
        onPointerDown={preloadMenu}
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-controls="direct-connect-menu"
        aria-haspopup={hasAnyChannel ? 'menu' : undefined}
        aria-label={isOpen ? copy.closeAriaLabel : copy.openAriaLabel}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gold/75 bg-charcoal px-4 py-2 font-sans text-xs font-medium tracking-wide text-ivory shadow-sm transition-colors duration-200 hover:border-gold hover:bg-charcoal/95 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-gold motion-reduce:transition-none"
      >
        <MessageSquare aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-gold" />
        <span>{copy.pillLabel}</span>
        <ChevronUp
          aria-hidden="true"
          className={`h-3.5 w-3.5 shrink-0 text-gold transition-transform duration-150 motion-reduce:transition-none ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>
    </div>
  );
}
