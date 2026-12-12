import { cn } from '@/lib/utils';

/**
 * Shared editorial form, input, select, textarea, and data-table primitives.
 * Enforces sharp `rounded-none` geometry, 44px touch targets, consistent charcoal/ivory/gold
 * borders, and visible focus outlines across both public pages and Admin workspaces.
 */

export const PUBLIC_LABEL_CLASSES =
  'block font-sans text-xs font-medium uppercase tracking-[0.14em] text-charcoal';

export const PUBLIC_INPUT_CLASSES =
  'mt-2 block min-h-[44px] w-full rounded-none border border-charcoal/30 bg-ivory/35 px-3.5 py-2.5 font-sans text-sm text-charcoal placeholder:text-muted focus:border-charcoal focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';

export const PUBLIC_SELECT_CLASSES =
  'mt-2 block min-h-[44px] w-full rounded-none border border-charcoal/30 bg-ivory/35 px-3.5 py-2.5 font-sans text-sm text-charcoal focus:border-charcoal focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';

export const PUBLIC_TEXTAREA_CLASSES =
  'mt-2 block w-full rounded-none border border-charcoal/30 bg-ivory/35 px-3.5 py-3 font-sans text-sm leading-relaxed text-charcoal placeholder:text-muted focus:border-charcoal focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';

export const ADMIN_LABEL_CLASSES = 'block font-sans text-xs font-medium text-charcoal';

export const ADMIN_FIELD_CLASSES =
  'min-h-[44px] w-full rounded-none border border-charcoal/25 bg-white px-3 py-2 text-xs text-charcoal placeholder:text-muted focus:border-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';

export const ADMIN_SELECT_CLASSES =
  'min-h-[44px] w-full rounded-none border border-charcoal/25 bg-white px-3 py-2 text-xs text-charcoal focus:border-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';

export const ADMIN_TEXTAREA_CLASSES =
  'min-h-[44px] w-full rounded-none border border-charcoal/25 bg-white px-3 py-2 text-xs leading-relaxed text-charcoal placeholder:text-muted focus:border-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';

export const ADMIN_TABLE_HEAD_CLASSES =
  'border-b border-charcoal/14 bg-ivory-deep/70 text-[11px] uppercase tracking-wider text-muted';

export const ADMIN_TABLE_BODY_CLASSES = 'divide-y divide-charcoal/10';

export function adminFieldClass(className?: string): string {
  return cn(ADMIN_FIELD_CLASSES, className);
}

export function adminSelectClass(className?: string): string {
  return cn(ADMIN_SELECT_CLASSES, className);
}

export function adminTextareaClass(className?: string): string {
  return cn(ADMIN_TEXTAREA_CLASSES, className);
}
