import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import {
  buildAdvocatePersonJsonLd,
  buildBreadcrumbJsonLd,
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
    subpath: 'advocate',
    title: content.seo.pages.advocate.title,
    description: content.seo.pages.advocate.description,
  });
}

export default async function AdvocatePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const content = getContent(locale);
  const { advocate, breadcrumbs } = content;
  const homePath = localizedPath(locale);
  const advocatePath = localizedPath(locale, 'advocate');

  const ids = getEntityIds();

  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            locale,
            subpath: 'advocate',
            title: content.seo.pages.advocate.title,
            description: content.seo.pages.advocate.description,
            aboutId: ids.person,
            mainEntityId: ids.person,
            hasBreadcrumb: true,
          }),
          buildAdvocatePersonJsonLd(locale),
          buildBreadcrumbJsonLd([
            { name: breadcrumbs.home, path: homePath },
            { name: breadcrumbs.advocate, path: advocatePath },
          ]),
        ]}
      />

      <Section surface="ivory" spacing="hero">
        <Breadcrumb
          ariaLabel={breadcrumbs.ariaLabel}
          items={[
            { label: breadcrumbs.home, href: homePath },
            { label: breadcrumbs.advocate },
          ]}
        />
        <SectionHeading
          as="h1"
          eyebrow={advocate.eyebrow}
          title={advocate.pageTitle}
          description={advocate.pageLead}
        />
      </Section>

      <Section surface="ivory" spacing="compact" className="pt-0 pb-20 sm:pb-24">
        <AdvocateProfile content={content} />
      </Section>
    </>
  );
}
