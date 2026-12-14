import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getVerifiedAdvocatesForCoverage } from '@/lib/advocate-directory';
import { getContactChannels } from '@/lib/contact-directory';
import { getSourcesForDistrict } from '@/lib/content-sources';
import { SITE_CONFIG, isDistrictMatrixPracticeSlug, type Locale } from '@/lib/constants';
import type { ServiceLocation, ServiceLocationUiCopy } from '@/lib/location-directory';
import { getPracticeLocationLinksForDistrict } from '@/lib/practice-directory';
import {
  getLegalTopicsForLocation,
  getTopicLocationEntriesForLocation,
} from '@/lib/legal-topics';
import { getServiceLocationEntriesForLocation } from '@/lib/service-location-matrix';
import { SITE_ENTITY } from '@/lib/site-entity';
import type { SiteContent } from '@/lib/types';
import { localizedPath } from '@/lib/utils';
import { AdvocateCoverageCard } from '@/components/advocate/AdvocateCoverageCard';
import { LinkButton } from '@/components/common/Button';
import { NoticeCallout } from '@/components/common/SurfaceCard';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { AuthoritativeSources } from '@/components/seo/EntitySummaryAndSources';
import { LocationBreadcrumb } from '@/components/seo/LocationBreadcrumb';
import {
  LocationJsonLd,
  buildServiceLocationJsonLd,
} from '@/components/seo/LocationJsonLd';

interface ServiceLocationPageProps {
  locale: Locale;
  siteContent: SiteContent;
  location: ServiceLocation;
  ui: ServiceLocationUiCopy;
  relatedLocations: ServiceLocation[];
  areasServedLabel: string;
}

export function ServiceLocationPage({
  locale,
  siteContent,
  location,
  ui,
  relatedLocations,
  areasServedLabel,
}: ServiceLocationPageProps) {
  const isMr = locale === 'mr';
  const homePath = localizedPath(locale);
  const areasPath = localizedPath(locale, 'areas');
  const districtPath = localizedPath(locale, `areas-served/${location.districtId}`);
  const locationPath = isMr ? location.mrHref : location.enHref;
  const locationName = isMr ? location.nameMr : location.name;
  const districtName = location.districtName[locale];
  const stateName = isMr ? location.stateMr : location.state;
  const subregionLabel = location.subregionLabel[locale];

  const isPending =
    !location.isIndexable ||
    location.indexationState !== 'INDEXABLE' ||
    !location.verified ||
    !location.approvedForIndexing;

  const responsibleAdvocates = getVerifiedAdvocatesForCoverage({
    locale,
    districtSlug: location.districtId,
    locationSlug: location.slug,
  });
  const districtPracticeLinks = getPracticeLocationLinksForDistrict(locale, location.districtId);
  const channels = getContactChannels(locale);

  const pageHeadline = isPending
    ? isMr
      ? `${locationName}, ${stateName} — विधी सेवा संदर्भ`
      : `${locationName}, ${stateName} — Jurisdiction Reference`
    : isMr
      ? `${locationName}, ${stateName} — विधी सेवा व कायदेशीर मार्गदर्शन`
      : `${ui.titlePrefix} ${locationName}, ${stateName}`;

  const breadcrumbs = [
    { name: siteContent.breadcrumbs.home, path: homePath },
    { name: areasServedLabel, path: areasPath },
    { name: districtName, path: districtPath },
    { name: locationName, path: locationPath },
  ];

  const locationFaqs = location.faqs[locale];
  const isMainOfficeLocation = location.districtId === 'dhule' && location.slug === 'sakri';
  const officeAddressDisplay = isMr ? SITE_CONFIG.officeAddressMr : SITE_CONFIG.officeAddress;

  return (
    <>
      <LocationJsonLd
        data={buildServiceLocationJsonLd({
          locale,
          location,
          breadcrumbs,
        })}
      />

      <Section surface="ivory" spacing="hero">
        <LocationBreadcrumb
          ariaLabel={siteContent.breadcrumbs.ariaLabel}
          items={[
            { label: siteContent.breadcrumbs.home, href: homePath },
            { label: areasServedLabel, href: areasPath },
            { label: districtName, href: districtPath },
            { label: locationName },
          ]}
        />
        <SectionHeading
          as="h1"
          eyebrow={
            isPending
              ? `${ui.statusBadgePending} · ${districtName} · ${subregionLabel}`
              : `${districtName} · ${subregionLabel}`
          }
          title={pageHeadline}
          description={location.description[locale]}
        />
      </Section>

      <Section surface="white">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            <NoticeCallout as="div">
              <p className="font-sans text-xs font-medium uppercase tracking-[0.18em] text-gold-accessible">
                {isPending ? ui.statusBadgePending : ui.statusBadgeVerified}
              </p>
              <h2 className="mt-1 font-serif text-2xl font-medium text-charcoal">
                {isPending ? ui.bannerHeadingPending : ui.bannerHeadingVerified}
              </h2>
              <p className="mt-2 font-sans text-sm leading-relaxed text-charcoal/85">
                {isPending ? ui.bannerBodyPending : ui.bannerBodyVerified}
              </p>
              <p className="mt-2 font-sans text-xs leading-relaxed text-muted">
                {location.verificationNote[locale]}
              </p>
            </NoticeCallout>

            <article className="space-y-4">
              <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                {ui.introHeading}
              </h2>
              <div aria-hidden="true" className="h-px w-12 bg-gold/75" />
              <p className="max-w-[65ch] font-sans text-base leading-[1.72] text-charcoal/85">
                {location.districtRelationshipNote[locale]}
              </p>
              <p className="max-w-[65ch] font-sans text-base leading-[1.72] text-charcoal/85">
                {location.planningContext[locale]}
              </p>
              <h3 className="pt-2 font-serif text-xl font-medium text-charcoal">
                {ui.serviceExplanationHeading}
              </h3>
              <p className="max-w-[65ch] font-sans text-base leading-[1.72] text-charcoal/85">
                {location.serviceExplanation[locale]}
              </p>
            </article>

            <article>
              <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                {isPending ? ui.practiceAreasHeading : ui.practiceAreasHeadingVerified}
              </h2>
              <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
              <p className="mt-3 max-w-[65ch] font-sans text-sm leading-relaxed text-muted">
                {isPending ? ui.practiceAreasDescription : ui.practiceAreasDescriptionVerified}
              </p>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {(() => {
                  const matrixEntriesByService = new Map(
                    getServiceLocationEntriesForLocation(locale, location.slug).map((entry) => [
                      entry.serviceSlug,
                      entry,
                    ])
                  );
                  return siteContent.practice.areas
                    .filter((area) => isDistrictMatrixPracticeSlug(area.slug))
                    .map((area) => {
                      const locServiceEntry = matrixEntriesByService.get(area.slug);
                      return (
                    <li
                      key={area.slug}
                      className="flex flex-col justify-between border border-charcoal/14 bg-white px-4 py-3"
                    >
                      <Link
                        href={
                          locServiceEntry
                            ? locServiceEntry.href
                            : localizedPath(locale, `practice/${area.slug}`)
                        }
                        className="group flex min-h-[44px] items-center justify-between font-sans text-sm font-medium text-charcoal transition-colors hover:text-gold-accessible"
                      >
                        <span>
                          {area.title} — {isMr ? location.nameMr : location.name}
                        </span>
                        <ArrowRight
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 text-gold-accessible transition-transform group-hover:translate-x-0.5"
                        />
                      </Link>
                      <Link
                        href={localizedPath(locale, `practice/${area.slug}`)}
                        className="inline-flex min-h-[44px] items-center font-sans text-xs text-muted underline decoration-charcoal/25 underline-offset-4 transition-colors hover:text-gold-accessible"
                      >
                        {isMr ? `${area.title} — मुख्य विषय पृष्ठ` : `${area.title} overview`}
                      </Link>
                    </li>
                  );
                });
                })()}
              </ul>
              <div className="mt-4 flex flex-wrap gap-3 border-t border-charcoal/12 pt-4">
                <Link
                  href={localizedPath(locale, 'practice/legal-consultation')}
                  className="inline-flex min-h-[44px] items-center gap-1.5 font-sans text-xs font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                >
                  <span>
                    {isMr
                      ? 'कायदेशीर सल्ला व विधी अभिप्राय (कागदपत्र तपासणी)'
                      : 'Legal Consultation & Opinions (Document Examination)'}
                  </span>
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-gold-accessible" />
                </Link>
                {(location.districtId === 'dhule' || location.districtId === 'nandurbar') ? (
                  <Link
                    href={localizedPath(locale, 'practice/high-court-matters')}
                    className="inline-flex min-h-[44px] items-center gap-1.5 font-sans text-xs font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                  >
                    <span>
                      {isMr
                        ? 'उच्च न्यायालयीन कामकाज (मुंबई उच्च न्यायालय, औरंगाबाद खंडपीठ)'
                        : 'High Court Matters (Bombay High Court, Bench at Aurangabad)'}
                    </span>
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-gold-accessible" />
                  </Link>
                ) : null}
              </div>
              {districtPracticeLinks.length > 0 ? (
                <div className="mt-6 border-t border-charcoal/12 pt-5">
                  <p className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted">
                    {isMr
                      ? `${districtName} जिल्हा विषय पृष्ठे`
                      : `${districtName} District Practice Pages`}
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-3">
                    {districtPracticeLinks.map((pl) => (
                      <li key={pl.slug}>
                        <Link
                          href={pl.href}
                          className="inline-flex min-h-[44px] items-center gap-1.5 border border-charcoal/14 bg-ivory-soft px-3.5 py-2 font-sans text-xs font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                        >
                          <span>{pl.copy?.h1 ?? pl.practiceAreaTitle}</span>
                          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-gold-accessible" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </article>

            {(() => {
              const localTopicGuides = getTopicLocationEntriesForLocation(locale, location.slug);
              const domainTopics = getLegalTopicsForLocation(locale, location.slug, 6);
              if (localTopicGuides.length === 0 && domainTopics.length === 0) {
                return null;
              }
              return (
                <article className="border-t border-charcoal/14 pt-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-4">
                    <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                      {isMr
                        ? `${locationName} — संबंधित विधी माहिती व विषय`
                        : `Relevant Legal Guides for ${locationName}`}
                    </h2>
                    <Link
                      href={localizedPath(locale, 'legal-resources')}
                      className="inline-flex min-h-[44px] items-center gap-1.5 font-sans text-xs font-medium uppercase tracking-[0.14em] text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                    >
                      <span>{isMr ? 'सर्व विधी संदर्भ' : 'All Legal Resources'}</span>
                      <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  {localTopicGuides.length > 0 ? (
                    <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                      {localTopicGuides.map((guide) => (
                        <li key={guide.key}>
                          <Link
                            href={guide.href}
                            className="flex min-h-[44px] items-center justify-between border border-gold/45 bg-ivory-soft px-4 py-3 font-sans text-sm font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                          >
                            <span>{guide.h1}</span>
                            <ArrowRight
                              aria-hidden="true"
                              className="h-4 w-4 shrink-0 text-gold-accessible"
                            />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {domainTopics.length > 0 ? (
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {domainTopics.map((topic) => (
                        <li key={topic.slug}>
                          <Link
                            href={topic.href}
                            className="inline-flex min-h-[44px] items-center border border-charcoal/14 bg-white px-3.5 py-2 font-sans text-xs font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                          >
                            {topic.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </article>
              );
            })()}

            {locationFaqs.length > 0 ? (
              <article className="border-t border-charcoal/14 pt-8">
                <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                  {ui.faqsHeading}
                </h2>
                <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
                <div className="mt-5 divide-y divide-charcoal/12 border-y border-charcoal/12">
                  {locationFaqs.map((faq) => (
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

            <AuthoritativeSources
              locale={locale}
              sources={getSourcesForDistrict(location.districtId, locale)}
            />

            <article className="border-t border-charcoal/14 pt-8">
              <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                {ui.teamFrameworkHeading}
              </h2>
              <p className="mt-3 max-w-[65ch] font-sans text-sm leading-relaxed text-muted">
                {isPending ? ui.teamFrameworkBodyPending : ui.teamFrameworkBodyVerified}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-6">
                {responsibleAdvocates[0] ? (
                  <Link
                    href={responsibleAdvocates[0].profileHref}
                    className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
                  >
                    <span>{responsibleAdvocates[0].name}</span>
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                ) : null}
                <Link
                  href={localizedPath(locale, 'advocates')}
                  className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-charcoal/30 underline-offset-8 hover:text-gold-accessible"
                >
                  <span>{ui.teamDirectoryLinkLabel}</span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </div>
            </article>

            {relatedLocations.length > 0 ? (
              <article className="border-t border-charcoal/14 pt-8">
                <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                  {ui.relatedLocationsHeading}
                </h2>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                  {relatedLocations.map((peer) => {
                    const peerHref = isMr ? peer.mrHref : peer.enHref;
                    const peerLabel = isMr ? peer.nameMr : peer.name;
                    return (
                      <li key={peer.slug}>
                        <Link
                          href={peerHref}
                          className="flex min-h-[44px] items-center justify-between border border-charcoal/12 px-3.5 py-2 font-sans text-sm text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                        >
                          <span>{peerLabel}</span>
                          <ArrowRight
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0 text-gold-accessible"
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </article>
            ) : null}
          </div>

          <aside className="space-y-8 lg:col-span-4">
            {responsibleAdvocates.length > 0 ? (
              <section aria-labelledby="location-advocate-heading">
                <h2 id="location-advocate-heading" className="sr-only">
                  {siteContent.advocate.eyebrow}
                </h2>
                {responsibleAdvocates.map((advProfile) => (
                  <AdvocateCoverageCard
                    key={advProfile.advocateId}
                    advocate={advProfile}
                    districtName={`${locationName}, ${districtName}`}
                    enrolmentLabel={siteContent.advocate.enrolmentNumberLabel}
                    languagesLabel={siteContent.advocate.languagesLabel}
                    profileLinkLabel={siteContent.home.advocateLinkLabel}
                  />
                ))}
              </section>
            ) : null}

            <section
              aria-labelledby="location-coverage-status-heading"
              className="border-t-2 border-charcoal bg-ivory-soft p-6"
            >
              <h2
                id="location-coverage-status-heading"
                className="font-serif text-xl font-medium text-charcoal"
              >
                {ui.coverageStatusHeading}
              </h2>
              <dl className="mt-4 divide-y divide-charcoal/12 border-y border-charcoal/12 text-xs">
                <div className="py-2.5">
                  <dt className="font-medium uppercase tracking-[0.14em] text-muted">
                    {ui.coverageStatusLabels.district}
                  </dt>
                  <dd className="mt-1 font-medium text-charcoal">
                    {districtName}, {stateName}
                  </dd>
                </div>
                <div className="py-2.5">
                  <dt className="font-medium uppercase tracking-[0.14em] text-muted">
                    {ui.coverageStatusLabels.location}
                  </dt>
                  <dd className="mt-1 font-medium text-charcoal">{locationName}</dd>
                </div>
                <div className="py-2.5">
                  <dt className="font-medium uppercase tracking-[0.14em] text-muted">
                    {ui.coverageStatusLabels.subregion}
                  </dt>
                  <dd className="mt-1 text-charcoal">{subregionLabel}</dd>
                </div>
                <div className="py-2.5">
                  <dt className="font-medium uppercase tracking-[0.14em] text-muted">
                    {ui.coverageStatusLabels.verificationStatus}
                  </dt>
                  <dd className="mt-1 font-medium text-charcoal">
                    {isPending
                      ? ui.coverageStatusValues.pendingStatus
                      : ui.coverageStatusValues.verifiedStatus}
                  </dd>
                </div>
                <div className="py-2.5">
                  <dt className="font-medium uppercase tracking-[0.14em] text-muted">
                    {ui.coverageStatusLabels.indexationStatus}
                  </dt>
                  <dd className="mt-1 text-charcoal">
                    {channels.phoneHref ? (
                      <a
                        href={channels.phoneHref}
                        className="inline-flex min-h-[44px] items-center underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                      >
                        {ui.coverageStatusValues.indexableValue}
                      </a>
                    ) : (
                      ui.coverageStatusValues.indexableValue
                    )}
                  </dd>
                </div>
                <div className="py-2.5">
                  <dt className="font-medium uppercase tracking-[0.14em] text-muted">
                    {ui.coverageStatusLabels.sitemapInclusion}
                  </dt>
                  <dd className="mt-1 text-charcoal">
                    {ui.coverageStatusValues.sitemapIncludedValue}
                  </dd>
                </div>
                <div className="py-2.5">
                  <dt className="font-medium uppercase tracking-[0.14em] text-muted">
                    {ui.coverageStatusLabels.branchOfficeStatus}
                  </dt>
                  <dd className="mt-1 text-muted">
                    {isMainOfficeLocation
                      ? isMr
                        ? `मुख्य कार्यालय ठिकाण: ${officeAddressDisplay}`
                        : `Office Situated Here: ${officeAddressDisplay}`
                      : ui.coverageStatusValues.noBranchValue}
                  </dd>
                </div>
              </dl>
            </section>

            <section
              aria-labelledby="location-disclaimer-heading"
              className="border border-charcoal/14 bg-white p-6"
            >
              <h2
                id="location-disclaimer-heading"
                className="font-serif text-lg font-medium text-charcoal"
              >
                {ui.disclaimerHeading}
              </h2>
              <p className="mt-2 font-sans text-xs leading-relaxed text-muted">
                {siteContent.footer.disclaimerNote}
              </p>
              <p className="mt-2 font-sans text-[11px] font-medium text-charcoal/80">
                {isMr
                  ? SITE_ENTITY.editorialGovernance.reviewLabelMr
                  : SITE_ENTITY.editorialGovernance.reviewLabelEn}
              </p>
              <div className="mt-3">
                <Link
                  href={localizedPath(locale, 'declaration')}
                  className="inline-flex min-h-[44px] items-center font-sans text-xs font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                >
                  {siteContent.footer.declarationLinkLabel}
                </Link>
              </div>
            </section>

            <div className="flex flex-col gap-3 border-t border-charcoal/14 pt-6">
              <LinkButton href={localizedPath(locale, 'contact')} variant="primary">
                <span>{ui.contactEnquiryLinkLabel}</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </LinkButton>
              <LinkButton href={districtPath} variant="secondary">
                <span>
                  {ui.parentDistrictLinkLabelPrefix} {districtName}
                </span>
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </LinkButton>
              <Link
                href={localizedPath(locale, 'office')}
                className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
              >
                {ui.officeInfoLinkLabel}
              </Link>
              <Link
                href={areasPath}
                className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-charcoal/30 underline-offset-4 hover:decoration-charcoal"
              >
                {ui.allAreasServedLabel}
              </Link>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
