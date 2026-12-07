'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { DEFAULT_LOCALE, type Locale } from '@/lib/constants';
import { isValidLocale, localizedPath } from '@/lib/utils';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { LinkButton } from '@/components/common/Button';

const NOT_FOUND_COPY: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    description: string;
    homeLabel: string;
    practiceLabel: string;
    contactLabel: string;
  }
> = {
  en: {
    eyebrow: '404 · Page Not Found',
    title: 'The requested page could not be located.',
    description:
      'The link you followed may have moved or does not correspond to a published page within Shirsath & Associates.',
    homeLabel: 'Return to Home',
    practiceLabel: 'Areas of Practice',
    contactLabel: 'Contact Office',
  },
  mr: {
    eyebrow: '४०४ · पृष्ठ आढळले नाही',
    title: 'आपण शोधत असलेले पृष्ठ उपलब्ध नाही.',
    description:
      'आपण उघडलेला दुवा बदललेला असू शकतो किंवा शिरसाठ अँड असोसिएट्सच्या प्रकाशित पृष्ठांमध्ये अस्तित्वात नाही.',
    homeLabel: 'मुख्यपृष्ठावर जा',
    practiceLabel: 'विधी कार्यक्षेत्रे पहा',
    contactLabel: 'संपर्क पृष्ठ',
  },
};

export function NotFoundView() {
  const pathname = usePathname() || '/';
  const firstSegment = pathname.split('/').filter(Boolean)[0] ?? '';
  const locale: Locale = isValidLocale(firstSegment) ? firstSegment : DEFAULT_LOCALE;
  const copy = NOT_FOUND_COPY[locale];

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
