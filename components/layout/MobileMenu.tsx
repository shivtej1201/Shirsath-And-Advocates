'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import type { Locale } from '@/lib/constants';
import type { NavigationItem } from '@/lib/types';
import { cn, localizedPath, normalizePublicPathname } from '@/lib/utils';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';

interface MobileMenuProps {
  locale: Locale;
  navigation: NavigationItem[];
  areasServedLabel: string;
  declarationLabel: string;
  brandName: string;
  openLabel: string;
  closeLabel: string;
  languageLabel: string;
}

const emptySubscribe = () => () => {};

export function MobileMenu({
  locale,
  navigation,
  areasServedLabel,
  declarationLabel,
  brandName,
  openLabel,
  closeLabel,
  languageLabel,
}: MobileMenuProps) {
  const pathname = normalizePublicPathname(usePathname());
  const [openedPath, setOpenedPath] = useState<string | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isOpen = openedPath === pathname;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    closeButtonRef.current?.focus({ preventScroll: true });

    const backgroundNodes = Array.from(
      document.querySelectorAll<HTMLElement>(
        '#main-content, footer, [data-quick-contact="true"]'
      )
    );
    const previousInert = backgroundNodes.map((el) => el.inert);
    const previousAriaHidden = backgroundNodes.map((el) => el.getAttribute('aria-hidden'));
    for (const el of backgroundNodes) {
      el.inert = true;
      el.setAttribute('aria-hidden', 'true');
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const closeDrawer = (restoreFocus: boolean) => {
      setOpenedPath(null);
      if (restoreFocus) {
        triggerRef.current?.focus({ preventScroll: true });
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDrawer(true);
        return;
      }

      if (event.key === 'Tab' && drawerRef.current) {
        const focusable = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);

        if (focusable.length === 0) {
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (event.shiftKey) {
          if (!active || active === first || !drawerRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !drawerRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    const handlePopState = () => {
      closeDrawer(false);
    };

    const desktopMedia = window.matchMedia('(min-width: 1024px)');
    const handleViewportChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        closeDrawer(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('popstate', handlePopState);
    desktopMedia.addEventListener('change', handleViewportChange);

    return () => {
      document.body.style.overflow = previousOverflow;
      backgroundNodes.forEach((el, idx) => {
        el.inert = previousInert[idx];
        const prevHidden = previousAriaHidden[idx];
        if (prevHidden === null) {
          el.removeAttribute('aria-hidden');
        } else {
          el.setAttribute('aria-hidden', prevHidden);
        }
      });
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('popstate', handlePopState);
      desktopMedia.removeEventListener('change', handleViewportChange);
    };
  }, [isOpen]);

  const areasServedHref = localizedPath(locale, 'areas-served');
  const declarationHref = localizedPath(locale, 'declaration');

  const drawerContent = (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          key="mobile-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-charcoal/55 lg:hidden"
          onClick={() => {
            setOpenedPath(null);
            triggerRef.current?.focus({ preventScroll: true });
          }}
        >
          <motion.div
            ref={drawerRef}
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={brandName}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="ml-auto flex h-full w-full max-w-sm flex-col justify-between overflow-y-auto border-l border-gold/30 bg-ivory p-6 shadow-xl"
          >
            <div>
              <div className="flex items-center justify-between border-b border-charcoal/15 pb-4">
                <span className="font-serif text-lg font-medium text-charcoal">
                  {brandName}
                </span>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => {
                    setOpenedPath(null);
                    triggerRef.current?.focus({ preventScroll: true });
                  }}
                  aria-label={closeLabel}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-charcoal/20 text-charcoal hover:border-charcoal"
                >
                  <X aria-hidden="true" className="h-5 w-5" />
                </button>
              </div>

              <nav aria-label={brandName} className="mt-6">
                <ul className="space-y-1">
                  {navigation.map((item) => {
                    const isPracticeNested =
                      item.id === 'practice' && pathname.startsWith(item.href);
                    const active = pathname === item.href || isPracticeNested;
                    return (
                      <li key={item.id}>
                        <Link
                          href={item.href}
                          onClick={() => setOpenedPath(null)}
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            'flex min-h-[44px] items-center border-b border-charcoal/10 py-2.5 font-sans text-base transition-colors',
                            active
                              ? 'font-medium text-charcoal underline decoration-gold underline-offset-8'
                              : 'text-charcoal/80 hover:text-charcoal'
                          )}
                        >
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                  <li>
                    <Link
                      href={areasServedHref}
                      onClick={() => setOpenedPath(null)}
                      aria-current={pathname.startsWith(areasServedHref) ? 'page' : undefined}
                      className={cn(
                        'flex min-h-[44px] items-center border-b border-charcoal/10 py-2.5 font-sans text-sm transition-colors',
                        pathname.startsWith(areasServedHref)
                          ? 'font-medium text-charcoal underline decoration-gold underline-offset-8'
                          : 'text-muted hover:text-charcoal'
                      )}
                    >
                      {areasServedLabel}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={declarationHref}
                      onClick={() => setOpenedPath(null)}
                      aria-current={pathname === declarationHref ? 'page' : undefined}
                      className={cn(
                        'flex min-h-[44px] items-center border-b border-charcoal/10 py-2.5 font-sans text-sm transition-colors',
                        pathname === declarationHref
                          ? 'font-medium text-charcoal underline decoration-gold underline-offset-8'
                          : 'text-muted hover:text-charcoal'
                      )}
                    >
                      {declarationLabel}
                    </Link>
                  </li>
                </ul>
              </nav>
            </div>

            <div className="mt-6 border-t border-charcoal/15 pt-5">
              <p className="mb-2.5 font-sans text-xs uppercase tracking-[0.18em] text-muted">
                {languageLabel}
              </p>
              <LanguageSwitcher
                locale={locale}
                label={languageLabel}
                onSwitch={() => setOpenedPath(null)}
              />
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );

  return (
    <div className="lg:hidden">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpenedPath((prev) => (prev === pathname ? null : pathname))}
        aria-expanded={isOpen}
        aria-controls="mobile-navigation-drawer"
        aria-label={isOpen ? closeLabel : openLabel}
        className="inline-flex h-11 w-11 items-center justify-center border border-charcoal/20 bg-white/80 text-charcoal transition-colors hover:border-charcoal"
      >
        {isOpen ? (
          <X aria-hidden="true" className="h-5 w-5" />
        ) : (
          <Menu aria-hidden="true" className="h-5 w-5" />
        )}
      </button>

      {isClient ? createPortal(drawerContent, document.body) : null}
    </div>
  );
}
