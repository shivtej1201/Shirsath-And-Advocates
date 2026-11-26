import Link from 'next/link';
import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'light';

interface SharedStyleProps {
  variant?: ButtonVariant;
  className?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'border border-charcoal bg-charcoal text-ivory hover:bg-charcoal/90 hover:border-gold/70',
  secondary:
    'border border-charcoal/30 bg-transparent text-charcoal hover:border-charcoal hover:bg-charcoal/5',
  ghost:
    'border border-transparent bg-transparent px-0 text-charcoal underline decoration-gold/70 underline-offset-4 hover:decoration-charcoal',
  light:
    'border border-gold/70 bg-transparent text-ivory hover:bg-ivory hover:text-charcoal hover:border-ivory',
};

const BASE_CLASSES =
  'inline-flex min-h-[44px] items-center justify-center gap-2 px-6 py-2.5 font-sans text-sm font-medium tracking-wide transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-60';

interface LinkButtonProps extends SharedStyleProps {
  href: string;
  children: ReactNode;
  external?: boolean;
}

export function LinkButton({
  href,
  children,
  variant = 'primary',
  className,
  external = false,
}: LinkButtonProps) {
  const classes = cn(BASE_CLASSES, VARIANT_CLASSES[variant], className);

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    SharedStyleProps {
  children: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

export function Button({
  children,
  variant = 'primary',
  className,
  type = 'button',
  ref,
  ...props
}: ButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(BASE_CLASSES, VARIANT_CLASSES[variant], className)}
      {...props}
    >
      {children}
    </button>
  );
}
