import Link from 'next/link';
import { preload } from 'react-dom';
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

  // Hint browser HTML parser cleanly for the homepage CSS background LCP emblem
  preload('/images/hero-emblem-bg.webp', {
    as: 'image',
    fetchPriority: 'high',
    type: 'image/webp',
  });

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
              className="group inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 transition-colors hover:text-gold-accessible"
            >
              <span>{content.home.teamLinkLabel}</span>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          <div className="grid gap-6 border-t border-charcoal/14 pt-8 md:grid-cols-2 lg:grid-cols-3">
            {publishedMembers.map((member) => (
              <article
                key={member.id}
                className={
                  member.isPrincipal
                    ? 'flex flex-col justify-between border border-gold/65 border-t-2 border-t-gold bg-white p-6 shadow-sm ring-1 ring-gold/15 sm:p-7 md:col-span-2 lg:col-span-1'
                    : 'flex flex-col justify-between border border-charcoal/14 border-t-2 border-t-charcoal bg-ivory-soft p-6 sm:p-7'
                }
              >
                <div>
                  {member.isPrincipal ? (
                    <span className="inline-flex items-center border border-gold/55 bg-ivory px-2.5 py-0.5 font-sans text-xs font-medium uppercase tracking-[0.16em] text-gold-accessible">
                      {member.designation}
                    </span>
                  ) : (
                    <p className="font-sans text-xs font-medium uppercase tracking-[0.18em] text-gold-accessible">
                      {member.designation}
                    </p>
                  )}
                  <h3 className="mt-2 font-serif text-2xl font-medium text-charcoal">
                    {member.name}
                  </h3>
                  {member.qualifications ? (
                    <p className="mt-1 font-sans text-xs font-medium tracking-[0.08em] text-charcoal/85">
                      {member.qualifications}
                    </p>
                  ) : null}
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
                      className="group inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 transition-colors hover:text-gold-accessible"
                    >
                      <span>{content.home.advocateLinkLabel}</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5"
                      />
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
            className="group inline-flex min-h-[44px] shrink-0 items-center gap-2 font-sans text-sm font-medium text-ivory underline decoration-gold underline-offset-8 transition-colors hover:text-gold"
          >
            <span>{content.home.declarationLinkLabel}</span>
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 shrink-0 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </Section>
    </>
  );
}
