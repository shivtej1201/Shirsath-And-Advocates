import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type SurfaceElement = 'div' | 'section' | 'article' | 'aside' | 'nav' | 'main';
type SurfaceVariant = 'default' | 'ivory' | 'featured' | 'ruled';
type SurfacePadding = 'compact' | 'default' | 'spacious';

const SURFACE_VARIANT_CLASSES: Record<SurfaceVariant, string> = {
  default: 'border border-charcoal/14 bg-white text-charcoal',
  ivory: 'border border-charcoal/14 bg-ivory-soft text-charcoal',
  featured: 'border border-gold/65 border-t-2 border-t-gold bg-white text-charcoal shadow-sm ring-1 ring-gold/15',
  ruled: 'border border-charcoal/14 border-t-2 border-t-charcoal bg-ivory-soft text-charcoal',
};

const SURFACE_PADDING_CLASSES: Record<SurfacePadding, string> = {
  compact: 'p-4 sm:p-5',
  default: 'p-5 sm:p-6',
  spacious: 'p-6 sm:p-7',
};

export function SurfaceCard({
  as: Component = 'div',
  variant = 'default',
  padding = 'default',
  className,
  children,
  ...rest
}: {
  as?: SurfaceElement;
  variant?: SurfaceVariant;
  padding?: SurfacePadding;
  className?: string;
  children: ReactNode;
} & HTMLAttributes<HTMLElement>) {
  return (
    <Component
      {...rest}
      className={cn(
        'rounded-none',
        SURFACE_VARIANT_CLASSES[variant],
        SURFACE_PADDING_CLASSES[padding],
        className
      )}
    >
      {children}
    </Component>
  );
}

type CalloutTone = 'gold' | 'charcoal' | 'warning' | 'danger' | 'success';

const CALLOUT_TONE_CLASSES: Record<CalloutTone, string> = {
  gold: 'border-l-2 border-l-gold border border-charcoal/12 bg-ivory-soft text-charcoal',
  charcoal: 'border-l-2 border-l-charcoal border border-charcoal/12 bg-ivory-soft text-charcoal',
  warning: 'border-l-2 border-l-amber-700 border border-amber-700/30 bg-amber-50/75 text-amber-950',
  danger: 'border-l-2 border-l-red-800 border border-red-800/30 bg-red-50/75 text-red-950',
  success: 'border-l-2 border-l-emerald-800 border border-emerald-800/25 bg-emerald-50/70 text-emerald-950',
};

export function NoticeCallout({
  as: Component = 'aside',
  tone = 'gold',
  className,
  children,
  ...rest
}: {
  as?: SurfaceElement | 'p';
  tone?: CalloutTone;
  className?: string;
  role?: 'status' | 'alert' | 'note' | 'region';
  children: ReactNode;
} & HTMLAttributes<HTMLElement>) {
  return (
    <Component
      {...rest}
      className={cn('rounded-none p-5 sm:p-6', CALLOUT_TONE_CLASSES[tone], className)}
    >
      {children}
    </Component>
  );
}

type BadgeTone = 'neutral' | 'gold' | 'charcoal' | 'success' | 'warning' | 'danger';

const BADGE_TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'border border-charcoal/18 bg-ivory-soft text-charcoal',
  gold: 'border border-gold/55 bg-ivory text-gold-accessible',
  charcoal: 'border border-charcoal bg-charcoal text-ivory',
  success: 'border border-emerald-800/25 bg-emerald-50 text-emerald-900',
  warning: 'border border-amber-700/35 bg-amber-50 text-amber-950',
  danger: 'border border-red-800/35 bg-red-50 text-red-950',
};

export function StatusBadge({
  tone = 'neutral',
  className,
  children,
  ...rest
}: {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
} & HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      {...rest}
      className={cn(
        'inline-flex rounded-none items-center px-2.5 py-0.5 font-sans text-xs font-medium tracking-[0.06em]',
        BADGE_TONE_CLASSES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
