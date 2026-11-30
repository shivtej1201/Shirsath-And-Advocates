'use client';

import { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Locale } from '@/lib/constants';
import { cn, switchLocaleInPath } from '@/lib/utils';

interface LanguageSwitcherProps {
  locale: Locale;
  label: string;
  className?: string;
  viewport?: 'desktop' | 'mobile' | 'all';
  onSwitch?: () => void;
}

const emptySubscribe = () => () => {};

function subscribeDesktopMedia(callback: () => void) {
  const mql = window.matchMedia('(min-width: 1024px)');
  mql.addEventListener('change', callback);
  return () => mql.removeEventListener('change', callback);
}

function getDesktopMediaSnapshot() {
  return window.matchMedia('(min-width: 1024px)').matches;
}

export function LanguageSwitcher({
  locale,
  label,
  className,
  viewport = 'all',
  onSwitch,
}: LanguageSwitcherProps) {
  const pathname = usePathname() || (locale === 'en' ? '/' : `/${locale}`);
  const enHref = switchLocaleInPath(pathname, 'en');
  const mrHref = switchLocaleInPath(pathname, 'mr');

  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const isDesktop = useSyncExternalStore(
    subscribeDesktopMedia,
    getDesktopMediaSnapshot,
    () => true
  );

  if (isClient) {
    if (viewport === 'desktop' && !isDesktop) {
      return null;
    }
    if (viewport === 'mobile' && isDesktop) {
      return null;
    }
  }

  return (
    <div
      role="group"
      aria-label={label}
      data-language-switcher={viewport}
      className={cn(
        'inline-flex items-center border border-charcoal/15 bg-white/55 px-1 text-[11px] font-medium tracking-wider',
        className
      )}
    >
      <Link
        href={enHref}
        hrefLang="en-IN"
        lang="en"
        onClick={onSwitch}
        aria-current={locale === 'en' ? 'true' : undefined}
        className={cn(
          'brand-mark inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 transition-colors',
          locale === 'en'
            ? 'font-semibold text-charcoal underline decoration-gold decoration-2 underline-offset-4'
            : 'text-charcoal/65 hover:text-charcoal'
        )}
      >
        EN
      </Link>
      <span aria-hidden="true" className="text-charcoal/25">
        |
      </span>
      <Link
        href={mrHref}
        hrefLang="mr-IN"
        lang="mr"
        onClick={onSwitch}
        aria-current={locale === 'mr' ? 'true' : undefined}
        className={cn(
          'inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 transition-colors',
          locale === 'mr'
            ? 'font-semibold text-charcoal underline decoration-gold decoration-2 underline-offset-4'
            : 'text-charcoal/65 hover:text-charcoal'
        )}
      >
        मराठी
      </Link>
    </div>
  );
}
