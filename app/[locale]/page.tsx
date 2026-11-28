import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import { getTeamMembers } from '@/lib/advocate-directory';
import { buildPageMetadata } from '@/lib/seo';
import { buildHomeEntityGraph } from '@/lib/entities/entity-jsonld';
import { isValidLocale, localizedPath } from '@/lib/utils';
import { JsonLd } from '@/components/common/JsonLd';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { LinkButton } from '@/components/common/Button';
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
    subpath: '',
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
  const { home, advocate } = content;
  const teamMembers = getTeamMembers(locale);
  const publishedMembers = teamMembers.filter(
    (m) => m.status === 'published' && m.approved && Boolean(m.profileHref)
  );
  const primaryProfileHref =
    publishedMembers[0]?.profileHref ?? localizedPath(locale, 'advocates/chandan-shirsath');

  const jsonLd = buildHomeEntityGraph({
    locale,
    title: content.seo.pages.home.title,
    description: content.seo.pages.home.description,
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <Hero content={content} />
      <IntroSection content={content} />

      {/* Legal Team & Leadership Preview */}
      <Section surface="white">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/5] w-full overflow-hidden border border-charcoal/15 bg-charcoal">
              <Image
                src={advocate.portraitSrc}
                alt={advocate.portraitAlt}
                width={800}
                height={1000}
                className="h-full w-full object-cover"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            </div>
          </div>

          <div className="lg:col-span-7 lg:pl-6">
            <SectionHeading
              eyebrow={home.teamEyebrow}
              title={home.teamHeading}
              description={home.teamSummary}
            />
            <div className="mt-7 grid gap-5 border-y border-charcoal/14 py-5 sm:grid-cols-2">
              <div>
                <p className="font-sans text-xs uppercase tracking-[0.16em] text-muted">
                  {advocate.designation}
                </p>
                <p className="mt-1 font-sans text-sm font-medium text-charcoal">
                  {advocate.name}
                </p>
              </div>
              <div>
                <p className="font-sans text-xs uppercase tracking-[0.16em] text-muted">
                  {advocate.enrolmentNumberLabel}
                </p>
                <p className="mt-1 font-sans text-sm text-charcoal">
                  {advocate.enrolmentNumberValue}
                </p>
              </div>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <LinkButton href={localizedPath(locale, 'advocates')} variant="primary">
                {home.teamLinkLabel}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </LinkButton>
              <Link
                href={primaryProfileHref}
                className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
              >
                {home.advocateLinkLabel}
              </Link>
            </div>
          </div>
        </div>
      </Section>

      <PracticeOverview content={content} />
      <OfficePreview content={content} />
      <FaqSection content={content} />

      {/* Professional Declaration Summary */}
      <Section surface="charcoal" spacing="compact">
        <div className="flex flex-col justify-between gap-6 py-4 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <p className="font-sans text-xs font-medium uppercase tracking-[0.22em] text-gold">
              {home.declarationEyebrow}
            </p>
            <h2 className="mt-2 font-serif text-2xl font-medium text-ivory sm:text-3xl">
              {home.declarationHeading}
            </h2>
            <p className="mt-3 font-sans text-sm leading-relaxed text-ivory/75">
              {home.declarationSummary}
            </p>
          </div>
          <Link
            href={localizedPath(locale, 'declaration')}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 border border-gold/60 px-6 py-2.5 font-sans text-sm font-medium text-ivory transition-colors hover:bg-ivory hover:text-charcoal"
          >
            {home.declarationLinkLabel}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </Section>
    </>
  );
}
