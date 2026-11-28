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
          alt: SITE_CONFIG.siteName,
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
      ? 'विनंती केलेले पृष्ठ शिरसाठ अँड असोसिएट्स संकेतस्थळावर उपलब्ध नाही.'
      : 'The requested page could not be located within Shirsath & Associates.',
    robots: {
      index: false,
      follow: false,
    },
  };
}

import {
  buildBreadcrumbEntity,
  buildLegalServiceEntity,
  buildOrganizationEntity,
  buildPersonEntity,
  buildServiceEntity,
  buildTeamDirectoryEntityGraph,
  buildTeamEntities,
  buildWebPageEntity,
  buildWebsiteEntity,
} from './entities/entity-jsonld';

export function buildWebsiteJsonLd(locale: Locale) {
  return buildWebsiteEntity(locale);
}

export function buildOrganizationAndLegalServiceJsonLd(locale: Locale) {
  return [buildOrganizationEntity(locale), buildLegalServiceEntity(locale)];
}

export function buildAdvocatePersonJsonLd(locale: Locale, slug?: string) {
  return buildPersonEntity(locale, undefined, slug);
}

export { buildTeamDirectoryEntityGraph, buildTeamEntities };

export interface WebPageJsonLdInput {
  locale: Locale;
  subpath?: string;
  title: string;
  description: string;
  aboutId?: string;
  aboutIds?: string[];
  mainEntityId?: string;
  hasBreadcrumb?: boolean;
}

export function buildWebPageJsonLd(input: WebPageJsonLdInput) {
  return buildWebPageEntity(input);
}

export interface BreadcrumbEntry {
  name: string;
  path: string;
}

export function buildBreadcrumbJsonLd(items: BreadcrumbEntry[]) {
  return buildBreadcrumbEntity(items);
}

export function buildPracticeAreaServiceJsonLd(params: {
  locale: Locale;
  subpath: string;
  practiceSlug?: import('./constants').PracticeSlug;
  serviceName: string;
  description: string;
}) {
  return buildServiceEntity(params);
}
