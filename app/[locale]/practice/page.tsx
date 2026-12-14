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
import { buildLegalServiceEntity } from '@/lib/entities/entity-jsonld';
import { getAreasServedCopy } from '@/lib/location-directory';
import { isValidLocale, localizedPath } from '@/lib/utils';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { JsonLd } from '@/components/common/JsonLd';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { AuthoritativeSources } from '@/components/seo/EntitySummaryAndSources';
import { PracticeCard } from '@/components/practice/PracticeCard';
import { getSourcesForCoreScope } from '@/lib/content-sources';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    return {};
  }
  const content = getContent(locale);
  return buildPageMetadata({
    locale,
    subpath: 'practice',
    title: content.seo.pages.practice.title,
    description: content.seo.pages.practice.description,
  });
}

export default async function PracticeIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const content = getContent(locale);
  const { practice, breadcrumbs } = content;
  const areasCopy = getAreasServedCopy(locale);
  const homePath = localizedPath(locale);
  const practicePath = localizedPath(locale, 'practice');

  const ids = getEntityIds();

  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            locale,
            subpath: 'practice',
            title: content.seo.pages.practice.title,
            description: content.seo.pages.practice.description,
            aboutId: ids.legalService,
            mainEntityId: ids.legalService,
            hasBreadcrumb: true,
          }),
          buildLegalServiceEntity(locale),
          buildBreadcrumbJsonLd([
            { name: breadcrumbs.home, path: homePath },
            { name: breadcrumbs.practice, path: practicePath },
          ]),
        ]}
      />

      <Section surface="ivory" spacing="hero">
        <Breadcrumb
          ariaLabel={breadcrumbs.ariaLabel}
          items={[
            { label: breadcrumbs.home, href: homePath },
            { label: breadcrumbs.practice },
          ]}
        />
        <SectionHeading
          as="h1"
          eyebrow={practice.eyebrow}
          title={practice.title}
          description={practice.lead}
        />

        <div className="mt-8 max-w-[68ch] space-y-3 border-l-2 border-gold py-1 pl-5">
          <p className="font-sans text-xs font-medium leading-relaxed text-charcoal/85">
            {practice.positioningStatement}
          </p>
          <p className="font-sans text-xs leading-relaxed text-muted">
            {practice.complianceNote}
          </p>
        </div>
      </Section>

      <Section surface="white">
        <div className="divide-y divide-charcoal/14 border-y border-charcoal/14">
          {practice.areas.map((area) => (
            <PracticeCard
              key={area.slug}
              area={area}
              headingAs="h2"
              href={localizedPath(locale, `practice/${area.slug}`)}
              linkLabel={practice.detailLinkLabel}
            />
          ))}
        </div>

        <div className="mt-14 grid gap-8 border-t border-charcoal/14 pt-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-serif text-2xl font-medium text-charcoal">
              {practice.legalInfoHeading}
            </h2>
            <p className="mt-2.5 max-w-[65ch] font-sans text-sm leading-relaxed text-muted">
              {practice.legalInfoNote}
            </p>
            <p className="mt-3 max-w-[65ch] font-sans text-xs leading-relaxed text-muted">
              {practice.scopeDisclaimer}
            </p>
          </div>
          <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:col-span-5 lg:content-center">
            <Link
              href={localizedPath(locale, 'legal-resources')}
              className="group inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
            >
              <span>
                {content.footer.legalResourcesLinkLabel ??
                  (locale === 'mr' ? 'विधी माहिती केंद्र' : 'Legal Resources')}
              </span>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
            <Link
              href={localizedPath(locale, 'areas')}
              className="group inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
            >
              <span>{areasCopy.breadcrumbLabel}</span>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
            <Link
              href={localizedPath(locale, 'advocates')}
              className="group inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
            >
              <span>{practice.advocatesLinkLabel}</span>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
            <Link
              href={localizedPath(locale, 'contact')}
              className="group inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
            >
              <span>{practice.contactLinkLabel}</span>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>

        <div className="mt-12">
          <AuthoritativeSources
            locale={locale}
            sources={getSourcesForCoreScope('legal-resources', locale)}
            includeReviewStamp
          />
        </div>
      </Section>
    </>
  );
}
