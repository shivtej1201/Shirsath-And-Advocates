import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import { getTeamMembers } from '@/lib/advocate-directory';
import { getAllDistricts } from '@/lib/location-directory';
import {
  buildPageMetadata,
  buildTeamDirectoryEntityGraph,
} from '@/lib/seo';
import { isValidLocale, localizedPath } from '@/lib/utils';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { LinkButton } from '@/components/common/Button';
import { JsonLd } from '@/components/common/JsonLd';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';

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

export default async function AdvocatesTeamPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const content = getContent(locale);
  const { team, breadcrumbs, practice, advocate } = content;
  const teamMembers = getTeamMembers(locale);
  const publishedMembers = teamMembers.filter(
    (member) => member.status === 'published' && member.approved && Boolean(member.profileHref)
  );
  const pendingMembers = teamMembers.filter(
    (member) => !(member.status === 'published' && member.approved && Boolean(member.profileHref))
  );
  const allDistricts = getAllDistricts(locale);

  const homePath = localizedPath(locale);
  const teamPath = localizedPath(locale, 'advocates');

  return (
    <>
      <JsonLd
        data={buildTeamDirectoryEntityGraph({
          locale,
          title: content.seo.pages.advocates.title,
          description: content.seo.pages.advocates.description,
          breadcrumbs: [
            { name: breadcrumbs.home, path: homePath },
            { name: breadcrumbs.advocates, path: teamPath },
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
        <div className="space-y-16">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionHeading title={team.overviewHeading} />
              <div className="mt-5 max-w-[65ch] space-y-4 font-sans text-base leading-[1.72] text-charcoal/85">
                {team.overviewParagraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </div>

            <aside className="border-t-2 border-charcoal bg-ivory/60 p-6 lg:col-span-5">
              <h2 className="font-serif text-xl font-medium text-charcoal">
                {team.coverageHeading}
              </h2>
              <p className="mt-2 font-sans text-sm leading-relaxed text-muted">
                {team.coverageDescription}
              </p>
              <ul className="mt-4 divide-y divide-charcoal/12 border-y border-charcoal/12">
                {allDistricts.map((district) => (
                  <li key={district.slug} className="flex items-center justify-between gap-3 py-2.5">
                    {district.isIndexable ? (
                      <Link
                        href={district.hubHref}
                        className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                      >
                        <MapPin aria-hidden="true" className="h-4 w-4 text-gold-accessible" />
                        <span>{district.name}</span>
                      </Link>
                    ) : (
                      <span className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm text-muted">
                        <MapPin aria-hidden="true" className="h-4 w-4 text-muted" />
                        <span>{district.name}</span>
                      </span>
                    )}
                    <span className="font-sans text-xs text-muted">
                      {district.isIndexable
                        ? locale === 'mr'
                          ? 'सक्रिय व प्रमाणित'
                          : 'Verified Active'
                        : locale === 'mr'
                          ? 'पडताळणी प्रलंबित'
                          : 'Pending Verification'}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-4">
                <Link
                  href={localizedPath(locale, 'areas-served')}
                  className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                >
                  <span>{content.footer.areasServedLinkLabel}</span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </div>
            </aside>
          </div>

          <div className="border-t border-charcoal/14 pt-12">
            <SectionHeading title={team.activeMembersHeading} />
            <div className="mt-8 grid gap-8 md:grid-cols-2">
              {publishedMembers.map((member) => (
                <article
                  key={member.id}
                  className="grid gap-6 border border-charcoal/15 bg-ivory/40 p-6 sm:grid-cols-12"
                >
                  <div className="sm:col-span-5">
                    <div className="relative aspect-[4/5] w-full overflow-hidden border border-charcoal/15 bg-charcoal">
                      <Image
                        src={member.photo ?? advocate.portraitSrc}
                        alt={advocate.portraitAlt}
                        width={512}
                        height={640}
                        className="h-full w-full object-cover"
                        sizes="(max-width: 768px) 100vw, 240px"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col justify-between sm:col-span-7">
                    <div>
                      <p className="font-sans text-xs font-medium tracking-[0.18em] uppercase text-gold-accessible">
                        {member.role} · {content.brand.name}
                      </p>
                      <h3 className="mt-2 font-serif text-2xl font-medium text-charcoal">
                        {member.name}
                      </h3>
                      {member.bio ? (
                        <p className="mt-3 font-sans text-sm leading-relaxed text-muted">
                          {member.bio}
                        </p>
                      ) : null}
                      <dl className="mt-4 space-y-2 border-t border-charcoal/12 pt-4 text-xs">
                        <div>
                          <dt className="font-medium uppercase tracking-[0.14em] text-muted">
                            {advocate.enrolmentNumberLabel}
                          </dt>
                          <dd className="mt-0.5 text-charcoal">{advocate.enrolmentNumberValue}</dd>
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
                          <span>{team.viewProfileLabel}</span>
                          <ArrowRight aria-hidden="true" className="h-4 w-4" />
                        </LinkButton>
                      </div>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="border-t border-charcoal/14 pt-12">
            <SectionHeading
              title={team.pendingMembersHeading}
              description={team.pendingMembersNotice}
            />
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {pendingMembers.map((slot) => (
                <article
                  key={slot.id}
                  className="flex flex-col justify-between border border-charcoal/14 bg-ivory/45 p-5"
                >
                  <div>
                    <p className="font-sans text-[11px] font-medium tracking-[0.16em] uppercase text-muted">
                      {slot.role}
                    </p>
                    <h3 className="mt-2 font-serif text-2xl font-medium text-charcoal">
                      {slot.name}
                    </h3>
                    <p className="mt-2 inline-block border border-gold/50 bg-white px-2.5 py-1 font-sans text-[11px] font-medium text-gold-accessible">
                      {slot.placeholderNotice ??
                        (locale === 'mr'
                          ? 'विकास प्लेसहोल्डर — पडताळणी प्रलंबित'
                          : 'Development Placeholder — Pending Verification')}
                    </p>
                    <p className="mt-3 font-sans text-xs leading-relaxed text-muted">
                      {team.pendingPositionDescription}
                    </p>
                  </div>
                  <div className="mt-4 border-t border-charcoal/10 pt-3">
                    <p className="font-sans text-xs text-charcoal/75">
                      {team.pendingCredentialsLabel}:{' '}
                      {locale === 'mr' ? 'पडताळणी प्रलंबित' : 'Pending Verification'}
                    </p>
                    {slot.profileHref ? (
                      <div className="mt-2">
                        <Link
                          href={slot.profileHref}
                          className="inline-flex min-h-[44px] items-center gap-1.5 font-sans text-xs font-medium text-charcoal underline decoration-gold underline-offset-4 hover:text-gold-accessible"
                        >
                          <span>
                            {locale === 'mr' ? 'प्लेसहोल्डर पृष्ठ पहा' : 'View placeholder profile'}
                          </span>
                          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="border-t border-charcoal/14 pt-12">
            <SectionHeading title={practice.title} description={practice.lead} />
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {practice.areas.map((area) => (
                <li key={area.slug}>
                  <Link
                    href={localizedPath(locale, `practice/${area.slug}`)}
                    className="group flex min-h-[44px] items-center justify-between border border-charcoal/15 px-4 py-3 font-sans text-sm font-medium text-charcoal transition-colors hover:border-gold hover:text-gold-accessible"
                  >
                    <span>{area.title}</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 text-gold-accessible transition-transform group-hover:translate-x-0.5"
                    />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-6">
              <LinkButton href={localizedPath(locale, 'contact')} variant="primary">
                <span>{content.home.contactLinkLabel}</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </LinkButton>
              <Link
                href={localizedPath(locale, 'declaration')}
                className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
              >
                {content.footer.declarationLinkLabel}
              </Link>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
