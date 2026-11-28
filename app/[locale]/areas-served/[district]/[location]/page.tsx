import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import { LOCALES } from '@/lib/constants';
import {
  getAllPlannedLocationParams,
  getAreasServedCopy,
  getRelatedServiceLocations,
  getServiceLocationBySlug,
  getServiceLocationUi,
} from '@/lib/location-directory';
import { buildNotFoundMetadata, buildPageMetadata } from '@/lib/seo';
import { isValidLocale } from '@/lib/utils';
import { ServiceLocationPage } from '@/components/seo/ServiceLocationPage';

export const dynamicParams = false;

export function generateStaticParams() {
  const params = getAllPlannedLocationParams();
  return LOCALES.flatMap((locale) =>
    params.map((item) => ({
      locale,
      district: item.district,
      location: item.location,
    }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; district: string; location: string }>;
}): Promise<Metadata> {
  const { locale, district, location } = await params;
  if (!isValidLocale(locale)) {
    return buildNotFoundMetadata('en');
  }

  const entry = getServiceLocationBySlug(district, location);
  if (!entry || entry.httpBehavior === '404_NOT_FOUND') {
    return buildNotFoundMetadata(locale);
  }

  return buildPageMetadata({
    locale,
    subpath: `areas-served/${entry.districtId}/${entry.slug}`,
    title: entry.seoTitle[locale],
    description: entry.seoDescription[locale],
    noIndex: !entry.isIndexable || entry.indexationState !== 'INDEXABLE',
  });
}

export default async function DistrictServiceLocationRoute({
  params,
}: {
  params: Promise<{ locale: string; district: string; location: string }>;
}) {
  const { locale, district, location } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const entry = getServiceLocationBySlug(district, location);
  if (!entry || entry.httpBehavior === '404_NOT_FOUND') {
    notFound();
  }

  const siteContent = getContent(locale);
  const ui = getServiceLocationUi(locale);
  const areasCopy = getAreasServedCopy(locale);
  const relatedLocations = getRelatedServiceLocations(entry.districtId, entry.slug);

  return (
    <ServiceLocationPage
      locale={locale}
      siteContent={siteContent}
      location={entry}
      ui={ui}
      relatedLocations={relatedLocations}
      areasServedLabel={areasCopy.breadcrumbLabel}
    />
  );
}
