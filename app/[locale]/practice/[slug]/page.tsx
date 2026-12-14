import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent, getPracticeArea, getRelatedPracticeAreas } from '@/content';
import { LOCALES, PRACTICE_SLUGS } from '@/lib/constants';
import { getAllDistricts } from '@/lib/location-directory';
import { getLegalTopicsForPractice } from '@/lib/legal-topics';
import { getPracticeLocationLinksForPractice } from '@/lib/practice-directory';
import { getServiceLocationEntriesForService } from '@/lib/service-location-matrix';
import {
  buildBreadcrumbJsonLd,
  buildNotFoundMetadata,
  buildPageMetadata,
  buildPracticeAreaServiceJsonLd,
  buildWebPageJsonLd,
} from '@/lib/seo';
import { isValidLocale, localizedPath } from '@/lib/utils';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { JsonLd } from '@/components/common/JsonLd';
import { buildFaqPageEntity } from '@/lib/entities/entity-jsonld';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { AuthoritativeSources } from '@/components/seo/EntitySummaryAndSources';
import { getSourcesForPractice } from '@/lib/content-sources';

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap((locale) =>
    PRACTICE_SLUGS.map((slug) => ({ locale, slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) {
    return buildNotFoundMetadata('en');
  }
  const area = getPracticeArea(locale, slug);
  if (!area) {
    return buildNotFoundMetadata(locale);
  }

  return buildPageMetadata({
    locale,
    subpath: `practice/${area.slug}`,
    title: area.seoTitle,
    description: area.seoDescription,
  });
}

export default async function PracticeDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const area = getPracticeArea(locale, slug);
  if (!area) {
    notFound();
  }

  const content = getContent(locale);
  const { practice, breadcrumbs } = content;
  const relatedAreas = getRelatedPracticeAreas(locale, area.relatedSlugs);
  const regionalEntries = getPracticeLocationLinksForPractice(locale, area.slug);
  const serviceLocationEntries = getServiceLocationEntriesForService(locale, area.slug);
  const allDistricts = getAllDistricts(locale);

  const homePath = localizedPath(locale);
  const practicePath = localizedPath(locale, 'practice');
  const detailPath = localizedPath(locale, `practice/${area.slug}`);

  const serviceJsonLd = buildPracticeAreaServiceJsonLd({
    locale,
    subpath: `practice/${area.slug}`,
    practiceSlug: area.slug,
    serviceName: area.title,
    description: area.seoDescription,
  });
  const practiceSources = getSourcesForPractice(area.slug, locale);
  const faqJsonLd = buildFaqPageEntity([
    { question: area.geoQuestion, answer: area.geoAnswer },
  ]);

  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            locale,
            subpath: `practice/${area.slug}`,
            title: area.seoTitle,
            description: area.seoDescription,
            aboutId: serviceJsonLd['@id'],
            mainEntityId: serviceJsonLd['@id'],
            hasBreadcrumb: true,
            citations: practiceSources.map((s) => s.url),
          }),
          serviceJsonLd,
          ...(faqJsonLd ? [faqJsonLd] : []),
          buildBreadcrumbJsonLd([
            { name: breadcrumbs.home, path: homePath },
            { name: breadcrumbs.practice, path: practicePath },
            { name: area.title, path: detailPath },
          ]),
        ]}
      />

      <Section surface="ivory" spacing="hero">
        <Breadcrumb
          ariaLabel={breadcrumbs.ariaLabel}
          items={[
            { label: breadcrumbs.home, href: homePath },
            { label: breadcrumbs.practice, href: practicePath },
            { label: area.title },
          ]}
        />
        <SectionHeading
          as="h1"
          eyebrow={`${practice.eyebrow} · ${area.number}`}
          title={area.title}
          description={area.shortSummary}
        />
      </Section>

      <Section surface="white">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            <aside className="border-l-2 border-gold bg-ivory-soft p-5 sm:p-6">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-gold-accessible">
                {locale === 'mr' ? 'संक्षिप्त विधी सारांश' : 'Practice Summary'}
              </p>
              <h2 className="mt-1.5 font-serif text-xl font-medium text-charcoal sm:text-2xl">
                {area.geoQuestion}
              </h2>
              <p className="mt-2.5 max-w-[65ch] font-sans text-sm leading-relaxed text-charcoal/90 sm:text-base">
                {area.geoAnswer}
              </p>
            </aside>

            <article>
              <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                {practice.overviewHeading}
              </h2>
              <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
              <p className="mt-5 font-sans text-base leading-relaxed text-charcoal/85">
                {area.overview}
              </p>
            </article>

            <article>
              <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                {area.natureOfWorkHeading}
              </h2>
              <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
              <ul className="mt-5 space-y-3 border-l border-gold/55 pl-5 font-sans text-base leading-relaxed text-charcoal/85">
                {area.natureOfWork.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </article>

            <article>
              <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                {area.servicesHeading}
              </h2>
              <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
              <ul className="mt-5 space-y-3 border-l border-charcoal/20 pl-5 font-sans text-base leading-relaxed text-charcoal/85">
                {area.servicesProvided.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </article>

            <article>
              <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                {area.documentationHeading}
              </h2>
              <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
              <ul className="mt-5 space-y-3 border-l border-gold/45 pl-5 font-sans text-base leading-relaxed text-charcoal/85">
                {area.typicalDocuments.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </article>

            <article>
              <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                {area.proceduralContextHeading}
              </h2>
              <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
              <p className="mt-5 max-w-[65ch] font-sans text-base leading-relaxed text-charcoal/85">
                {area.proceduralContext}
              </p>
              <p className="mt-4 max-w-[65ch] border-l-2 border-gold py-1 pl-4 font-sans text-xs leading-relaxed text-muted">
                {area.proceduralDisclaimer}
              </p>
            </article>

            {serviceLocationEntries.length > 0 ? (
              <article>
                <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                  {locale === 'mr'
                    ? `जिल्हा व तालुका स्तरावर ${area.title}`
                    : `${area.title} Across Covered Locations`}
                </h2>
                <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
                <p className="mt-3 max-w-[65ch] font-sans text-sm leading-relaxed text-muted">
                  {locale === 'mr'
                    ? `${area.title} कामाची जबाबदारी त्या-त्या जिल्ह्यातील नियुक्त वकिलांकडे आहे. प्रत्येक शहर व तालुक्यासाठी स्वतंत्र कार्यपद्धती, संबंधित न्यायालयीन संदर्भ आणि कागदपत्रांची माहिती खालीलप्रमाणे उपलब्ध आहे.`
                    : `Every covered city and taluka for ${area.title} is handled by its mapped district advocate. Select a location below to review applicable forum context, document scrutiny notes, and direct enquiry channels.`}
                </p>
                <div className="mt-5 space-y-5">
                  {allDistricts.map((district) => {
                    const districtEntries = serviceLocationEntries.filter(
                      (entry) => entry.districtSlug === district.slug
                    );
                    if (districtEntries.length === 0) {
                      return null;
                    }
                    return (
                      <div
                        key={district.slug}
                        className="border border-charcoal/14 bg-ivory-soft p-5"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="font-serif text-lg font-medium text-charcoal">
                            <Link
                              href={district.hubHref}
                              className="inline-flex min-h-[44px] items-center gap-1.5 underline decoration-gold/70 underline-offset-4 hover:text-gold-accessible"
                            >
                              <span>
                                {district.name}, {district.stateName}
                              </span>
                              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-gold-accessible" />
                            </Link>
                          </h3>
                          <span className="font-sans text-xs text-muted">
                            {districtEntries[0]?.advocateName}
                          </span>
                        </div>
                        <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                          {districtEntries.map((entry) => (
                            <li key={entry.locationSlug}>
                              <Link
                                href={entry.href}
                                className="group flex min-h-[44px] items-center justify-between border border-charcoal/12 bg-white px-3 py-2 font-sans text-xs font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                              >
                                <span>{entry.locationName}</span>
                                <ArrowRight
                                  aria-hidden="true"
                                  className="h-3.5 w-3.5 shrink-0 text-gold-accessible transition-transform group-hover:translate-x-0.5"
                                />
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </article>
            ) : area.slug === 'high-court-matters' ? (
              <article className="border border-charcoal/14 bg-ivory-soft p-6">
                <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                  {locale === 'mr'
                    ? 'संबंधित खंडपीठ व प्रादेशिक संदर्भ'
                    : 'Appellate Forum & Jurisdictional Scope'}
                </h2>
                <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
                <p className="mt-4 max-w-[65ch] font-sans text-sm leading-relaxed text-charcoal/85">
                  {locale === 'mr'
                    ? 'तालुका व जिल्हा न्यायालयांमधील प्रकरणांवरील अपिले, पुनरीक्षण व घटनात्मक रिट याचिका या मुंबई उच्च न्यायालय, औरंगाबाद खंडपीठ (छत्रपती संभाजीनगर) येथे प्रकरणाचे स्वरूप व लागू अधिकारक्षेत्राच्या अधीन राहून दाखल केल्या जातात.'
                    : 'Appellate, revision, bail, PIL, and writ proceedings arising from subordinate Taluka and District Courts are conducted before the Bombay High Court, Bench at Aurangabad (Chhatrapati Sambhajinagar), subject to the nature of the matter and applicable court jurisdiction.'}
                </p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <Link
                    href={localizedPath(locale, 'advocates/chandan-d-shirsath')}
                    className="flex min-h-[44px] items-center justify-between border border-charcoal/14 bg-white px-4 py-2.5 font-sans text-xs font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                  >
                    <span>
                      {locale === 'mr'
                        ? 'प्रमुख अधिवक्ता: अ‍ॅड. चंदन डी. शिरसाठ'
                        : 'Principal Advocate: Adv. Chandan D. Shirsath'}
                    </span>
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-gold-accessible" />
                  </Link>
                  <Link
                    href={localizedPath(locale, 'areas')}
                    className="flex min-h-[44px] items-center justify-between border border-charcoal/14 bg-white px-4 py-2.5 font-sans text-xs font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                  >
                    <span>
                      {locale === 'mr'
                        ? 'न्यायालयीन स्तर व खंडपीठ कार्यक्षेत्र'
                        : 'Court Coverage & Aurangabad Bench Scope'}
                    </span>
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-gold-accessible" />
                  </Link>
                  <Link
                    href={localizedPath(locale, 'areas-served/dhule')}
                    className="flex min-h-[44px] items-center justify-between border border-charcoal/14 bg-white px-4 py-2.5 font-sans text-xs font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                  >
                    <span>{locale === 'mr' ? 'धुळे जिल्हा कार्यक्षेत्र' : 'Dhule District Coverage'}</span>
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-gold-accessible" />
                  </Link>
                  <Link
                    href={localizedPath(locale, 'areas-served/nandurbar')}
                    className="flex min-h-[44px] items-center justify-between border border-charcoal/14 bg-white px-4 py-2.5 font-sans text-xs font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                  >
                    <span>{locale === 'mr' ? 'नंदुरबार जिल्हा कार्यक्षेत्र' : 'Nandurbar District Coverage'}</span>
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-gold-accessible" />
                  </Link>
                </div>
              </article>
            ) : (
              <article className="border border-charcoal/14 bg-ivory-soft p-6">
                <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                  {locale === 'mr'
                    ? 'प्रादेशिक समन्वय व दस्तऐवज परीक्षण'
                    : 'Geographic Scope & Document Consultation'}
                </h2>
                <div aria-hidden="true" className="mt-3 h-px w-12 bg-gold/75" />
                <p className="mt-4 max-w-[65ch] font-sans text-sm leading-relaxed text-charcoal/85">
                  {practice.lead}
                </p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <Link
                    href={localizedPath(locale, 'office')}
                    className="flex min-h-[44px] items-center justify-between border border-charcoal/14 bg-white px-4 py-2.5 font-sans text-xs font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                  >
                    <span>
                      {locale === 'mr'
                        ? 'पिंपळनेर कार्यालय व भेटीची वेळ'
                        : 'Pimpalner Office & Consultation Hours'}
                    </span>
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-gold-accessible" />
                  </Link>
                  <Link
                    href={localizedPath(locale, 'contact')}
                    className="flex min-h-[44px] items-center justify-between border border-charcoal/14 bg-white px-4 py-2.5 font-sans text-xs font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                  >
                    <span>
                      {locale === 'mr'
                        ? 'प्रकरण तपासणीसाठी लेखी चौकशी'
                        : 'Written Enquiry for Matter Review'}
                    </span>
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-gold-accessible" />
                  </Link>
                  {area.slug !== 'legal-consultation' ? (
                    <>
                      <Link
                        href={localizedPath(locale, 'legal-resources/legal-opinion-and-case-assessment')}
                        className="flex min-h-[44px] items-center justify-between border border-charcoal/14 bg-white px-4 py-2.5 font-sans text-xs font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                      >
                        <span>
                          {locale === 'mr'
                            ? 'प्रकरण मूल्यांकन व दस्तऐवज तपासणी मार्गदर्शक'
                            : 'Legal Opinion & Case Assessment Guide'}
                        </span>
                        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-gold-accessible" />
                      </Link>
                      <Link
                        href={localizedPath(locale, 'legal-resources/limitation-and-jurisdiction-assessment')}
                        className="flex min-h-[44px] items-center justify-between border border-charcoal/14 bg-white px-4 py-2.5 font-sans text-xs font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                      >
                        <span>
                          {locale === 'mr'
                            ? 'कालमर्यादा व न्यायालयीन अधिकारक्षेत्र मार्गदर्शक'
                            : 'Limitation & Jurisdiction Assessment Guide'}
                        </span>
                        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-gold-accessible" />
                      </Link>
                    </>
                  ) : null}
                </div>
              </article>
            )}

            {(() => {
              const relatedTopics = getLegalTopicsForPractice(locale, area.slug);
              if (relatedTopics.length === 0) return null;
              return (
                <article className="border-t border-charcoal/14 pt-10">
                  <div className="flex flex-wrap items-baseline justify-between gap-4">
                    <h2 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                      {locale === 'mr'
                        ? `${area.title} — संबंधित विधी माहिती विषय`
                        : `${area.title} — Related Legal Guides`}
                    </h2>
                    <Link
                      href={localizedPath(locale, 'legal-resources')}
                      className="inline-flex min-h-[44px] items-center gap-1.5 font-sans text-xs font-medium uppercase tracking-[0.14em] text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                    >
                      <span>
                        {locale === 'mr' ? 'विधी माहिती केंद्र' : 'Legal Resources'}
                      </span>
                      <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  <ul className="mt-5 grid gap-3 sm:grid-cols-3">
                    {relatedTopics.map((topic) => (
                      <li key={topic.slug}>
                        <Link
                          href={topic.href}
                          className="flex min-h-[44px] flex-col justify-between border border-charcoal/14 bg-ivory-soft p-4 transition-colors hover:border-gold"
                        >
                          <span className="font-serif text-base font-medium text-charcoal hover:text-gold-accessible">
                            {topic.title}
                          </span>
                          <span className="mt-2 inline-flex items-center gap-1 font-sans text-xs font-medium text-gold-accessible">
                            <span>{locale === 'mr' ? 'संदर्भ वाचा' : 'Read Guide'}</span>
                            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })()}

            <AuthoritativeSources locale={locale} sources={practiceSources} includeReviewStamp />

            <div className="border-t border-charcoal/12 pt-6">
              <Link
                href={practicePath}
                className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
              >
                <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                {practice.backToAllLabel}
              </Link>
            </div>
          </div>

          <aside className="space-y-8 lg:col-span-4">
            <div className="border-t-2 border-charcoal pt-6">
              <h2 className="font-serif text-xl font-medium text-charcoal">
                {practice.relatedHeading}
              </h2>
              <ul className="mt-4 divide-y divide-charcoal/12 border-y border-charcoal/12">
                {relatedAreas.map((related) => (
                  <li key={related.slug}>
                    <Link
                      href={localizedPath(locale, `practice/${related.slug}`)}
                      className="group flex min-h-[44px] items-center justify-between gap-2 py-2.5 font-sans text-sm font-medium text-charcoal hover:text-gold-accessible"
                    >
                      <span>{related.title}</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-gold-accessible transition-transform group-hover:translate-x-0.5"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-charcoal/14 pt-6">
              <h2 className="font-serif text-xl font-medium text-charcoal">
                {area.slug === 'high-court-matters'
                  ? locale === 'mr'
                    ? 'उच्च न्यायालय खंडपीठ संदर्भ'
                    : 'High Court Bench Coverage'
                  : locale === 'mr'
                    ? 'जिल्हा कार्यक्षेत्र व अधिवक्ता समन्वय'
                    : 'District Coverage & Counsel'}
              </h2>
              <p className="mt-2 font-sans text-xs leading-relaxed text-muted">
                {area.slug === 'high-court-matters'
                  ? locale === 'mr'
                    ? 'मुंबई उच्च न्यायालय, औरंगाबाद खंडपीठ (छत्रपती संभाजीनगर) येथील कार्यवाही अ‍ॅड. चंदन डी. शिरसाठ यांच्या मार्गदर्शनाखाली, प्रकरणाचे स्वरूप व न्यायालयीन अधिकारक्षेत्रानुसार पाहिली जाते.'
                    : 'Proceedings before the Bombay High Court, Bench at Aurangabad (Chhatrapati Sambhajinagar) under Adv. Chandan D. Shirsath, subject to the nature of the matter and applicable court jurisdiction.'
                  : locale === 'mr'
                    ? 'धुळे व नंदुरबार (अ‍ॅड. चंदन डी. शिरसाठ), नाशिक (अ‍ॅड. हिमांशू सोनवणे) आणि पुणे (अ‍ॅड. युगंधरा गाडगे) जिल्ह्यांमध्ये कार्यक्षेत्र.'
                    : 'Covered across Dhule & Nandurbar (Adv. Chandan D. Shirsath), Nashik (Adv. Himanshu Sonawane), and Pune (Adv. Yugandhara Gadage).'}
              </p>
              <div className="mt-3 flex flex-col gap-1">
                {area.slug !== 'high-court-matters'
                  ? regionalEntries.map((entry) => (
                      <Link
                        key={entry.slug}
                        href={entry.href}
                        className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                      >
                        {entry.copy?.h1 ?? entry.district.name}
                      </Link>
                    ))
                  : null}
                <Link
                  href={localizedPath(locale, 'areas-served/dhule')}
                  className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                >
                  {locale === 'mr' ? 'धुळे जिल्हा कार्यक्षेत्र' : 'Dhule District Coverage'}
                </Link>
                <Link
                  href={localizedPath(locale, 'areas')}
                  className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-charcoal/30 underline-offset-4 hover:decoration-charcoal"
                >
                  {content.footer.areasLinkLabel}
                </Link>
              </div>
            </div>

            <div className="border-l-2 border-gold py-1 pl-5">
              <p className="font-sans text-xs leading-relaxed text-muted">
                {practice.complianceNote}
              </p>
              <div className="mt-4 flex flex-col gap-1">
                <Link
                  href={localizedPath(locale, 'advocates')}
                  className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                >
                  {practice.advocatesLinkLabel}
                </Link>
                <Link
                  href={localizedPath(locale, 'advocates/chandan-d-shirsath')}
                  className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                >
                  {content.home.advocateLinkLabel}
                </Link>
                <Link
                  href={localizedPath(locale, 'office')}
                  className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                >
                  {content.home.officeLinkLabel}
                </Link>
                <Link
                  href={localizedPath(locale, 'declaration')}
                  className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-charcoal/30 underline-offset-4 hover:text-charcoal"
                >
                  {content.footer.declarationLinkLabel}
                </Link>
                <Link
                  href={localizedPath(locale, 'contact')}
                  className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-charcoal/30 underline-offset-4 hover:decoration-charcoal"
                >
                  {practice.contactLinkLabel}
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
