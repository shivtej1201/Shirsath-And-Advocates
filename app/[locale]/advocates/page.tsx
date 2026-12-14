import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import { getPublishedTeamMembers } from '@/lib/advocate-directory';
import { buildTeamDirectoryEntityGraph } from '@/lib/entities/entity-jsonld';
import { getAllDistricts } from '@/lib/location-directory';
import { buildPageMetadata } from '@/lib/seo';
import { isValidLocale, localizedPath } from '@/lib/utils';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { LinkButton } from '@/components/common/Button';
import { JsonLd } from '@/components/common/JsonLd';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import {
  AuthoritativeSources,
  EntityQuickFacts,
} from '@/components/seo/EntitySummaryAndSources';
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
    subpath: 'advocates',
    title: content.seo.pages.advocates.title,
    description: content.seo.pages.advocates.description,
  });
}

export default async function AdvocatesDirectoryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const isMr = locale === 'mr';
  const content = getContent(locale);
  const { team, advocate, breadcrumbs } = content;
  const homePath = localizedPath(locale);
  const advocatesPath = localizedPath(locale, 'advocates');

  const publishedMembers = getPublishedTeamMembers(locale);
  const districtBySlug = new Map(getAllDistricts(locale).map((d) => [d.slug, d]));
  const advocateQuickFacts = getCoreEntityQuickFacts(locale, 'advocates');
  const advocateSources = getSourcesForCoreScope('advocates', locale);

  return (
    <>
      <JsonLd
        data={buildTeamDirectoryEntityGraph({
          locale,
          title: content.seo.pages.advocates.title,
          description: content.seo.pages.advocates.description,
          breadcrumbs: [
            { name: breadcrumbs.home, path: homePath },
            { name: breadcrumbs.advocates, path: advocatesPath },
          ],
        })}
      />

      <Section surface="ivory" spacing="hero">
        <Breadcrumb
          ariaLabel={breadcrumbs.ariaLabel}
          items={[
            { label: breadcrumbs.home, href: homePath },
            { label: breadcrumbs.advocates },
          ]}
        />
        <SectionHeading
          as="h1"
          eyebrow={team.eyebrow}
          title={team.title}
          description={team.lead}
        />
      </Section>

      <Section surface="white">
        <div className="max-w-3xl space-y-4">
          <h2 className="font-serif text-3xl font-medium text-charcoal">
            {team.overviewHeading}
          </h2>
          <div aria-hidden="true" className="h-px w-12 bg-gold/75" />
          {team.overviewParagraphs.map((paragraph, idx) => (
            <p
              key={idx}
              className="font-sans text-base leading-[1.72] text-charcoal/85"
            >
              {paragraph}
            </p>
          ))}
        </div>

        <div className="mt-12 border-t border-charcoal/14 pt-12">
          <SectionHeading
            title={team.activeMembersHeading}
            description={team.coverageDescription}
          />
          <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {publishedMembers.map((member) => {
              const memberDistricts = member.districtIds
                .map((id) => districtBySlug.get(id))
                .filter((d): d is NonNullable<typeof d> => Boolean(d));
              return (
                <article
                  key={member.id}
                  className={
                    member.isPrincipal
                      ? 'flex flex-col justify-between border border-gold/65 border-t-2 border-t-gold bg-white p-6 shadow-sm ring-1 ring-gold/15 sm:p-7 md:col-span-2 lg:col-span-1'
                      : 'flex flex-col justify-between border border-charcoal/14 border-t-2 border-t-charcoal bg-ivory-soft p-6 sm:p-7'
                  }
                >
                  <div>
                    <div
                      className={
                        member.isPrincipal
                          ? 'mb-5 aspect-[4/5] w-full max-w-[14rem] overflow-hidden border border-gold/55 bg-sand'
                          : 'mb-5 aspect-[4/5] w-full max-w-[14rem] overflow-hidden border border-charcoal/15 bg-sand'
                      }
                    >
                      <Image
                        src={member.photo ?? advocate.portraitSrc}
                        alt={`${member.name} — ${content.brand.name}`}
                        width={512}
                        height={640}
                        sizes="224px"
                        className="h-full w-full object-cover"
                      />
                    </div>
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
                      <p className="mt-1.5 font-sans text-xs font-medium tracking-[0.08em] text-charcoal/85">
                        {member.qualifications}
                      </p>
                    ) : null}
                    <p className="mt-3 font-sans text-sm leading-relaxed text-charcoal/85">
                      {member.bio}
                    </p>
                    <dl className="mt-4 space-y-2 border-t border-charcoal/12 pt-4 text-xs">
                      <div>
                        <dt className="font-medium uppercase tracking-[0.14em] text-muted">
                          {isMr ? 'नेमलेले जिल्हे' : 'Assigned Districts'}
                        </dt>
                        <dd className="mt-1 flex flex-wrap gap-x-4 gap-y-0">
                          {memberDistricts.map((dist) => (
                            <Link
                              key={dist.slug}
                              href={dist.hubHref}
                              className="inline-flex min-h-[44px] items-center font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                            >
                              {dist.name}
                            </Link>
                          ))}
                        </dd>
                      </div>
                      {member.languages ? (
                        <div>
                          <dt className="font-medium uppercase tracking-[0.14em] text-muted">
                            {advocate.languagesLabel}
                          </dt>
                          <dd className="mt-0.5 text-charcoal">{member.languages}</dd>
                        </div>
                      ) : null}
                    </dl>
                  </div>
                  {member.profileHref ? (
                    <div className="mt-6">
                      <LinkButton
                        href={member.profileHref}
                        variant={member.isPrincipal ? 'primary' : 'outline'}
                        className="group w-full justify-center whitespace-nowrap px-4"
                      >
                        <span>{team.viewProfileLabel}</span>
                        <ArrowRight
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-0.5"
                        />
                      </LinkButton>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-charcoal/14 pt-6">
          <Link
            href={localizedPath(locale, 'about')}
            className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
          >
            {breadcrumbs.about}
          </Link>
          <Link
            href={localizedPath(locale, 'practice')}
            className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
          >
            {breadcrumbs.practice}
          </Link>
          <Link
            href={localizedPath(locale, 'areas')}
            className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
          >
            {breadcrumbs.areas}
          </Link>
          <Link
            href={localizedPath(locale, 'legal-resources')}
            className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
          >
            {breadcrumbs.legalResources}
          </Link>
          <Link
            href={localizedPath(locale, 'office')}
            className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
          >
            {breadcrumbs.office}
          </Link>
        </div>

        <div className="mt-8 grid gap-8 border-t border-charcoal/14 pt-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <EntityQuickFacts locale={locale} facts={advocateQuickFacts} />
          </div>
          <div className="lg:col-span-6">
            <AuthoritativeSources locale={locale} sources={advocateSources} includeReviewStamp />
          </div>
        </div>
      </Section>
    </>
  );
}
