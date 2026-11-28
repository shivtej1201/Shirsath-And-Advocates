import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import { LOCALES } from '@/lib/constants';
import {
  getPublishedTeamMemberBySlug,
  getPublishedTeamMembers,
} from '@/lib/advocate-directory';
import {
  buildAdvocatePersonJsonLd,
  buildBreadcrumbJsonLd,
  buildNotFoundMetadata,
  buildPageMetadata,
  buildWebPageJsonLd,
} from '@/lib/seo';
import { getEntityIds } from '@/lib/entities/canonical-entities';
import { isValidLocale, localizedPath } from '@/lib/utils';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { JsonLd } from '@/components/common/JsonLd';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { AdvocateProfile } from '@/components/advocate/AdvocateProfile';

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap((locale) =>
    getPublishedTeamMembers(locale)
      .filter((member): member is typeof member & { slug: string } => Boolean(member.slug))
      .map((member) => ({ locale, slug: member.slug }))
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

  const member = getPublishedTeamMemberBySlug(locale, slug);
  if (!member || !member.slug) {
    return buildNotFoundMetadata(locale);
  }

  const content = getContent(locale);
  return buildPageMetadata({
    locale,
    subpath: `advocates/${member.slug}`,
    title: content.seo.pages.advocateProfile.title,
    description: content.seo.pages.advocateProfile.description,
  });
}

export default async function AdvocateMemberProfilePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const member = getPublishedTeamMemberBySlug(locale, slug);
  if (!member || !member.slug) {
    notFound();
  }

  const content = getContent(locale);
  const { advocate, breadcrumbs } = content;
  const homePath = localizedPath(locale);
  const teamPath = localizedPath(locale, 'advocates');
  const profilePath = localizedPath(locale, `advocates/${member.slug}`);
  const ids = getEntityIds();
  const personId = ids.teamMember(member.slug);

  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            locale,
            subpath: `advocates/${member.slug}`,
            title: content.seo.pages.advocateProfile.title,
            description: content.seo.pages.advocateProfile.description,
            aboutId: personId,
            mainEntityId: personId,
            hasBreadcrumb: true,
          }),
          buildAdvocatePersonJsonLd(locale, member.slug),
          buildBreadcrumbJsonLd([
            { name: breadcrumbs.home, path: homePath },
            { name: breadcrumbs.advocates, path: teamPath },
            { name: member.name, path: profilePath },
          ]),
        ]}
      />

      <Section surface="ivory" spacing="hero">
        <Breadcrumb
          ariaLabel={breadcrumbs.ariaLabel}
          items={[
            { label: breadcrumbs.home, href: homePath },
            { label: breadcrumbs.advocates, href: teamPath },
            { label: member.name },
          ]}
        />
        <SectionHeading
          as="h1"
          eyebrow={advocate.eyebrow}
          title={member.name}
          description={advocate.pageLead}
        />
      </Section>

      <Section surface="ivory" spacing="compact" className="pt-0 pb-20 sm:pb-24">
        <AdvocateProfile content={content} />
      </Section>
    </>
  );
}
