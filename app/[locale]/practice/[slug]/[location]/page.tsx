import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContent } from '@/content';
import { LOCALES } from '@/lib/constants';
import {
  getServiceLocationEntriesForDistrict,
  getServiceLocationEntriesForLocation,
  getServiceLocationMatrixEntry,
  getServiceLocationMatrixParams,
} from '@/lib/service-location-matrix';
import { buildNotFoundMetadata, buildPageMetadata } from '@/lib/seo';
import { isValidLocale } from '@/lib/utils';
import { ServiceLocationMatrixPage } from '@/components/seo/ServiceLocationMatrixPage';

export const dynamicParams = false;

export function generateStaticParams() {
  const combos = getServiceLocationMatrixParams();
  return LOCALES.flatMap((locale) =>
    combos.map((item) => ({
      locale,
      slug: item.slug,
      location: item.location,
    }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string; location: string }>;
}): Promise<Metadata> {
  const { locale, slug, location } = await params;
  if (!isValidLocale(locale)) {
    return buildNotFoundMetadata('en');
  }

  const entry = getServiceLocationMatrixEntry(locale, slug, location);
  if (!entry || entry.excluded || entry.httpBehavior === '404_NOT_FOUND') {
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

export default async function ServiceLocationMatrixRoute({
  params,
}: {
  params: Promise<{ locale: string; slug: string; location: string }>;
}) {
  const { locale, slug, location } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const entry = getServiceLocationMatrixEntry(locale, slug, location);
  if (!entry || entry.excluded || entry.httpBehavior === '404_NOT_FOUND') {
    notFound();
  }

  const siteContent = getContent(locale);
  const siblingServicesInLocation = getServiceLocationEntriesForLocation(
    locale,
    entry.locationSlug
  ).filter((peer) => peer.serviceSlug !== entry.serviceSlug);

  const siblingLocationsInDistrict = getServiceLocationEntriesForDistrict(
    locale,
    entry.districtSlug
  ).filter(
    (peer) => peer.serviceSlug === entry.serviceSlug && peer.locationSlug !== entry.locationSlug
  );

  return (
    <ServiceLocationMatrixPage
      siteContent={siteContent}
      entry={entry}
      siblingServicesInLocation={siblingServicesInLocation}
      siblingLocationsInDistrict={siblingLocationsInDistrict}
    />
  );
}
