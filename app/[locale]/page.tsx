import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import { getPublishedTeamMembers } from '@/lib/advocate-directory';
import { buildHomeEntityGraph } from '@/lib/entities/entity-jsonld';
import { buildPageMetadata } from '@/lib/seo';
import { isValidLocale, localizedPath } from '@/lib/utils';
import { JsonLd } from '@/components/common/JsonLd';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Hero } from '@/components/home/Hero';
import { IntroSection } from '@/components/home/IntroSection';
import { PracticeOverview } from '@/components/home/PracticeOverview';
import { OfficePreview } from '@/components/home/OfficePreview';
import { FaqSection } from '@/components/home/FaqSection';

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
    title: content.seo.pages.home.title,
    description: content.seo.pages.home.description,
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const content = getContent(locale);
  const publishedMembers = getPublishedTeamMembers(locale);
  const allAdvocatesHref = localizedPath(locale, 'advocates');

  return (
    <>
      <JsonLd
        data={buildHomeEntityGraph({
          locale,
          title: content.seo.pages.home.title,
          description: content.seo.pages.home.description,
          faqs: content.home.faqs,
        })}
      />
      <Hero content={content} />
      <IntroSection content={content} />

      <Section surface="white">
        <div className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow={content.home.teamEyebrow}
              title={content.home.teamHeading}
              description={content.home.teamSummary}
            />
            <Link
              href={allAdvocatesHref}
              className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 transition-colors hover:text-gold-accessible"
            >
              <span>{content.home.teamLinkLabel}</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 border-t border-charcoal/14 pt-8 md:grid-cols-3">
            {publishedMembers.map((member) => (
              <article
                key={member.id}
                className="flex flex-col justify-between border-t-2 border-charcoal bg-ivory/50 p-6"
              >
                <div>
                  <p className="font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-gold-accessible">
                    {member.designation}
                  </p>
                  <h3 className="mt-1.5 font-serif text-2xl font-medium text-charcoal">
                    {member.name}
                  </h3>
                  <p className="mt-2 font-sans text-xs font-medium text-muted">
                    {member.jurisdictionSummary}
                  </p>
                  <p className="mt-3 font-sans text-sm leading-relaxed text-charcoal/85">
                    {member.bio}
                  </p>
                </div>
                {member.profileHref ? (
                  <div className="mt-5 border-t border-charcoal/12 pt-4">
                    <Link
                      href={member.profileHref}
                      className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
                    >
                      <span>{content.home.advocateLinkLabel}</span>
                      <ArrowRight aria-hidden="true" className="h-4 w-4" />
                    </Link>
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      </Section>

      <PracticeOverview content={content} />
      <OfficePreview content={content} />
      <FaqSection content={content} />

      <Section surface="charcoal" spacing="compact">
        <div className="flex flex-col justify-between gap-6 border-l-2 border-gold pl-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="font-sans text-xs font-medium uppercase tracking-[0.22em] text-gold">
              {content.home.declarationEyebrow}
            </p>
            <h2 className="mt-2 font-serif text-2xl font-medium text-ivory sm:text-3xl">
              {content.home.declarationHeading}
            </h2>
            <p className="mt-2.5 font-sans text-sm leading-relaxed text-ivory/80">
              {content.home.declarationSummary}
            </p>
          </div>
          <Link
            href={localizedPath(locale, 'declaration')}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 font-sans text-sm font-medium text-ivory underline decoration-gold underline-offset-8 transition-colors hover:text-gold"
          >
            <span>{content.home.declarationLinkLabel}</span>
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </Section>
    </>
  );
}
