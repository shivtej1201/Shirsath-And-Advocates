import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent, getPracticeArea, getRelatedPracticeAreas } from '@/content';
import { LOCALES, PRACTICE_SLUGS } from '@/lib/constants';
import { getPracticeLocationLinksForPractice } from '@/lib/practice-directory';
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
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';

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
          }),
          serviceJsonLd,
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
                {locale === 'mr' ? 'जिल्हा कार्यक्षेत्र व अधिवक्ता समन्वय' : 'District Coverage & Counsel'}
              </h2>
              <p className="mt-2 font-sans text-xs leading-relaxed text-muted">
                {locale === 'mr'
                  ? 'धुळे व नंदुरबार (अ‍ॅड. चंदन डी. शिरसाठ), नाशिक (अ‍ॅड. हिमांशू सोनवणे) आणि पुणे (अ‍ॅड. युगंधरा गाडगे) जिल्ह्यांमध्ये कार्यक्षेत्र.'
                  : 'Covered across Dhule & Nandurbar (Adv. Chandan D. Shirsath), Nashik (Adv. Himanshu Sonawane), and Pune (Adv. Yugandhara Gadage).'}
              </p>
              <div className="mt-3 flex flex-col gap-1">
                {regionalEntries.map((entry) => (
                  <Link
                    key={entry.slug}
                    href={entry.href}
                    className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                  >
                    {entry.copy?.h1 ?? entry.district.name}
                  </Link>
                ))}
                <Link
                  href={localizedPath(locale, 'areas-served/dhule')}
                  className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                >
                  {locale === 'mr' ? 'धुळे जिल्हा कार्यक्षेत्र' : 'Dhule District Coverage'}
                </Link>
                <Link
                  href={localizedPath(locale, 'areas-served')}
                  className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-charcoal/30 underline-offset-4 hover:decoration-charcoal"
                >
                  {content.footer.areasServedLinkLabel}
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
