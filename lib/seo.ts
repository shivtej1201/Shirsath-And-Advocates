import type { Metadata } from 'next';
import {
  LOCALE_OG,
  SITE_CONFIG,
  isIndexingAllowed,
  type Locale,
} from './constants';
import { canonical, localizedPath } from './utils';
import { getEntityIds } from './entities/canonical-entities';
import { getSourcesForLegalTopic } from './seo/legal-source-registry';
import { SITE_ENTITY } from './site-entity';

export { canonical };

export interface PageMetadataInput {
  locale: Locale;
  subpath?: string;
  title: string;
  description: string;
  noIndex?: boolean;
  availableLocales?: Locale[];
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
  const canonicalUrl = canonical(canonicalPath);
  const ogImageUrl = canonical(SITE_CONFIG.defaultOgImage);
  const allowIndex = !noIndex && isIndexingAllowed();

  const hasEn = availableLocales.includes('en');
  const hasMr = availableLocales.includes('mr');
  const languages: Record<string, string> = {};
  if (hasEn) {
    languages['en-IN'] = canonical(enPath);
  }
  if (hasMr) {
    languages['mr-IN'] = canonical(mrPath);
  }
  if (hasEn) {
    languages['x-default'] = canonical(enPath);
  } else if (hasMr) {
    languages['x-default'] = canonical(mrPath);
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
  citations?: string[];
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

/**
 * Emits Schema.org Article structured data strictly for genuine legal-information guides
 * (`Legal_Topic_Guide` and `Topic_x_Location_Guide`), linking author, publisher, and citations.
 */
export function buildLegalGuideArticleJsonLd(params: {
  locale: Locale;
  subpath: string;
  topicSlug: string;
  practiceSlug: import('./constants').PracticeSlug;
  practiceTitle: string;
  headline: string;
  description: string;
  advocateSlug?: string;
}) {
  const ids = getEntityIds();
  const pageUrl = canonical(localizedPath(params.locale, params.subpath));
  const authorId = params.advocateSlug ? ids.teamMember(params.advocateSlug) : ids.organization;
  const citations = getSourcesForLegalTopic({
    topicSlug: params.topicSlug,
    practiceSlug: params.practiceSlug,
    locale: params.locale,
  }).map((src) => src.url);

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${pageUrl}#article`,
    headline: params.headline,
    description: params.description,
    url: pageUrl,
    image: canonical(SITE_CONFIG.defaultOgImage),
    inLanguage: params.locale === 'mr' ? 'mr-IN' : 'en-IN',
    isAccessibleForFree: true,
    articleSection: params.practiceTitle,
    datePublished: SITE_ENTITY.editorialGovernance.lastReviewedIso,
    dateModified: '2026-12-03',
    isPartOf: { '@id': ids.website },
    mainEntityOfPage: { '@id': ids.webPage(pageUrl) },
    author: { '@id': authorId },
    publisher: { '@id': ids.organization },
    about: [{ '@id': ids.legalService }],
    ...(citations.length > 0 ? { citation: citations } : {}),
  };
}
