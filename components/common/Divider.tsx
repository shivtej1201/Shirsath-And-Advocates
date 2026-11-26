import { cn } from '@/lib/utils';

interface DividerProps {
  tone?: 'editorial' | 'gold' | 'dark';
  className?: string;
}

export function Divider({ tone = 'editorial', className }: DividerProps) {
  const toneClass =
    tone === 'gold'
      ? 'bg-gold/60'
      : tone === 'dark'
        ? 'bg-ivory/15'
        : 'bg-charcoal/15';

  return <div aria-hidden="true" className={cn('h-px w-full', toneClass, className)} />;
}
