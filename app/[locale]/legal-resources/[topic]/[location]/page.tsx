import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import { LOCALES } from '@/lib/constants';
import {
  getIndexableTopicLocationEntries,
  getTopicLocationEntriesForDistrict,
  getTopicLocationEntriesForTopic,
  getTopicLocationEntry,
} from '@/lib/legal-topics';
import { buildLegalGuideArticleJsonLd, buildNotFoundMetadata, buildPageMetadata } from '@/lib/seo';
import { isValidLocale } from '@/lib/utils';
import { JsonLd } from '@/components/common/JsonLd';
import { TopicLocationPage } from '@/components/seo/TopicLocationPage';

export const dynamicParams = false;

export function generateStaticParams() {
  const items = getIndexableTopicLocationEntries('en');
  return LOCALES.flatMap((locale) =>
    items.map((item) => ({
      locale,
      topic: item.topicSlug,
      location: item.locationSlug,
    }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; topic: string; location: string }>;
}): Promise<Metadata> {
  const { locale, topic, location } = await params;
  if (!isValidLocale(locale)) {
    return buildNotFoundMetadata('en');
  }

  const entry = getTopicLocationEntry(locale, topic, location);
  if (!entry || entry.httpBehavior === '404_NOT_FOUND') {
    return buildNotFoundMetadata(locale);
  }

  return buildPageMetadata({
    locale,
    subpath: entry.subpath,
    title: entry.seoTitle,
    description: entry.seoDescription,
    noIndex: !entry.isIndexable,
  });
}

export default async function TopicLocationRoute({
  params,
}: {
  params: Promise<{ locale: string; topic: string; location: string }>;
}) {
  const { locale, topic, location } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const entry = getTopicLocationEntry(locale, topic, location);
  if (!entry || entry.httpBehavior === '404_NOT_FOUND') {
    notFound();
  }

  const siteContent = getContent(locale);
  const sameTopic = getTopicLocationEntriesForTopic(locale, entry.topicSlug).filter(
    (peer) => peer.key !== entry.key
  );
  const sameDistrict = getTopicLocationEntriesForDistrict(locale, entry.districtSlug).filter(
    (peer) => peer.key !== entry.key && peer.topicSlug !== entry.topicSlug
  );
  const siblingGuides = [...sameTopic, ...sameDistrict];

  return (
    <>
      <JsonLd
        data={buildLegalGuideArticleJsonLd({
          locale,
          subpath: entry.subpath,
          topicSlug: entry.topicSlug,
          practiceSlug: entry.practiceSlug,
          practiceTitle: entry.practiceTitle,
          headline: entry.h1,
          description: entry.seoDescription,
          advocateSlug: entry.advocateSlug,
        })}
      />
      <TopicLocationPage
        siteContent={siteContent}
        entry={entry}
        siblingGuides={siblingGuides}
      />
    </>
  );
}
