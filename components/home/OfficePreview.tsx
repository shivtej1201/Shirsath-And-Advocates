import Link from 'next/link';
import { ArrowRight, Clock, Globe, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { getAdvocateForPage } from '@/lib/advocate-mapping';
import { SITE_CONFIG } from '@/lib/constants';
import { formatEnquiryAvailabilityDisplay, getContactChannels } from '@/lib/contact-directory';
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
          <ul className="mt-5 grid grid-cols-1 gap-3 border-b border-charcoal/14 pb-6 sm:grid-cols-2">
            {allDistricts.map((district) => {
              const assignedAdv = getAdvocateForPage({ locale, districtSlug: district.slug });
              const courtScopeText = isMr
                ? 'तालुका व जिल्हा न्यायालये'
                : 'Taluka & District Courts';
              return (
                <li
                  key={district.slug}
                  className="border border-charcoal/14 bg-ivory-soft px-4 py-3"
                >
                  <Link
                    href={district.hubHref}
                    className="group inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 font-serif text-lg font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                  >
                    <span>{district.name}</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 stroke-[1.75] text-gold-accessible transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </Link>
                  <p className="font-sans text-xs text-muted">{courtScopeText}</p>
                  <p className="font-sans text-xs text-charcoal/85">
                    <Link
                      href={assignedAdv.profileHref}
                      className="inline-flex min-h-[44px] items-center underline decoration-charcoal/25 underline-offset-4 hover:text-gold-accessible"
                    >
                      {assignedAdv.name}
                    </Link>
                  </p>
                </li>
              );
            })}
          </ul>
          <div className="mt-5 border-l-2 border-gold bg-ivory-soft px-4 py-3">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-gold-accessible">
              {isMr ? 'उच्च न्यायालय — औरंगाबाद' : 'High Court — Aurangabad'}
            </p>
            <p className="mt-1 font-serif text-lg font-medium text-charcoal">
              {isMr
                ? 'उच्च न्यायालय, औरंगाबाद (छत्रपती संभाजीनगर)'
                : 'High Court, Aurangabad (Chhatrapati Sambhajinagar)'}
            </p>
            <p className="mt-1 font-sans text-xs leading-relaxed text-muted">
              {isMr
                ? 'तालुका व जिल्हा न्यायालयांसोबतच जामीन अर्ज, रिट याचिका, जनहित याचिका (PIL), फौजदारी व दिवाणी अपिले तसेच इतर घटनात्मक व कायदेशीर कार्यवाहीसह मुंबई उच्च न्यायालय, औरंगाबाद खंडपीठापर्यंत कामकाज विस्तारलेले आहे (हे संस्थेचे भौतिक कार्यालय नाही).'
                : 'Legal practice extends to matters before the Bombay High Court, Bench at Aurangabad, including bail applications, writ petitions, Public Interest Litigations (PILs), criminal and civil appeals, and other constitutional and legal proceedings (court appearance coverage; not a separate court street address).'}
            </p>
            <div className="mt-2">
              <Link
                href={localizedPath(locale, 'practice/high-court-matters')}
                className="group inline-flex min-h-[44px] items-center gap-1.5 font-sans text-xs font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
              >
                <span>
                  {isMr ? 'उच्च न्यायालयीन कामकाज तपशील' : 'High Court Matters scope'}
                </span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 stroke-[1.75] text-gold-accessible transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6 border-t border-charcoal/14 pt-7 lg:col-span-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12">
          <div className="border border-gold/65 border-l-2 border-l-gold bg-ivory-soft p-5 sm:p-6">
            <div className="flex items-start gap-3.5">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border border-gold/45 bg-white text-gold-accessible">
                <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 stroke-[1.75]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-sans text-xs font-medium uppercase tracking-[0.16em] text-gold-accessible">
                  {office.addressLabel}
                </p>
                <p className="mt-1 font-serif text-xl font-medium text-charcoal">
                  {office.name}
                </p>
                <p className="mt-1 font-sans text-sm font-medium leading-relaxed text-charcoal">
                  {office.addressValue}
                </p>
              </div>
            </div>

            <dl className="mt-5 space-y-2.5 border-t border-charcoal/12 pt-4 font-sans text-xs">
              <div className="flex items-start gap-3">
                <Phone
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.75] text-gold-accessible"
                />
                <dt className="sr-only">{office.phoneLabel}</dt>
                <dd className="text-charcoal/90">
                  <span className="font-medium text-charcoal">{office.phoneLabel}: </span>
                  {channels.phoneHref ? (
                    <a
                      href={channels.phoneHref}
                      className="inline-flex min-h-[44px] items-center font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                    >
                      {office.phoneValue}
                    </a>
                  ) : (
                    office.phoneValue
                  )}
                </dd>
              </div>
              {channels.hasVerifiedEmail && channels.emailHref ? (
                <div className="flex items-start gap-3">
                  <Mail
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.75] text-gold-accessible"
                  />
                  <dt className="sr-only">{office.emailLabel}</dt>
                  <dd className="text-charcoal/90">
                    <span className="font-medium text-charcoal">{office.emailLabel}: </span>
                    <a
                      href={channels.emailHref}
                      className="inline-flex min-h-[44px] items-center break-all font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible sm:break-normal"
                    >
                      {channels.emailDisplay}
                    </a>
                  </dd>
                </div>
              ) : null}
              <div className="flex items-start gap-3">
                <ShieldCheck
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.75] text-gold-accessible"
                />
                <dt className="sr-only">
                  {office.availabilityLabel ?? (isMr ? 'उपलब्धता' : 'Availability')}
                </dt>
                <dd className="text-charcoal/85">
                  <span className="font-medium text-charcoal">
                    {office.availabilityLabel ?? (isMr ? 'उपलब्धता' : 'Availability')}:{' '}
                  </span>
                  <span>
                    {formatEnquiryAvailabilityDisplay(
                      locale,
                      isMr ? SITE_CONFIG.availabilityMr : SITE_CONFIG.availability
                    )}
                  </span>
                </dd>
              </div>
              <div className="flex items-start gap-3">
                <Clock
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.75] text-gold-accessible"
                />
                <dt className="sr-only">{office.timingsLabel}</dt>
                <dd className="text-charcoal/85">
                  <span className="font-medium text-charcoal">{office.timingsLabel}: </span>
                  <span>{office.timingsValue}</span>
                </dd>
              </div>
              <div className="flex items-start gap-3">
                <Globe
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.75] text-gold-accessible"
                />
                <dt className="sr-only">{office.languagesLabel}</dt>
                <dd className="text-charcoal/85">
                  <span className="font-medium text-charcoal">{office.languagesLabel}: </span>
                  <span>{office.languagesValue}</span>
                </dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
            <LinkButton href={localizedPath(locale, 'areas')} variant="primary" className="group">
              <span>{areasCopy.breadcrumbLabel}</span>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </LinkButton>
            <Link
              href={localizedPath(locale, 'office')}
              className="group inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 transition-colors hover:text-gold-accessible"
            >
              <span>{home.officeLinkLabel}</span>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
            <Link
              href={localizedPath(locale, 'contact')}
              className="group inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 transition-colors hover:text-gold-accessible"
            >
              <span>{home.contactLinkLabel}</span>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5"
              />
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
