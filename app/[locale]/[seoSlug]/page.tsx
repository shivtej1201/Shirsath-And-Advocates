import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import { LOCALES } from '@/lib/constants';
import { getAreasServedCopy } from '@/lib/location-directory';
import {
  getAllPracticeLocationSlugs,
  getPracticeLocationEntry,
  getPracticeLocationLinksForDistrict,
  getPracticeLocationUi,
} from '@/lib/practice-directory';
import { buildNotFoundMetadata, buildPageMetadata } from '@/lib/seo';
import { isValidLocale } from '@/lib/utils';
import { PracticeLocationPage } from '@/components/seo/PracticeLocationPage';

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap((locale) =>
    getAllPracticeLocationSlugs().map((seoSlug) => ({ locale, seoSlug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; seoSlug: string }>;
}): Promise<Metadata> {
  const { locale, seoSlug } = await params;
  if (!isValidLocale(locale)) {
    return buildNotFoundMetadata('en');
  }
  const entry = getPracticeLocationEntry(locale, seoSlug);
  if (!entry || entry.httpBehavior === '404_NOT_FOUND') {
    return buildNotFoundMetadata(locale);
  }

  const title = entry.copy?.seoTitle ?? `${entry.practiceAreaTitle} — ${entry.district.name}`;
  const description = entry.copy?.seoDescription ?? entry.district.summary;

  return buildPageMetadata({
    locale,
    subpath: entry.slug,
    title,
    description,
    noIndex: !entry.isIndexable,
    availableLocales: entry.availableLocales,
  });
}

export default async function DynamicPracticeLocationRoute({
  params,
}: {
  params: Promise<{ locale: string; seoSlug: string }>;
}) {
  const { locale, seoSlug } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const entry = getPracticeLocationEntry(locale, seoSlug);
  if (!entry || entry.httpBehavior === '404_NOT_FOUND') {
    notFound();
  }

  const siteContent = getContent(locale);
  const ui = getPracticeLocationUi(locale);
  const areasCopy = getAreasServedCopy(locale);
  const relatedEntries = getPracticeLocationLinksForDistrict(
    locale,
    entry.district.slug
  ).filter((item) => item.slug !== entry.slug);

  return (
    <PracticeLocationPage
      siteContent={siteContent}
      entry={entry}
      ui={ui}
      relatedEntries={relatedEntries}
      areasServedLabel={areasCopy.breadcrumbLabel}
    />
  );
}
