import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import { LOCALES } from '@/lib/constants';
import {
  getAllTeamProfileMembers,
  getTeamMemberBySlug,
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
import { LinkButton } from '@/components/common/Button';
import { JsonLd } from '@/components/common/JsonLd';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { AdvocateProfile } from '@/components/advocate/AdvocateProfile';

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap((locale) =>
    getAllTeamProfileMembers(locale)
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

  const member = getTeamMemberBySlug(locale, slug);
  if (!member || !member.slug) {
    return buildNotFoundMetadata(locale);
  }

  const content = getContent(locale);
  if (member.isPlaceholder || !member.approved) {
    const isMr = locale === 'mr';
    return buildPageMetadata({
      locale,
      subpath: `advocates/${member.slug}`,
      title: isMr
        ? `${member.name} — विकास प्लेसहोल्डर | ${content.brand.name}`
        : `${member.name} — Development Placeholder | ${content.brand.name}`,
      description: isMr
        ? `${member.name} (${member.role}) हे शिरसाठ अँड असोसिएट्समधील तात्पुरते विकास प्लेसहोल्डर पद असून सर्व तपशील अंतिम पडताळणीच्या अधीन आहेत.`
        : `Development placeholder profile for ${member.name} (${member.role}) within Shirsath & Associates. Credentials & Enrolment: Pending Verification.`,
      noIndex: true,
    });
  }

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

  const member = getTeamMemberBySlug(locale, slug);
  if (!member || !member.slug) {
    notFound();
  }

  const content = getContent(locale);
  const { advocate, breadcrumbs, team } = content;
  const isMr = locale === 'mr';
  const homePath = localizedPath(locale);
  const teamPath = localizedPath(locale, 'advocates');
  const profilePath = localizedPath(locale, `advocates/${member.slug}`);
  const ids = getEntityIds();

  if (member.isPlaceholder || !member.approved) {
    const placeholderTitle = isMr
      ? `${member.name} — विकास प्लेसहोल्डर | ${content.brand.name}`
      : `${member.name} — Development Placeholder | ${content.brand.name}`;
    const placeholderDescription = isMr
      ? `${member.name} (${member.role}) साठी तात्पुरते विकास प्लेसहोल्डर पृष्ठ. नोंदणी व सर्व व्यावसायिक तपशील अंतिम पडताळणीच्या अधीन आहेत.`
      : `Development placeholder profile for ${member.name} (${member.role}) at Shirsath & Associates. Profile details pending final owner confirmation.`;

    return (
      <>
        <JsonLd
          data={[
            buildWebPageJsonLd({
              locale,
              subpath: `advocates/${member.slug}`,
              title: placeholderTitle,
              description: placeholderDescription,
              aboutId: ids.website,
              hasBreadcrumb: true,
            }),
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
            eyebrow={
              isMr
                ? `विकास प्लेसहोल्डर · ${member.role}`
                : `Development Placeholder · ${member.role}`
            }
            title={member.name}
            description={placeholderDescription}
          />
        </Section>

        <Section surface="white">
          <div className="max-w-3xl space-y-8">
            <div className="border-l-2 border-gold bg-ivory/60 p-6">
              <p className="font-sans text-xs font-semibold tracking-[0.12em] text-gold-accessible">
                {isMr ? 'विकास प्लेसहोल्डर' : 'Development Placeholder'}
              </p>
              <h2 className="mt-1 font-serif text-2xl font-medium text-charcoal">
                {isMr
                  ? 'नोंदणी व पात्रता: पडताळणी प्रलंबित'
                  : 'Credentials & Enrolment: Pending Verification'}
              </h2>
              <p className="mt-2 font-sans text-sm leading-relaxed text-charcoal/85">
                {isMr
                  ? 'अंतिम मालक पुष्टी प्रलंबित असल्याने तपशील प्रसिद्ध केलेले नाहीत.'
                  : 'Profile details pending final owner confirmation.'}
              </p>
              <p className="mt-2 font-sans text-xs leading-relaxed text-muted">
                {team.pendingMembersNotice}
              </p>
            </div>

            <dl className="divide-y divide-charcoal/12 border-y border-charcoal/12 text-sm">
              <div className="grid gap-1.5 py-3.5 sm:grid-cols-12 sm:gap-4">
                <dt className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted sm:col-span-4">
                  {isMr ? 'पदाचे स्वरूप' : 'Designated Slot Role'}
                </dt>
                <dd className="font-sans text-charcoal sm:col-span-8">
                  {member.role} · {content.brand.name}
                </dd>
              </div>
              <div className="grid gap-1.5 py-3.5 sm:grid-cols-12 sm:gap-4">
                <dt className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted sm:col-span-4">
                  {team.pendingCredentialsLabel}
                </dt>
                <dd className="font-sans text-muted sm:col-span-8">
                  {isMr
                    ? 'विकास प्लेसहोल्डर — नोंदणी क्रमांक, पदव्या व अनुभव प्रसिद्ध केलेला नाही'
                    : 'Credentials & Enrolment: Pending Verification (No invented credentials or history)'}
                </dd>
              </div>
              <div className="grid gap-1.5 py-3.5 sm:grid-cols-12 sm:gap-4">
                <dt className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-muted sm:col-span-4">
                  {isMr ? 'शोध-निर्देशन व स्कीमा' : 'Indexation & Entity Status'}
                </dt>
                <dd className="font-sans text-muted sm:col-span-8">
                  {isMr
                    ? 'noindex, nofollow — XML साइटमॅप व Person JSON-LD मधून वगळलेले'
                    : 'noindex, nofollow — excluded from XML sitemap, Person JSON-LD, LegalService & Quick Contact'}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-4 pt-2">
              <LinkButton href={teamPath} variant="primary">
                <span>{team.backToTeamLabel}</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </LinkButton>
              <Link
                href={localizedPath(locale, 'contact')}
                className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-gold underline-offset-8 hover:text-gold-accessible"
              >
                {content.home.contactLinkLabel}
              </Link>
              <Link
                href={localizedPath(locale, 'declaration')}
                className="inline-flex min-h-[44px] items-center font-sans text-sm font-medium text-charcoal underline decoration-charcoal/30 underline-offset-8 hover:decoration-charcoal"
              >
                {content.footer.declarationLinkLabel}
              </Link>
            </div>
          </div>
        </Section>
      </>
    );
  }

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
