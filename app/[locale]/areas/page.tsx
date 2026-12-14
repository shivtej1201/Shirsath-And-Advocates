import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import { getAdvocateForPage } from '@/lib/advocate-mapping';
import { getEntityIds } from '@/lib/entities/canonical-entities';
import {
  buildLegalServiceEntity,
  buildVerifiedPlaceEntity,
} from '@/lib/entities/entity-jsonld';
import {
  getAllDistricts,
  getAreasServedCopy,
  getServiceLocationsByDistrict,
} from '@/lib/location-directory';
import { getIndexablePracticeLocationEntries } from '@/lib/practice-directory';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from '@/lib/seo';
import { isValidLocale, localizedPath } from '@/lib/utils';
import { JsonLd } from '@/components/common/JsonLd';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import {
  AuthoritativeSources,
  EntityQuickFacts,
} from '@/components/seo/EntitySummaryAndSources';
import { LocationBreadcrumb } from '@/components/seo/LocationBreadcrumb';
import { getSourcesForCoreScope } from '@/lib/content-sources';
import { getCoreEntityQuickFacts } from '@/lib/site-entity';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    return {};
  }
  const copy = getAreasServedCopy(locale);
  return buildPageMetadata({
    locale,
    subpath: 'areas',
    title: copy.seoTitle,
    description: copy.seoDescription,
  });
}

export default async function AreasPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const content = getContent(locale);
  const copy = getAreasServedCopy(locale);
  const isMr = locale === 'mr';
  const allDistricts = getAllDistricts(locale);
  const publishedPracticeLocationPages = getIndexablePracticeLocationEntries(locale);

  const homePath = localizedPath(locale);
  const areasPath = localizedPath(locale, 'areas');
  const ids = getEntityIds();
  const verifiedPlaces = allDistricts
    .map((d) => buildVerifiedPlaceEntity(locale, d.slug))
    .filter((node): node is NonNullable<typeof node> => Boolean(node));
  const areasQuickFacts = getCoreEntityQuickFacts(locale, 'areas');
  const areasSources = getSourcesForCoreScope('areas', locale);

  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            locale,
            subpath: 'areas',
            title: copy.seoTitle,
            description: copy.seoDescription,
            aboutId: ids.legalService,
            mainEntityId: ids.legalService,
            hasBreadcrumb: true,
          }),
          ...verifiedPlaces,
          buildLegalServiceEntity(locale),
          buildBreadcrumbJsonLd([
            { name: content.breadcrumbs.home, path: homePath },
            { name: copy.breadcrumbLabel, path: areasPath },
          ]),
        ]}
      />

      <Section surface="ivory" spacing="hero">
        <LocationBreadcrumb
          ariaLabel={content.breadcrumbs.ariaLabel}
          items={[
            { label: content.breadcrumbs.home, href: homePath },
            { label: copy.breadcrumbLabel },
          ]}
        />
        <SectionHeading
          as="h1"
          eyebrow={copy.eyebrow}
          title={copy.title}
          description={copy.lead}
        />
      </Section>

      <Section surface="white">
        <div className="space-y-14">
          {copy.courtHierarchyHeading ? (
            <div className="border border-charcoal/14 bg-ivory-soft p-6 sm:p-8">
              <p className="font-sans text-xs font-medium uppercase tracking-[0.2em] text-gold-accessible">
                {copy.courtHierarchyEyebrow}
              </p>
              <h2 className="mt-2 font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                {copy.courtHierarchyHeading}
              </h2>
              <p className="mt-2.5 max-w-[68ch] font-sans text-sm leading-relaxed text-muted">
                {copy.courtHierarchySummary}
              </p>
              <div className="mt-6 grid gap-6 border-t border-charcoal/12 pt-6 md:grid-cols-2">
                <div className="border-l-2 border-charcoal/35 pl-4">
                  <p className="font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
                    {copy.districtCourtsHeading}
                  </p>
                  <p className="mt-1 font-serif text-xl font-medium text-charcoal">
                    {copy.districtCourtsHeading}
                  </p>
                  <p className="mt-1.5 font-sans text-xs leading-relaxed text-charcoal/85">
                    {copy.districtCourtsDetail}
                  </p>
                </div>
                <div className="border-l-2 border-gold pl-4">
                  <p className="font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-gold-accessible">
                    {copy.highCourtHeading}
                  </p>
                  <p className="mt-1 font-serif text-xl font-medium text-charcoal">
                    {copy.highCourtName}
                  </p>
                  <p className="mt-1.5 font-sans text-xs leading-relaxed text-charcoal/85">
                    {copy.highCourtDetail}
                  </p>
                  <div className="mt-2">
                    <Link
                      href={localizedPath(locale, 'practice/high-court-matters')}
                      className="group inline-flex min-h-[44px] items-center gap-1.5 font-sans text-xs font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                    >
                      <span>
                        {isMr ? 'उच्च न्यायालयीन कामकाज' : 'High Court Matters'}
                      </span>
                      <ArrowRight
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0 text-gold-accessible transition-transform group-hover:translate-x-0.5"
                      />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          <div>
            <SectionHeading
              title={copy.activeSectionHeading}
              description={copy.activeSectionDescription}
            />

            <div className="mt-8 grid gap-8 md:grid-cols-2">
              {allDistricts.map((district) => {
                const serviceLocs = getServiceLocationsByDistrict(district.slug);
                const locBySlug = new Map(serviceLocs.map((loc) => [loc.slug, loc]));
                const assignedAdv = getAdvocateForPage({ locale, districtSlug: district.slug });
                const courtTypeLabel = isMr
                  ? 'तालुका व जिल्हा न्यायालये'
                  : 'Taluka & District Courts';

                return (
                  <article
                    key={district.slug}
                    id={district.slug}
                    className="border-t-2 border-charcoal bg-ivory-soft p-6 sm:p-7"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-gold-accessible">
                        {courtTypeLabel} · {district.regionLabel}
                      </p>
                      <span className="font-sans text-xs text-muted">{district.stateName}</span>
                    </div>
                    <h3 className="mt-2 font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                      <Link
                        href={district.hubHref}
                        className="inline-flex min-h-[44px] items-center gap-2 underline decoration-gold/70 underline-offset-4 transition-colors hover:text-gold-accessible"
                      >
                        <span>
                          {district.name}, {district.stateName}
                        </span>
                        <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                      </Link>
                    </h3>
                    <p className="mt-2 font-sans text-sm leading-relaxed text-muted">
                      {district.summary}
                    </p>
                    <p className="mt-1 font-sans text-xs text-charcoal">
                      <span className="text-muted">
                        {isMr ? 'जबाबदार अधिवक्ता: ' : 'Assigned Advocate: '}
                      </span>
                      <Link
                        href={assignedAdv.profileHref}
                        className="inline-flex min-h-[44px] items-center font-medium underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                      >
                        {assignedAdv.name}
                      </Link>
                    </p>
                    <ul className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {district.talukas.map((t) => {
                        const svc = locBySlug.get(t.slug);
                        const href = svc
                          ? isMr
                            ? svc.mrHref
                            : svc.enHref
                          : localizedPath(locale, `areas-served/${district.slug}/${t.slug}`);
                        return (
                          <li key={t.slug}>
                            <Link
                              href={href}
                              className="group flex min-h-[44px] items-center justify-between gap-2 border border-charcoal/14 bg-white px-3 py-2 font-sans text-xs font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                            >
                              <span className="truncate">{t.name}</span>
                              <ArrowRight
                                aria-hidden="true"
                                className="h-3.5 w-3.5 shrink-0 text-gold-accessible transition-transform group-hover:translate-x-0.5"
                              />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </article>
                );
              })}
            </div>
          </div>

          {publishedPracticeLocationPages.length > 0 ? (
            <div className="border-t border-charcoal/14 pt-12">
              <SectionHeading
                title={copy.practiceLinksHeading}
                description={copy.officeRelationNote}
              />
              <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {publishedPracticeLocationPages.map((entry) => (
                  <li key={entry.slug}>
                    <Link
                      href={entry.href}
                      className="group flex min-h-[44px] items-center justify-between gap-2 border border-charcoal/14 bg-white px-4 py-3 font-sans text-xs font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                    >
                      <span>{entry.copy?.h1 ?? entry.practiceAreaTitle}</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0 text-gold-accessible transition-transform group-hover:translate-x-0.5"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="grid gap-8 border-t border-charcoal/14 pt-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <EntityQuickFacts locale={locale} facts={areasQuickFacts} />
            </div>
            <div className="lg:col-span-7">
              <AuthoritativeSources locale={locale} sources={areasSources} includeReviewStamp />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 border-t border-charcoal/14 pt-8">
            <Link
              href={localizedPath(locale, 'practice')}
              className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
            >
              {content.home.practiceViewAllLabel}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link
              href={localizedPath(locale, 'advocates')}
              className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
            >
              {content.home.teamLinkLabel}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link
              href={localizedPath(locale, 'office')}
              className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-charcoal/30 underline-offset-8 hover:decoration-charcoal"
            >
              {content.home.officeLinkLabel}
            </Link>
            <Link
              href={localizedPath(locale, 'contact')}
              className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-charcoal/30 underline-offset-8 hover:decoration-charcoal"
            >
              {content.home.contactLinkLabel}
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
}
