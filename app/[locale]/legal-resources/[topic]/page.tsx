import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import { LOCALES } from '@/lib/constants';
import {
  getIndexableLegalTopics,
  getLegalTopicBySlug,
  getTopicLocationEntriesForTopic,
} from '@/lib/legal-topics';
import { buildLegalGuideArticleJsonLd, buildNotFoundMetadata, buildPageMetadata } from '@/lib/seo';
import { isValidLocale } from '@/lib/utils';
import { JsonLd } from '@/components/common/JsonLd';
import { LegalTopicPage } from '@/components/seo/LegalTopicPage';

export const dynamicParams = false;

export function generateStaticParams() {
  const topics = getIndexableLegalTopics('en');
  return LOCALES.flatMap((locale) =>
    topics.map((topic) => ({
      locale,
      topic: topic.slug,
    }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; topic: string }>;
}): Promise<Metadata> {
  const { locale, topic } = await params;
  if (!isValidLocale(locale)) {
    return buildNotFoundMetadata('en');
  }

  const entry = getLegalTopicBySlug(locale, topic);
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

export default async function LegalTopicRoute({
  params,
}: {
  params: Promise<{ locale: string; topic: string }>;
}) {
  const { locale, topic } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const entry = getLegalTopicBySlug(locale, topic);
  if (!entry || entry.httpBehavior === '404_NOT_FOUND') {
    notFound();
  }

  const siteContent = getContent(locale);
  const selectiveGuides = getTopicLocationEntriesForTopic(locale, entry.slug);

  return (
    <>
      <JsonLd
        data={buildLegalGuideArticleJsonLd({
          locale,
          subpath: entry.subpath,
          topicSlug: entry.slug,
          practiceSlug: entry.practiceSlug,
          practiceTitle: entry.practiceTitle,
          headline: entry.h1,
          description: entry.seoDescription,
        })}
      />
      <LegalTopicPage
        siteContent={siteContent}
        entry={entry}
        selectiveGuides={selectiveGuides}
      />
    </>
  );
}
