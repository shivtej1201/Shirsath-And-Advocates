'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Locale } from '@/lib/constants';
import { cn, switchLocaleInPath } from '@/lib/utils';

interface LanguageSwitcherProps {
  locale: Locale;
  label: string;
  className?: string;
  onSwitch?: () => void;
}

export function LanguageSwitcher({
  locale,
  label,
  className,
  onSwitch,
}: LanguageSwitcherProps) {
  const pathname = usePathname() || `/${locale}/`;
  const enHref = switchLocaleInPath(pathname, 'en');
  const mrHref = switchLocaleInPath(pathname, 'mr');

  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        'inline-flex items-center border border-charcoal/20 bg-white/70 px-1 py-0.5 text-xs font-medium tracking-wider',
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
          'brand-mark inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-3 transition-colors',
          locale === 'en'
            ? 'bg-charcoal text-ivory'
            : 'text-charcoal/75 hover:text-charcoal'
        )}
      >
        EN
      </Link>
      <span aria-hidden="true" className="px-0.5 text-charcoal/25">
        |
      </span>
      <Link
        href={mrHref}
        hrefLang="mr-IN"
        lang="mr"
        onClick={onSwitch}
        aria-current={locale === 'mr' ? 'true' : undefined}
        className={cn(
          'inline-flex min-h-[44px] min-w-[48px] items-center justify-center px-3 transition-colors',
          locale === 'mr'
            ? 'bg-charcoal text-ivory'
            : 'text-charcoal/75 hover:text-charcoal'
        )}
      >
        मराठी
      </Link>
    </div>
  );
}
