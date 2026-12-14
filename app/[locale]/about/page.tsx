import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from '@/lib/seo';
import { getEntityIds } from '@/lib/entities/canonical-entities';
import { buildOrganizationEntity } from '@/lib/entities/entity-jsonld';
import { isValidLocale, localizedPath } from '@/lib/utils';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { JsonLd } from '@/components/common/JsonLd';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { AuthoritativeSources } from '@/components/seo/EntitySummaryAndSources';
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
  const content = getContent(locale);
  return buildPageMetadata({
    locale,
    subpath: 'about',
    title: content.seo.pages.about.title,
    description: content.seo.pages.about.description,
  });
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const content = getContent(locale);
  const { about, breadcrumbs } = content;
  const homePath = localizedPath(locale);
  const aboutPath = localizedPath(locale, 'about');

  const ids = getEntityIds();
  const aboutSources = getSourcesForCoreScope('about', locale);
  const aboutQuickFacts = getCoreEntityQuickFacts(locale, 'about');

  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            locale,
            subpath: 'about',
            title: content.seo.pages.about.title,
            description: content.seo.pages.about.description,
            aboutId: ids.organization,
            mainEntityId: ids.organization,
            hasBreadcrumb: true,
            citations: aboutSources.map((s) => s.url),
          }),
          buildOrganizationEntity(locale),
          buildBreadcrumbJsonLd([
            { name: breadcrumbs.home, path: homePath },
            { name: breadcrumbs.about, path: aboutPath },
          ]),
        ]}
      />

      <Section surface="ivory" spacing="hero">
        <Breadcrumb
          ariaLabel={breadcrumbs.ariaLabel}
          items={[
            { label: breadcrumbs.home, href: homePath },
            { label: breadcrumbs.about },
          ]}
        />
        <SectionHeading
          as="h1"
          eyebrow={about.eyebrow}
          title={about.title}
          description={about.lead}
        />
      </Section>

      <Section surface="white">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-12 lg:col-span-7">
            {about.sections.map((section) => (
              <article key={section.heading}>
                <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                  {section.heading}
                </h2>
                <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
                <div className="mt-5 space-y-4 font-sans text-base leading-relaxed text-charcoal/85">
                  {section.paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <aside className="space-y-8 lg:col-span-5">
            <div className="border border-gold/65 border-l-2 border-l-gold bg-ivory-soft p-7">
              <h2 className="font-serif text-2xl font-medium text-charcoal">
                {about.identityHeading}
              </h2>
              <div aria-hidden="true" className="mt-2.5 h-px w-10 bg-gold/75" />
              <dl className="mt-5 divide-y divide-charcoal/12 border-t border-charcoal/12">
                {about.identityItems.map((item, idx) => {
                  const isAddressItem = idx === 1;
                  const isPrincipalItem = idx === 2;
                  const extraFactMatch =
                    idx === 2
                      ? aboutQuickFacts.find((f) => /Principal|प्रमुख/i.test(f.label))?.value
                      : null;
                  return (
                    <div
                      key={item.label}
                      className={
                        isAddressItem
                          ? 'bg-white/75 px-3 py-4'
                          : 'py-4'
                      }
                    >
                      <dt className="flex items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted">
                        {isAddressItem ? (
                          <MapPin
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 stroke-[1.75] text-gold-accessible"
                          />
                        ) : null}
                        <span>{item.label}</span>
                      </dt>
                      <dd
                        className={
                          isAddressItem
                            ? 'mt-1.5 pl-6 font-sans text-sm font-medium leading-relaxed text-charcoal'
                            : isPrincipalItem
                              ? 'mt-1 font-sans text-sm font-medium leading-relaxed text-charcoal'
                              : 'mt-1 font-sans text-sm leading-relaxed text-charcoal'
                        }
                      >
                        {extraFactMatch ?? item.value}
                      </dd>
                    </div>
                  );
                })}
                {aboutQuickFacts
                  .filter(
                    (f) =>
                      /Court|न्यायालयीन|Verification|पडताळणी/i.test(f.label)
                  )
                  .map((fact) => (
                    <div key={fact.label} className="py-4">
                      <dt className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted">
                        {fact.label}
                      </dt>
                      <dd className="mt-1 font-sans text-sm leading-relaxed text-charcoal">
                        {fact.value}
                      </dd>
                    </div>
                  ))}
              </dl>
            </div>

            <AuthoritativeSources locale={locale} sources={aboutSources} includeReviewStamp />

            <div className="border-l-2 border-gold bg-ivory-soft p-6">
              <h2 className="font-serif text-xl font-medium text-charcoal">
                {about.disclaimerHeading}
              </h2>
              <p className="mt-2 font-sans text-sm leading-relaxed text-muted">
                {about.disclaimerText}
              </p>
              <Link
                href={localizedPath(locale, 'declaration')}
                className="group mt-3 inline-flex min-h-[44px] items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.14em] text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
              >
                <span>{about.disclaimerLinkLabel}</span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
            </div>

            <div className="border-t border-charcoal/14 pt-6">
              <h2 className="font-serif text-xl font-medium text-charcoal">
                {content.footer.navigationHeading}
              </h2>
              <ul className="mt-3 divide-y divide-charcoal/12 border-y border-charcoal/12">
                {[
                  { label: content.home.teamLinkLabel, href: localizedPath(locale, 'advocates') },
                  { label: content.home.practiceViewAllLabel, href: localizedPath(locale, 'practice') },
                  { label: content.footer.areasLinkLabel, href: localizedPath(locale, 'areas') },
                  { label: content.home.officeLinkLabel, href: localizedPath(locale, 'office') },
                  { label: content.home.contactLinkLabel, href: localizedPath(locale, 'contact') },
                ].map((navLink) => (
                  <li key={navLink.href}>
                    <Link
                      href={navLink.href}
                      className="group flex min-h-[44px] items-center justify-between gap-2 py-2 font-sans text-sm font-medium text-charcoal hover:text-gold-accessible"
                    >
                      <span>{navLink.label}</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 stroke-[1.75] text-gold-accessible transition-transform group-hover:translate-x-0.5"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
