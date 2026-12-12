import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SERVICE_MATRIX_UI } from '@/content/service-location/matrix-copy';
import { getVerifiedAdvocatesForCoverage } from '@/lib/advocate-directory';
import { getContactChannels } from '@/lib/contact-directory';
import { getSourcesForTopicLocation } from '@/lib/content-sources';
import { SITE_ENTITY } from '@/lib/site-entity';
import {
  getLegalTopicsForPractice,
  getTopicLocationEntriesForLocation,
} from '@/lib/legal-topics';
import type { ServiceLocationMatrixEntry } from '@/lib/service-location-matrix';
import type { SiteContent } from '@/lib/types';
import { localizedPath } from '@/lib/utils';
import { AdvocateCoverageCard } from '@/components/advocate/AdvocateCoverageCard';
import { LinkButton } from '@/components/common/Button';
import { NoticeCallout } from '@/components/common/SurfaceCard';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { LocationBreadcrumb } from '@/components/seo/LocationBreadcrumb';
import {
  LocationJsonLd,
  buildServiceLocationMatrixJsonLd,
} from '@/components/seo/LocationJsonLd';

interface ServiceLocationMatrixPageProps {
  siteContent: SiteContent;
  entry: ServiceLocationMatrixEntry;
  siblingServicesInLocation: ServiceLocationMatrixEntry[];
  siblingLocationsInDistrict: ServiceLocationMatrixEntry[];
}

export function ServiceLocationMatrixPage({
  siteContent,
  entry,
  siblingServicesInLocation,
  siblingLocationsInDistrict,
}: ServiceLocationMatrixPageProps) {
  const { locale, breadcrumbs, advocate, footer } = siteContent;
  const ui = SERVICE_MATRIX_UI[locale];
  const isMr = locale === 'mr';
  const homePath = localizedPath(locale);
  const practicePath = localizedPath(locale, 'practice');
  const channels = getContactChannels(locale);

  const responsibleAdvocates = getVerifiedAdvocatesForCoverage({
    locale,
    districtSlug: entry.districtSlug,
    locationSlug: entry.locationSlug,
    practiceAreaSlug: entry.serviceSlug,
  });

  const breadcrumbEntries = [
    { name: breadcrumbs.home, path: homePath },
    { name: breadcrumbs.practice, path: practicePath },
    { name: entry.serviceTitle, path: entry.serviceHref },
    { name: entry.locationDisplay, path: entry.href },
  ];

  return (
    <>
      <LocationJsonLd
        data={buildServiceLocationMatrixJsonLd({
          locale,
          entry,
          breadcrumbs: breadcrumbEntries,
        })}
      />

      <Section surface="ivory" spacing="hero">
        <LocationBreadcrumb
          ariaLabel={breadcrumbs.ariaLabel}
          items={[
            { label: breadcrumbs.home, href: homePath },
            { label: breadcrumbs.practice, href: practicePath },
            { label: entry.serviceTitle, href: entry.serviceHref },
            { label: entry.locationDisplay },
          ]}
        />
        <SectionHeading
          as="h1"
          eyebrow={entry.eyebrow}
          title={entry.h1}
          description={entry.subtitle}
        />
      </Section>

      <Section surface="white">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            <NoticeCallout as="div">
              <p className="font-sans text-xs font-medium uppercase tracking-[0.18em] text-gold-accessible">
                {entry.advocateName} · {entry.advocateDesignation}
              </p>
              <h2 className="mt-1 font-serif text-xl font-medium text-charcoal">
                {ui.officeCoordinationHeading}
              </h2>
              <p className="mt-2 font-sans text-xs leading-relaxed text-charcoal/85">
                {entry.officeRelationNote}
              </p>
              <p className="mt-2 font-sans text-[11px] font-medium text-muted">
                {isMr
                  ? SITE_ENTITY.editorialGovernance.reviewLabelMr
                  : SITE_ENTITY.editorialGovernance.reviewLabelEn}
              </p>
            </NoticeCallout>

            <article className="space-y-4">
              <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                {ui.overviewHeading}
              </h2>
              <div aria-hidden="true" className="h-px w-12 bg-gold/75" />
              <div className="max-w-[65ch] space-y-4 font-sans text-base leading-[1.72] text-charcoal/85">
                {entry.introParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </article>

            <article>
              <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                {entry.workHeading}
              </h2>
              <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
              <ul className="mt-5 space-y-3 border-l border-gold/55 pl-5 font-sans text-base leading-relaxed text-charcoal/85">
                {entry.workItems.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </article>

            <article>
              <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                {entry.forumHeading}
              </h2>
              <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
              <p className="mt-5 max-w-[65ch] font-sans text-base leading-[1.72] text-charcoal/85">
                {entry.forumParagraph}
              </p>
              <div className="mt-5 flex flex-wrap gap-6 border-t border-charcoal/12 pt-4">
                <Link
                  href={entry.locationHref}
                  className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
                >
                  <span>
                    {ui.locationPageLinkLabelPrefix} {entry.locationDisplay}
                  </span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
                <Link
                  href={entry.serviceHref}
                  className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
                >
                  <span>
                    {ui.serviceOverviewLinkLabelPrefix} {entry.serviceTitle}
                  </span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
                <Link
                  href={entry.districtHubHref}
                  className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-charcoal/30 underline-offset-8 hover:text-gold-accessible"
                >
                  <span>
                    {ui.districtHubLinkLabelPrefix} {entry.districtName}
                  </span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </div>
            </article>

            <article>
              <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                {entry.recordsHeading}
              </h2>
              <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
              <ul className="mt-5 space-y-3 border-l border-charcoal/20 pl-5 font-sans text-base leading-relaxed text-charcoal/85">
                {entry.recordsItems.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
              <p className="mt-4 max-w-[65ch] font-sans text-sm leading-relaxed text-muted">
                {entry.recordsNote}
              </p>
            </article>

            {entry.practicalConsiderations.length > 0 ? (
              <article>
                <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                  {entry.practicalConsiderationsHeading}
                </h2>
                <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
                <ul className="mt-5 space-y-3 border-l border-gold/55 pl-5 font-sans text-base leading-relaxed text-charcoal/85">
                  {entry.practicalConsiderations.map((note, idx) => (
                    <li key={idx}>{note}</li>
                  ))}
                </ul>
              </article>
            ) : null}

            <article className="border-t border-charcoal/14 pt-8">
              <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                {entry.advocateRoleHeading}
              </h2>
              <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
              <p className="mt-4 max-w-[65ch] font-sans text-base leading-[1.72] text-charcoal/85">
                {entry.advocateRoleParagraph}
              </p>
              <div className="mt-4">
                <Link
                  href={entry.advocateHref}
                  className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
                >
                  <span>{entry.advocateName}</span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </div>
            </article>

            {entry.faqs.length > 0 ? (
              <article className="border-t border-charcoal/14 pt-8">
                <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                  {ui.faqsHeading}
                </h2>
                <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
                <div className="mt-5 divide-y divide-charcoal/12 border-y border-charcoal/12">
                  {entry.faqs.map((faq) => (
                    <div key={faq.question} className="py-4">
                      <h3 className="font-serif text-lg font-medium text-charcoal">
                        {faq.question}
                      </h3>
                      <p className="mt-2 max-w-[65ch] font-sans text-sm leading-relaxed text-charcoal/85">
                        {faq.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            ) : null}

            <article className="border-t border-charcoal/14 pt-8">
              <h2 className="font-serif text-2xl font-medium text-charcoal">
                {ui.officialCorrespondenceHeading}
              </h2>
              <p className="mt-3 max-w-[65ch] font-sans text-sm leading-relaxed text-muted">
                {ui.officialCorrespondenceBody}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-6">
                <LinkButton href={channels.contactFormHref} variant="primary">
                  {ui.writtenEnquiryLabel}
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </LinkButton>
                <Link
                  href={channels.officeHref}
                  className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
                >
                  {ui.officeParticularsLabel}
                </Link>
              </div>
            </article>
          </div>

          <aside className="space-y-8 lg:col-span-4">
            {responsibleAdvocates.length > 0 ? (
              <section aria-labelledby="matrix-advocate-heading">
                <h2 id="matrix-advocate-heading" className="sr-only">
                  {entry.advocateRoleHeading}
                </h2>
                {responsibleAdvocates.map((advProfile) => (
                  <AdvocateCoverageCard
                    key={advProfile.advocateId}
                    advocate={advProfile}
                    districtName={`${entry.locationDisplay}, ${entry.districtName}`}
                    enrolmentLabel={advocate.enrolmentNumberLabel}
                    languagesLabel={advocate.languagesLabel}
                    profileLinkLabel={siteContent.home.advocateLinkLabel}
                  />
                ))}
              </section>
            ) : null}

            {siblingServicesInLocation.length > 0 ? (
              <div className="border-t border-charcoal/14 pt-6">
                <h2 className="font-serif text-xl font-medium text-charcoal">
                  {ui.otherServicesInLocationHeading} {entry.locationDisplay}
                </h2>
                <ul className="mt-4 divide-y divide-charcoal/12 border-y border-charcoal/12">
                  {siblingServicesInLocation.map((peer) => (
                    <li key={peer.key}>
                      <Link
                        href={peer.href}
                        className="group flex min-h-[44px] items-center justify-between gap-2 py-2.5 font-sans text-sm font-medium text-charcoal hover:text-gold-accessible"
                      >
                        <span>{peer.serviceTitle}</span>
                        <ArrowRight
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 text-gold-accessible transition-transform group-hover:translate-x-0.5"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {siblingLocationsInDistrict.length > 0 ? (
              <div className="border-t border-charcoal/14 pt-6">
                <h2 className="font-serif text-xl font-medium text-charcoal">
                  {isMr
                    ? `${entry.districtName} जिल्ह्यातील इतर ठिकाणे`
                    : `Nearby Locations in ${entry.districtName}`}
                </h2>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {siblingLocationsInDistrict.slice(0, 6).map((peerLoc) => (
                    <li key={peerLoc.key}>
                      <Link
                        href={peerLoc.href}
                        className="inline-flex min-h-[44px] items-center border border-charcoal/14 bg-ivory-soft px-3 py-2 font-sans text-xs font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                      >
                        {peerLoc.locationDisplay}
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex flex-wrap gap-4 pt-1">
                  <Link
                    href={entry.districtHubHref}
                    className="inline-flex min-h-[44px] items-center gap-1 font-sans text-xs font-medium text-charcoal underline decoration-gold/70 underline-offset-4 hover:text-gold-accessible"
                  >
                    <span>
                      {ui.districtHubLinkLabelPrefix} {entry.districtName}
                    </span>
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={localizedPath(locale, 'areas')}
                    className="inline-flex min-h-[44px] items-center gap-1 font-sans text-xs font-medium text-muted underline decoration-charcoal/25 underline-offset-4 hover:text-gold-accessible"
                  >
                    <span>{ui.allAreasServedLabel}</span>
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ) : null}

            {entry.practiceDistrictGuide ? (
              <div className="border-t border-charcoal/14 pt-6">
                <h2 className="font-serif text-xl font-medium text-charcoal">
                  {ui.relatedDistrictGuideHeading}
                </h2>
                <Link
                  href={entry.practiceDistrictGuide.href}
                  className="mt-2 inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                >
                  <span>
                    {entry.practiceDistrictGuide.copy?.h1 ??
                      entry.practiceDistrictGuide.practiceAreaTitle}
                  </span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </div>
            ) : null}

            {(() => {
              const serviceTopics = getLegalTopicsForPractice(locale, entry.serviceSlug);
              const localSelectiveGuides = getTopicLocationEntriesForLocation(
                locale,
                entry.locationSlug
              );
              if (serviceTopics.length === 0 && localSelectiveGuides.length === 0) {
                return null;
              }
              return (
                <div className="border-t border-charcoal/14 pt-6">
                  <h2 className="font-serif text-xl font-medium text-charcoal">
                    {isMr
                      ? `${entry.serviceTitle} — संबंधित विधी माहिती`
                      : `Related Legal Resources`}
                  </h2>
                  <ul className="mt-4 divide-y divide-charcoal/12 border-y border-charcoal/12">
                    {localSelectiveGuides.map((guide) => (
                      <li key={guide.key}>
                        <Link
                          href={guide.href}
                          className="group flex min-h-[44px] items-center justify-between gap-2 py-2.5 font-sans text-sm font-medium text-charcoal hover:text-gold-accessible"
                        >
                          <span>{guide.h1}</span>
                          <ArrowRight
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 text-gold-accessible"
                          />
                        </Link>
                      </li>
                    ))}
                    {serviceTopics.map((topic) => (
                      <li key={topic.slug}>
                        <Link
                          href={topic.href}
                          className="group flex min-h-[44px] items-center justify-between gap-2 py-2.5 font-sans text-sm font-medium text-charcoal hover:text-gold-accessible"
                        >
                          <span>{topic.title}</span>
                          <ArrowRight
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 text-gold-accessible"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={localizedPath(locale, 'legal-resources')}
                    className="mt-3 inline-flex min-h-[44px] items-center gap-1 font-sans text-xs font-medium text-muted underline decoration-charcoal/25 underline-offset-4 hover:text-gold-accessible"
                  >
                    <span>{isMr ? 'सर्व विधी माहिती विषय' : 'All Legal Resources'}</span>
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </Link>
                </div>
              );
            })()}

            <div className="border-t border-charcoal/14 pt-6">
              <h2 className="font-serif text-lg font-medium text-charcoal">
                {isMr ? 'अधिकृत न्यायालय व कायदा पोर्टल' : 'Official Court & Statutory Portals'}
              </h2>
              <ul className="mt-3 space-y-1.5">
                {getSourcesForTopicLocation(entry.districtSlug, entry.serviceSlug, locale)
                  .slice(0, 4)
                  .map((src) => (
                    <li key={src.id}>
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center font-sans text-xs font-medium text-charcoal underline decoration-gold/70 underline-offset-4 hover:text-gold-accessible"
                      >
                        {src.publisher}
                      </a>
                    </li>
                  ))}
              </ul>
            </div>

            <div className="border-l-2 border-gold py-1 pl-4">
              <p className="font-sans text-xs leading-relaxed text-muted">
                {ui.disclaimerNote}
              </p>
              <div className="mt-3 flex flex-col gap-1">
                <Link
                  href={localizedPath(locale, 'declaration')}
                  className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-charcoal/30 underline-offset-4 hover:text-charcoal"
                >
                  {footer.declarationLinkLabel}
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
