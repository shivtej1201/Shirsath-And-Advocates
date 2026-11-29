import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import {
  getPublishedTeamMemberBySlug,
  getPublishedTeamMembers,
} from '@/lib/advocate-directory';
import { LOCALES } from '@/lib/constants';
import { getEntityIds } from '@/lib/entities/canonical-entities';
import { getAllDistricts, getAllServiceLocations } from '@/lib/location-directory';
import {
  buildAdvocatePersonJsonLd,
  buildBreadcrumbJsonLd,
  buildNotFoundMetadata,
  buildPageMetadata,
  buildWebPageJsonLd,
} from '@/lib/seo';
import { isValidLocale, localizedPath } from '@/lib/utils';
import { AdvocateProfile } from '@/components/advocate/AdvocateProfile';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { JsonLd } from '@/components/common/JsonLd';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';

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
    title: member.seoTitle ?? content.seo.pages.advocateProfile.title,
    description: member.seoDescription ?? content.seo.pages.advocateProfile.description,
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
  const { breadcrumbs } = content;
  const homePath = localizedPath(locale);
  const advocatesPath = localizedPath(locale, 'advocates');
  const profilePath = localizedPath(locale, `advocates/${member.slug}`);

  const ids = getEntityIds();
  const personId = ids.teamMember(member.slug);

  const coveredDistricts = getAllDistricts(locale).filter((d) =>
    member.districtIds.includes(d.slug)
  );
  const coveredLocations = getAllServiceLocations().filter(
    (loc) => member.districtIds.includes(loc.districtId) || loc.assignedAdvocateIds.includes(member.id)
  );

  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            locale,
            subpath: `advocates/${member.slug}`,
            title: member.seoTitle ?? content.seo.pages.advocateProfile.title,
            description: member.seoDescription ?? content.seo.pages.advocateProfile.description,
            aboutId: personId,
            mainEntityId: personId,
            hasBreadcrumb: true,
          }),
          buildAdvocatePersonJsonLd(locale, member.slug),
          buildBreadcrumbJsonLd([
            { name: breadcrumbs.home, path: homePath },
            { name: breadcrumbs.advocates, path: advocatesPath },
            { name: member.name, path: profilePath },
          ]),
        ]}
      />

      <Section surface="ivory" spacing="hero">
        <Breadcrumb
          ariaLabel={breadcrumbs.ariaLabel}
          items={[
            { label: breadcrumbs.home, href: homePath },
            { label: breadcrumbs.advocates, href: advocatesPath },
            { label: member.name },
          ]}
        />
        <SectionHeading
          as="h1"
          eyebrow={member.designation}
          title={member.name}
          description={member.qualifications ?? member.jurisdictionSummary}
        />
        {member.qualifications ? (
          <p className="mt-3 max-w-3xl font-sans text-sm leading-relaxed text-muted">
            {member.jurisdictionSummary}
          </p>
        ) : null}
      </Section>

      <AdvocateProfile
        content={content}
        member={member}
        coveredDistricts={coveredDistricts}
        coveredLocations={coveredLocations}
      />
    </>
  );
}
