import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import { getVerifiedAdvocatesForCoverage } from '@/lib/advocate-directory';
import { getAdvocateForPage } from '@/lib/advocate-mapping';
import { LOCALES, isDistrictMatrixPracticeSlug } from '@/lib/constants';
import {
  getAllDistrictSlugs,
  getAllDistricts,
  getAreasServedCopy,
  getDistrictBySlug,
  getServiceLocationsByDistrict,
} from '@/lib/location-directory';
import { getPracticeLocationLinksForDistrict } from '@/lib/practice-directory';
import { buildNotFoundMetadata, buildPageMetadata } from '@/lib/seo';
import { isValidLocale, localizedPath } from '@/lib/utils';
import { AdvocateCoverageCard } from '@/components/advocate/AdvocateCoverageCard';
import { LinkButton } from '@/components/common/Button';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { AuthoritativeSources } from '@/components/seo/EntitySummaryAndSources';
import { LocationBreadcrumb } from '@/components/seo/LocationBreadcrumb';
import { getSourcesForDistrict } from '@/lib/content-sources';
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
  const areasPath = localizedPath(locale, 'areas');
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
          assignedAdvocateIds: verifiedAdvocates.map((a) => a.advocateId),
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
          eyebrow={`${copy.activeStatusLabel} · ${district.regionLabel}`}
          title={district.headline}
          description={district.summary}
        />
      </Section>

      <Section surface="white">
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
                {content.practice.areas
                  .filter(
                    (area) =>
                      isDistrictMatrixPracticeSlug(area.slug) ||
                      area.slug === 'legal-consultation' ||
                      (area.slug === 'high-court-matters' &&
                        (district.slug === 'dhule' || district.slug === 'nandurbar'))
                  )
                  .map((area) => (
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
                {district.talukas.map((taluka) => {
                  const serviceLoc = districtServiceLocations.get(taluka.slug);
                  const href = serviceLoc
                    ? isMr
                      ? serviceLoc.mrHref
                      : serviceLoc.enHref
                    : localizedPath(locale, `areas-served/${district.slug}/${taluka.slug}`);
                  return (
                    <li
                      key={taluka.slug}
                      className="flex flex-wrap items-center justify-between gap-2 py-2 font-sans text-sm"
                    >
                      <Link
                        href={href}
                        className="inline-flex min-h-[44px] items-center gap-2 font-medium text-charcoal underline decoration-gold/60 underline-offset-4 hover:text-gold-accessible"
                      >
                        <span>{taluka.name}</span>
                        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-gold-accessible" />
                      </Link>
                      <span className="text-xs font-medium text-gold-accessible">
                        {copy.activeStatusLabel}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </article>

            <article>
              <h2 className="font-serif text-2xl font-medium text-charcoal">
                {copy.relatedDistrictsHeading}
              </h2>
              <ul className="mt-4 divide-y divide-charcoal/12 border-y border-charcoal/12">
                {relatedDistricts.map((other) => {
                  const otherAdv = getAdvocateForPage({ locale, districtSlug: other.slug });
                  return (
                    <li
                      key={other.slug}
                      className="flex flex-wrap items-center justify-between gap-2 py-2 font-sans text-sm"
                    >
                      <Link
                        href={other.hubHref}
                        className="inline-flex min-h-[44px] items-center gap-2 font-medium text-charcoal underline decoration-gold/60 underline-offset-4 hover:text-gold-accessible"
                      >
                        <span>
                          {other.name}, {other.stateName}
                        </span>
                        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-gold-accessible" />
                      </Link>
                      <Link
                        href={otherAdv.profileHref}
                        className="inline-flex min-h-[44px] items-center text-xs text-muted underline decoration-charcoal/25 underline-offset-4 hover:text-gold-accessible"
                      >
                        {otherAdv.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </article>

            <article>
              <h2 className="font-serif text-2xl font-medium text-charcoal">
                {isMr
                  ? 'प्रकरण तपासणी व संबंधित विधी मार्गदर्शक'
                  : 'Procedural Assessment & Relevant Legal Guides'}
              </h2>
              <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Link
                  href={localizedPath(locale, 'legal-resources/legal-opinion-and-case-assessment')}
                  className="flex min-h-[44px] items-center justify-between border border-charcoal/14 bg-ivory-soft px-4 py-2.5 font-sans text-xs font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                >
                  <span>
                    {isMr ? 'प्रकरण मूल्यांकन व विधी सल्ला प्रक्रिया' : 'Legal Opinion & Case Assessment'}
                  </span>
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-gold-accessible" />
                </Link>
                <Link
                  href={localizedPath(locale, 'legal-resources/limitation-and-jurisdiction-assessment')}
                  className="flex min-h-[44px] items-center justify-between border border-charcoal/14 bg-ivory-soft px-4 py-2.5 font-sans text-xs font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                >
                  <span>
                    {isMr
                      ? 'कालमर्यादा व न्यायालयीन अधिकारक्षेत्र तपासणी'
                      : 'Limitation & Jurisdiction Assessment'}
                  </span>
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-gold-accessible" />
                </Link>
                {(district.slug === 'dhule' || district.slug === 'nandurbar') ? (
                  <Link
                    href={localizedPath(locale, 'legal-resources/high-court-appeals-and-bail')}
                    className="flex min-h-[44px] items-center justify-between border border-charcoal/14 bg-ivory-soft px-4 py-2.5 font-sans text-xs font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible sm:col-span-2"
                  >
                    <span>
                      {isMr
                        ? 'उच्च न्यायालय (औरंगाबाद खंडपीठ) अपिले व जामीन प्रक्रिया'
                        : 'High Court Appeals & Bail Guide (Aurangabad Bench)'}
                    </span>
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-gold-accessible" />
                  </Link>
                ) : null}
              </div>
            </article>

            {district.faqs.length > 0 ? (
              <article className="border-t border-charcoal/14 pt-8">
                <h2 className="font-serif text-2xl font-medium text-charcoal">
                  {isMr
                    ? `${district.name} कार्यक्षेत्राबाबत सामान्य प्रश्न`
                    : `${district.name} Coverage & Office Enquiries — FAQs`}
                </h2>
                <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
                <dl className="mt-5 space-y-5">
                  {district.faqs.map((faq) => (
                    <div
                      key={faq.question}
                      className="border border-charcoal/14 bg-ivory-soft p-5"
                    >
                      <dt className="font-serif text-lg font-medium text-charcoal">
                        {faq.question}
                      </dt>
                      <dd className="mt-2 font-sans text-sm leading-relaxed text-charcoal/85">
                        {faq.answer}
                      </dd>
                    </div>
                  ))}
                </dl>
              </article>
            ) : null}

            <AuthoritativeSources
              locale={locale}
              sources={getSourcesForDistrict(district.slug, locale)}
              includeReviewStamp
            />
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
      </Section>
    </>
  );
}
