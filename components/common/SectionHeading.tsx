import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  as?: 'h1' | 'h2' | 'h3';
  tone?: 'light' | 'dark';
  align?: 'left' | 'center';
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  as = 'h2',
  tone = 'light',
  align = 'left',
  className,
}: SectionHeadingProps) {
  const Tag = as;
  const isDark = tone === 'dark';

  return (
    <div
      className={cn(
        align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-3xl',
        className
      )}
    >
      {eyebrow ? (
        <p
          className={cn(
            'mb-3 font-sans text-xs font-medium tracking-[0.22em] uppercase',
            isDark ? 'text-gold' : 'text-gold-accessible'
          )}
        >
          {eyebrow}
        </p>
      ) : null}

      <Tag
        className={cn(
          'font-serif font-medium tracking-tight',
          as === 'h1'
            ? 'text-4xl leading-[1.12] sm:text-5xl lg:text-[3.4rem]'
            : 'text-3xl leading-[1.18] sm:text-4xl',
          isDark ? 'text-ivory' : 'text-charcoal'
        )}
      >
        {title}
      </Tag>

      <div
        aria-hidden="true"
        className={cn(
          'mt-5 h-px w-16 bg-gold/75',
          align === 'center' && 'mx-auto'
        )}
      />

      {description ? (
        <p
          className={cn(
            'mt-5 max-w-[65ch] font-sans text-base leading-[1.7] sm:text-[1.0625rem]',
            align === 'center' && 'mx-auto',
            isDark ? 'text-ivory/80' : 'text-muted'
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
