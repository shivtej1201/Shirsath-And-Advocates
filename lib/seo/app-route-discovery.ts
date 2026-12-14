import fs from 'node:fs';
import path from 'node:path';
import type { MetadataRoute } from 'next';
import { getPublishedTeamMembers, getTeamMembers } from '@/lib/advocate-directory';
import { LOCALES, PRACTICE_SLUGS, type Locale } from '@/lib/constants';
import {
  getAllLegalTopics,
  getAllTopicLocationEntries,
  getWithheldTopicCandidates,
} from '@/lib/legal-topics';
import {
  getAllDistricts,
  getAllServiceLocations,
  getPublishedDistricts,
  getPublishedServiceLocations,
} from '@/lib/location-directory';
import {
  getAllPracticeLocationSlugs,
  getPracticeLocationEntry,
} from '@/lib/practice-directory';
import { getAllServiceLocationMatrixEntries } from '@/lib/service-location-matrix';
import { localizedPath } from '@/lib/utils';

export interface DiscoveredAppRouterStructure {
  staticLocaleSubpaths: string[];
  dynamicLocaleTemplates: string[];
  catchAllLocaleTemplates: string[];
  adminRoutes: string[];
  apiRoutes: string[];
  protocolAssets: string[];
  systemErrorRoutes: string[];
}

export interface DiscoveredDynamicRouteCandidate {
  routeTemplate: string;
  subpath: string;
  pageType: string;
  practiceArea: string | null;
  district: string | null;
  locationSlug: string | null;
  routeSource: string;
  eligibleForSitemap: boolean;
  expectedHttpStatus: number;
  exclusionReason: string;
  classificationWhenExcluded:
    | 'INVALID_OR_404'
    | 'NON_INDEXABLE'
    | 'DRAFT_OR_UNAPPROVED'
    | 'NEEDS_CONTENT_REVIEW';
}

export interface EligibleAppRouteEntry {
  subpath: string;
  enPath: string;
  mrPath: string;
  routeTemplate: string;
  routeSource: string;
  pageType: string;
  practiceArea: string | null;
  district: string | null;
  locationSlug: string | null;
}

export interface IndependentAppRouteReconciliation {
  structure: DiscoveredAppRouterStructure;
  unhandledDynamicTemplates: string[];
  eligiblePairs: EligibleAppRouteEntry[];
  eligiblePathsSet: Set<string>;
  eligibleMissingFromSitemap: string[];
  sitemapPathsWithoutEligibleRoute: string[];
}

function walkFilesRecursive(dirPath: string): string[] {
  if (!fs.existsSync(dirPath)) {
    return [];
  }
  const results: string[] = [];
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFilesRecursive(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

/**
 * Discovers actual Next.js App Router route modules (`app/[locale]`, `app/admin`, `app/api`,
 * system error routes, and protocol assets) directly from the workspace filesystem.
 */
export function discoverAppRouterStructure(
  rootDir = process.cwd()
): DiscoveredAppRouterStructure {
  const appDir = path.join(rootDir, 'app');
  const localeDir = path.join(appDir, '[locale]');
  const adminDir = path.join(appDir, 'admin');
  const apiDir = path.join(appDir, 'api');
  const publicDir = path.join(rootDir, 'public');

  const staticLocaleSubpaths: string[] = [];
  const dynamicLocaleTemplates: string[] = [];
  const catchAllLocaleTemplates: string[] = [];

  for (const filePath of walkFilesRecursive(localeDir)) {
    if (path.basename(filePath) !== 'page.tsx') continue;
    const relDir = path.relative(localeDir, path.dirname(filePath)).replace(/\\/g, '/');
    const cleanRel = relDir === '.' ? '' : relDir;
    if (cleanRel.includes('[...')) {
      catchAllLocaleTemplates.push(`/[locale]/${cleanRel}`);
    } else if (cleanRel.includes('[')) {
      dynamicLocaleTemplates.push(`/[locale]/${cleanRel}`);
    } else {
      staticLocaleSubpaths.push(cleanRel);
    }
  }

  const adminRoutes = walkFilesRecursive(adminDir)
    .filter((f) => path.basename(f) === 'page.tsx')
    .map((f) => {
      const relDir = path.relative(appDir, path.dirname(f)).replace(/\\/g, '/');
      return `/${relDir}`;
    })
    .sort();

  const apiRoutes = walkFilesRecursive(apiDir)
    .filter((f) => path.basename(f) === 'route.ts')
    .map((f) => {
      const relDir = path.relative(appDir, path.dirname(f)).replace(/\\/g, '/');
      return `/${relDir}`;
    })
    .sort();

  const protocolAssets: string[] = [];
  if (fs.existsSync(path.join(appDir, 'sitemap.ts'))) protocolAssets.push('/sitemap.xml');
  if (fs.existsSync(path.join(appDir, 'robots.ts'))) protocolAssets.push('/robots.txt');
  if (
    fs.existsSync(path.join(appDir, 'llms.txt', 'route.ts')) ||
    fs.existsSync(path.join(publicDir, 'llms.txt'))
  ) {
    protocolAssets.push('/llms.txt');
  }
  if (
    fs.existsSync(path.join(appDir, 'llms-full.txt', 'route.ts')) ||
    fs.existsSync(path.join(publicDir, 'llms-full.txt'))
  ) {
    protocolAssets.push('/llms-full.txt');
  }

  const systemErrorRoutes = [...catchAllLocaleTemplates.sort()];
  if (
    fs.existsSync(path.join(appDir, 'global-not-found.tsx')) ||
    fs.existsSync(path.join(localeDir, 'not-found.tsx'))
  ) {
    systemErrorRoutes.push('/_not-found');
  }
  if (fs.existsSync(path.join(appDir, 'global-error.tsx'))) {
    systemErrorRoutes.push('/_global-error');
  }

  return {
    staticLocaleSubpaths: staticLocaleSubpaths.sort(),
    dynamicLocaleTemplates: dynamicLocaleTemplates.sort(),
    catchAllLocaleTemplates: catchAllLocaleTemplates.sort(),
    adminRoutes,
    apiRoutes,
    protocolAssets,
    systemErrorRoutes,
  };
}

const KNOWN_DYNAMIC_LOCALE_TEMPLATES = new Set<string>([
  '/[locale]/advocates/[slug]',
  '/[locale]/practice/[slug]',
  '/[locale]/practice/[slug]/[location]',
  '/[locale]/areas-served/[district]',
  '/[locale]/areas-served/[district]/[location]',
  '/[locale]/legal-resources/[topic]',
  '/[locale]/legal-resources/[topic]/[location]',
  '/[locale]/[seoSlug]',
]);

const STATIC_HUB_METADATA: Record<string, { pageType: string }> = {
  '': { pageType: 'Core Page' },
  about: { pageType: 'Core Page' },
  advocates: { pageType: 'Core Page' },
  areas: { pageType: 'Areas Hub' },
  contact: { pageType: 'Core Page' },
  declaration: { pageType: 'Legal / Utility' },
  'legal-resources': { pageType: 'Legal Resource Hub' },
  office: { pageType: 'Core Page' },
  practice: { pageType: 'Core Page' },
};

/**
 * Collects every candidate route generated across all dynamic `[locale]` App Router modules
 * directly from their authoritative parameter/directory sources.
 */
export function collectDynamicLocaleRouteCandidates(): DiscoveredDynamicRouteCandidate[] {
  const candidates: DiscoveredDynamicRouteCandidate[] = [];

  // /[locale]/advocates/[slug]
  const publishedSlugs = new Set(
    getPublishedTeamMembers('en')
      .map((m) => m.slug)
      .filter((s): s is string => Boolean(s))
  );
  for (const member of getTeamMembers('en')) {
    if (!member.slug) continue;
    const isEligible =
      publishedSlugs.has(member.slug) && member.approved && member.status === 'published';
    candidates.push({
      routeTemplate: '/[locale]/advocates/[slug]',
      subpath: `advocates/${member.slug}`,
      pageType: 'Advocate Profile',
      practiceArea: null,
      district: member.districtIds.join(' | ') || null,
      locationSlug: null,
      routeSource: 'app/[locale]/advocates/[slug]/page.tsx -> getTeamMembers',
      eligibleForSitemap: isEligible,
      expectedHttpStatus: isEligible ? 200 : 404,
      exclusionReason: isEligible ? '' : 'Unpublished or placeholder advocate profile',
      classificationWhenExcluded: 'DRAFT_OR_UNAPPROVED',
    });
  }

  // /[locale]/practice/[slug]
  for (const slug of PRACTICE_SLUGS) {
    candidates.push({
      routeTemplate: '/[locale]/practice/[slug]',
      subpath: `practice/${slug}`,
      pageType: 'Practice Detail',
      practiceArea: slug,
      district: 'Maharashtra',
      locationSlug: null,
      routeSource: 'app/[locale]/practice/[slug]/page.tsx -> PRACTICE_SLUGS',
      eligibleForSitemap: true,
      expectedHttpStatus: 200,
      exclusionReason: '',
      classificationWhenExcluded: 'NON_INDEXABLE',
    });
  }

  // /[locale]/areas-served/[district]
  const publishedDistrictSet = new Set(getPublishedDistricts('en').map((d) => d.slug));
  for (const district of getAllDistricts('en')) {
    const isEligible =
      publishedDistrictSet.has(district.slug) &&
      district.isIndexable &&
      district.approved &&
      district.editorialStatus === 'published';
    candidates.push({
      routeTemplate: '/[locale]/areas-served/[district]',
      subpath: `areas-served/${district.slug}`,
      pageType: 'District Page',
      practiceArea: null,
      district: district.slug,
      locationSlug: null,
      routeSource: 'app/[locale]/areas-served/[district]/page.tsx -> getAllDistricts',
      eligibleForSitemap: isEligible,
      expectedHttpStatus: 200,
      exclusionReason: isEligible ? '' : `District ${district.slug} pending indexation approval`,
      classificationWhenExcluded: 'NON_INDEXABLE',
    });
  }

  // /[locale]/areas-served/[district]/[location]
  const publishedLocSet = new Set(
    getPublishedServiceLocations().map((l) => `${l.districtId}:${l.slug}`)
  );
  for (const loc of getAllServiceLocations()) {
    const key = `${loc.districtId}:${loc.slug}`;
    const isEligible =
      publishedLocSet.has(key) &&
      loc.isIndexable &&
      loc.indexationState === 'INDEXABLE' &&
      loc.verified &&
      loc.approvedForPublication &&
      loc.approvedForIndexing;
    candidates.push({
      routeTemplate: '/[locale]/areas-served/[district]/[location]',
      subpath: `areas-served/${loc.districtId}/${loc.slug}`,
      pageType: 'City/Taluka Location',
      practiceArea: null,
      district: loc.districtId,
      locationSlug: loc.slug,
      routeSource:
        'app/[locale]/areas-served/[district]/[location]/page.tsx -> getAllServiceLocations',
      eligibleForSitemap: isEligible,
      expectedHttpStatus: loc.httpBehavior === '404_NOT_FOUND' ? 404 : 200,
      exclusionReason: isEligible ? '' : `Location ${loc.slug} withheld (${loc.indexationState})`,
      classificationWhenExcluded:
        loc.httpBehavior === '404_NOT_FOUND' ? 'INVALID_OR_404' : 'NON_INDEXABLE',
    });
  }

  // /[locale]/[seoSlug]
  for (const seoSlug of getAllPracticeLocationSlugs()) {
    const entryEn = getPracticeLocationEntry('en', seoSlug);
    const entryMr = getPracticeLocationEntry('mr', seoSlug);
    if (!entryEn) continue;
    const isEligible =
      entryEn.isIndexable &&
      Boolean(entryMr?.isIndexable) &&
      entryEn.availableLocales.includes('mr');
    candidates.push({
      routeTemplate: '/[locale]/[seoSlug]',
      subpath: entryEn.slug,
      pageType: 'Practice × District',
      practiceArea: entryEn.practiceAreaSlug,
      district: entryEn.district.slug,
      locationSlug: entryEn.locationSlug,
      routeSource: 'app/[locale]/[seoSlug]/page.tsx -> getAllPracticeLocationSlugs',
      eligibleForSitemap: isEligible,
      expectedHttpStatus: entryEn.httpBehavior === '404_NOT_FOUND' ? 404 : 200,
      exclusionReason: isEligible ? '' : `Practice × District ${seoSlug} not indexable`,
      classificationWhenExcluded:
        entryEn.httpBehavior === '404_NOT_FOUND' ? 'INVALID_OR_404' : 'NON_INDEXABLE',
    });
  }

  // /[locale]/practice/[slug]/[location]
  for (const sl of getAllServiceLocationMatrixEntries('en')) {
    const isEligible =
      !sl.excluded && sl.isIndexable && sl.indexationState === 'INDEXABLE' && sl.httpBehavior === '200_INDEXABLE';
    candidates.push({
      routeTemplate: '/[locale]/practice/[slug]/[location]',
      subpath: `practice/${sl.serviceSlug}/${sl.locationSlug}`,
      pageType: 'Service × Location',
      practiceArea: sl.serviceSlug,
      district: sl.districtSlug,
      locationSlug: sl.locationSlug,
      routeSource:
        'app/[locale]/practice/[slug]/[location]/page.tsx -> getAllServiceLocationMatrixEntries',
      eligibleForSitemap: isEligible,
      expectedHttpStatus: sl.excluded || sl.httpBehavior === '404_NOT_FOUND' ? 404 : 200,
      exclusionReason: isEligible
        ? ''
        : `Service × Location withheld (${sl.validationReasons.join(', ') || sl.indexationState})`,
      classificationWhenExcluded:
        sl.excluded || sl.httpBehavior === '404_NOT_FOUND' ? 'INVALID_OR_404' : 'NON_INDEXABLE',
    });
  }

  // /[locale]/legal-resources/[topic]
  for (const topic of getAllLegalTopics('en')) {
    const isEligible = topic.isIndexable && topic.httpBehavior === '200_INDEXABLE';
    candidates.push({
      routeTemplate: '/[locale]/legal-resources/[topic]',
      subpath: `legal-resources/${topic.slug}`,
      pageType: 'Legal Topic',
      practiceArea: topic.practiceSlug,
      district: 'Maharashtra',
      locationSlug: null,
      routeSource: 'app/[locale]/legal-resources/[topic]/page.tsx -> getAllLegalTopics',
      eligibleForSitemap: isEligible,
      expectedHttpStatus: topic.httpBehavior === '404_NOT_FOUND' ? 404 : 200,
      exclusionReason: isEligible ? '' : `Legal Topic ${topic.slug} withheld`,
      classificationWhenExcluded:
        topic.httpBehavior === '404_NOT_FOUND' ? 'INVALID_OR_404' : 'NON_INDEXABLE',
    });
  }
  for (const withheld of getWithheldTopicCandidates()) {
    candidates.push({
      routeTemplate: '/[locale]/legal-resources/[topic]',
      subpath: `legal-resources/${withheld.slug}`,
      pageType: 'Withheld Legal Topic Candidate',
      practiceArea: withheld.practiceSlug,
      district: 'Maharashtra',
      locationSlug: null,
      routeSource: 'WITHHELD_TOPIC_CANDIDATES (topics-data.ts)',
      eligibleForSitemap: false,
      expectedHttpStatus: 404,
      exclusionReason: `Consolidated into /legal-resources/${withheld.mergedIntoTopicSlug} (${withheld.reason})`,
      classificationWhenExcluded: 'INVALID_OR_404',
    });
  }

  // /[locale]/legal-resources/[topic]/[location]
  for (const tl of getAllTopicLocationEntries('en')) {
    const isEligible = tl.isIndexable && tl.httpBehavior === '200_INDEXABLE';
    candidates.push({
      routeTemplate: '/[locale]/legal-resources/[topic]/[location]',
      subpath: `legal-resources/${tl.topicSlug}/${tl.locationSlug}`,
      pageType: 'Topic × Location',
      practiceArea: tl.practiceSlug,
      district: tl.districtSlug,
      locationSlug: tl.locationSlug,
      routeSource:
        'app/[locale]/legal-resources/[topic]/[location]/page.tsx -> getAllTopicLocationEntries',
      eligibleForSitemap: isEligible,
      expectedHttpStatus: tl.httpBehavior === '404_NOT_FOUND' ? 404 : 200,
      exclusionReason: isEligible ? '' : `Topic × Location ${tl.key} withheld`,
      classificationWhenExcluded:
        tl.httpBehavior === '404_NOT_FOUND' ? 'INVALID_OR_404' : 'NON_INDEXABLE',
    });
  }

  return candidates;
}

/**
 * Reconciles actual App Router static + dynamic routes against `app/sitemap.ts` output
 * independently of `getAuthoritativePublishedSitemapRecords()`, preventing circular self-checks.
 */
export function reconcileAppRoutesWithSitemap(
  currentSitemapEntries: MetadataRoute.Sitemap,
  rootDir = process.cwd()
): IndependentAppRouteReconciliation {
  const structure = discoverAppRouterStructure(rootDir);
  const unhandledDynamicTemplates = structure.dynamicLocaleTemplates.filter(
    (tpl) => !KNOWN_DYNAMIC_LOCALE_TEMPLATES.has(tpl)
  );

  const eligiblePairs: EligibleAppRouteEntry[] = [];
  const seenSubpaths = new Set<string>();

  const addPair = (item: Omit<EligibleAppRouteEntry, 'enPath' | 'mrPath'>) => {
    const clean = item.subpath.replace(/^\/+|\/+$/g, '');
    if (seenSubpaths.has(clean)) return;
    seenSubpaths.add(clean);
    eligiblePairs.push({
      ...item,
      subpath: clean,
      enPath: localizedPath('en' as Locale, clean),
      mrPath: localizedPath('mr' as Locale, clean),
    });
  };

  for (const staticSubpath of structure.staticLocaleSubpaths) {
    const meta = STATIC_HUB_METADATA[staticSubpath] ?? { pageType: 'Core Page' };
    const routeTpl = staticSubpath ? `/[locale]/${staticSubpath}` : '/[locale]';
    addPair({
      subpath: staticSubpath,
      routeTemplate: routeTpl,
      routeSource: `app${routeTpl}/page.tsx`,
      pageType: meta.pageType,
      practiceArea: null,
      district: null,
      locationSlug: null,
    });
  }

  for (const cand of collectDynamicLocaleRouteCandidates()) {
    if (!cand.eligibleForSitemap) continue;
    addPair({
      subpath: cand.subpath,
      routeTemplate: cand.routeTemplate,
      routeSource: cand.routeSource,
      pageType: cand.pageType,
      practiceArea: cand.practiceArea,
      district: cand.district,
      locationSlug: cand.locationSlug,
    });
  }

  const eligiblePathsSet = new Set<string>();
  for (const pair of eligiblePairs) {
    for (const locale of LOCALES) {
      eligiblePathsSet.add(locale === 'en' ? pair.enPath : pair.mrPath);
    }
  }

  const sitemapPathsSet = new Set(
    currentSitemapEntries.map((entry) => new URL(entry.url).pathname)
  );

  const eligibleMissingFromSitemap = Array.from(eligiblePathsSet)
    .filter((p) => !sitemapPathsSet.has(p))
    .sort();
  const sitemapPathsWithoutEligibleRoute = Array.from(sitemapPathsSet)
    .filter((p) => !eligiblePathsSet.has(p))
    .sort();

  return {
    structure,
    unhandledDynamicTemplates,
    eligiblePairs,
    eligiblePathsSet,
    eligibleMissingFromSitemap,
    sitemapPathsWithoutEligibleRoute,
  };
}
