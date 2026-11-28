import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import {
  getAllDistricts,
  getAreasServedCopy,
  getServiceLocationsByDistrict,
} from '@/lib/location-directory';
import { getIndexablePracticeLocationEntries } from '@/lib/practice-directory';
import type { SiteContent } from '@/lib/types';
import { localizedPath } from '@/lib/utils';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { LinkButton } from '@/components/common/Button';

interface OfficePreviewProps {
  content: SiteContent;
}

export function OfficePreview({ content }: OfficePreviewProps) {
  const { locale, home, office } = content;
  const isMr = locale === 'mr';
  const areasCopy = getAreasServedCopy(locale);
  const allDistricts = getAllDistricts(locale);
  const activeSeoPages = getIndexablePracticeLocationEntries(locale);

  return (
    <Section surface="white">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
        <div className="lg:col-span-6">
          <SectionHeading
            eyebrow={home.coverageEyebrow}
            title={home.coverageHeading}
            description={home.coverageSummary}
          />
          <ul className="mt-7 grid grid-cols-1 gap-3 border-t border-charcoal/14 pt-6 sm:grid-cols-2">
            {allDistricts.map((district) => {
              const cityCount = getServiceLocationsByDistrict(district.slug).length;
              const statusText = district.isIndexable
                ? areasCopy.activeStatusLabel
                : isMr
                  ? `${cityCount} सक्रिय शहर/तालुका पृष्ठे`
                  : `${cityCount} Active City/Taluka Pages`;
              const href = district.isIndexable
                ? district.hubHref
                : `${localizedPath(locale, 'areas-served')}#${district.slug}`;
              return (
                <li
                  key={district.slug}
                  className="border border-charcoal/14 bg-ivory/40 px-4 py-3"
                >
                  <Link
                    href={href}
                    className="inline-flex min-h-[44px] items-center gap-1.5 font-serif text-lg font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                  >
                    <span>{district.name}</span>
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-gold-accessible" />
                  </Link>
                  <p className="font-sans text-xs text-muted">{statusText}</p>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-col gap-6 border-t border-charcoal/14 pt-7 lg:col-span-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12">
          <div className="flex items-start gap-3.5">
            <MapPin aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-gold-accessible" />
            <div>
              <p className="font-serif text-xl font-medium text-charcoal">
                {office.name}
              </p>
              <p className="mt-1 font-sans text-sm leading-relaxed text-muted">
                {office.location}
              </p>
            </div>
          </div>
          <div className="h-px w-full bg-charcoal/10" aria-hidden="true" />
          <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
            <LinkButton href={localizedPath(locale, 'areas-served')} variant="primary">
              {areasCopy.breadcrumbLabel}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </LinkButton>
            <Link
              href={localizedPath(locale, 'office')}
              className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 transition-colors hover:text-gold-accessible"
            >
              {home.officeLinkLabel}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link
              href={localizedPath(locale, 'contact')}
              className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 transition-colors hover:text-gold-accessible"
            >
              {home.contactLinkLabel}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
          {activeSeoPages.length > 0 ? (
            <ul className="flex flex-wrap gap-x-5 gap-y-1 border-t border-charcoal/10 pt-3">
              {activeSeoPages.map((entry) => (
                <li key={entry.slug}>
                  <Link
                    href={entry.href}
                    className="inline-flex min-h-[44px] items-center font-sans text-xs font-medium text-muted underline decoration-gold/60 underline-offset-4 transition-colors hover:text-charcoal"
                  >
                    {entry.copy?.h1 ?? entry.practiceAreaTitle}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </Section>
  );
}
