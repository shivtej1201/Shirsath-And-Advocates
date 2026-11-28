'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { NavigationItem } from '@/lib/types';
import { cn, normalizePublicPathname } from '@/lib/utils';

interface DesktopNavProps {
  items: NavigationItem[];
  label: string;
}

export function DesktopNav({ items, label }: DesktopNavProps) {
  const rawPathname = usePathname();
  const pathname = normalizePublicPathname(rawPathname);

  return (
    <nav aria-label={label}>
      <ul className="flex items-center gap-2.5 xl:gap-5">
        {items.map((item) => {
          const isNestedSection =
            (item.id === 'advocates' ||
              item.id === 'practice' ||
              item.id === 'areas-served') &&
            pathname.startsWith(item.href);
          const isActive = pathname === item.href || isNestedSection;

          return (
            <li key={item.id}>
              <Link
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center whitespace-nowrap px-1.5 font-sans text-[13px] font-medium tracking-wide transition-colors xl:text-sm after:absolute after:bottom-2.5 after:left-1.5 after:right-1.5 after:h-px after:bg-gold after:origin-left after:transition-transform after:duration-200',
                  isActive
                    ? 'text-charcoal after:scale-x-100'
                    : 'text-charcoal/80 hover:text-charcoal after:scale-x-0 hover:after:scale-x-100'
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
