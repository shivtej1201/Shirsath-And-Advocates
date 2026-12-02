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
          <div className="mt-8 grid gap-8 lg:grid-cols-3">
            {publishedMembers.map((member) => {
              const memberDistricts = member.districtIds
                .map((id) => districtBySlug.get(id))
                .filter((d): d is NonNullable<typeof d> => Boolean(d));
              return (
                <article
                  key={member.id}
                  className="flex flex-col justify-between border-t-2 border-charcoal bg-ivory/60 p-6 sm:p-7"
                >
                  <div>
                    <div className="mb-5 aspect-[4/5] w-full max-w-[14rem] overflow-hidden border border-charcoal/15 bg-sand">
                      <Image
                        src={member.photo ?? advocate.portraitSrc}
                        alt={`${member.name} — ${content.brand.name}`}
                        width={512}
                        height={640}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="font-sans text-xs font-medium uppercase tracking-[0.18em] text-gold-accessible">
                      {member.designation}
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-medium text-charcoal">
                      {member.name}
                    </h3>
                    {member.qualifications ? (
                      <p className="mt-1.5 font-sans text-xs font-medium tracking-[0.12em] text-charcoal/80">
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
                        <dd className="mt-1 flex flex-wrap gap-3">
                          {memberDistricts.map((dist) => (
                            <Link
                              key={dist.slug}
                              href={dist.hubHref}
                              className="font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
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
                      <LinkButton href={member.profileHref} variant="primary">
                        {team.viewProfileLabel}
                        <ArrowRight aria-hidden="true" className="h-4 w-4" />
                      </LinkButton>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        </div>

        <div className="mt-14 grid gap-8 border-t border-charcoal/14 pt-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <EntityQuickFacts locale={locale} facts={advocateQuickFacts} />
          </div>
          <div className="lg:col-span-6">
            <AuthoritativeSources locale={locale} sources={advocateSources} />
          </div>
        </div>
      </Section>
    </>
  );
}
