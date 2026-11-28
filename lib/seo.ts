import type { Metadata } from 'next';
import {
  LOCALE_OG,
  SITE_CONFIG,
  getSiteUrl,
  isIndexingAllowed,
  type Locale,
} from './constants';
import { localizedPath } from './utils';

export interface PageMetadataInput {
  locale: Locale;
  subpath?: string;
  title: string;
  description: string;
  noIndex?: boolean;
  availableLocales?: Locale[];
}

export function buildAbsoluteUrl(path: string): string {
  const base = getSiteUrl();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}

export function buildPageMetadata({
  locale,
  subpath = '',
  title,
  description,
  noIndex = false,
  availableLocales = ['en', 'mr'],
}: PageMetadataInput): Metadata {
  const canonicalPath = localizedPath(locale, subpath);
  const enPath = localizedPath('en', subpath);
  const mrPath = localizedPath('mr', subpath);
  const canonicalUrl = buildAbsoluteUrl(canonicalPath);
  const ogImageUrl = buildAbsoluteUrl(SITE_CONFIG.defaultOgImage);
  const allowIndex = !noIndex && isIndexingAllowed();

  const hasEn = availableLocales.includes('en');
  const hasMr = availableLocales.includes('mr');
  const languages: Record<string, string> = {};
  if (hasEn) {
    languages['en-IN'] = buildAbsoluteUrl(enPath);
  }
  if (hasMr) {
    languages['mr-IN'] = buildAbsoluteUrl(mrPath);
  }
  if (hasEn) {
    languages['x-default'] = buildAbsoluteUrl(enPath);
  } else if (hasMr) {
    languages['x-default'] = buildAbsoluteUrl(mrPath);
  }

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_CONFIG.siteName,
      locale: LOCALE_OG[locale],
      alternateLocale: locale === 'en' ? [LOCALE_OG.mr] : [LOCALE_OG.en],
      type: 'website',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${SITE_CONFIG.siteName} — ${SITE_CONFIG.principalAdvocate}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
    robots: allowIndex
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
          },
        }
      : {
          index: false,
          follow: false,
        },
  };
}

export function buildNotFoundMetadata(locale: Locale): Metadata {
  const isMr = locale === 'mr';
  return {
    title: isMr
      ? `४०४ — पृष्ठ सापडले नाही | ${SITE_CONFIG.siteNameMr}`
      : `404 — Page Not Found | ${SITE_CONFIG.siteName}`,
    description: isMr
      ? 'विनंती केलेले पृष्ठ शिरसाठ अँड अ‍ॅडव्होकेट्स संकेतस्थळावर उपलब्ध नाही.'
      : 'The requested page could not be located within Shirsath & Advocates.',
    robots: {
      index: false,
      follow: false,
    },
  };
}

export function buildWebsiteJsonLd(locale: Locale) {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    name: locale === 'mr' ? SITE_CONFIG.siteNameMr : SITE_CONFIG.siteName,
    alternateName: SITE_CONFIG.siteName,
    url: buildAbsoluteUrl(localizedPath(locale)),
    inLanguage: locale === 'mr' ? 'mr-IN' : 'en-IN',
  };
}

export function buildOrganizationAndLegalServiceJsonLd(locale: Locale) {
  const siteUrl = getSiteUrl();
  const orgName = locale === 'mr' ? SITE_CONFIG.siteNameMr : SITE_CONFIG.siteName;
  const advocateName =
    locale === 'mr' ? SITE_CONFIG.principalAdvocateMr : SITE_CONFIG.principalAdvocate;

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: orgName,
      url: buildAbsoluteUrl(localizedPath(locale)),
      logo: buildAbsoluteUrl('/logo/sa-monogram.svg'),
      address: {
        '@type': 'PostalAddress',
        addressLocality: SITE_CONFIG.city,
        addressRegion: SITE_CONFIG.state,
        addressCountry: 'IN',
      },
      founder: {
        '@type': 'Person',
        '@id': `${siteUrl}/#principal-advocate`,
        name: advocateName,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'LegalService',
      '@id': `${siteUrl}/#legal-service`,
      name: orgName,
      url: buildAbsoluteUrl(localizedPath(locale)),
      image: buildAbsoluteUrl(SITE_CONFIG.defaultOgImage),
      areaServed: {
        '@type': 'City',
        name: SITE_CONFIG.city,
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
      },
    },
  ];
}

export function buildAdvocatePersonJsonLd(locale: Locale) {
  const siteUrl = getSiteUrl();
  const advocateName =
    locale === 'mr' ? SITE_CONFIG.principalAdvocateMr : SITE_CONFIG.principalAdvocate;
  const orgName = locale === 'mr' ? SITE_CONFIG.siteNameMr : SITE_CONFIG.siteName;

  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${siteUrl}/#principal-advocate`,
    name: advocateName,
    jobTitle: locale === 'mr' ? 'प्रमुख अधिवक्ता' : 'Principal Advocate',
    url: buildAbsoluteUrl(localizedPath(locale, 'advocate')),
    worksFor: {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: orgName,
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: SITE_CONFIG.city,
      addressRegion: SITE_CONFIG.state,
      addressCountry: 'IN',
    },
  };
}

export interface WebPageJsonLdInput {
  locale: Locale;
  subpath?: string;
  title: string;
  description: string;
  aboutId?: string;
}

export function buildWebPageJsonLd({
  locale,
  subpath = '',
  title,
  description,
  aboutId,
}: WebPageJsonLdInput) {
  const siteUrl = getSiteUrl();
  const pagePath = localizedPath(locale, subpath);
  const pageUrl = buildAbsoluteUrl(pagePath);

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: title,
    description,
    inLanguage: locale === 'mr' ? 'mr-IN' : 'en-IN',
    isPartOf: {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
    },
    about: {
      '@id': aboutId ?? `${siteUrl}/#organization`,
    },
  };
}

export interface BreadcrumbEntry {
  name: string;
  path: string;
}

export function buildBreadcrumbJsonLd(items: BreadcrumbEntry[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: buildAbsoluteUrl(item.path),
    })),
  };
}

export function buildPracticeAreaServiceJsonLd(params: {
  locale: Locale;
  subpath: string;
  serviceName: string;
  description: string;
}) {
  const { locale, subpath, serviceName, description } = params;
  const siteUrl = getSiteUrl();
  const pageUrl = buildAbsoluteUrl(localizedPath(locale, subpath));
  const orgName = locale === 'mr' ? SITE_CONFIG.siteNameMr : SITE_CONFIG.siteName;
  const advocateName =
    locale === 'mr' ? SITE_CONFIG.principalAdvocateMr : SITE_CONFIG.principalAdvocate;

  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${pageUrl}#service`,
    name: serviceName,
    serviceType: serviceName,
    description,
    url: pageUrl,
    provider: {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: orgName,
      founder: {
        '@type': 'Person',
        '@id': `${siteUrl}/#principal-advocate`,
        name: advocateName,
      },
    },
    areaServed: {
      '@type': 'AdministrativeArea',
      name: `${SITE_CONFIG.city}, ${SITE_CONFIG.state}`,
    },
  };
}
