import Link from 'next/link';
import { ArrowRight, Mail } from 'lucide-react';
import type { SiteContent } from '@/lib/types';
import type { PracticeLocationEntry, PracticeLocationPendingUi } from '@/lib/practice-directory';
import { getContactChannels } from '@/lib/contact-directory';
import { getSourcesForTopicLocation } from '@/lib/content-sources';
import { getLegalTopicsForPractice } from '@/lib/legal-topics';
import { SITE_ENTITY } from '@/lib/site-entity';
import { localizedPath } from '@/lib/utils';
import { LinkButton } from '@/components/common/Button';
import { NoticeCallout } from '@/components/common/SurfaceCard';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { AdvocateCoverageCard } from '@/components/advocate/AdvocateCoverageCard';
import { AuthoritativeSources } from '@/components/seo/EntitySummaryAndSources';
import { LocationBreadcrumb } from '@/components/seo/LocationBreadcrumb';
import { LocationJsonLd, buildPracticeLocationJsonLd } from '@/components/seo/LocationJsonLd';

interface PracticeLocationPageProps {
  siteContent: SiteContent;
  entry: PracticeLocationEntry;
  ui: PracticeLocationPendingUi;
  relatedEntries: PracticeLocationEntry[];
  areasServedLabel: string;
}

export function PracticeLocationPage({
  siteContent,
  entry,
  ui,
  relatedEntries,
  areasServedLabel,
}: PracticeLocationPageProps) {
  const { locale, breadcrumbs, advocate, footer } = siteContent;
  const homePath = localizedPath(locale);
  const areasPath = localizedPath(locale, 'areas');
  const channels = getContactChannels(locale);

  const pageTitle =
    entry.isIndexable && entry.copy
      ? entry.copy.h1
      : `${entry.practiceAreaTitle} — ${entry.district.name}`;
  const breadcrumbEntries = [
    { name: breadcrumbs.home, path: homePath },
    { name: areasServedLabel, path: areasPath },
    { name: entry.district.name, path: entry.district.hubHref },
    { name: pageTitle, path: entry.href },
  ];

  if (!entry.isIndexable || !entry.copy) {
    return (
      <>
        <LocationJsonLd
          data={buildPracticeLocationJsonLd({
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
              { label: areasServedLabel, href: areasPath },
              { label: entry.district.name, href: entry.district.hubHref },
              { label: pageTitle },
            ]}
          />
          <SectionHeading
            as="h1"
            eyebrow={ui.pendingEyebrow}
            title={`${entry.practiceAreaTitle} — ${entry.district.name}`}
            description={ui.pendingLead}
          />
        </Section>

        <Section surface="white">
          <div className="max-w-3xl space-y-8">
            <NoticeCallout tone="gold">
              <h2 className="font-serif text-2xl font-medium text-charcoal">
                {ui.pendingNoticeHeading}
              </h2>
              <p className="mt-2 font-sans text-sm leading-relaxed text-muted">
                {ui.pendingNoticeBody}
              </p>
            </NoticeCallout>

            <div className="flex flex-wrap gap-6 border-t border-charcoal/12 pt-6">
              <LinkButton href={areasPath} variant="primary">
                {ui.returnAreasLabel}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </LinkButton>
              <Link
                href={entry.practiceAreaHref}
                className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
              >
                {ui.returnPracticeLabel}
              </Link>
            </div>
          </div>
        </Section>
      </>
    );
  }

  const { copy } = entry;
  const relatedLegalTopics = getLegalTopicsForPractice(locale, entry.practiceAreaSlug).slice(0, 4);
  const districtPracticeSources = getSourcesForTopicLocation(
    entry.district.slug,
    entry.practiceAreaSlug,
    locale
  );

  return (
    <>
      <LocationJsonLd
        data={buildPracticeLocationJsonLd({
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
            { label: areasServedLabel, href: areasPath },
            { label: entry.district.name, href: entry.district.hubHref },
            { label: copy.h1 },
          ]}
        />
        <SectionHeading
          as="h1"
          eyebrow={copy.eyebrow}
          title={copy.h1}
          description={copy.subtitle}
        />
      </Section>

      <Section surface="white">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            <article>
              <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                {siteContent.practice.overviewHeading}
              </h2>
              <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
              <div className="mt-5 max-w-[65ch] space-y-4 font-sans text-base leading-[1.72] text-charcoal/85">
                {copy.introParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </article>

            <article>
              <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                {copy.workHeading}
              </h2>
              <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
              <ul className="mt-5 space-y-3 border-l border-gold/55 pl-5 font-sans text-base leading-relaxed text-charcoal/85">
                {copy.workItems.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </article>

            <article>
              <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                {copy.forumHeading}
              </h2>
              <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
              <p className="mt-5 max-w-[65ch] font-sans text-base leading-[1.72] text-charcoal/85">
                {copy.forumParagraph}
              </p>
            </article>

            <article>
              <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                {copy.recordsHeading}
              </h2>
              <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
              <ul className="mt-5 space-y-3 border-l border-charcoal/20 pl-5 font-sans text-base leading-relaxed text-charcoal/85">
                {copy.recordsItems.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </article>

            <article className="border-t border-charcoal/14 pt-8">
              <h2 className="font-serif text-2xl font-medium text-charcoal">
                {copy.locationContextHeading}
              </h2>
              <p className="mt-3 max-w-[65ch] font-sans text-base leading-relaxed text-charcoal/85">
                {copy.locationContextParagraph}
              </p>
              <p className="mt-3 max-w-[65ch] border-l-2 border-gold py-1 pl-4 font-sans text-xs leading-relaxed text-muted">
                {copy.officeRelationNote}
              </p>
              <div className="mt-4">
                <Link
                  href={entry.district.hubHref}
                  className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 transition-colors hover:text-gold-accessible"
                >
                  <span>
                    {locale === 'mr'
                      ? `${entry.district.name} जिल्हा कार्यक्षेत्र पहा`
                      : `Explore ${entry.district.name} District Coverage`}
                  </span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </div>
            </article>

            {relatedLegalTopics.length > 0 ? (
              <article className="border-t border-charcoal/14 pt-8">
                <h2 className="font-serif text-2xl font-medium text-charcoal">
                  {locale === 'mr'
                    ? `${entry.practiceAreaTitle} — संबंधित विधी माहिती विषय`
                    : `Related Legal Resources for ${entry.practiceAreaTitle}`}
                </h2>
                <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {relatedLegalTopics.map((topic) => (
                    <li key={topic.slug}>
                      <Link
                        href={topic.href}
                        className="group flex min-h-[44px] items-center justify-between gap-2 border border-charcoal/14 bg-ivory-soft px-4 py-3 font-sans text-sm font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                      >
                        <span>{topic.title}</span>
                        <ArrowRight
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 text-gold-accessible transition-transform group-hover:translate-x-0.5"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </article>
            ) : null}

            <AuthoritativeSources locale={locale} sources={districtPracticeSources} />

            <article className="border-t border-charcoal/14 pt-8">
              <h2 className="font-serif text-2xl font-medium text-charcoal">
                {ui.contactSectionHeading}
              </h2>
              <p className="mt-3 max-w-[65ch] font-sans text-sm leading-relaxed text-muted">
                {ui.contactSectionBody}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-6">
                <LinkButton href={channels.contactFormHref} variant="primary">
                  {ui.contactCtaLabel}
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </LinkButton>
                <Link
                  href={channels.officeHref}
                  className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
                >
                  {siteContent.home.officeLinkLabel}
                </Link>
                {channels.hasVerifiedEmail && channels.emailHref ? (
                  <a
                    href={channels.emailHref}
                    className="inline-flex min-h-[44px] items-center gap-2 break-all font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible sm:break-normal"
                  >
                    <Mail aria-hidden="true" className="h-4 w-4 shrink-0 text-gold-accessible" />
                    <span>{channels.emailDisplay}</span>
                  </a>
                ) : null}
              </div>
            </article>
          </div>

          <aside className="space-y-8 lg:col-span-4">
            <section aria-labelledby="verified-advocate-heading">
              <h2 id="verified-advocate-heading" className="sr-only">
                {ui.advocatesHeading}
              </h2>
              {entry.verifiedAdvocates.map((advProfile) => (
                <AdvocateCoverageCard
                  key={advProfile.advocateId}
                  advocate={advProfile}
                  districtName={entry.district.name}
                  enrolmentLabel={advocate.enrolmentNumberLabel}
                  languagesLabel={advocate.languagesLabel}
                  profileLinkLabel={siteContent.home.advocateLinkLabel}
                />
              ))}
            </section>

            {relatedEntries.length > 0 ? (
              <div className="border-t border-charcoal/14 pt-6">
                <h2 className="font-serif text-xl font-medium text-charcoal">
                  {ui.relatedHeading}
                </h2>
                <ul className="mt-4 divide-y divide-charcoal/12 border-y border-charcoal/12">
                  {relatedEntries.map((related) => (
                    <li key={related.slug}>
                      <Link
                        href={related.href}
                        className="group flex min-h-[44px] items-center justify-between gap-2 py-2.5 font-sans text-sm font-medium text-charcoal hover:text-gold-accessible"
                      >
                        <span>{related.copy?.h1 ?? related.practiceAreaTitle}</span>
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

            <div className="border-l-2 border-gold py-1 pl-4">
              <p className="font-sans text-[11px] font-medium text-charcoal/80">
                {locale === 'mr'
                  ? SITE_ENTITY.editorialGovernance.reviewLabelMr
                  : SITE_ENTITY.editorialGovernance.reviewLabelEn}
              </p>
              <p className="mt-2 font-sans text-xs leading-relaxed text-muted">
                {ui.declarationDisclaimer}
              </p>
              <div className="mt-3 flex flex-col gap-1">
                <Link
                  href={entry.practiceAreaHref}
                  className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                >
                  {entry.practiceAreaTitle}
                </Link>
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
