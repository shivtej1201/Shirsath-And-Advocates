import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  ariaLabel?: string;
  tone?: 'light' | 'dark';
  className?: string;
}

export function Breadcrumb({
  items,
  ariaLabel = 'Breadcrumb',
  tone = 'light',
  className,
}: BreadcrumbProps) {
  const isDark = tone === 'dark';

  return (
    <nav aria-label={ariaLabel} className={cn('mb-4', className)}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-0 font-sans text-xs tracking-wide">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="inline-flex items-center gap-1.5">
              {index > 0 ? (
                <ChevronRight
                  aria-hidden="true"
                  className={cn(
                    'h-3.5 w-3.5 shrink-0 stroke-[1.75]',
                    isDark ? 'text-ivory/45' : 'text-muted/70'
                  )}
                />
              ) : null}
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className={cn(
                    'inline-flex min-h-[44px] min-w-[44px] items-center transition-colors hover:underline underline-offset-4',
                    isDark
                      ? 'text-ivory/75 hover:text-ivory'
                      : 'text-muted hover:text-charcoal'
                  )}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={cn(
                    'inline-flex min-h-[44px] items-center font-medium',
                    isDark ? 'text-gold' : 'text-charcoal'
                  )}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
