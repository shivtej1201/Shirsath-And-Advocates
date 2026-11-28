import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import { LOCALES } from '@/lib/constants';
import { buildNotFoundMetadata, buildPageMetadata } from '@/lib/seo';
import { getVerifiedAdvocatesForCoverage } from '@/lib/advocate-directory';
import {
  getAllDistrictSlugs,
  getAllDistricts,
  getAreasServedCopy,
  getDistrictBySlug,
  getServiceLocationsByDistrict,
} from '@/lib/location-directory';
import { getPracticeLocationLinksForDistrict } from '@/lib/practice-directory';
import { isValidLocale, localizedPath } from '@/lib/utils';
import { AdvocateCoverageCard } from '@/components/advocate/AdvocateCoverageCard';
import { LinkButton } from '@/components/common/Button';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { LocationBreadcrumb } from '@/components/seo/LocationBreadcrumb';
import {
  LocationJsonLd,
  buildAreasServedDistrictJsonLd,
} from '@/components/seo/LocationJsonLd';

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap((locale) =>
    getAllDistrictSlugs().map((district) => ({ locale, district }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; district: string }>;
}): Promise<Metadata> {
  const { locale, district } = await params;
  if (!isValidLocale(locale)) {
    return buildNotFoundMetadata('en');
  }
  const resolved = getDistrictBySlug(locale, district);
  if (!resolved) {
    return buildNotFoundMetadata(locale);
  }

  return buildPageMetadata({
    locale,
    subpath: `areas-served/${resolved.slug}`,
    title: resolved.seoTitle,
    description: resolved.seoDescription,
    noIndex: !resolved.isIndexable,
  });
}

export default async function DistrictHubPage({
  params,
}: {
  params: Promise<{ locale: string; district: string }>;
}) {
  const { locale, district: districtParam } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const district = getDistrictBySlug(locale, districtParam);
  if (!district) {
    notFound();
  }

  const isMr = locale === 'mr';
  const content = getContent(locale);
  const copy = getAreasServedCopy(locale);
  const allDistricts = getAllDistricts(locale);
  const relatedDistricts = allDistricts.filter((d) => d.slug !== district.slug);
  const verifiedAdvocates = getVerifiedAdvocatesForCoverage({
    locale,
    districtSlug: district.slug,
  });
  const practiceLocationLinks = getPracticeLocationLinksForDistrict(locale, district.slug);
  const districtServiceLocations = new Map(
    getServiceLocationsByDistrict(district.slug).map((loc) => [loc.slug, loc])
  );

  const homePath = localizedPath(locale);
  const areasPath = localizedPath(locale, 'areas-served');
  const breadcrumbEntries = [
    { name: content.breadcrumbs.home, path: homePath },
    { name: copy.breadcrumbLabel, path: areasPath },
    { name: district.name, path: district.hubHref },
  ];

  return (
    <>
      <LocationJsonLd
        data={buildAreasServedDistrictJsonLd({
          locale,
          district,
          breadcrumbs: breadcrumbEntries,
        })}
      />

      <Section surface="ivory" spacing="hero">
        <LocationBreadcrumb
          ariaLabel={content.breadcrumbs.ariaLabel}
          items={[
            { label: content.breadcrumbs.home, href: homePath },
            { label: copy.breadcrumbLabel, href: areasPath },
            { label: district.name },
          ]}
        />
        <SectionHeading
          as="h1"
          eyebrow={`${district.isIndexable ? copy.activeStatusLabel : copy.plannedStatusLabel} · ${district.regionLabel}`}
          title={district.headline}
          description={district.summary}
        />
      </Section>

      <Section surface="white">
        {!district.isIndexable ? (
          <div className="max-w-3xl space-y-8">
            <div className="border-l-2 border-gold py-1 pl-5">
              <h2 className="font-serif text-2xl font-medium text-charcoal">
                {copy.pendingDistrictBannerHeading}
              </h2>
              <p className="mt-2 font-sans text-sm leading-relaxed text-muted">
                {copy.pendingDistrictBannerBody}
              </p>
            </div>

            <div>
              <h2 className="font-serif text-2xl font-medium text-charcoal">
                {copy.talukasHeading}
              </h2>
              <ul className="mt-4 divide-y divide-charcoal/12 border-y border-charcoal/12">
                {district.talukas.map((taluka) => {
                  const serviceLoc = districtServiceLocations.get(taluka.slug);
                  const isLocationActive = Boolean(taluka.isActive || serviceLoc?.isIndexable);
                  return (
                    <li
                      key={taluka.slug}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 font-sans text-sm text-charcoal"
                    >
                      <Link
                        href={localizedPath(locale, `areas-served/${district.slug}/${taluka.slug}`)}
                        className="inline-flex min-h-[44px] items-center gap-2 font-medium text-charcoal underline decoration-gold/60 underline-offset-4 hover:text-gold-accessible"
                      >
                        <span>{taluka.name}</span>
                        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-gold-accessible" />
                      </Link>
                      <span
                        className={
                          isLocationActive
                            ? 'text-xs font-medium text-gold-accessible'
                            : 'text-xs text-muted'
                        }
                      >
                        {isLocationActive ? copy.activeStatusLabel : copy.plannedStatusLabel}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div>
              <h2 className="font-serif text-2xl font-medium text-charcoal">
                {copy.relatedDistrictsHeading}
              </h2>
              <ul className="mt-4 divide-y divide-charcoal/12 border-y border-charcoal/12">
                {relatedDistricts.map((other) => (
                  <li
                    key={other.slug}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 font-sans text-sm"
                  >
                    <Link
                      href={other.hubHref}
                      className="inline-flex min-h-[44px] items-center gap-2 font-medium text-charcoal underline decoration-gold/60 underline-offset-4 hover:text-gold-accessible"
                    >
                      <span>
                        {other.name}, {other.stateName}
                      </span>
                    </Link>
                    <span className="text-xs text-muted">
                      {other.isIndexable
                        ? copy.activeStatusLabel
                        : isMr
                          ? `${getServiceLocationsByDistrict(other.slug).length} सक्रिय ठिकाणे`
                          : `${getServiceLocationsByDistrict(other.slug).length} Active Locations`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="font-sans text-xs leading-relaxed text-muted">
              {copy.noConfirmedBranchNote}
            </p>

            <div className="flex flex-wrap gap-6 pt-2">
              <LinkButton href={areasPath} variant="primary">
                {copy.breadcrumbLabel}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </LinkButton>
              <Link
                href={localizedPath(locale, 'contact')}
                className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
              >
                {content.home.contactLinkLabel}
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="space-y-10 lg:col-span-8">
              <article>
                <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                  {district.judicialContextHeading}
                </h2>
                <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
                <p className="mt-5 max-w-[65ch] font-sans text-base leading-[1.72] text-charcoal/85">
                  {district.judicialContext}
                </p>
                <p className="mt-4 max-w-[65ch] border-l-2 border-gold py-1 pl-4 font-sans text-xs leading-relaxed text-muted">
                  {copy.officeRelationNote}
                </p>
              </article>

              {practiceLocationLinks.length > 0 ? (
                <article>
                  <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                    {copy.practiceLinksHeading}
                  </h2>
                  <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
                  <ul className="mt-5 divide-y divide-charcoal/14 border-y border-charcoal/14">
                    {practiceLocationLinks.map((entry) => (
                      <li key={entry.slug}>
                        <Link
                          href={entry.href}
                          className="group flex min-h-[44px] items-center justify-between gap-4 py-4 transition-colors hover:text-gold-accessible"
                        >
                          <div>
                            <span className="font-serif text-xl font-medium text-charcoal group-hover:text-gold-accessible">
                              {entry.copy?.h1 ?? entry.practiceAreaTitle}
                            </span>
                            {entry.copy ? (
                              <p className="mt-1 font-sans text-xs leading-relaxed text-muted">
                                {entry.copy.subtitle}
                              </p>
                            ) : null}
                          </div>
                          <ArrowRight
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 text-gold-accessible transition-transform group-hover:translate-x-1"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </article>
              ) : null}

              <article>
                <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                  {content.practice.title}
                </h2>
                <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
                <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                  {content.practice.areas.map((area) => (
                    <li key={area.slug}>
                      <Link
                        href={localizedPath(locale, `practice/${area.slug}`)}
                        className="group flex min-h-[44px] items-center justify-between border border-charcoal/14 px-4 py-2.5 font-sans text-sm font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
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
                <h2 className="font-serif text-2xl font-medium text-charcoal">
                  {copy.talukasHeading}
                </h2>
                <ul className="mt-4 divide-y divide-charcoal/12 border-y border-charcoal/12">
                  {district.talukas.map((taluka) => (
                    <li
                      key={taluka.slug}
                      className="flex flex-wrap items-center justify-between gap-2 py-3.5 font-sans text-sm"
                    >
                      <span className="font-medium text-charcoal">{taluka.name}</span>
                      <span
                        className={
                          taluka.isActive
                            ? 'text-xs font-medium text-gold-accessible'
                            : 'text-xs text-muted'
                        }
                      >
                        {taluka.isActive
                          ? copy.activeStatusLabel
                          : isMr
                            ? 'धुळे मुख्य कार्यक्षेत्राशी संलग्न'
                            : 'Covered via Dhule District Desk'}
                      </span>
                    </li>
                  ))}
                </ul>
              </article>

              <article>
                <h2 className="font-serif text-2xl font-medium text-charcoal">
                  {copy.relatedDistrictsHeading}
                </h2>
                <ul className="mt-4 divide-y divide-charcoal/12 border-y border-charcoal/12">
                  {relatedDistricts.map((other) => (
                    <li
                      key={other.slug}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 font-sans text-sm"
                    >
                      <span className="font-medium text-charcoal">
                        {other.name}, {other.stateName}
                      </span>
                      <span className="text-xs text-muted">{copy.plannedStatusLabel}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>

            <aside className="space-y-8 lg:col-span-4">
              {verifiedAdvocates.length > 0 ? (
                <section aria-labelledby="district-advocate-heading">
                  <h2 id="district-advocate-heading" className="sr-only">
                    {copy.advocatesHeading}
                  </h2>
                  {verifiedAdvocates.map((advProfile) => (
                    <AdvocateCoverageCard
                      key={advProfile.advocateId}
                      advocate={advProfile}
                      districtName={district.name}
                      enrolmentLabel={content.advocate.enrolmentNumberLabel}
                      languagesLabel={content.advocate.languagesLabel}
                      profileLinkLabel={content.home.advocateLinkLabel}
                    />
                  ))}
                </section>
              ) : null}

              <div className="flex flex-col gap-3 border-t border-charcoal/14 pt-6">
                <LinkButton href={localizedPath(locale, 'contact')} variant="primary">
                  {content.home.contactLinkLabel}
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </LinkButton>
                <LinkButton href={localizedPath(locale, 'advocates')} variant="secondary">
                  {content.home.teamLinkLabel}
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </LinkButton>
                <LinkButton href={localizedPath(locale, 'office')} variant="secondary">
                  {content.home.officeLinkLabel}
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </LinkButton>
                <Link
                  href={areasPath}
                  className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                >
                  {copy.breadcrumbLabel}
                </Link>
                <Link
                  href={localizedPath(locale, 'declaration')}
                  className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-charcoal/30 underline-offset-4 hover:decoration-charcoal"
                >
                  {content.footer.declarationLinkLabel}
                </Link>
              </div>
            </aside>
          </div>
        )}
      </Section>
    </>
  );
}
