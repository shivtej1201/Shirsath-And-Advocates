import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { SiteContent } from '@/lib/types';
import { localizedPath } from '@/lib/utils';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { PracticeCard } from '@/components/practice/PracticeCard';

interface PracticeOverviewProps {
  content: SiteContent;
}

export function PracticeOverview({ content }: PracticeOverviewProps) {
  const { locale, home, practice } = content;

  return (
    <Section surface="ivory">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            eyebrow={home.practiceEyebrow}
            title={home.practiceHeading}
            description={home.practiceDescription}
          />
          <div className="mt-7 flex flex-col items-start gap-3">
            <Link
              href={localizedPath(locale, 'practice')}
              className="group inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 transition-colors hover:text-gold-accessible"
            >
              <span>{home.practiceViewAllLabel}</span>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
            <Link
              href={localizedPath(locale, 'legal-resources')}
              className="group inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-charcoal/35 underline-offset-8 transition-colors hover:text-gold-accessible hover:decoration-gold"
            >
              <span>
                {content.footer.legalResourcesLinkLabel ??
                  (locale === 'mr' ? 'विधी माहिती केंद्र' : 'Legal Resources')}
              </span>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="divide-y divide-charcoal/14 border-y border-charcoal/14">
            {practice.areas.map((area) => (
              <PracticeCard
                key={area.slug}
                area={area}
                href={localizedPath(locale, `practice/${area.slug}`)}
                linkLabel={home.practiceItemLinkLabel}
              />
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
