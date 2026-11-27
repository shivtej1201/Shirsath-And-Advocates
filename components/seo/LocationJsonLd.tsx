import { SITE_CONFIG, getSiteUrl, type Locale } from '@/lib/constants';
import {
  buildAbsoluteUrl,
  buildBreadcrumbJsonLd,
  buildWebPageJsonLd,
  type BreadcrumbEntry,
} from '@/lib/seo';
import type { ResolvedDistrict } from '@/lib/location-directory';
import type { PracticeLocationEntry } from '@/lib/practice-directory';
import { localizedPath } from '@/lib/utils';
import { JsonLd } from '@/components/common/JsonLd';

export function buildAreasServedDistrictJsonLd(params: {
  locale: Locale;
  district: ResolvedDistrict;
  breadcrumbs: BreadcrumbEntry[];
}): Record<string, unknown>[] {
  const { locale, district, breadcrumbs } = params;
  const siteUrl = getSiteUrl();
  const breadcrumbLd = buildBreadcrumbJsonLd(breadcrumbs);
  const webPageLd = buildWebPageJsonLd({
    locale,
    subpath: `areas-served/${district.slug}`,
    title: district.seoTitle,
    description: district.seoDescription,
    aboutId: district.isIndexable ? `${siteUrl}${district.hubHref}#legal-service` : undefined,
  });

  if (!district.isIndexable) {
    return [webPageLd, breadcrumbLd];
  }

  const orgName = locale === 'mr' ? SITE_CONFIG.siteNameMr : SITE_CONFIG.siteName;
  const advocateName =
    locale === 'mr' ? SITE_CONFIG.principalAdvocateMr : SITE_CONFIG.principalAdvocate;

  return [
    webPageLd,
    breadcrumbLd,
    {
      '@context': 'https://schema.org',
      '@type': 'LegalService',
      '@id': `${siteUrl}${district.hubHref}#legal-service`,
      name: `${orgName} — ${district.name}`,
      url: buildAbsoluteUrl(district.hubHref),
      areaServed: {
        '@type': 'AdministrativeArea',
        name: `${district.name}, ${district.stateName}`,
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: SITE_CONFIG.city,
        addressRegion: SITE_CONFIG.state,
        addressCountry: 'IN',
      },
      provider: {
        '@type': 'Person',
        '@id': `${siteUrl}/#principal-advocate`,
        name: advocateName,
        url: buildAbsoluteUrl(localizedPath(locale, 'advocate')),
      },
    },
  ];
}

export function buildPracticeLocationJsonLd(params: {
  locale: Locale;
  entry: PracticeLocationEntry;
  breadcrumbs: BreadcrumbEntry[];
}): Record<string, unknown>[] {
  const { locale, entry, breadcrumbs } = params;
  const siteUrl = getSiteUrl();
  const breadcrumbLd = buildBreadcrumbJsonLd(breadcrumbs);
  const webPageLd = buildWebPageJsonLd({
    locale,
    subpath: entry.slug,
    title: entry.copy?.seoTitle ?? `${entry.practiceAreaTitle} — ${entry.district.name}`,
    description: entry.copy?.seoDescription ?? entry.district.summary,
    aboutId:
      entry.isIndexable && entry.verifiedAdvocates.length > 0
        ? `${siteUrl}${entry.href}#service`
        : undefined,
  });

  if (!entry.isIndexable || entry.verifiedAdvocates.length === 0) {
    return [webPageLd, breadcrumbLd];
  }

  const orgName = locale === 'mr' ? SITE_CONFIG.siteNameMr : SITE_CONFIG.siteName;
  const primaryAdvocate = entry.verifiedAdvocates[0];

  return [
    webPageLd,
    breadcrumbLd,
    {
      '@context': 'https://schema.org',
      '@type': 'LegalService',
      '@id': `${siteUrl}${entry.href}#service`,
      name: `${entry.practiceAreaTitle} — ${entry.district.name} | ${orgName}`,
      serviceType: entry.practiceAreaTitle,
      url: buildAbsoluteUrl(entry.href),
      areaServed: {
        '@type': 'AdministrativeArea',
        name: `${entry.district.name}, ${entry.district.stateName}`,
      },
      provider: {
        '@type': 'Person',
        '@id': `${siteUrl}/#principal-advocate`,
        name: primaryAdvocate.name,
        jobTitle: primaryAdvocate.designation,
        url: buildAbsoluteUrl(primaryAdvocate.profileHref),
      },
      parentOrganization: {
        '@type': 'Organization',
        '@id': `${siteUrl}/#organization`,
        name: orgName,
        url: buildAbsoluteUrl(localizedPath(locale)),
      },
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: locale === 'mr' ? 'चेंबर चौकशी' : 'Chamber Enquiries',
        url: buildAbsoluteUrl(localizedPath(locale, 'contact')),
        availableLanguage: ['English', 'Marathi'],
      },
    },
  ];
}

interface LocationJsonLdProps {
  data: Record<string, unknown> | Record<string, unknown>[];
}

export function LocationJsonLd({ data }: LocationJsonLdProps) {
  return <JsonLd data={data} />;
}
