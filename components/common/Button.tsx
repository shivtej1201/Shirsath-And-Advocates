import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import type { ButtonHTMLAttributes, MouseEventHandler, ReactNode, Ref } from 'react';
import { cn } from '@/lib/utils';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'light'
  | 'destructive';

export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'border border-charcoal bg-charcoal text-ivory hover:bg-charcoal/90 hover:border-gold/70',
  secondary:
    'border border-charcoal/25 bg-ivory-soft text-charcoal hover:border-charcoal hover:bg-ivory-deep/70',
  outline:
    'border border-charcoal/30 bg-transparent text-charcoal hover:border-charcoal hover:bg-charcoal/5',
  ghost:
    'border border-transparent bg-transparent text-charcoal hover:bg-charcoal/5 hover:text-gold-accessible',
  light:
    'border border-gold/75 bg-transparent text-ivory hover:bg-ivory hover:text-charcoal hover:border-ivory',
  destructive:
    'border border-red-800/35 bg-red-50/80 text-red-950 hover:border-red-900 hover:bg-red-100',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] px-3.5 py-2 text-xs',
  md: 'min-h-[44px] px-6 py-2.5 text-sm',
  lg: 'min-h-[48px] px-7 py-3 text-sm',
  icon: 'h-11 w-11 shrink-0 p-0 text-sm',
};

const BASE_CLASSES =
  'inline-flex rounded-none items-center justify-center gap-2 font-sans font-medium leading-snug tracking-wide transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-55';

export function buttonClasses({
  variant = 'primary',
  size = 'md',
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  return cn(BASE_CLASSES, VARIANT_CLASSES[variant], SIZE_CLASSES[size], className);
}

interface SharedStyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

interface LinkButtonProps extends SharedStyleProps {
  href: string;
  children: ReactNode;
  external?: boolean;
  'aria-label'?: string;
  'aria-current'?: 'page' | 'step' | 'location' | 'date' | 'time' | 'true' | 'false';
  title?: string;
  id?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

export function LinkButton({
  href,
  children,
  variant = 'primary',
  size = 'md',
  className,
  external = false,
  ...rest
}: LinkButtonProps) {
  const classes = buttonClasses({ variant, size, className });

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} {...rest}>
      {children}
    </Link>
  );
}

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    SharedStyleProps {
  children: ReactNode;
  isLoading?: boolean;
  loadingLabel?: string;
  ref?: Ref<HTMLButtonElement>;
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  isLoading = false,
  loadingLabel,
  disabled,
  ref,
  ...props
}: ButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={buttonClasses({ variant, size, className })}
      {...props}
    >
      {isLoading ? (
        <Loader2 aria-hidden="true" className="h-4 w-4 shrink-0 animate-spin" />
      ) : null}
      {isLoading && loadingLabel ? loadingLabel : children}
    </button>
  );
}
