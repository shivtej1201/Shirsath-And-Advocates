import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Container } from '@/components/layout/Container';

interface SectionProps {
  children: ReactNode;
  surface?: 'ivory' | 'white' | 'charcoal';
  spacing?: 'compact' | 'default' | 'hero';
  className?: string;
  id?: string;
}

const SURFACE_CLASSES: Record<NonNullable<SectionProps['surface']>, string> = {
  ivory: 'bg-ivory text-charcoal',
  white: 'bg-white text-charcoal',
  charcoal: 'bg-charcoal text-ivory',
};

const SPACING_CLASSES: Record<NonNullable<SectionProps['spacing']>, string> = {
  compact: 'py-10 sm:py-12',
  default: 'pt-20 pb-16 sm:pt-24 sm:pb-20 lg:pt-28 lg:pb-24',
  hero: 'pt-14 pb-16 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28',
};

export function Section({
  children,
  surface = 'ivory',
  spacing = 'default',
  className,
  id,
}: SectionProps) {
  return (
    <section
      id={id}
      className={cn(SURFACE_CLASSES[surface], SPACING_CLASSES[spacing], className)}
    >
      <Container>{children}</Container>
    </section>
  );
}
