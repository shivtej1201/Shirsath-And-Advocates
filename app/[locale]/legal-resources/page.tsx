import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import { LOCALES } from '@/lib/constants';
import {
  getIndexableLegalTopics,
  getIndexableTopicLocationEntries,
  getLegalResourcesUi,
} from '@/lib/legal-topics';
import { buildNotFoundMetadata, buildPageMetadata } from '@/lib/seo';
import { isValidLocale } from '@/lib/utils';
import { LegalResourcesHubPage } from '@/components/seo/LegalResourcesHubPage';

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    return buildNotFoundMetadata('en');
  }

  const ui = getLegalResourcesUi(locale);

  return buildPageMetadata({
    locale,
    subpath: 'legal-resources',
    title: ui.hubSeoTitle,
    description: ui.hubSeoDescription,
  });
}

export default async function LegalResourcesHubRoute({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const siteContent = getContent(locale);
  const topics = getIndexableLegalTopics(locale);
  const topicLocations = getIndexableTopicLocationEntries(locale);

  return (
    <LegalResourcesHubPage
      siteContent={siteContent}
      topics={topics}
      topicLocations={topicLocations}
    />
  );
}
