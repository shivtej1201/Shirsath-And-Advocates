'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { NavigationItem } from '@/lib/types';
import { cn } from '@/lib/utils';

interface DesktopNavProps {
  items: NavigationItem[];
  label: string;
}

export function DesktopNav({ items, label }: DesktopNavProps) {
  const pathname = usePathname() || '';

  return (
    <nav aria-label={label}>
      <ul className="flex items-center gap-6 xl:gap-7">
        {items.map((item) => {
          const isPracticeNested =
            item.id === 'practice' && pathname.startsWith(item.href);
          const isActive = pathname === item.href || isPracticeNested;

          return (
            <li key={item.id}>
              <Link
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'relative inline-flex min-h-[44px] items-center font-sans text-sm font-medium tracking-wide transition-colors after:absolute after:bottom-2.5 after:left-0 after:h-px after:bg-gold after:transition-all after:duration-200',
                  isActive
                    ? 'text-charcoal after:w-full'
                    : 'text-charcoal/80 hover:text-charcoal after:w-0 hover:after:w-full'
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
