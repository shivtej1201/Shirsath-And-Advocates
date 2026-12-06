import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { SiteContent } from '@/lib/types';
import { localizedPath } from '@/lib/utils';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';

interface IntroSectionProps {
  content: SiteContent;
}

export function IntroSection({ content }: IntroSectionProps) {
  const { locale, home } = content;

  return (
    <Section surface="ivory">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <SectionHeading eyebrow={home.introEyebrow} title={home.introHeading} />
        </div>
        <div className="flex flex-col justify-between gap-8 lg:col-span-7 lg:border-l lg:border-charcoal/12 lg:pl-12">
          <div className="max-w-[65ch] space-y-5 font-sans text-base leading-[1.72] text-charcoal/85 sm:text-[1.0625rem]">
            {home.introBody.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
          <div>
            <Link
              href={localizedPath(locale, 'about')}
              className="group inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 transition-colors hover:text-gold-accessible"
            >
              <span>{home.introLinkLabel}</span>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-14 border-t border-charcoal/14 pt-10">
        <h3 className="font-sans text-xs font-medium uppercase tracking-[0.22em] text-gold-accessible">
          {home.particularsHeading}
        </h3>
        <dl className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {home.particulars.map((item) => (
            <div key={item.label} className="border-l border-charcoal/15 pl-4">
              <dt className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted">
                {item.label}
              </dt>
              <dd className="mt-1.5 font-sans text-sm leading-relaxed text-charcoal">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}
