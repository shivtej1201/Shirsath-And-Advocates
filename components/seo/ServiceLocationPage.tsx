import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Locale } from '@/lib/constants';
import type { ServiceLocation, ServiceLocationUiCopy } from '@/lib/location-directory';
import type { SiteContent } from '@/lib/types';
import { localizedPath } from '@/lib/utils';
import { LinkButton } from '@/components/common/Button';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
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
  const areasPath = localizedPath(locale, 'areas-served');
  const districtPath = localizedPath(locale, `areas-served/${location.districtId}`);
  const locationPath = isMr ? location.mrHref : location.enHref;
  const locationName = isMr ? location.nameMr : location.name;
  const districtName = location.districtName[locale];
  const stateName = isMr ? location.stateMr : location.state;
  const subregionLabel = location.subregionLabel[locale];

  const pageHeadline = isMr
    ? `${locationName}, ${stateName} — नियोजित विधी सेवा आराखडा`
    : `${ui.titlePrefix} ${locationName}, ${stateName}`;

  const breadcrumbs = [
    { name: siteContent.breadcrumbs.home, path: homePath },
    { name: areasServedLabel, path: areasPath },
    { name: districtName, path: districtPath },
    { name: locationName, path: locationPath },
  ];

  const isPending = !location.indexable || !location.activeServiceClaim;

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
          eyebrow={`${
            isPending ? ui.statusBadgePending : ui.statusBadgeVerified
          } · ${districtName} · ${subregionLabel}`}
          title={pageHeadline}
          description={location.description[locale]}
        />
      </Section>

      <Section surface="white">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            {isPending ? (
              <div className="border-l-2 border-gold bg-ivory/60 p-5">
                <p className="font-sans text-xs font-medium tracking-[0.18em] uppercase text-gold-accessible">
                  {ui.statusBadgePending}
                </p>
                <h2 className="mt-1 font-serif text-2xl font-medium text-charcoal">
                  {ui.bannerHeadingPending}
                </h2>
                <p className="mt-2 font-sans text-sm leading-relaxed text-charcoal/85">
                  {ui.bannerBodyPending}
                </p>
                <p className="mt-2 font-sans text-xs leading-relaxed text-muted">
                  {location.verificationNote[locale]}
                </p>
              </div>
            ) : null}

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
            </article>

            <article>
              <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                {ui.practiceAreasHeading}
              </h2>
              <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
              <p className="mt-3 max-w-[65ch] font-sans text-sm leading-relaxed text-muted">
                {ui.practiceAreasDescription}
              </p>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {siteContent.practice.areas.map((area) => (
                  <li key={area.slug}>
                    <Link
                      href={localizedPath(locale, `practice/${area.slug}`)}
                      className="group flex min-h-[44px] items-center justify-between border border-charcoal/14 px-4 py-3 font-sans text-sm font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                    >
                      <span>{area.title}</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-gold-accessible transition-transform group-hover:translate-x-0.5"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </article>

            <article>
              <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                {ui.practiceMatrixHeading}
              </h2>
              <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
              <p className="mt-3 max-w-[65ch] font-sans text-sm leading-relaxed text-muted">
                {ui.practiceMatrixDescription}
              </p>
              <ul className="mt-4 divide-y divide-charcoal/12 border-y border-charcoal/12">
                {siteContent.practice.areas.map((area) => (
                  <li
                    key={area.slug}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 font-sans text-sm"
                  >
                    <Link
                      href={localizedPath(locale, `practice/${area.slug}`)}
                      className="font-medium text-charcoal underline decoration-gold/60 underline-offset-4 hover:text-gold-accessible"
                    >
                      {locationName} × {area.title}
                    </Link>
                    <span className="text-xs text-muted">
                      {isPending ? ui.statusBadgePending : ui.statusBadgeVerified}
                    </span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="border-t border-charcoal/14 pt-8">
              <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                {ui.teamFrameworkHeading}
              </h2>
              <p className="mt-3 max-w-[65ch] font-sans text-sm leading-relaxed text-muted">
                {ui.teamFrameworkBodyPending}
              </p>
              <div className="mt-4">
                <Link
                  href={localizedPath(locale, 'advocates')}
                  className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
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
                          <span className="text-[11px] text-muted">
                            {peer.indexable ? ui.statusBadgeVerified : ui.statusBadgePending}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </article>
            ) : null}
          </div>

          <aside className="space-y-8 lg:col-span-4">
            <section
              aria-labelledby="location-coverage-status-heading"
              className="border-t-2 border-charcoal bg-ivory/60 p-6"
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
                      : ui.statusBadgeVerified}
                  </dd>
                </div>
                <div className="py-2.5">
                  <dt className="font-medium uppercase tracking-[0.14em] text-muted">
                    {ui.coverageStatusLabels.indexationStatus}
                  </dt>
                  <dd className="mt-1 text-muted">{ui.coverageStatusValues.noindexValue}</dd>
                </div>
                <div className="py-2.5">
                  <dt className="font-medium uppercase tracking-[0.14em] text-muted">
                    {ui.coverageStatusLabels.sitemapInclusion}
                  </dt>
                  <dd className="mt-1 text-muted">
                    {ui.coverageStatusValues.sitemapExcludedValue}
                  </dd>
                </div>
                <div className="py-2.5">
                  <dt className="font-medium uppercase tracking-[0.14em] text-muted">
                    {ui.coverageStatusLabels.branchOfficeStatus}
                  </dt>
                  <dd className="mt-1 text-muted">{ui.coverageStatusValues.noBranchValue}</dd>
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
