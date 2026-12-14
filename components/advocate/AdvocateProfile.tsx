import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, MapPin } from 'lucide-react';
import type { AdvocateTeamMember } from '@/lib/advocate-directory';
import { formatEnquiryAvailabilityDisplay, getContactChannels } from '@/lib/contact-directory';
import { DISTRICT_MATRIX_PRACTICE_SLUGS, PRACTICE_SLUGS, SITE_CONFIG, type PracticeSlug } from '@/lib/constants';
import type { ResolvedDistrict, ServiceLocation } from '@/lib/location-directory';
import type { ResponsibleAdvocateId } from '@/lib/advocate-mapping';
import {
  getLegalTopicsForAdvocate,
  getTopicLocationEntriesForAdvocate,
} from '@/lib/legal-topics';
import { getServiceLocationEntriesForLocation } from '@/lib/service-location-matrix';
import type { SiteContent } from '@/lib/types';
import { localizedPath } from '@/lib/utils';
import { LinkButton } from '@/components/common/Button';
import { Section } from '@/components/common/Section';
import { AuthoritativeSources } from '@/components/seo/EntitySummaryAndSources';
import { getSourcesForCoreScope } from '@/lib/content-sources';

interface AdvocateProfileProps {
  content: SiteContent;
  member: AdvocateTeamMember;
  coveredDistricts: ResolvedDistrict[];
  coveredLocations: ServiceLocation[];
}

export function AdvocateProfile({
  content,
  member,
  coveredDistricts,
  coveredLocations,
}: AdvocateProfileProps) {
  const { locale, advocate, practice } = content;
  const isMr = locale === 'mr';
  const channels = getContactChannels(locale);

  const officeAddress = isMr ? SITE_CONFIG.officeAddressMr : SITE_CONFIG.officeAddress;
  const officeHours = isMr ? SITE_CONFIG.officeHoursMr : SITE_CONFIG.officeHours;
  const availability = formatEnquiryAvailabilityDisplay(
    locale,
    isMr ? SITE_CONFIG.availabilityMr : SITE_CONFIG.availability
  );

  const particulars = [
    ...(member.qualifications
      ? [{ label: advocate.qualificationsLabel, value: member.qualifications }]
      : []),
    { label: advocate.languagesLabel, value: member.languages ?? advocate.languagesValue },
    {
      label: isMr ? 'नेमलेले कार्यक्षेत्र' : 'Assigned Coverage',
      value: member.jurisdictionSummary,
    },
    { label: advocate.addressLabel, value: officeAddress },
    {
      label: isMr ? 'संपर्क क्रमांक व व्हॉट्सअ‍ॅप' : 'Mobile & WhatsApp',
      value: channels.hasVerifiedPhone ? content.office.phoneValue : channels.phoneDisplay,
      href: channels.phoneHref,
    },
    ...(channels.hasVerifiedEmail && channels.emailHref
      ? [
          {
            label: content.office.emailLabel,
            value: channels.emailDisplay,
            href: channels.emailHref,
          },
        ]
      : []),
    {
      label: content.office.availabilityLabel ?? (isMr ? 'उपलब्धता' : 'Availability'),
      value: availability,
    },
    {
      label: content.office.timingsLabel,
      value: officeHours,
    },
  ];

  const practiceLabelMap = new Map(practice.areas.map((a) => [a.slug, a.title]));
  const displayedPracticeSlugs: PracticeSlug[] = member.isPrincipal
    ? [...PRACTICE_SLUGS]
    : Array.from(
        new Set([
          ...(member.practiceAreas.length > 0
            ? member.practiceAreas
            : [...DISTRICT_MATRIX_PRACTICE_SLUGS]),
          'legal-consultation' as PracticeSlug,
        ])
      );

  return (
    <Section surface="white">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div
            className={
              member.isPrincipal
                ? 'mx-auto max-w-sm border border-gold/65 border-t-2 border-t-gold bg-ivory p-3 shadow-sm ring-1 ring-gold/15 lg:mx-0'
                : 'mx-auto max-w-sm border border-charcoal/15 bg-ivory p-3 lg:mx-0'
            }
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-sand">
              <Image
                src={member.photo ?? advocate.portraitSrc}
                alt={advocate.portraitAlt || `${member.name} — ${content.brand.name}`}
                width={512}
                height={640}
                sizes="(max-width: 432px) calc(100vw - 48px), 384px"
                priority
                className="h-full w-full object-cover"
              />
            </div>
            <p className="mt-3 px-1 pb-1 font-sans text-xs leading-relaxed text-muted">
              {member.designation} · {isMr ? 'अधिकृत छायाचित्र उपलब्ध नाही' : 'Official Portrait Omitted'}
            </p>
          </div>
          <p className="mt-4 max-w-sm border-l-2 border-gold py-1 pl-4 font-sans text-xs leading-relaxed text-muted">
            {advocate.verificationNote}
          </p>
        </div>

        <div className="space-y-12 lg:col-span-7">
          <div>
            <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
              {advocate.biographyHeading}
            </h2>
            <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
            <div className="mt-5 max-w-[65ch] space-y-4 font-sans text-base leading-[1.72] text-charcoal/85">
              {member.biographyParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
              {advocate.credentialsHeading}
            </h2>
            <dl className="mt-5 divide-y divide-charcoal/12 border-y border-charcoal/12">
              {particulars.map((row) => {
                const isAddressRow = row.label === advocate.addressLabel;
                return (
                  <div
                    key={row.label}
                    className={
                      isAddressRow
                        ? 'grid gap-1 border-l-2 border-l-gold bg-ivory-soft py-4 pl-3 pr-2 sm:grid-cols-12 sm:gap-6'
                        : 'grid gap-1 py-4 sm:grid-cols-12 sm:gap-6'
                    }
                  >
                    <dt className="flex items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted sm:col-span-4">
                      {isAddressRow ? (
                        <MapPin
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 stroke-[1.75] text-gold-accessible"
                        />
                      ) : null}
                      <span>{row.label}</span>
                    </dt>
                    <dd
                      className={
                        isAddressRow
                          ? 'font-sans text-sm font-medium leading-relaxed text-charcoal sm:col-span-8'
                          : 'font-sans text-sm leading-relaxed text-charcoal sm:col-span-8'
                      }
                    >
                      {row.href ? (
                        <a
                          href={row.href}
                          className="inline-flex min-h-[44px] items-center break-all underline decoration-gold underline-offset-4 hover:text-gold-accessible sm:break-normal"
                        >
                          {row.value}
                        </a>
                      ) : (
                        row.value
                      )}
                    </dd>
                  </div>
                );
              })}
              <div className="grid gap-1 py-4 sm:grid-cols-12 sm:gap-6">
                <dt className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted sm:col-span-4">
                  {advocate.practiceAreasLabel}
                </dt>
                <dd className="sm:col-span-8">
                  <ul className="grid gap-x-6 gap-y-0 sm:grid-cols-2">
                    {displayedPracticeSlugs.map((areaSlug) => (
                      <li key={areaSlug}>
                        <Link
                          href={localizedPath(locale, `practice/${areaSlug}`)}
                          className="inline-flex min-h-[44px] items-center font-sans text-sm text-charcoal underline decoration-charcoal/30 underline-offset-4 transition-colors hover:text-gold-accessible hover:decoration-gold"
                        >
                          {practiceLabelMap.get(areaSlug) ?? areaSlug}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
          </div>

          <div>
            <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
              {isMr ? 'नेमलेले जिल्हे व शहरे / तालुके' : 'Covered Districts, Cities & Talukas'}
            </h2>
            <p className="mt-2 font-sans text-sm leading-relaxed text-muted">
              {member.practiceFocusNote}
            </p>
            <div className="mt-5 space-y-6">
              {coveredDistricts.map((district) => {
                const distLocs = coveredLocations.filter((l) => l.districtId === district.slug);
                return (
                  <div key={district.slug} className="border border-charcoal/14 bg-ivory-soft p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-serif text-xl font-medium text-charcoal">
                        <Link
                          href={district.hubHref}
                          className="inline-flex min-h-[44px] items-center gap-2 underline decoration-gold/70 underline-offset-4 hover:text-gold-accessible"
                        >
                          <span>
                            {district.name}, {district.stateName}
                          </span>
                          <ArrowRight
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 stroke-[1.75] text-gold-accessible"
                          />
                        </Link>
                      </h3>
                      <span className="font-sans text-xs text-muted">{district.regionLabel}</span>
                    </div>
                    <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                      {distLocs.map((loc) => {
                        const locServices = getServiceLocationEntriesForLocation(locale, loc.slug);
                        return (
                          <li
                            key={loc.slug}
                            className="border border-charcoal/12 bg-white p-3.5"
                          >
                            <Link
                              href={isMr ? loc.mrHref : loc.enHref}
                              className="flex min-h-[44px] items-center justify-between font-serif text-base font-medium text-charcoal transition-colors hover:text-gold-accessible"
                            >
                              <span>{isMr ? loc.nameMr : loc.name}</span>
                              <ArrowRight
                                aria-hidden="true"
                                className="h-3.5 w-3.5 shrink-0 stroke-[1.75] text-gold-accessible"
                              />
                            </Link>
                            {locServices.length > 0 ? (
                              <ul className="mt-2 flex flex-wrap gap-1.5 border-t border-charcoal/10 pt-2">
                                {locServices.map((svc) => (
                                  <li key={svc.key}>
                                    <Link
                                      href={svc.href}
                                      className="inline-flex min-h-[44px] items-center border border-charcoal/14 bg-white px-2.5 py-1 font-sans text-xs text-charcoal/85 transition-colors hover:border-gold hover:text-gold-accessible"
                                    >
                                      {svc.serviceTitle}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            ) : null}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>

          {(() => {
            const advocateId = member.id as ResponsibleAdvocateId;
            const selectiveGuides = getTopicLocationEntriesForAdvocate(locale, advocateId);
            const topicGuides = getLegalTopicsForAdvocate(locale, advocateId);
            if (selectiveGuides.length === 0 && topicGuides.length === 0) {
              return null;
            }
            return (
              <div className="border-t border-charcoal/14 pt-6">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h2 className="font-serif text-xl font-medium text-charcoal">
                    {isMr
                      ? 'संबंधित विधी माहिती व शहर मार्गदर्शक'
                      : 'Covered Legal Topics & Regional Guides'}
                  </h2>
                  <Link
                    href={localizedPath(locale, 'legal-resources')}
                    className="inline-flex min-h-[44px] items-center gap-1.5 font-sans text-xs font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                  >
                    <span>{isMr ? 'सर्व विधी संदर्भ' : 'All Legal Resources'}</span>
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 stroke-[1.75]" />
                  </Link>
                </div>
                {selectiveGuides.length > 0 ? (
                  <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                    {selectiveGuides.map((guide) => (
                      <li key={guide.key}>
                        <Link
                          href={guide.href}
                          className="flex min-h-[44px] items-center justify-between border border-charcoal/14 bg-ivory-soft px-3.5 py-2.5 font-sans text-xs font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                        >
                          <span>{guide.h1}</span>
                          <ArrowRight
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0 stroke-[1.75] text-gold-accessible"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {topicGuides.length > 0 ? (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {topicGuides.map((topic) => (
                      <li key={topic.slug}>
                        <Link
                          href={topic.href}
                          className="inline-flex min-h-[44px] items-center border border-charcoal/12 bg-white px-3 py-1.5 font-sans text-xs font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                        >
                          {topic.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            );
          })()}

          <div className="flex flex-wrap items-center gap-6">
            <LinkButton
              href={localizedPath(locale, 'practice')}
              variant="primary"
              className="group"
            >
              <span>{advocate.practiceLinkLabel}</span>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </LinkButton>
            <Link
              href={localizedPath(locale, 'contact')}
              className="group inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 transition-colors hover:text-gold-accessible"
            >
              <span>{advocate.contactLinkLabel}</span>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
            <Link
              href={localizedPath(locale, 'office')}
              className="group inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold/70 underline-offset-8 transition-colors hover:text-gold-accessible"
            >
              <span>{content.home.officeLinkLabel}</span>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
            <Link
              href={localizedPath(locale, 'advocates')}
              className="group inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-charcoal/30 underline-offset-8 transition-colors hover:decoration-charcoal"
            >
              <ArrowLeft
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 stroke-[1.75] transition-transform duration-200 group-hover:-translate-x-0.5"
              />
              <span>{content.team.backToTeamLabel}</span>
            </Link>
          </div>

          <AuthoritativeSources
            locale={locale}
            sources={getSourcesForCoreScope('advocates', locale)}
            includeReviewStamp
          />
        </div>
      </div>
    </Section>
  );
}
