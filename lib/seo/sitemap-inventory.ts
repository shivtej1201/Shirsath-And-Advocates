import type { MetadataRoute } from 'next';
import {
  getPublishedTeamMembers,
  getTeamMembers,
} from '@/lib/advocate-directory';
import {
  LOCALES,
  PRACTICE_SLUGS,
  STATIC_PAGE_PATHS,
  getSiteUrl,
  type Locale,
} from '@/lib/constants';
import {
  getIndexableLegalTopics,
  getIndexableTopicLocationEntries,
  getWithheldTopicCandidates,
} from '@/lib/legal-topics';
import {
  getAllServiceLocations,
  getPublishedDistricts,
  getPublishedServiceLocations,
} from '@/lib/location-directory';
import {
  getAllPracticeLocationSlugs,
  getIndexablePracticeLocationEntries,
  getPracticeLocationEntry,
} from '@/lib/practice-directory';
import { getIndexableServiceLocationMatrixEntries } from '@/lib/service-location-matrix';
import { getCachedCanonicalSeoPageRecords } from '@/lib/seo/coverage-expansion';
import {
  evaluateResearchClustersForExpansion,
  reconcileWorkbookLocations,
} from '@/lib/seo/research-import';
import { PHASE9_2_BILINGUAL_DRAFTS } from '@/lib/seo/phase9-2-bilingual-expansion';
import {
  STAGE11_DRAFT_TOPICS,
  STAGE11_INPLACE_EXPANSIONS,
  type Stage11BilingualDraftTopic,
} from '@/lib/seo/stage11-expansion';
import {
  discoverAppRouterStructure,
  reconcileAppRoutesWithSitemap,
} from '@/lib/seo/app-route-discovery';
import { inspectPublicLlmsOriginConflicts } from '@/lib/seo/llms-manifests';

export interface ApprovableSitemapDraftTopic {
  slug: string;
  practiceSlug: string;
  indexable: boolean;
  approvedForIndexing: boolean;
  inSitemap: boolean;
  publicationState: string;
  lastReviewedAt: string;
}
import { canonical, localizedPath } from '@/lib/utils';

export type SitemapReconciliationClassification =
  | 'ELIGIBLE_AND_IN_SITEMAP'
  | 'ELIGIBLE_BUT_MISSING_FROM_SITEMAP'
  | 'NON_INDEXABLE'
  | 'REDIRECT'
  | 'DUPLICATE_CANONICAL'
  | 'DRAFT_OR_UNAPPROVED'
  | 'INVALID_OR_404'
  | 'LEGAL_REVIEW_REQUIRED'
  | 'NEEDS_CONTENT_REVIEW';

export interface PublishedSitemapSourceRecord {
  subpath: string;
  pageType: string;
  practiceArea: string | null;
  district: string | null;
  locationSlug: string | null;
  routeSource: string;
  changeFrequency: 'weekly' | 'monthly';
  priority: number;
  lastModifiedIso: string;
  approvedForIndexing: boolean;
  editorialStatus: 'published';
}

export interface ReconciledUrlInventoryRecord {
  routePath: string;
  absoluteCanonicalUrl: string;
  locale: Locale | 'all' | 'system';
  pageType: string;
  practiceArea: string;
  districtOrLocation: string;
  routeSource: string;
  expectedHttpStatus: number;
  canonicalTarget: string;
  robotsIndexability: 'index, follow' | 'noindex, nofollow' | 'redirect' | '404_not_found' | 'machine_asset';
  sitemapEligible: boolean;
  inCurrentSitemap: boolean;
  publicationApprovalStatus: string;
  internalLinkDiscoverable: boolean;
  exclusionReason: string;
  classification: SitemapReconciliationClassification;
}

/**
 * Deterministic verified content revision timestamps recorded from actual git commits
 * and `content/approval-matrix.json` approval dates (zero runtime `new Date()` fabrication).
 */
export const VERIFIED_CONTENT_TIMESTAMPS = {
  CORE_AND_PRACTICE_CONTENT: '2026-12-06T19:00:53.000Z',
  DISTRICT_AND_LOCATION_COPY: '2026-12-06T19:00:53.000Z',
  SERVICE_LOCATION_DIRECTORY: '2026-11-30T16:26:13.000Z',
  MATRIX_AND_TOPICS_CONTENT: '2026-12-06T19:00:53.000Z',
  ADVOCATE_PROFILES: '2026-12-06T19:00:53.000Z',
} as const;

export const SITEMAP_PROTOCOL_URL_LIMIT = 50_000;

export function getAuthoritativePublishedSitemapRecords(
  extraApprovedTopics: Array<Stage11BilingualDraftTopic | ApprovableSitemapDraftTopic> = []
): PublishedSitemapSourceRecord[] {
  const seenSubpaths = new Set<string>();
  const records: PublishedSitemapSourceRecord[] = [];

  const pushUnique = (rec: PublishedSitemapSourceRecord) => {
    const cleanSubpath = rec.subpath.replace(/^\/+|\/+$/g, '');
    if (seenSubpaths.has(cleanSubpath)) {
      return;
    }
    seenSubpaths.add(cleanSubpath);
    records.push({ ...rec, subpath: cleanSubpath });
  };

  // 1. Core Static Pages (STATIC_PAGE_PATHS + any discovered static app/[locale]/**/page.tsx)
  for (const rawPath of STATIC_PAGE_PATHS) {
    const subpath = rawPath.replace(/^\//, '');
    pushUnique({
      subpath,
      pageType: subpath === '/declaration'.slice(1) ? 'Legal / Utility' : 'Core Page',
      practiceArea: null,
      district: null,
      locationSlug: null,
      routeSource: 'STATIC_PAGE_PATHS (lib/constants.ts)',
      changeFrequency: subpath === '' ? 'weekly' : 'monthly',
      priority: subpath === '' ? 1.0 : subpath === 'declaration' ? 0.5 : 0.8,
      lastModifiedIso: VERIFIED_CONTENT_TIMESTAMPS.CORE_AND_PRACTICE_CONTENT,
      approvedForIndexing: true,
      editorialStatus: 'published',
    });
  }

  for (const discoveredSubpath of discoverAppRouterStructure().staticLocaleSubpaths) {
    if (discoveredSubpath === 'areas' || discoveredSubpath === 'legal-resources') {
      continue;
    }
    pushUnique({
      subpath: discoveredSubpath,
      pageType: discoveredSubpath === 'declaration' ? 'Legal / Utility' : 'Core Page',
      practiceArea: null,
      district: null,
      locationSlug: null,
      routeSource: `app/[locale]/${discoveredSubpath ? `${discoveredSubpath}/` : ''}page.tsx`,
      changeFrequency: discoveredSubpath === '' ? 'weekly' : 'monthly',
      priority: discoveredSubpath === '' ? 1.0 : discoveredSubpath === 'declaration' ? 0.5 : 0.8,
      lastModifiedIso: VERIFIED_CONTENT_TIMESTAMPS.CORE_AND_PRACTICE_CONTENT,
      approvedForIndexing: true,
      editorialStatus: 'published',
    });
  }

  // 2. Approved & Published Advocate Profiles
  for (const member of getPublishedTeamMembers('en')) {
    if (!member.slug || !member.approved || member.status !== 'published') continue;
    pushUnique({
      subpath: `advocates/${member.slug}`,
      pageType: 'Advocate Profile',
      practiceArea: null,
      district: member.districtIds.join(' | '),
      locationSlug: null,
      routeSource: 'getPublishedTeamMembers (lib/advocate-directory.ts)',
      changeFrequency: 'monthly',
      priority: 0.75,
      lastModifiedIso: VERIFIED_CONTENT_TIMESTAMPS.ADVOCATE_PROFILES,
      approvedForIndexing: true,
      editorialStatus: 'published',
    });
  }

  // 3. Practice Area Hubs (8)
  for (const slug of PRACTICE_SLUGS) {
    pushUnique({
      subpath: `practice/${slug}`,
      pageType: 'Practice Detail',
      practiceArea: slug,
      district: null,
      locationSlug: null,
      routeSource: 'PRACTICE_SLUGS (lib/constants.ts)',
      changeFrequency: 'monthly',
      priority: 0.75,
      lastModifiedIso: VERIFIED_CONTENT_TIMESTAMPS.CORE_AND_PRACTICE_CONTENT,
      approvedForIndexing: true,
      editorialStatus: 'published',
    });
  }

  // 4. Geographic Coverage Hub
  pushUnique({
    subpath: 'areas',
    pageType: 'Areas Hub',
    practiceArea: null,
    district: 'dhule | nandurbar | nashik | pune',
    locationSlug: null,
    routeSource: 'app/[locale]/areas/page.tsx',
    changeFrequency: 'monthly',
    priority: 0.75,
    lastModifiedIso: VERIFIED_CONTENT_TIMESTAMPS.DISTRICT_AND_LOCATION_COPY,
    approvedForIndexing: true,
    editorialStatus: 'published',
  });

  // 5. Published District Hubs (4)
  for (const district of getPublishedDistricts('en')) {
    if (!district.isIndexable || !district.approved || district.editorialStatus !== 'published') {
      continue;
    }
    pushUnique({
      subpath: `areas-served/${district.slug}`,
      pageType: 'District Page',
      practiceArea: null,
      district: district.slug,
      locationSlug: null,
      routeSource: 'getPublishedDistricts (lib/location-directory.ts)',
      changeFrequency: 'monthly',
      priority: 0.8,
      lastModifiedIso: VERIFIED_CONTENT_TIMESTAMPS.DISTRICT_AND_LOCATION_COPY,
      approvedForIndexing: true,
      editorialStatus: 'published',
    });
  }

  // 6. Approved & Verified Sub-District Service Locations (39)
  for (const loc of getPublishedServiceLocations()) {
    if (
      !loc.isIndexable ||
      loc.indexationState !== 'INDEXABLE' ||
      !loc.verified ||
      !loc.approvedForPublication ||
      !loc.approvedForIndexing
    ) {
      continue;
    }
    pushUnique({
      subpath: `areas-served/${loc.districtId}/${loc.slug}`,
      pageType: 'City/Taluka Location',
      practiceArea: null,
      district: loc.districtId,
      locationSlug: loc.slug,
      routeSource: 'getPublishedServiceLocations (lib/location-directory.ts)',
      changeFrequency: 'monthly',
      priority: 0.8,
      lastModifiedIso: VERIFIED_CONTENT_TIMESTAMPS.SERVICE_LOCATION_DIRECTORY,
      approvedForIndexing: true,
      editorialStatus: 'published',
    });
  }

  // 7. Practice × District Guides (16)
  for (const pl of getIndexablePracticeLocationEntries('en')) {
    if (!pl.isIndexable || !pl.availableLocales.includes('mr')) {
      continue;
    }
    pushUnique({
      subpath: pl.slug,
      pageType: 'Practice × District',
      practiceArea: pl.practiceAreaSlug,
      district: pl.district.slug,
      locationSlug: pl.locationSlug,
      routeSource: 'getIndexablePracticeLocationEntries (lib/practice-directory.ts)',
      changeFrequency: 'monthly',
      priority: 0.85,
      lastModifiedIso: VERIFIED_CONTENT_TIMESTAMPS.MATRIX_AND_TOPICS_CONTENT,
      approvedForIndexing: true,
      editorialStatus: 'published',
    });
  }

  // 8. Service × Location Matrix (234 combinations = 468 bilingual pages)
  for (const m of getIndexableServiceLocationMatrixEntries('en')) {
    if (!m.isIndexable || m.excluded) {
      continue;
    }
    pushUnique({
      subpath: m.subpath,
      pageType: 'Service × Location',
      practiceArea: m.serviceSlug,
      district: m.districtSlug,
      locationSlug: m.locationSlug,
      routeSource: 'getIndexableServiceLocationMatrixEntries (lib/service-location-matrix.ts)',
      changeFrequency: 'monthly',
      priority: 0.85,
      lastModifiedIso: VERIFIED_CONTENT_TIMESTAMPS.MATRIX_AND_TOPICS_CONTENT,
      approvedForIndexing: true,
      editorialStatus: 'published',
    });
  }

  // 9. Legal Resources Hub
  pushUnique({
    subpath: 'legal-resources',
    pageType: 'Legal Resources Hub',
    practiceArea: null,
    district: null,
    locationSlug: null,
    routeSource: 'app/[locale]/legal-resources/page.tsx',
    changeFrequency: 'monthly',
    priority: 0.85,
    lastModifiedIso: VERIFIED_CONTENT_TIMESTAMPS.MATRIX_AND_TOPICS_CONTENT,
    approvedForIndexing: true,
    editorialStatus: 'published',
  });

  // 10. Indexable Legal Topic Guides (26)
  for (const topic of getIndexableLegalTopics('en')) {
    if (!topic.isIndexable) continue;
    pushUnique({
      subpath: topic.subpath,
      pageType: 'Legal Topic',
      practiceArea: topic.practiceSlug,
      district: null,
      locationSlug: null,
      routeSource: 'getIndexableLegalTopics (lib/legal-topics.ts)',
      changeFrequency: 'monthly',
      priority: 0.8,
      lastModifiedIso: VERIFIED_CONTENT_TIMESTAMPS.MATRIX_AND_TOPICS_CONTENT,
      approvedForIndexing: true,
      editorialStatus: 'published',
    });
  }

  // 11. Selective Topic × Location Guides (32)
  for (const tl of getIndexableTopicLocationEntries('en')) {
    if (!tl.isIndexable) continue;
    pushUnique({
      subpath: tl.subpath,
      pageType: 'Topic × Location',
      practiceArea: tl.practiceSlug,
      district: tl.districtSlug,
      locationSlug: tl.locationSlug,
      routeSource: 'getIndexableTopicLocationEntries (lib/legal-topics.ts)',
      changeFrequency: 'monthly',
      priority: 0.8,
      lastModifiedIso: VERIFIED_CONTENT_TIMESTAMPS.MATRIX_AND_TOPICS_CONTENT,
      approvedForIndexing: true,
      editorialStatus: 'published',
    });
  }

  // 12. Newly authorized & promoted Stage 11+ / Phase 9.2 topics (strictly skipped unless explicitly published & indexable)
  for (const item of [...STAGE11_DRAFT_TOPICS, ...PHASE9_2_BILINGUAL_DRAFTS, ...extraApprovedTopics]) {
    if (
      (item.indexable as boolean) === true &&
      (item.approvedForIndexing as boolean) === true &&
      (item.inSitemap as boolean) === true &&
      (item.publicationState as string) === 'PUBLISHED'
    ) {
      pushUnique({
        subpath: `legal-resources/${item.slug}`,
        pageType: 'Approved New Legal Topic',
        practiceArea: item.practiceSlug,
        district: null,
        locationSlug: null,
        routeSource: 'STAGE11_DRAFT_TOPICS (approved override)',
        changeFrequency: 'monthly',
        priority: 0.8,
        lastModifiedIso: item.lastReviewedAt,
        approvedForIndexing: true,
        editorialStatus: 'published',
      });
    }
  }

  return records;
}

export function buildAuthoritativeSitemapEntries(params?: {
  baseUrl?: string;
  extraApprovedTopics?: Array<Stage11BilingualDraftTopic | ApprovableSitemapDraftTopic>;
}): MetadataRoute.Sitemap {
  const baseUrl = params?.baseUrl ?? getSiteUrl();
  const records = getAuthoritativePublishedSitemapRecords(params?.extraApprovedTopics);
  const entries: MetadataRoute.Sitemap = [];
  const seenUrls = new Set<string>();

  for (const record of records) {
    const enUrl = canonical(localizedPath('en', record.subpath), baseUrl);
    const mrUrl = canonical(localizedPath('mr', record.subpath), baseUrl);
    const lastModified = new Date(record.lastModifiedIso);

    for (const locale of LOCALES) {
      const url = canonical(localizedPath(locale, record.subpath), baseUrl);
      if (seenUrls.has(url)) continue;
      seenUrls.add(url);

      if (entries.length >= SITEMAP_PROTOCOL_URL_LIMIT) {
        throw new Error(
          `Sitemap entry count exceeds ${SITEMAP_PROTOCOL_URL_LIMIT} protocol limit; split into sitemap index.`
        );
      }

      entries.push({
        url,
        lastModified,
        changeFrequency: record.changeFrequency,
        priority: record.priority,
        alternates: {
          languages: {
            'en-IN': enUrl,
            'mr-IN': mrUrl,
            'x-default': enUrl,
          },
        },
      });
    }
  }

  return entries;
}

export function buildCompleteUrlReconciliationInventory(params?: {
  currentSitemapEntries?: MetadataRoute.Sitemap;
  baseUrl?: string;
}): {
  allRoutes: ReconciledUrlInventoryRecord[];
  eligibleUrls: ReconciledUrlInventoryRecord[];
  missingFromSitemap: ReconciledUrlInventoryRecord[];
  excludedUrls: ReconciledUrlInventoryRecord[];
  duplicateUrls: Array<{ urlOrKey: string; duplicateType: string; source: string; resolution: string }>;
  localeCoverage: Array<{
    subpath: string;
    enPath: string;
    mrPath: string;
    enInSitemap: boolean;
    mrInSitemap: boolean;
    pairedCorrectly: boolean;
    pageType: string;
  }>;
  summary: {
    previousBaselineCount: number;
    totalDiscoveredRoutes: number;
    totalPublicEligibleUrls: number;
    totalEnEligible: number;
    totalMrEligible: number;
    totalAlreadyInSitemap: number;
    totalMissingFromSitemap: number;
    totalAddedUrls: number;
    totalExcludedUrls: number;
    duplicateCanonicalCount: number;
    conflictNotes: string[];
  };
} {
  const baseUrl = params?.baseUrl ?? getSiteUrl();
  const sitemapList = params?.currentSitemapEntries ?? buildAuthoritativeSitemapEntries({ baseUrl });
  const sitemapPathSet = new Set(sitemapList.map((e) => new URL(e.url).pathname));
  const publishedRecords = getAuthoritativePublishedSitemapRecords();
  const inboundRecords = new Map(
    getCachedCanonicalSeoPageRecords().map((r) => [r.canonicalPath, r])
  );

  const allRoutes: ReconciledUrlInventoryRecord[] = [];
  const localeCoverage: Array<{
    subpath: string;
    enPath: string;
    mrPath: string;
    enInSitemap: boolean;
    mrInSitemap: boolean;
    pairedCorrectly: boolean;
    pageType: string;
  }> = [];

  // 1. All Eligible Published EN/MR Pairs (742)
  for (const rec of publishedRecords) {
    const enPath = localizedPath('en', rec.subpath);
    const mrPath = localizedPath('mr', rec.subpath);
    const enInSm = sitemapPathSet.has(enPath);
    const mrInSm = sitemapPathSet.has(mrPath);

    localeCoverage.push({
      subpath: rec.subpath || '/',
      enPath,
      mrPath,
      enInSitemap: enInSm,
      mrInSitemap: mrInSm,
      pairedCorrectly: enInSm && mrInSm,
      pageType: rec.pageType,
    });

    for (const locale of LOCALES) {
      const routePath = locale === 'en' ? enPath : mrPath;
      const inSm = sitemapPathSet.has(routePath);
      const cached = inboundRecords.get(routePath);

      allRoutes.push({
        routePath,
        absoluteCanonicalUrl: canonical(routePath, baseUrl),
        locale,
        pageType: rec.pageType,
        practiceArea: rec.practiceArea ?? 'N/A',
        districtOrLocation: [rec.district, rec.locationSlug].filter(Boolean).join(' / ') || 'Maharashtra',
        routeSource: rec.routeSource,
        expectedHttpStatus: 200,
        canonicalTarget: canonical(routePath, baseUrl),
        robotsIndexability: 'index, follow',
        sitemapEligible: true,
        inCurrentSitemap: inSm,
        publicationApprovalStatus: 'APPROVED_AND_PUBLISHED',
        internalLinkDiscoverable: cached ? cached.inboundLinksCount >= 1 : true,
        exclusionReason: inSm ? '' : 'Missing from current sitemap output',
        classification: inSm ? 'ELIGIBLE_AND_IN_SITEMAP' : 'ELIGIBLE_BUT_MISSING_FROM_SITEMAP',
      });
    }
  }

  // 2. Non-indexable Practice × Location candidates (if any exist in approval-matrix)
  for (const slug of getAllPracticeLocationSlugs()) {
    const enCheck = getPracticeLocationEntry('en', slug);
    if (enCheck && !enCheck.isIndexable) {
      for (const locale of LOCALES) {
        const rp = localizedPath(locale, slug);
        allRoutes.push({
          routePath: rp,
          absoluteCanonicalUrl: canonical(rp, baseUrl),
          locale,
          pageType: 'Practice × District (Withheld/Noindex)',
          practiceArea: enCheck.practiceAreaSlug,
          districtOrLocation: enCheck.district.slug,
          routeSource: 'approval-matrix.json practiceLocationPages',
          expectedHttpStatus: enCheck.httpBehavior === '404_NOT_FOUND' ? 404 : 200,
          canonicalTarget: canonical(rp, baseUrl),
          robotsIndexability: 'noindex, nofollow',
          sitemapEligible: false,
          inCurrentSitemap: sitemapPathSet.has(rp),
          publicationApprovalStatus: enCheck.editorialStatus,
          internalLinkDiscoverable: false,
          exclusionReason: enCheck.validationReasons.join('; '),
          classification:
            enCheck.httpBehavior === '404_NOT_FOUND' ? 'INVALID_OR_404' : 'NON_INDEXABLE',
        });
      }
    }
  }

  // 3. Unapproved Service Locations (if any exist outside approved 39)
  const publishedLocSlugs = new Set(getPublishedServiceLocations().map((l) => l.slug));
  for (const loc of getAllServiceLocations()) {
    if (!publishedLocSlugs.has(loc.slug)) {
      for (const locale of LOCALES) {
        const rp = localizedPath(locale, `areas-served/${loc.districtId}/${loc.slug}`);
        allRoutes.push({
          routePath: rp,
          absoluteCanonicalUrl: canonical(rp, baseUrl),
          locale,
          pageType: 'Unpublished Service Location',
          practiceArea: 'N/A',
          districtOrLocation: `${loc.districtId} / ${loc.slug}`,
          routeSource: 'lib/location-directory.ts',
          expectedHttpStatus: 404,
          canonicalTarget: 'NONE',
          robotsIndexability: '404_not_found',
          sitemapEligible: false,
          inCurrentSitemap: false,
          publicationApprovalStatus: loc.indexationState,
          internalLinkDiscoverable: false,
          exclusionReason: 'Location not approved/published in approval-matrix.json',
          classification: 'DRAFT_OR_UNAPPROVED',
        });
      }
    }
  }

  // 4. Placeholder / Non-Published Advocates
  for (const adv of getTeamMembers('en')) {
    if (!adv.slug || !adv.approved || adv.status !== 'published') {
      allRoutes.push({
        routePath: `/advocates/${adv.id}`,
        absoluteCanonicalUrl: 'NONE',
        locale: 'en',
        pageType: 'Placeholder Advocate Entry',
        practiceArea: 'N/A',
        districtOrLocation: 'Maharashtra',
        routeSource: 'lib/advocate-directory.ts',
        expectedHttpStatus: 404,
        canonicalTarget: 'NONE',
        robotsIndexability: '404_not_found',
        sitemapEligible: false,
        inCurrentSitemap: false,
        publicationApprovalStatus: adv.status,
        internalLinkDiscoverable: false,
        exclusionReason: 'Placeholder or non-approved team entry',
        classification: 'DRAFT_OR_UNAPPROVED',
      });
    }
  }

  // 5. Withheld Topic Candidates (10 EN + 10 MR = 20 routes -> HTTP 404, consolidated)
  for (const w of getWithheldTopicCandidates()) {
    for (const locale of LOCALES) {
      const rp = localizedPath(locale, `legal-resources/${w.slug}`);
      const merged = localizedPath(locale, `legal-resources/${w.mergedIntoTopicSlug}`);
      allRoutes.push({
        routePath: rp,
        absoluteCanonicalUrl: canonical(merged, baseUrl),
        locale,
        pageType: 'Withheld Legal Topic Candidate',
        practiceArea: w.practiceSlug,
        districtOrLocation: 'Maharashtra',
        routeSource: 'WITHHELD_TOPIC_CANDIDATES (topics-data.ts)',
        expectedHttpStatus: 404,
        canonicalTarget: canonical(merged, baseUrl),
        robotsIndexability: '404_not_found',
        sitemapEligible: false,
        inCurrentSitemap: false,
        publicationApprovalStatus: 'WITHHELD',
        internalLinkDiscoverable: false,
        exclusionReason: `Consolidated into ${merged} (${w.reason})`,
        classification: 'INVALID_OR_404',
      });
    }
  }

  // 6. Stage 11 & Phase 9.2 Bilingual Draft Topics (EN + MR held non-indexable pending 5-stage approvals)
  const seenDraftPaths = new Set<string>();
  for (const d of [
    ...STAGE11_DRAFT_TOPICS.map((x) => ({
      slug: x.slug,
      practiceSlug: x.practiceSlug,
      publicationState: x.publicationState,
      enPath: x.en.urlPath,
      mrPath: x.mr.urlPath,
      sourceLabel: 'STAGE11_DRAFT_TOPICS (lib/seo/stage11-expansion.ts)',
      typeLabel: 'Stage 11 Draft Legal Topic',
    })),
    ...PHASE9_2_BILINGUAL_DRAFTS.map((x) => ({
      slug: x.slug,
      practiceSlug: x.practiceSlug,
      publicationState: x.publicationState,
      enPath: x.en.urlPath,
      mrPath: x.mr.urlPath,
      sourceLabel: 'PHASE9_2_BILINGUAL_DRAFTS (lib/seo/phase9-2-bilingual-expansion.ts)',
      typeLabel: 'Phase 9.2 Bilingual Draft Legal Topic',
    })),
  ]) {
    for (const locale of LOCALES) {
      const rp = locale === 'en' ? d.enPath : d.mrPath;
      if (seenDraftPaths.has(rp)) continue;
      seenDraftPaths.add(rp);
      allRoutes.push({
        routePath: rp,
        absoluteCanonicalUrl: canonical(rp, baseUrl),
        locale,
        pageType: d.typeLabel,
        practiceArea: d.practiceSlug,
        districtOrLocation: 'Maharashtra',
        routeSource: d.sourceLabel,
        expectedHttpStatus: 404,
        canonicalTarget: canonical(rp, baseUrl),
        robotsIndexability: 'noindex, nofollow',
        sitemapEligible: false,
        inCurrentSitemap: false,
        publicationApprovalStatus: d.publicationState,
        internalLinkDiscoverable: false,
        exclusionReason: 'Pending Advocate & Owner 5-stage + Stage 12 approval prior to publication',
        classification: 'DRAFT_OR_UNAPPROVED',
      });
    }
  }

  // 7. Stage 11 Existing-Page Enrichments (content updates on already-indexed canonicals)
  for (const exp of STAGE11_INPLACE_EXPANSIONS) {
    allRoutes.push({
      routePath: `${exp.targetCanonicalUrlsEn[0]}#${exp.expansionId}`,
      absoluteCanonicalUrl: canonical(exp.targetCanonicalUrlsEn[0], baseUrl),
      locale: 'all',
      pageType: 'Stage 11 In-Place Enrichment Spec',
      practiceArea: exp.practiceSlug,
      districtOrLocation: 'Maharashtra',
      routeSource: 'STAGE11_INPLACE_EXPANSIONS (lib/seo/stage11-expansion.ts)',
      expectedHttpStatus: 200,
      canonicalTarget: canonical(exp.targetCanonicalUrlsEn[0], baseUrl),
      robotsIndexability: 'index, follow',
      sitemapEligible: false,
      inCurrentSitemap: false,
      publicationApprovalStatus: exp.workflowState,
      internalLinkDiscoverable: true,
      exclusionReason: 'Modifies existing sitemap URL in-place; standalone fragment not a separate sitemap URL',
      classification: 'NEEDS_CONTENT_REVIEW',
    });
  }

  // 8. Legal-Review Clusters & Unconfirmed Scope Holds
  for (const c of evaluateResearchClustersForExpansion()) {
    if (c.decision === 'HOLD FOR LEGAL REVIEW') {
      allRoutes.push({
        routePath: `/proposal/legal-review/${c.clusterId.toLowerCase()}`,
        absoluteCanonicalUrl: canonical(c.targetCanonicalUrls[0] ?? '/practice', baseUrl),
        locale: 'all',
        pageType: 'Legal Review Proposal Cluster',
        practiceArea: String(c.practiceSlug),
        districtOrLocation: c.accurateJurisdiction,
        routeSource: 'evaluateResearchClustersForExpansion (lib/seo/research-import.ts)',
        expectedHttpStatus: 404,
        canonicalTarget: canonical(c.targetCanonicalUrls[0] ?? '/practice', baseUrl),
        robotsIndexability: 'noindex, nofollow',
        sitemapEligible: false,
        inCurrentSitemap: false,
        publicationApprovalStatus: 'HOLD_FOR_LEGAL_REVIEW',
        internalLinkDiscoverable: false,
        exclusionReason: c.originalContentRequirement,
        classification: 'LEGAL_REVIEW_REQUIRED',
      });
    }
  }

  // 9. Unapproved Workbook Sub-Locations (derived dynamically across all 18 held locations)
  const seenUnapprovedSubSlugs = new Set<string>();
  for (const row of reconcileWorkbookLocations()) {
    if (row.reconciliationStatus !== 'sub_taluka_or_urban_area_unapproved') continue;
    const distSlug = row.district.trim().toLowerCase();
    const citySlug = row.cityOrArea
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const enSub = `/areas-served/${distSlug}/${citySlug}`;
    if (seenUnapprovedSubSlugs.has(enSub)) continue;
    seenUnapprovedSubSlugs.add(enSub);

    const parentFallback =
      citySlug === 'dondaicha'
        ? '/areas-served/dhule/shindkheda'
        : (row.matchedCanonicalUrlEn ?? `/areas-served/${distSlug}`);
    const status =
      citySlug === 'pimpri-chinchwad' ? ('DRAFT_OR_UNAPPROVED' as const) : ('NEEDS_CONTENT_REVIEW' as const);
    const reason =
      citySlug === 'pimpri-chinchwad'
        ? 'Prospective PCMC candidate pending Owner & Adv. Yugandhara Gadage verification'
        : row.notes;

    for (const locale of LOCALES) {
      const rp = locale === 'en' ? enSub : `/mr${enSub}`;
      allRoutes.push({
        routePath: rp,
        absoluteCanonicalUrl: canonical(parentFallback, baseUrl),
        locale,
        pageType: 'Unapproved Workbook Location Candidate',
        practiceArea: 'N/A',
        districtOrLocation: citySlug,
        routeSource: 'data/search-research-import.json Locations/Page Combos',
        expectedHttpStatus: 404,
        canonicalTarget: canonical(parentFallback, baseUrl),
        robotsIndexability: '404_not_found',
        sitemapEligible: false,
        inCurrentSitemap: false,
        publicationApprovalStatus: 'UNAPPROVED',
        internalLinkDiscoverable: false,
        exclusionReason: reason,
        classification: status,
      });
    }
  }

  // 10. Redirects defined in proxy.ts & legacy /en/*
  const redirectPairs: Array<[string, string, string]> = [
    ['/en', '/', 'Legacy /en root prefix redirect (308)'],
    ['/en/about', '/about', 'Legacy /en/* prefix redirect rule (308)'],
    ['/advocate', '/advocates/chandan-d-shirsath', 'Legacy single-advocate alias (308)'],
    ['/mr/advocate', '/mr/advocates/chandan-d-shirsath', 'Legacy single-advocate alias MR (308)'],
    ['/advocates/chandan-shirsath', '/advocates/chandan-d-shirsath', 'Legacy principal slug redirect (308)'],
    ['/mr/advocates/chandan-shirsath', '/mr/advocates/chandan-d-shirsath', 'Legacy principal slug redirect MR (308)'],
    ['/areas-served', '/areas', 'Parent areas alias redirect (308)'],
    ['/mr/areas-served', '/mr/areas', 'Parent areas alias redirect MR (308)'],
    ['/areas-served/pune/pune-city', '/areas-served/pune/pune', 'Canonical pune-city slug normalization (308)'],
    ['/mr/areas-served/pune/pune-city', '/mr/areas-served/pune/pune', 'Canonical pune-city slug normalization MR (308)'],
    ...PRACTICE_SLUGS.flatMap((p) =>
      LOCALES.map((loc): [string, string, string] => [
        loc === 'en' ? `/practice/${p}/pune-city` : `/mr/practice/${p}/pune-city`,
        loc === 'en' ? `/practice/${p}/pune` : `/mr/practice/${p}/pune`,
        'Canonical practice pune-city slug normalization (308)',
      ])
    ),
  ];
  for (const [src, target, note] of redirectPairs) {
    allRoutes.push({
      routePath: src,
      absoluteCanonicalUrl: canonical(target, baseUrl),
      locale: src.startsWith('/mr') ? 'mr' : 'en',
      pageType: '308 Redirect Alias',
      practiceArea: 'N/A',
      districtOrLocation: 'N/A',
      routeSource: 'proxy.ts',
      expectedHttpStatus: 308,
      canonicalTarget: canonical(target, baseUrl),
      robotsIndexability: 'redirect',
      sitemapEligible: false,
      inCurrentSitemap: false,
      publicationApprovalStatus: 'REDIRECT_ONLY',
      internalLinkDiscoverable: false,
      exclusionReason: note,
      classification: 'REDIRECT',
    });
  }

  // 11. Independent App Router Discovery & System Routes (Admin, API, Error/Catch-All, Protocol Assets)
  const appRecon = reconcileAppRoutesWithSitemap(sitemapList);
  const existingRouteSet = new Set(allRoutes.map((r) => r.routePath));

  for (const missingRoute of appRecon.eligibleMissingFromSitemap) {
    if (existingRouteSet.has(missingRoute)) continue;
    const isMr = missingRoute === '/mr' || missingRoute.startsWith('/mr/');
    allRoutes.push({
      routePath: missingRoute,
      absoluteCanonicalUrl: canonical(missingRoute, baseUrl),
      locale: isMr ? 'mr' : 'en',
      pageType: 'Discovered App Router Page',
      practiceArea: 'N/A',
      districtOrLocation: 'Maharashtra',
      routeSource: 'discoverAppRouterStructure (app/[locale])',
      expectedHttpStatus: 200,
      canonicalTarget: canonical(missingRoute, baseUrl),
      robotsIndexability: 'index, follow',
      sitemapEligible: true,
      inCurrentSitemap: false,
      publicationApprovalStatus: 'APPROVED_AND_PUBLISHED',
      internalLinkDiscoverable: true,
      exclusionReason: 'Eligible App Router route omitted from current sitemap output',
      classification: 'ELIGIBLE_BUT_MISSING_FROM_SITEMAP',
    });
    existingRouteSet.add(missingRoute);
  }

  for (const unhandledTpl of appRecon.unhandledDynamicTemplates) {
    allRoutes.push({
      routePath: unhandledTpl,
      absoluteCanonicalUrl: 'NONE',
      locale: 'all',
      pageType: 'Unhandled Dynamic Route Template',
      practiceArea: 'N/A',
      districtOrLocation: 'N/A',
      routeSource: `app${unhandledTpl}/page.tsx`,
      expectedHttpStatus: 200,
      canonicalTarget: 'NONE',
      robotsIndexability: 'noindex, nofollow',
      sitemapEligible: true,
      inCurrentSitemap: false,
      publicationApprovalStatus: 'UNREGISTERED_DYNAMIC_TEMPLATE',
      internalLinkDiscoverable: false,
      exclusionReason: `Dynamic route template ${unhandledTpl} is not wired into app-route-discovery / sitemap reconciliation`,
      classification: 'ELIGIBLE_BUT_MISSING_FROM_SITEMAP',
    });
  }

  for (const ar of appRecon.structure.adminRoutes) {
    allRoutes.push({
      routePath: ar,
      absoluteCanonicalUrl: canonical(ar, baseUrl),
      locale: 'system',
      pageType: 'Admin UI Route',
      practiceArea: 'N/A',
      districtOrLocation: 'N/A',
      routeSource: `app${ar}/page.tsx`,
      expectedHttpStatus: 307,
      canonicalTarget: canonical('/admin/login', baseUrl),
      robotsIndexability: 'noindex, nofollow',
      sitemapEligible: false,
      inCurrentSitemap: false,
      publicationApprovalStatus: 'INTERNAL_ADMIN_ONLY',
      internalLinkDiscoverable: false,
      exclusionReason: 'Protected RBAC admin interface; X-Robots-Tag noindex & robots.txt Disallow: /admin/',
      classification: 'NON_INDEXABLE',
    });
  }

  for (const apiPath of appRecon.structure.apiRoutes) {
    allRoutes.push({
      routePath: apiPath,
      absoluteCanonicalUrl: canonical(apiPath, baseUrl),
      locale: 'system',
      pageType: 'API Endpoint',
      practiceArea: 'N/A',
      districtOrLocation: 'N/A',
      routeSource: `app${apiPath}/route.ts`,
      expectedHttpStatus: 401,
      canonicalTarget: 'NONE',
      robotsIndexability: 'noindex, nofollow',
      sitemapEligible: false,
      inCurrentSitemap: false,
      publicationApprovalStatus: 'API_ENDPOINT',
      internalLinkDiscoverable: false,
      exclusionReason: 'JSON API endpoint; disallowed in robots.txt and excluded from HTML sitemap',
      classification: 'NON_INDEXABLE',
    });
  }

  const protocolMeta: Record<string, { src: string; type: string }> = {
    '/sitemap.xml': { src: 'app/sitemap.ts', type: 'XML Sitemap Endpoint' },
    '/robots.txt': { src: 'app/robots.ts', type: 'Robots Directive Endpoint' },
    '/llms.txt': { src: 'public/llms.txt', type: 'AI Discovery Manifest' },
    '/llms-full.txt': { src: 'public/llms-full.txt', type: 'Extended AI Discovery Manifest' },
  };
  for (const sysPath of appRecon.structure.protocolAssets) {
    const meta = protocolMeta[sysPath] ?? { src: sysPath, type: 'Protocol Asset' };
    allRoutes.push({
      routePath: sysPath,
      absoluteCanonicalUrl: canonical(sysPath, baseUrl),
      locale: 'system',
      pageType: meta.type,
      practiceArea: 'N/A',
      districtOrLocation: 'N/A',
      routeSource: meta.src,
      expectedHttpStatus: 200,
      canonicalTarget: canonical(sysPath, baseUrl),
      robotsIndexability: 'machine_asset',
      sitemapEligible: false,
      inCurrentSitemap: false,
      publicationApprovalStatus: 'PROTOCOL_ASSET',
      internalLinkDiscoverable: false,
      exclusionReason: 'Protocol/text crawler resource; never listed inside sitemap.xml as HTML URL',
      classification: 'NON_INDEXABLE',
    });
  }

  for (const catchAll of appRecon.structure.systemErrorRoutes) {
    const cleanRoute = catchAll.startsWith('/[locale]/') ? catchAll : catchAll;
    allRoutes.push({
      routePath: cleanRoute,
      absoluteCanonicalUrl: 'NONE',
      locale: 'system',
      pageType: 'Catch-All / System Error Route',
      practiceArea: 'N/A',
      districtOrLocation: 'N/A',
      routeSource: `app${cleanRoute}`,
      expectedHttpStatus: 404,
      canonicalTarget: 'NONE',
      robotsIndexability: '404_not_found',
      sitemapEligible: false,
      inCurrentSitemap: false,
      publicationApprovalStatus: 'SYSTEM_ERROR_HANDLER',
      internalLinkDiscoverable: false,
      exclusionReason: 'Unmatched route handler returning 404 noindex',
      classification: 'INVALID_OR_404',
    });
  }

  // 12. Duplicate / Doorway Programmatic Combos Summary Record (920 workbook combinations)
  allRoutes.push({
    routePath: '/proposal/workbook-920-doorway-matrix',
    absoluteCanonicalUrl: canonical('/practice', baseUrl),
    locale: 'all',
    pageType: 'Workbook 920 Programmatic Combos',
    practiceArea: 'criminal-law | property-law | banking-finance',
    districtOrLocation: '23 Maharashtra Cities × 40 Hinglish Keywords',
    routeSource: 'data/search-research-import.json (pageCombos)',
    expectedHttpStatus: 404,
    canonicalTarget: canonical('/practice', baseUrl),
    robotsIndexability: '404_not_found',
    sitemapEligible: false,
    inCurrentSitemap: false,
    publicationApprovalStatus: 'REJECTED_OR_HELD_IN_PHASE_8',
    internalLinkDiscoverable: false,
    exclusionReason: 'All 920 Hinglish doorway combinations evaluated individually in 920_COMBINATION_MASTER_REGISTER.csv (0 approved for standalone public URLs)',
    classification: 'DUPLICATE_CANONICAL',
  });

  // Duplicate URL audit across sitemap & canonicals
  const seenAbsolute = new Map<string, number>();
  for (const e of sitemapList) {
    seenAbsolute.set(e.url, (seenAbsolute.get(e.url) ?? 0) + 1);
  }
  const duplicateUrls: Array<{
    urlOrKey: string;
    duplicateType: string;
    source: string;
    resolution: string;
  }> = [];

  for (const [u, cnt] of seenAbsolute.entries()) {
    if (cnt > 1) {
      duplicateUrls.push({
        urlOrKey: u,
        duplicateType: 'DUPLICATE_IN_SITEMAP',
        source: 'app/sitemap.ts',
        resolution: `Remove ${cnt - 1} duplicate occurrence(s)`,
      });
    }
  }
  duplicateUrls.push({
    urlOrKey: `/en/* (${publishedRecords.length} duplicate English prefix paths)`,
    duplicateType: 'CANONICAL_LOCALE_ALIAS_308',
    source: 'proxy.ts + generateStaticParams',
    resolution: 'Cleanly consolidated via 308 permanent redirect to unprefixed root EN canonicals',
  });

  const llmsConflicts = inspectPublicLlmsOriginConflicts();
  for (const conflict of llmsConflicts) {
    duplicateUrls.push({
      urlOrKey: `${conflict.file} (${conflict.offendingHosts.join(', ')})`,
      duplicateType: 'DOCUMENTED_ORIGIN_CONFLICT',
      source: 'public/llms*.txt vs canonical https://shirsathassociates.in',
      resolution: 'Regenerate public/llms.txt & public/llms-full.txt using NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in',
    });
  }

  const eligibleUrls = allRoutes.filter((r) => r.sitemapEligible);
  const missingFromSitemap = eligibleUrls.filter(
    (r) => r.classification === 'ELIGIBLE_BUT_MISSING_FROM_SITEMAP'
  );
  const excludedUrls = allRoutes.filter((r) => !r.sitemapEligible);

  return {
    allRoutes,
    eligibleUrls,
    missingFromSitemap,
    excludedUrls,
    duplicateUrls,
    localeCoverage,
    summary: {
      previousBaselineCount: 742,
      totalDiscoveredRoutes: allRoutes.length,
      totalPublicEligibleUrls: eligibleUrls.length,
      totalEnEligible: eligibleUrls.filter((r) => r.locale === 'en').length,
      totalMrEligible: eligibleUrls.filter((r) => r.locale === 'mr').length,
      totalAlreadyInSitemap: sitemapList.length,
      totalMissingFromSitemap: missingFromSitemap.length,
      totalAddedUrls: Math.max(0, sitemapList.length - 742),
      totalExcludedUrls: excludedUrls.length,
      duplicateCanonicalCount: Array.from(seenAbsolute.values()).filter((c) => c > 1).length,
      conflictNotes: [
        ...(llmsConflicts.length > 0
          ? [
              `Origin registry discrepancy detected in ${llmsConflicts.map((c) => c.file).join(', ')} (${llmsConflicts.flatMap((c) => c.offendingHosts).join(', ')}).`,
            ]
          : [
              'AI discovery manifests (public/llms.txt & public/llms-full.txt) align with https://shirsathassociates.in (0 legacy .vercel.app or localhost URLs).',
            ]),
        'Workbook Dondaicha Taluka label conflicts with verified Shindkheda Taluka (flagged cleanly; excluded from sitemap).',
        '32 Practice × District friendly slugs (/criminal-lawyers-in-<district>) coexist intentionally alongside 468 /practice/<service>/<location> matrix pages without duplicate content (<65% full similarity verified).',
      ],
    },
  };
}
