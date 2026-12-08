import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getAreasServedCopy } from '@/lib/location-directory';
import type { LegalTopicEntry, TopicLocationEntry } from '@/lib/legal-topics';
import { getLegalResourcesUi } from '@/lib/legal-topics';
import type { SiteContent } from '@/lib/types';
import { localizedPath } from '@/lib/utils';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { NoticeCallout } from '@/components/common/SurfaceCard';
import { AuthoritativeSources } from '@/components/seo/EntitySummaryAndSources';
import { LocationBreadcrumb } from '@/components/seo/LocationBreadcrumb';
import { getSourcesForCoreScope } from '@/lib/content-sources';
import {
  LocationJsonLd,
  buildLegalResourcesHubJsonLd,
} from '@/components/seo/LocationJsonLd';

interface LegalResourcesHubPageProps {
  siteContent: SiteContent;
  topics: LegalTopicEntry[];
  topicLocations: TopicLocationEntry[];
}

export function LegalResourcesHubPage({
  siteContent,
  topics,
  topicLocations,
}: LegalResourcesHubPageProps) {
  const { locale, breadcrumbs, practice, advocate, footer } = siteContent;
  const ui = getLegalResourcesUi(locale);
  const areasCopy = getAreasServedCopy(locale);
  const homePath = localizedPath(locale);
  const hubPath = localizedPath(locale, 'legal-resources');

  const breadcrumbEntries = [
    { name: breadcrumbs.home, path: homePath },
    { name: breadcrumbs.legalResources ?? ui.backToHubLabel, path: hubPath },
  ];

  const topicsByPractice = practice.areas
    .map((area) => ({
      area,
      practiceHref: localizedPath(locale, `practice/${area.slug}`),
      items: topics.filter((topic) => topic.practiceSlug === area.slug),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <>
      <LocationJsonLd
        data={buildLegalResourcesHubJsonLd({
          locale,
          title: ui.hubSeoTitle,
          description: ui.hubSeoDescription,
          topics,
          topicLocations,
          breadcrumbs: breadcrumbEntries,
        })}
      />

      <Section surface="ivory" spacing="hero">
        <LocationBreadcrumb
          ariaLabel={breadcrumbs.ariaLabel}
          items={[
            { label: breadcrumbs.home, href: homePath },
            { label: breadcrumbs.legalResources ?? ui.backToHubLabel },
          ]}
        />
        <SectionHeading
          as="h1"
          eyebrow={ui.hubEyebrow}
          title={ui.hubTitle}
          description={ui.hubLead}
        />
        <NoticeCallout as="div" className="mt-8 bg-white/85">
          <p className="font-sans text-xs leading-relaxed text-charcoal/85">
            {ui.hubComplianceNote}
          </p>
          <p className="mt-2 font-sans text-[11px] font-medium text-charcoal/75">
            <span className="uppercase tracking-[0.14em] text-gold-accessible">
              {ui.statutoryReviewLabel}:{' '}
            </span>
            <span>{ui.statutoryReviewStatus}</span>
          </p>
        </NoticeCallout>
      </Section>

      <Section surface="white">
        <div className="space-y-14">
          <div>
            <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
              {ui.hubSectionTopicsHeading}
            </h2>
            <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
          </div>

          <div className="space-y-12">
            {topicsByPractice.map(({ area, practiceHref, items }) => (
              <div key={area.slug} className="border-t border-charcoal/14 pt-8">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <h3 className="font-serif text-xl font-medium text-charcoal sm:text-2xl">
                    <span className="mr-2 font-sans text-xs font-medium tracking-[0.2em] text-gold-accessible">
                      {area.number}
                    </span>
                    {area.title}
                  </h3>
                  <Link
                    href={practiceHref}
                    className="inline-flex min-h-[44px] items-center gap-1.5 font-sans text-xs font-medium uppercase tracking-[0.14em] text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                  >
                    <span>
                      {locale === 'mr' ? `${area.title} कार्यक्षेत्र` : `${area.title} Practice`}
                    </span>
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="mt-6 grid gap-6 md:grid-cols-3">
                  {items.map((topic) => (
                    <article
                      key={topic.slug}
                      className="group relative flex flex-col justify-between border border-charcoal/14 bg-ivory-soft p-6 transition-colors hover:border-gold focus-within:border-gold"
                    >
                      <div>
                        <p className="font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-gold-accessible">
                          {topic.practiceTitle}
                        </p>
                        <h4 className="mt-2 font-serif text-xl font-medium text-charcoal">
                          <Link
                            href={topic.href}
                            className="inline-flex min-h-[44px] items-center transition-colors group-hover:text-gold-accessible after:absolute after:inset-0"
                          >
                            {topic.title}
                          </Link>
                        </h4>
                        <p className="mt-2.5 font-sans text-xs leading-relaxed text-muted">
                          {topic.seoDescription}
                        </p>
                      </div>
                      <div className="mt-5 flex items-center justify-between border-t border-charcoal/12 pt-4">
                        <span className="inline-flex min-h-[44px] items-center gap-1.5 font-sans text-xs font-medium text-charcoal underline decoration-gold underline-offset-4 transition-colors group-hover:text-gold-accessible">
                          <span>
                            {locale === 'mr' ? 'विषय वाचा' : 'Read Topic Guide'}
                          </span>
                          <ArrowRight
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                          />
                        </span>
                        {topic.selectiveGuideCount > 0 ? (
                          <span className="font-sans text-[11px] text-muted">
                            {locale === 'mr'
                              ? `${topic.selectiveGuideCount} शहर संदर्भ`
                              : `${topic.selectiveGuideCount} local guide${topic.selectiveGuideCount > 1 ? 's' : ''}`}
                          </span>
                        ) : null}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section surface="ivory">
        <div className="space-y-8">
          <div>
            <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
              {ui.hubSectionSelectiveHeading}
            </h2>
            <p className="mt-2.5 max-w-[65ch] font-sans text-sm leading-relaxed text-muted">
              {ui.hubSectionSelectiveLead}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {topicLocations.map((entry) => (
              <article
                key={entry.key}
                className="group relative flex flex-col justify-between border border-charcoal/14 bg-white p-6 transition-colors hover:border-gold focus-within:border-gold"
              >
                <div>
                  <p className="font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-gold-accessible">
                    {entry.districtName} · {entry.locationDisplay}
                  </p>
                  <h3 className="mt-2 font-serif text-lg font-medium text-charcoal">
                    <Link
                      href={entry.href}
                      className="inline-flex min-h-[44px] items-center transition-colors group-hover:text-gold-accessible after:absolute after:inset-0"
                    >
                      {entry.h1}
                    </Link>
                  </h3>
                  <p className="mt-2 font-sans text-xs leading-relaxed text-muted">
                    {entry.subtitle}
                  </p>
                </div>
                <div className="relative z-10 mt-4 space-y-1 border-t border-charcoal/12 pt-3">
                  <p className="font-sans text-xs text-charcoal/85">
                    <Link
                      href={entry.advocateHref}
                      className="inline-flex min-h-[44px] items-center font-medium underline decoration-charcoal/25 underline-offset-4 hover:text-gold-accessible"
                    >
                      {entry.advocateName}
                    </Link>
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex min-h-[44px] items-center gap-1.5 font-sans text-xs font-medium text-charcoal underline decoration-gold underline-offset-4 transition-colors group-hover:text-gold-accessible">
                      <span>{locale === 'mr' ? 'स्थानिक माहिती पहा' : 'View Local Guide'}</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                      />
                    </span>
                    <Link
                      href={entry.serviceLocationHref}
                      className="inline-flex min-h-[44px] items-center font-sans text-xs text-muted underline decoration-charcoal/25 underline-offset-4 hover:text-gold-accessible"
                    >
                      {entry.practiceTitle}
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <AuthoritativeSources
            locale={locale}
            sources={getSourcesForCoreScope('legal-resources', locale)}
          />

          <div className="flex flex-wrap items-center justify-between gap-6 border-t border-charcoal/14 pt-8">
            <p className="max-w-[60ch] font-sans text-xs leading-relaxed text-muted">
              {ui.disclaimerNote}
            </p>
            <div className="flex flex-wrap gap-6">
              <Link
                href={localizedPath(locale, 'practice')}
                className="inline-flex min-h-[44px] items-center gap-1.5 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
              >
                <span>{practice.eyebrow}</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link
                href={localizedPath(locale, 'areas')}
                className="inline-flex min-h-[44px] items-center gap-1.5 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
              >
                <span>{areasCopy.breadcrumbLabel}</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link
                href={localizedPath(locale, 'advocates')}
                className="inline-flex min-h-[44px] items-center gap-1.5 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
              >
                <span>{advocate.eyebrow}</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link
                href={localizedPath(locale, 'declaration')}
                className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-muted underline decoration-charcoal/25 underline-offset-4 hover:text-charcoal"
              >
                {footer.declarationLinkLabel}
              </Link>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
