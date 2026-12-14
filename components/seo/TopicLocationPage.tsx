import Link from 'next/link';
import { ArrowRight, Mail, Phone } from 'lucide-react';
import { getVerifiedAdvocatesForCoverage } from '@/lib/advocate-directory';
import { getContactChannels } from '@/lib/contact-directory';
import { getOfficeSnapshot } from '@/lib/office';
import { SITE_ENTITY } from '@/lib/site-entity';
import {
  getLegalResourcesUi,
  type TopicLocationEntry,
} from '@/lib/legal-topics';
import type { SiteContent } from '@/lib/types';
import { localizedPath } from '@/lib/utils';
import { AdvocateCoverageCard } from '@/components/advocate/AdvocateCoverageCard';
import { LinkButton } from '@/components/common/Button';
import { NoticeCallout } from '@/components/common/SurfaceCard';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { getSourcesForTopicLocation } from '@/lib/content-sources';
import { AuthoritativeSources } from '@/components/seo/EntitySummaryAndSources';
import { LocationBreadcrumb } from '@/components/seo/LocationBreadcrumb';
import {
  LocationJsonLd,
  buildTopicLocationJsonLd,
} from '@/components/seo/LocationJsonLd';

interface TopicLocationPageProps {
  siteContent: SiteContent;
  entry: TopicLocationEntry;
  siblingGuides: TopicLocationEntry[];
}

export function TopicLocationPage({
  siteContent,
  entry,
  siblingGuides,
}: TopicLocationPageProps) {
  const { locale, breadcrumbs, advocate, footer } = siteContent;
  const ui = getLegalResourcesUi(locale);
  const isMr = locale === 'mr';
  const homePath = localizedPath(locale);
  const hubPath = localizedPath(locale, 'legal-resources');
  const channels = getContactChannels(locale);
  const officeSnapshot = getOfficeSnapshot(locale);

  const responsibleAdvocates = getVerifiedAdvocatesForCoverage({
    locale,
    districtSlug: entry.districtSlug,
    locationSlug: entry.locationSlug,
    practiceAreaSlug: entry.practiceSlug,
  });

  const breadcrumbEntries = [
    { name: breadcrumbs.home, path: homePath },
    { name: breadcrumbs.legalResources ?? ui.backToHubLabel, path: hubPath },
    { name: entry.topicTitle, path: entry.topicHref },
    { name: entry.locationDisplay, path: entry.href },
  ];

  return (
    <>
      <LocationJsonLd
        data={buildTopicLocationJsonLd({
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
            { label: entry.topicTitle, href: entry.topicHref },
            { label: entry.locationDisplay },
          ]}
        />
        <SectionHeading
          as="h1"
          eyebrow={`${entry.practiceTitle} · ${entry.locationDisplay}, ${entry.districtName}`}
          title={entry.h1}
          description={entry.subtitle}
        />
      </Section>

      <Section surface="white">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            <NoticeCallout as="div">
              <p className="font-sans text-xs font-medium uppercase tracking-[0.18em] text-gold-accessible">
                {entry.advocateName} · {entry.advocateDesignation}
              </p>
              <p className="mt-2 font-sans text-xs leading-relaxed text-charcoal/85">
                {isMr
                  ? `संपर्क व व्हॉट्सअ‍ॅप: ${officeSnapshot.phoneDisplay} · ईमेल: ${officeSnapshot.email} · उपलब्धता: ${officeSnapshot.availability} · कार्यालय वेळ: ${officeSnapshot.officeHours} · `
                  : `Mobile & WhatsApp: ${officeSnapshot.phoneDisplay} · Email: ${officeSnapshot.email} · Availability: ${officeSnapshot.availability} · Office Hours: ${officeSnapshot.officeHours} · `}
                <Link
                  href={localizedPath(locale, 'office')}
                  className="font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                >
                  {isMr ? 'मुख्य कार्यालय तपशील (पिंपळनेर) पहा' : 'View Pimpalner Central Office Particulars'}
                </Link>
              </p>
            </NoticeCallout>

            <article className="space-y-4">
              <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                {isMr
                  ? `${entry.locationDisplay} येथील कायदेशीर संदर्भ`
                  : `Local Court & Procedural Context in ${entry.locationDisplay}`}
              </h2>
              <div aria-hidden="true" className="h-px w-12 bg-gold/75" />
              <p className="font-sans text-base leading-relaxed text-charcoal/90">
                {entry.localFocusParagraph}
              </p>
              <ul className="mt-4 space-y-2.5">
                {entry.localForumConsiderations.map((note) => (
                  <li
                    key={note}
                    className="flex items-start gap-3 border border-charcoal/12 bg-ivory-soft p-4 font-sans text-sm leading-relaxed text-charcoal/90"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 bg-gold"
                    />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </article>

            <div className="border-t border-charcoal/14 pt-8">
              <h2 className="font-serif text-2xl font-medium text-charcoal">
                {ui.meaningHeading}
              </h2>
              <p className="mt-4 font-sans text-base leading-relaxed text-charcoal/90">
                {entry.topicIntroduction}
              </p>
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
              <p className="mt-4 font-sans text-sm leading-relaxed text-charcoal/90">
                {entry.documentsLocalNote}
              </p>
              <ul className="mt-4 space-y-2">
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
              <p className="mt-4 font-sans text-sm leading-relaxed text-charcoal/85">
                {entry.whenAdviceRelevant}
              </p>
            </div>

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
              sources={getSourcesForTopicLocation(entry.districtSlug, entry.practiceSlug, locale)}
            />
          </div>

          <aside className="space-y-8 lg:col-span-4">
            {responsibleAdvocates.map((adv) => (
              <AdvocateCoverageCard
                key={adv.advocateId}
                advocate={adv}
                districtName={`${entry.locationDisplay}, ${entry.districtName}`}
                languagesLabel={advocate.languagesLabel}
                profileLinkLabel={siteContent.home.advocateLinkLabel}
              />
            ))}

            <div className="border-t border-charcoal/14 pt-6">
              <h2 className="font-serif text-xl font-medium text-charcoal">
                {isMr ? 'संबंधित संदर्भ पृष्ठे' : 'Connected Practice & Jurisdiction Pages'}
              </h2>
              <ul className="mt-4 divide-y divide-charcoal/12 border-y border-charcoal/12">
                <li>
                  <Link
                    href={entry.serviceLocationHref}
                    className="group flex min-h-[44px] items-center justify-between gap-2 py-2.5 font-sans text-sm font-medium text-charcoal hover:text-gold-accessible"
                  >
                    <span>
                      {entry.practiceTitle} — {entry.locationDisplay}
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-gold-accessible"
                    />
                  </Link>
                </li>
                <li>
                  <Link
                    href={entry.topicHref}
                    className="group flex min-h-[44px] items-center justify-between gap-2 py-2.5 font-sans text-sm font-medium text-charcoal hover:text-gold-accessible"
                  >
                    <span>{entry.topicTitle}</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-gold-accessible"
                    />
                  </Link>
                </li>
                <li>
                  <Link
                    href={entry.locationHref}
                    className="group flex min-h-[44px] items-center justify-between gap-2 py-2.5 font-sans text-sm font-medium text-charcoal hover:text-gold-accessible"
                  >
                    <span>
                      {entry.locationDisplay} ({entry.districtName})
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-gold-accessible"
                    />
                  </Link>
                </li>
                <li>
                  <Link
                    href={entry.practiceHref}
                    className="group flex min-h-[44px] items-center justify-between gap-2 py-2.5 font-sans text-sm font-medium text-charcoal hover:text-gold-accessible"
                  >
                    <span>{entry.practiceTitle}</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-gold-accessible"
                    />
                  </Link>
                </li>
                <li>
                  <Link
                    href={entry.districtHubHref}
                    className="group flex min-h-[44px] items-center justify-between gap-2 py-2.5 font-sans text-sm font-medium text-charcoal hover:text-gold-accessible"
                  >
                    <span>{entry.districtName}</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-gold-accessible"
                    />
                  </Link>
                </li>
              </ul>
            </div>

            {siblingGuides.length > 0 ? (
              <div className="border-t border-charcoal/14 pt-6">
                <h2 className="font-serif text-xl font-medium text-charcoal">
                  {isMr ? 'इतर संबंधित शहर मार्गदर्शक' : 'Related City Topic Guides'}
                </h2>
                <ul className="mt-4 space-y-2">
                  {siblingGuides.slice(0, 5).map((peer) => (
                    <li key={peer.key}>
                      <Link
                        href={peer.href}
                        className="inline-flex min-h-[44px] items-center gap-1.5 font-sans text-sm font-medium text-charcoal underline decoration-gold/70 underline-offset-4 hover:text-gold-accessible"
                      >
                        <span>{peer.h1}</span>
                        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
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
                    <span>{channels.phoneDisplay}</span>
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
