import Link from 'next/link';
import { ArrowRight, Mail, Phone } from 'lucide-react';
import { getContactChannels } from '@/lib/contact-directory';
import type { LegalTopicEntry, TopicLocationEntry } from '@/lib/legal-topics';
import { getLegalResourcesUi } from '@/lib/legal-topics';
import { SITE_ENTITY } from '@/lib/site-entity';
import type { SiteContent } from '@/lib/types';
import { localizedPath } from '@/lib/utils';
import { LinkButton } from '@/components/common/Button';
import { NoticeCallout } from '@/components/common/SurfaceCard';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { AuthoritativeSources } from '@/components/seo/EntitySummaryAndSources';
import { LocationBreadcrumb } from '@/components/seo/LocationBreadcrumb';
import { getSourcesForLegalTopic } from '@/lib/seo/legal-source-registry';
import {
  LocationJsonLd,
  buildLegalTopicJsonLd,
} from '@/components/seo/LocationJsonLd';

interface LegalTopicPageProps {
  siteContent: SiteContent;
  entry: LegalTopicEntry;
  selectiveGuides: TopicLocationEntry[];
}

export function LegalTopicPage({
  siteContent,
  entry,
  selectiveGuides,
}: LegalTopicPageProps) {
  const { locale, breadcrumbs, footer } = siteContent;
  const ui = getLegalResourcesUi(locale);
  const isMr = locale === 'mr';
  const homePath = localizedPath(locale);
  const hubPath = localizedPath(locale, 'legal-resources');
  const channels = getContactChannels(locale);

  const breadcrumbEntries = [
    { name: breadcrumbs.home, path: homePath },
    { name: breadcrumbs.legalResources ?? ui.backToHubLabel, path: hubPath },
    { name: entry.title, path: entry.href },
  ];

  return (
    <>
      <LocationJsonLd
        data={buildLegalTopicJsonLd({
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
            { label: breadcrumbs.legalResources ?? ui.backToHubLabel, href: hubPath },
            { label: entry.title },
          ]}
        />
        <SectionHeading
          as="h1"
          eyebrow={entry.eyebrow}
          title={entry.h1}
          description={entry.introduction}
        />
      </Section>

      <Section surface="white">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            <NoticeCallout
              aria-label={isMr ? 'संक्षिप्त कायदेशीर सारांश' : 'Direct Legal Reference Summary'}
            >
              <h2 className="font-serif text-xl font-medium text-charcoal sm:text-2xl">
                {isMr
                  ? `${entry.title} म्हणजे काय आणि यात कोणत्या कायदेशीर बाबी येतात?`
                  : `What does ${entry.title} involve?`}
              </h2>
              <p className="mt-2 font-sans text-sm leading-relaxed text-charcoal/90">
                {entry.introduction}
              </p>
              <p className="mt-2 font-sans text-xs leading-relaxed text-muted">
                {entry.whenAdviceRelevant}
              </p>
            </NoticeCallout>

            <article className="space-y-4">
              <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                {ui.meaningHeading}
              </h2>
              <div aria-hidden="true" className="h-px w-12 bg-gold/75" />
              <div className="space-y-4 font-sans text-base leading-relaxed text-charcoal/90">
                {entry.generalMeaning.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </article>

            <div className="border-t border-charcoal/14 pt-8">
              <h2 className="font-serif text-2xl font-medium text-charcoal">
                {ui.situationsHeading}
              </h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {entry.commonSituations.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 border border-charcoal/12 bg-ivory-soft p-4 font-sans text-sm leading-relaxed text-charcoal/90"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 bg-gold"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-charcoal/14 pt-8">
              <h2 className="font-serif text-2xl font-medium text-charcoal">
                {ui.documentsHeading}
              </h2>
              <ul className="mt-5 space-y-2.5">
                {entry.relevantDocuments.map((doc) => (
                  <li
                    key={doc}
                    className="flex items-start gap-3 font-sans text-sm leading-relaxed text-charcoal/90"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 bg-gold"
                    />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-charcoal/14 pt-8">
              <h2 className="font-serif text-2xl font-medium text-charcoal">
                {ui.processHeading}
              </h2>
              <p className="mt-4 font-sans text-base leading-relaxed text-charcoal/90">
                {entry.generalProcess}
              </p>
            </div>

            <div className="border-t border-charcoal/14 pt-8">
              <h2 className="font-serif text-2xl font-medium text-charcoal">
                {ui.whenAdviceHeading}
              </h2>
              <p className="mt-4 font-sans text-base leading-relaxed text-charcoal/90">
                {entry.whenAdviceRelevant}
              </p>
            </div>

            {selectiveGuides.length > 0 ? (
              <div className="border-t border-charcoal/14 pt-8">
                <h2 className="font-serif text-2xl font-medium text-charcoal">
                  {ui.selectiveGuidesHeading}
                </h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {selectiveGuides.map((guide) => (
                    <Link
                      key={guide.key}
                      href={guide.href}
                      className="group flex flex-col justify-between border border-charcoal/14 bg-ivory-soft p-4 transition-colors hover:border-gold"
                    >
                      <div>
                        <p className="font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-gold-accessible">
                          {guide.districtName} · {guide.locationDisplay}
                        </p>
                        <p className="mt-1.5 font-serif text-lg font-medium text-charcoal group-hover:text-gold-accessible">
                          {guide.h1}
                        </p>
                        <p className="mt-1 font-sans text-xs text-muted">
                          {guide.advocateName}
                        </p>
                      </div>
                      <span className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 font-sans text-xs font-medium text-charcoal underline decoration-gold underline-offset-4">
                        <span>{isMr ? 'स्थानिक माहिती पहा' : 'View City Guide'}</span>
                        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}

            {entry.faqs.length > 0 ? (
              <div className="border-t border-charcoal/14 pt-8">
                <h2 className="font-serif text-2xl font-medium text-charcoal">
                  {ui.faqsHeading}
                </h2>
                <div className="mt-5 space-y-4">
                  {entry.faqs.map((faq) => (
                    <div
                      key={faq.question}
                      className="border border-charcoal/14 bg-ivory-soft p-5"
                    >
                      <h3 className="font-serif text-lg font-medium text-charcoal">
                        {faq.question}
                      </h3>
                      <p className="mt-2 font-sans text-sm leading-relaxed text-charcoal/85">
                        {faq.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <AuthoritativeSources
              locale={locale}
              sources={getSourcesForLegalTopic({
                topicSlug: entry.slug,
                practiceSlug: entry.practiceSlug,
                locale,
              })}
            />
          </div>

          <aside className="space-y-8 lg:col-span-4">
            <div className="border-t-2 border-charcoal bg-ivory-soft p-6">
              <p className="font-sans text-xs font-medium uppercase tracking-[0.2em] text-gold-accessible">
                {ui.relatedPracticeHeading}
              </p>
              <p className="mt-2 font-serif text-2xl font-medium text-charcoal">
                {entry.practiceTitle}
              </p>
              <Link
                href={entry.practiceHref}
                className="mt-4 inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
              >
                <span>
                  {isMr ? `${entry.practiceTitle} पृष्ठ पहा` : `Explore ${entry.practiceTitle}`}
                </span>
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>

            {entry.serviceLocationLinks.length > 0 ? (
              <div className="border-t border-charcoal/14 pt-6">
                <h2 className="font-serif text-xl font-medium text-charcoal">
                  {ui.serviceLocationLinksHeading}
                </h2>
                <ul className="mt-4 divide-y divide-charcoal/12 border-y border-charcoal/12">
                  {entry.serviceLocationLinks.map((ref) => (
                    <li key={ref.locationSlug}>
                      <Link
                        href={ref.href}
                        className="group flex min-h-[44px] items-center justify-between gap-2 py-2.5 font-sans text-sm font-medium text-charcoal hover:text-gold-accessible"
                      >
                        <span>
                          {ref.serviceTitle} — {ref.locationName}
                        </span>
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

            {entry.featuredLocations.length > 0 ? (
              <div className="border-t border-charcoal/14 pt-6">
                <h2 className="font-serif text-xl font-medium text-charcoal">
                  {ui.relatedLocationsHeading}
                </h2>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {entry.featuredLocations.map((loc) => (
                    <li key={loc.slug}>
                      <Link
                        href={isMr ? loc.mrHref : loc.enHref}
                        className="inline-flex min-h-[44px] items-center border border-charcoal/14 bg-ivory-soft px-3 py-2 font-sans text-xs font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                      >
                        {isMr ? loc.nameMr : loc.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {entry.assignedAdvocates.length > 0 ? (
              <div className="border-t border-charcoal/14 pt-6">
                <h2 className="font-serif text-xl font-medium text-charcoal">
                  {ui.responsibleAdvocatesHeading}
                </h2>
                <ul className="mt-4 space-y-3">
                  {entry.assignedAdvocates.map((adv) => (
                    <li key={adv.advocateId}>
                      <Link
                        href={adv.href}
                        className="group flex min-h-[44px] flex-col justify-center border border-charcoal/14 bg-ivory-soft p-4 transition-colors hover:border-gold"
                      >
                        <span className="font-serif text-base font-medium text-charcoal group-hover:text-gold-accessible">
                          {adv.name}
                        </span>
                        <span className="mt-0.5 font-sans text-xs text-muted">
                          {adv.regionLabel}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {entry.relatedTopics.length > 0 ? (
              <div className="border-t border-charcoal/14 pt-6">
                <h2 className="font-serif text-xl font-medium text-charcoal">
                  {ui.relatedTopicsHeading}
                </h2>
                <ul className="mt-4 divide-y divide-charcoal/12 border-y border-charcoal/12">
                  {entry.relatedTopics.map((rel) => (
                    <li key={rel.slug}>
                      <Link
                        href={rel.href}
                        className="group flex min-h-[44px] items-center justify-between gap-2 py-2.5 font-sans text-sm font-medium text-charcoal hover:text-gold-accessible"
                      >
                        <span>{rel.title}</span>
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

            <div className="border border-charcoal/14 bg-ivory-soft p-6">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-gold-accessible">
                {ui.statutoryReviewLabel}
              </p>
              <p className="mt-1 font-sans text-xs leading-relaxed text-charcoal/85">
                {ui.statutoryReviewStatus}
              </p>
              <p className="mt-2 font-sans text-[11px] font-medium text-muted">
                {isMr
                  ? SITE_ENTITY.editorialGovernance.reviewLabelMr
                  : SITE_ENTITY.editorialGovernance.reviewLabelEn}
              </p>
              <p className="mt-3 border-t border-charcoal/12 pt-3 font-sans text-xs leading-relaxed text-charcoal/85">
                {ui.disclaimerNote}
              </p>
              <div className="mt-5 flex flex-col gap-3">
                <LinkButton href={channels.contactFormHref}>
                  {ui.contactEnquiryLabel}
                </LinkButton>
                {channels.phoneHref ? (
                  <LinkButton
                    href={channels.phoneHref}
                    variant="outline"
                    size="sm"
                    className="tracking-[0.12em]"
                  >
                    <Phone aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                    <span>{siteContent.office.phoneValue}</span>
                  </LinkButton>
                ) : null}
                {channels.hasVerifiedEmail && channels.emailHref ? (
                  <LinkButton
                    href={channels.emailHref}
                    variant="outline"
                    size="sm"
                    className="normal-case tracking-normal break-all"
                  >
                    <Mail aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                    <span>{channels.emailDisplay}</span>
                  </LinkButton>
                ) : null}
              </div>
              <div className="mt-4 flex flex-wrap gap-4 border-t border-charcoal/12 pt-4">
                <Link
                  href={hubPath}
                  className="inline-flex min-h-[44px] items-center font-sans text-xs font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                >
                  {ui.backToHubLabel}
                </Link>
                <Link
                  href={localizedPath(locale, 'office')}
                  className="inline-flex min-h-[44px] items-center font-sans text-xs font-medium text-charcoal underline decoration-gold/70 underline-offset-4 hover:text-gold-accessible"
                >
                  {siteContent.home.officeLinkLabel}
                </Link>
                <Link
                  href={localizedPath(locale, 'declaration')}
                  className="inline-flex min-h-[44px] items-center font-sans text-xs font-medium text-muted underline decoration-charcoal/25 underline-offset-4 hover:text-charcoal"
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
