'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getContent } from '@/content';
import { DEFAULT_LOCALE, type Locale } from '@/lib/constants';
import { isValidLocale, localizedPath } from '@/lib/utils';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { LinkButton } from '@/components/common/Button';

export function NotFoundView() {
  const pathname = usePathname() || '/en/';
  const firstSegment = pathname.split('/').filter(Boolean)[0] ?? '';
  const locale: Locale = isValidLocale(firstSegment) ? firstSegment : DEFAULT_LOCALE;
  const content = getContent(locale);
  const { notFound: copy } = content;

  return (
    <Section surface="ivory" spacing="hero">
      <div className="max-w-2xl">
        <SectionHeading
          as="h1"
          eyebrow={copy.eyebrow}
          title={copy.title}
          description={copy.description}
        />
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
          <LinkButton href={localizedPath(locale)} variant="primary">
            {copy.homeLabel}
          </LinkButton>
          <Link
            href={localizedPath(locale, 'practice')}
            className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
          >
            {copy.practiceLabel}
          </Link>
          <Link
            href={localizedPath(locale, 'contact')}
            className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-muted underline decoration-charcoal/30 underline-offset-8 hover:text-charcoal"
          >
            {copy.contactLabel}
          </Link>
        </div>
      </div>
    </Section>
  );
}
