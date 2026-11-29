import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import { getAdvocateForPage } from '@/lib/advocate-mapping';
import { SITE_CONFIG } from '@/lib/constants';
import { getContactChannels } from '@/lib/contact-directory';
import {
  getAllDistricts,
  getAreasServedCopy,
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
  const channels = getContactChannels(locale);
  const activeSeoPages = getIndexablePracticeLocationEntries(locale).slice(0, 8);

  return (
    <Section surface="white">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
        <div className="lg:col-span-6">
          <SectionHeading
            eyebrow={home.coverageEyebrow}
            title={home.coverageHeading}
            description={home.coverageSummary}
          />
          <div className="mt-5 border-l-2 border-gold bg-ivory/60 px-4 py-3">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-gold-accessible">
              {isMr ? 'उच्च न्यायालय व महाराष्ट्र कार्यव्याप्ती' : 'High Court & Statewide Court Presence'}
            </p>
            <p className="mt-1 font-serif text-lg font-medium text-charcoal">
              {isMr
                ? 'उच्च न्यायालय, औरंगाबाद (छत्रपती संभाजीनगर)'
                : 'High Court, Aurangabad (Chhatrapati Sambhajinagar)'}
            </p>
            <p className="mt-1 font-sans text-xs leading-relaxed text-muted">
              {isMr
                ? 'महाराष्ट्रातील विविध जिल्हा व तालुका न्यायालयांमध्ये व्यावसायिक प्रतिनिधित्व (हे संस्थेचे भौतिक कार्यालय पत्ता नाही).'
                : 'Appellate and original court practice across the High Court Bench and District & Taluka Courts in Maharashtra (practice presence; not a separate court street address).'}
            </p>
          </div>
          <ul className="mt-6 grid grid-cols-1 gap-3 border-t border-charcoal/14 pt-6 sm:grid-cols-2">
            {allDistricts.map((district) => {
              const assignedAdv = getAdvocateForPage({ locale, districtSlug: district.slug });
              const courtScopeText = isMr
                ? 'जिल्हा व तालुका न्यायालये'
                : 'District & Taluka Courts';
              return (
                <li
                  key={district.slug}
                  className="border border-charcoal/14 bg-ivory/40 px-4 py-3"
                >
                  <Link
                    href={district.hubHref}
                    className="inline-flex min-h-[44px] items-center gap-1.5 font-serif text-lg font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                  >
                    <span>{district.name}</span>
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-gold-accessible" />
                  </Link>
                  <p className="font-sans text-xs text-muted">{courtScopeText}</p>
                  <p className="mt-1 font-sans text-xs text-charcoal/85">
                    <Link
                      href={assignedAdv.profileHref}
                      className="underline decoration-charcoal/25 underline-offset-4 hover:text-gold-accessible"
                    >
                      {assignedAdv.name}
                    </Link>
                  </p>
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
              <p className="mt-1 font-sans text-sm leading-relaxed text-charcoal/90">
                {office.addressValue}
              </p>
              <div className="mt-3 space-y-1 font-sans text-xs text-muted">
                <div>
                  <span className="font-medium text-charcoal">{office.phoneLabel}: </span>
                  {channels.phoneHref ? (
                    <a
                      href={channels.phoneHref}
                      className="text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                    >
                      {office.phoneValue}
                    </a>
                  ) : (
                    office.phoneValue
                  )}
                </div>
                <div>
                  <span className="font-medium text-charcoal">
                    {office.availabilityLabel ?? (isMr ? 'उपलब्धता' : 'Availability')}:{' '}
                  </span>
                  <span>{isMr ? SITE_CONFIG.availabilityMr : SITE_CONFIG.availability}</span>
                  <span className="mx-2 text-charcoal/30">|</span>
                  <span className="font-medium text-charcoal">{office.timingsLabel}: </span>
                  <span>{office.timingsValue}</span>
                </div>
                <div>
                  <span className="font-medium text-charcoal">{office.languagesLabel}: </span>
                  <span>{office.languagesValue}</span>
                </div>
              </div>
            </div>
          </div>
          <div className="h-px w-full bg-charcoal/10" aria-hidden="true" />
          <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
            <LinkButton href={localizedPath(locale, 'areas')} variant="primary">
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
                    className="inline-flex min-h-[44px] items-center font-sans text-xs font-medium text-muted underline decoration-gold/60 underline-offset-4 hover:text-gold-accessible"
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
