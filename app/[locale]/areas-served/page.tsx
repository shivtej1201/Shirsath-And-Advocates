import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from '@/lib/seo';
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
import { isValidLocale, localizedPath } from '@/lib/utils';
import { JsonLd } from '@/components/common/JsonLd';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { LocationBreadcrumb } from '@/components/seo/LocationBreadcrumb';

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
    subpath: 'areas-served',
    title: copy.seoTitle,
    description: copy.seoDescription,
  });
}

export default async function AreasServedPage({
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
  const activeDistricts = allDistricts.filter((d) => d.isIndexable);
  const plannedDistricts = allDistricts.filter((d) => !d.isIndexable);
  const publishedPracticeLocationPages = getIndexablePracticeLocationEntries(locale);

  const homePath = localizedPath(locale);
  const areasPath = localizedPath(locale, 'areas-served');
  const ids = getEntityIds();
  const dhulePlace = buildVerifiedPlaceEntity(locale, 'dhule');

  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            locale,
            subpath: 'areas-served',
            title: copy.seoTitle,
            description: copy.seoDescription,
            aboutId: ids.location('dhule'),
            mainEntityId: ids.legalService,
            hasBreadcrumb: true,
          }),
          ...(dhulePlace ? [dhulePlace] : []),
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
          <div>
            <SectionHeading
              title={copy.activeSectionHeading}
              description={copy.activeSectionDescription}
            />

            <div className="mt-8 grid gap-8 lg:grid-cols-12">
              {activeDistricts.map((district) => (
                <article
                  key={district.slug}
                  className="border-t-2 border-charcoal pt-6 lg:col-span-6"
                >
                  <p className="font-sans text-xs font-medium tracking-[0.18em] uppercase text-gold-accessible">
                    {copy.activeStatusLabel} · {district.regionLabel}
                  </p>
                  <h3 className="mt-2 font-serif text-3xl font-medium text-charcoal">
                    <Link
                      href={district.hubHref}
                      className="inline-flex min-h-[44px] items-center gap-2 transition-colors hover:text-gold-accessible"
                    >
                      <span>
                        {district.name}, {district.stateName}
                      </span>
                      <ArrowRight aria-hidden="true" className="h-4 w-4" />
                    </Link>
                  </h3>
                  <p className="mt-2 max-w-[65ch] font-sans text-sm leading-relaxed text-muted">
                    {district.summary}
                  </p>
                </article>
              ))}

              <div className="border-t border-charcoal/14 pt-6 lg:col-span-6">
                <h3 className="font-serif text-2xl font-medium text-charcoal">
                  {copy.practiceLinksHeading}
                </h3>
                <ul className="mt-4 divide-y divide-charcoal/12 border-y border-charcoal/12">
                  {publishedPracticeLocationPages.map((entry) => (
                    <li key={entry.slug}>
                      <Link
                        href={entry.href}
                        className="group flex min-h-[44px] items-center justify-between gap-3 py-2.5 font-sans text-sm font-medium text-charcoal transition-colors hover:text-gold-accessible"
                      >
                        <span>{entry.copy?.h1 ?? entry.practiceAreaTitle}</span>
                        <ArrowRight
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 text-gold-accessible transition-transform group-hover:translate-x-0.5"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="border-t border-charcoal/14 pt-12">
            <SectionHeading
              title={copy.plannedSectionHeading}
              description={copy.plannedSectionDescription}
            />

            <div className="mt-8 space-y-10">
              {plannedDistricts.map((district) => {
                const serviceLocs = getServiceLocationsByDistrict(district.slug);
                const locBySlug = new Map(serviceLocs.map((loc) => [loc.slug, loc]));
                const activeLocationsLabel = isMr
                  ? `${serviceLocs.length} सक्रिय शहरे व तालुके`
                  : `${serviceLocs.length} Active City & Taluka Pages`;
                return (
                  <article
                    key={district.slug}
                    id={district.slug}
                    className="border-t-2 border-charcoal/20 bg-ivory/35 p-6 sm:p-7"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-sans text-[11px] font-medium tracking-[0.16em] uppercase text-gold-accessible">
                        {activeLocationsLabel} · {district.regionLabel}
                      </p>
                      <span className="font-sans text-xs text-muted">
                        {district.stateName}
                      </span>
                    </div>
                    <h3 className="mt-2 font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                      <Link
                        href={district.hubHref}
                        className="inline-flex min-h-[44px] items-center gap-2 underline decoration-gold/60 underline-offset-4 transition-colors hover:text-gold-accessible"
                      >
                        <span>
                          {district.name}, {district.stateName}
                        </span>
                        <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                      </Link>
                    </h3>
                    <p className="mt-2 max-w-[75ch] font-sans text-sm leading-relaxed text-muted">
                      {district.summary}
                    </p>
                    <ul className="mt-5 grid gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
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
                              className="group flex min-h-[44px] items-center justify-between gap-2 border border-charcoal/14 bg-white px-3.5 py-2 font-sans text-xs font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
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
