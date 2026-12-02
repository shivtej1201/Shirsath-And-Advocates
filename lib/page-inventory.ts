import { getContent } from '@/content';
import {
  getPublishedTeamMembers,
  getTeamMembers,
  type AdvocateTeamMember,
} from '@/lib/advocate-directory';
import {
  DISTRICT_MATRIX_PRACTICE_SLUGS,
  PRACTICE_SLUGS,
  STATIC_PAGE_PATHS,
  isDistrictMatrixPracticeSlug,
  type PracticeSlug,
} from '@/lib/constants';
import {
  getAllDistricts,
  getAllServiceLocations,
  getServiceDistricts,
  getTotalPlannedLocationsCount,
  type DistrictSlug,
} from '@/lib/location-directory';
import {
  getAllPracticeLocationSlugs,
  getPracticeLocationEntry,
} from '@/lib/practice-directory';
import {
  getIndexableLegalTopics,
  getIndexableTopicLocationEntries,
} from '@/lib/legal-topics';
import { getAllServiceLocationMatrixEntries } from '@/lib/service-location-matrix';
import { localizedPath } from '@/lib/utils';

export type InventoryStatus =
  | 'PLANNED'
  | 'DRAFT'
  | 'PENDING_REVIEW'
  | 'APPROVED'
  | 'PUBLISHED'
  | 'VERIFIED'
  | 'INDEXABLE'
  | 'WITHHELD'
  | 'BLOCKED'
  | 'NOT_REQUIRED';

export type InventoryPageType =
  | 'Core'
  | 'Team Hub'
  | 'Advocate Profile'
  | 'Practice Hub'
  | 'Practice Detail'
  | 'Geographic Hub'
  | 'District Page'
  | 'Location Page'
  | 'Practice × District'
  | 'Service × Location'
  | 'Legal Resource Hub'
  | 'Legal Topic'
  | 'Topic × Location'
  | 'Legacy Redirect'
  | 'System / API'
  | 'Legal / Utility';

export interface MasterPageInventoryEntry {
  id: string;
  page: string;
  enRoute: string;
  mrRoute: string;
  type: InventoryPageType;
  required: boolean;
  exists: boolean;
  contentStatus: string;
  approved: boolean;
  published: boolean;
  indexable: boolean;
  inSitemap: boolean;
  schemaSummary: string;
  status: InventoryStatus;
  httpStatusExpected: 200 | 308 | 404 | null;
  ownerGate?: string;
}

export interface PracticeLocationMatrixRow {
  practiceSlug: PracticeSlug;
  practiceTitleEn: string;
  practiceTitleMr: string;
  districtSlug: DistrictSlug;
  districtNameEn: string;
  locationSlug: string;
  locationNameEn: string;
  isActiveTaluka: boolean;
  dedicatedRouteSlug: string | null;
  enRoute: string | null;
  mrRoute: string | null;
  coverageVerified: boolean;
  contentReady: boolean;
  approved: boolean;
  published: boolean;
  indexable: boolean;
  httpBehavior: '200_INDEXABLE' | '200_NOINDEX' | '404_NOT_FOUND';
  status: InventoryStatus;
}

const CORE_PAGE_META: Record<
  string,
  {
    id: string;
    page: string;
    type: InventoryPageType;
    contentStatus: string;
    approved: boolean;
    schemaSummary: string;
    ownerGate?: string;
  }
> = {
  '': {
    id: 'CORE-01',
    page: 'Home',
    type: 'Core',
    contentStatus: 'COMPLETE_EN_MR',
    approved: true,
    schemaSummary: 'WebPage, WebSite, Organization, LegalService, Person, AdministrativeArea',
  },
  '/about': {
    id: 'CORE-02',
    page: 'About Shirsath & Associates',
    type: 'Core',
    contentStatus: 'COMPLETE_EN_MR',
    approved: true,
    schemaSummary: 'WebPage, Organization, BreadcrumbList',
  },
  '/advocates': {
    id: 'TEAM-00',
    page: 'Advocates & Legal Team Directory',
    type: 'Team Hub',
    contentStatus: 'COMPLETE_EN_MR',
    approved: true,
    schemaSummary: 'WebPage, Organization, Person, BreadcrumbList',
  },
  '/practice': {
    id: 'CORE-04',
    page: 'Practice Areas Overview',
    type: 'Practice Hub',
    contentStatus: 'COMPLETE_EN_MR',
    approved: true,
    schemaSummary: 'WebPage, LegalService, BreadcrumbList',
  },
  '/office': {
    id: 'CORE-05',
    page: 'Official Office & Particulars',
    type: 'Core',
    contentStatus: 'COMPLETE_EN_MR',
    approved: true,
    schemaSummary: 'WebPage, LegalService, AdministrativeArea, BreadcrumbList',
  },
  '/contact': {
    id: 'CORE-06',
    page: 'Contact & Written Enquiry',
    type: 'Core',
    contentStatus: 'COMPLETE_EN_MR',
    approved: true,
    schemaSummary: 'WebPage, ContactPoint, BreadcrumbList',
  },
  '/declaration': {
    id: 'CORE-07',
    page: 'Professional Declaration & Disclaimer',
    type: 'Core',
    contentStatus: 'COMPLETE_EN_MR',
    approved: true,
    schemaSummary: 'WebPage, BreadcrumbList',
  },
};

function toSlugLabel(slug: string): string {
  return slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

/**
 * Generates the authoritative bilingual repository page inventory from code,
 * content bundles, team structure, 4-district coverage, and `approval-matrix.json`.
 */
export function getMasterPageInventory(): MasterPageInventoryEntry[] {
  const enContent = getContent('en');
  const entries: MasterPageInventoryEntry[] = [];

  for (const staticPath of STATIC_PAGE_PATHS) {
    const meta = CORE_PAGE_META[staticPath];
    const cleanSubpath = staticPath.replace(/^\//, '') || undefined;

    entries.push({
      id: meta.id,
      page: meta.page,
      enRoute: localizedPath('en', cleanSubpath),
      mrRoute: localizedPath('mr', cleanSubpath),
      type: meta.type,
      required: true,
      exists: true,
      contentStatus: meta.contentStatus,
      approved: meta.approved,
      published: true,
      indexable: true,
      inSitemap: true,
      schemaSummary: meta.schemaSummary,
      status: 'INDEXABLE',
      httpStatusExpected: 200,
      ...(meta.ownerGate ? { ownerGate: meta.ownerGate } : {}),
    });
  }

  const teamMembers = getTeamMembers('en');
  teamMembers.forEach((member, idx) => {
    const isPublished = member.status === 'published' && member.approved && Boolean(member.slug);
    const id = `TEAM-${String(idx + 1).padStart(2, '0')}`;
    if (isPublished && member.slug) {
      entries.push({
        id,
        page: `Advocate Profile — ${member.name}`,
        enRoute: localizedPath('en', `advocates/${member.slug}`),
        mrRoute: localizedPath('mr', `advocates/${member.slug}`),
        type: 'Advocate Profile',
        required: true,
        exists: true,
        contentStatus: 'COMPLETE_EN_MR',
        approved: true,
        published: true,
        indexable: true,
        inSitemap: true,
        schemaSummary: 'WebPage, Person, BreadcrumbList',
        status: 'INDEXABLE',
        httpStatusExpected: 200,
      });
    }
  });

  PRACTICE_SLUGS.forEach((slug, index) => {
    const area = enContent.practice.areas.find((a) => a.slug === slug);
    const subpath = `practice/${slug}`;
    entries.push({
      id: `PRAC-${String(index + 1).padStart(2, '0')}`,
      page: `${area?.title ?? toSlugLabel(slug)} Practice Detail`,
      enRoute: localizedPath('en', subpath),
      mrRoute: localizedPath('mr', subpath),
      type: 'Practice Detail',
      required: true,
      exists: Boolean(area),
      contentStatus: 'COMPLETE_EN_MR',
      approved: true,
      published: true,
      indexable: true,
      inSitemap: true,
      schemaSummary: 'WebPage, Service, BreadcrumbList',
      status: 'INDEXABLE',
      httpStatusExpected: 200,
    });
  });

  entries.push({
    id: 'GEO-01',
    page: 'Areas & Maharashtra Court Coverage Hub',
    enRoute: localizedPath('en', 'areas'),
    mrRoute: localizedPath('mr', 'areas'),
    type: 'Geographic Hub',
    required: true,
    exists: true,
    contentStatus: 'COMPLETE_EN_MR',
    approved: true,
    published: true,
    indexable: true,
    inSitemap: true,
    schemaSummary: 'WebPage, AdministrativeArea (Verified), LegalService, BreadcrumbList',
    status: 'INDEXABLE',
    httpStatusExpected: 200,
  });

  const districts = getAllDistricts('en');
  districts.forEach((district, index) => {
    const subpath = `areas-served/${district.slug}`;
    const isActive = district.isIndexable;
    entries.push({
      id: `DIST-${String(index + 1).padStart(2, '0')}`,
      page: `${district.name} District Coverage Hub`,
      enRoute: localizedPath('en', subpath),
      mrRoute: localizedPath('mr', subpath),
      type: 'District Page',
      required: true,
      exists: true,
      contentStatus: isActive ? 'COMPLETE_EN_MR' : 'PENDING_NOTICE_EN_MR',
      approved: district.approved,
      published: district.editorialStatus === 'published',
      indexable: isActive,
      inSitemap: isActive,
      schemaSummary: isActive
        ? 'WebPage, AdministrativeArea, LegalService, BreadcrumbList'
        : 'WebPage, BreadcrumbList (LegalService suppressed)',
      status: district.indexationState,
      httpStatusExpected: 200,
      ...(!isActive
        ? { ownerGate: `${district.name} district regional approval & team verification (PENDING)` }
        : {}),
    });
  });

  const serviceLocations = getAllServiceLocations();
  serviceLocations.forEach((loc, index) => {
    const isActive =
      loc.isIndexable &&
      loc.indexationState === 'INDEXABLE' &&
      loc.verified &&
      loc.approvedForPublication &&
      loc.approvedForIndexing;
    entries.push({
      id: `LOC-${String(index + 1).padStart(2, '0')}`,
      page: `${loc.name} (${loc.districtName.en} District)`,
      enRoute: loc.enHref,
      mrRoute: loc.mrHref,
      type: 'Location Page',
      required: true,
      exists: true,
      contentStatus: isActive ? 'COMPLETE_EN_MR' : 'PLANNED_DIFFERENTIATED_EN_MR',
      approved: loc.approved,
      published: loc.approvedForPublication,
      indexable: isActive,
      inSitemap: isActive,
      schemaSummary: isActive
        ? 'WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService'
        : 'WebPage, BreadcrumbList (Service, LegalService & areaServed suppressed)',
      status: loc.indexationState,
      httpStatusExpected: loc.httpBehavior === '404_NOT_FOUND' ? 404 : 200,
      ...(!isActive
        ? { ownerGate: `${loc.name} (${loc.districtName.en}) coverage & indexation approval (PENDING)` }
        : {}),
    });
  });

  const practiceLocationSlugs = getAllPracticeLocationSlugs();
  practiceLocationSlugs.forEach((slug, index) => {
    const entry = getPracticeLocationEntry('en', slug);
    if (!entry) return;
    const isActive = entry.isIndexable;

    entries.push({
      id: `SEOLOC-${String(index + 1).padStart(2, '0')}`,
      page: `${entry.practiceAreaTitle} — ${entry.district.name}`,
      enRoute: localizedPath('en', entry.slug),
      mrRoute: localizedPath('mr', entry.slug),
      type: 'Practice × District',
      required: true,
      exists: true,
      contentStatus: isActive ? 'COMPLETE_EN_MR' : 'PENDING_NOTICE_EN_MR',
      approved: entry.approved,
      published: entry.editorialStatus === 'published',
      indexable: isActive,
      inSitemap: isActive,
      schemaSummary: isActive
        ? 'WebPage, LegalService, BreadcrumbList'
        : 'WebPage, BreadcrumbList (LegalService suppressed)',
      status: entry.indexationState,
      httpStatusExpected: entry.httpBehavior === '404_NOT_FOUND' ? 404 : 200,
      ...(!isActive
        ? { ownerGate: `${entry.district.name} verified service coverage approval (PENDING)` }
        : {}),
    });
  });

  const serviceLocationMatrix = getAllServiceLocationMatrixEntries('en');
  serviceLocationMatrix.forEach((entry, index) => {
    const isActive = entry.isIndexable && !entry.excluded;
    entries.push({
      id: `SVCLOC-${String(index + 1).padStart(3, '0')}`,
      page: `${entry.serviceTitle} in ${entry.locationDisplay} (${entry.districtName})`,
      enRoute: entry.enHref,
      mrRoute: entry.mrHref,
      type: 'Service × Location',
      required: !entry.excluded,
      exists: !entry.excluded,
      contentStatus: isActive ? 'COMPLETE_EN_MR' : 'PENDING_NOTICE_EN_MR',
      approved: entry.coverageVerified && !entry.excluded,
      published: entry.coverageVerified && !entry.excluded,
      indexable: isActive,
      inSitemap: isActive,
      schemaSummary: isActive
        ? 'WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService, Person, FAQPage'
        : 'WebPage, BreadcrumbList',
      status: entry.indexationState,
      httpStatusExpected: entry.excluded ? 404 : 200,
    });
  });

  entries.push({
    id: 'RES-HUB-01',
    page: 'Legal Resources & Practice Guides Hub',
    enRoute: localizedPath('en', 'legal-resources'),
    mrRoute: localizedPath('mr', 'legal-resources'),
    type: 'Legal Resource Hub',
    required: true,
    exists: true,
    contentStatus: 'COMPLETE_EN_MR',
    approved: true,
    published: true,
    indexable: true,
    inSitemap: true,
    schemaSummary: 'WebPage, ItemList, BreadcrumbList',
    status: 'INDEXABLE',
    httpStatusExpected: 200,
  });

  const indexableTopics = getIndexableLegalTopics('en');
  indexableTopics.forEach((topic, index) => {
    entries.push({
      id: `TOPIC-${String(index + 1).padStart(2, '0')}`,
      page: `Legal Topic: ${topic.title}`,
      enRoute: topic.enHref,
      mrRoute: topic.mrHref,
      type: 'Legal Topic',
      required: true,
      exists: true,
      contentStatus: 'COMPLETE_EN_MR',
      approved: topic.isIndexable,
      published: topic.published,
      indexable: topic.isIndexable,
      inSitemap: topic.isIndexable,
      schemaSummary: topic.isIndexable
        ? 'WebPage, BreadcrumbList, Service, LegalService, FAQPage'
        : 'WebPage, BreadcrumbList',
      status: topic.indexationState,
      httpStatusExpected: topic.httpBehavior === '404_NOT_FOUND' ? 404 : 200,
    });
  });

  const indexableTopicLocations = getIndexableTopicLocationEntries('en');
  indexableTopicLocations.forEach((tl, index) => {
    entries.push({
      id: `TOPLOC-${String(index + 1).padStart(2, '0')}`,
      page: `Selective Guide: ${tl.h1}`,
      enRoute: tl.enHref,
      mrRoute: tl.mrHref,
      type: 'Topic × Location',
      required: true,
      exists: true,
      contentStatus: 'COMPLETE_EN_MR',
      approved: tl.isIndexable,
      published: tl.published,
      indexable: tl.isIndexable,
      inSitemap: tl.isIndexable,
      schemaSummary: tl.isIndexable
        ? 'WebPage, BreadcrumbList, Service, AdministrativeArea, LegalService, Person, FAQPage'
        : 'WebPage, BreadcrumbList',
      status: tl.indexationState,
      httpStatusExpected: tl.httpBehavior === '404_NOT_FOUND' ? 404 : 200,
    });
  });

  entries.push({
    id: 'RED-01',
    page: 'Legacy Single-Advocate Redirect (`/advocate/` -> `/advocates/chandan-d-shirsath`)',
    enRoute: '/advocate',
    mrRoute: '/mr/advocate',
    type: 'Legacy Redirect',
    required: false,
    exists: true,
    contentStatus: 'REDIRECT_308_TO_PROFILE',
    approved: true,
    published: false,
    indexable: false,
    inSitemap: false,
    schemaSummary: 'N/A (308 permanent redirect avoiding competing Person page)',
    status: 'NOT_REQUIRED',
    httpStatusExpected: 308,
  });

  const notRequiredUtilityPages = [
    { id: 'UTIL-01', page: 'Privacy Policy (`/privacy`)', route: '/privacy' },
    { id: 'UTIL-02', page: 'Terms of Use (`/terms`)', route: '/terms' },
    { id: 'UTIL-03', page: 'Accessibility Statement (`/accessibility`)', route: '/accessibility' },
  ];

  for (const util of notRequiredUtilityPages) {
    entries.push({
      id: util.id,
      page: util.page,
      enRoute: util.route,
      mrRoute: `/mr${util.route}`,
      type: 'Legal / Utility',
      required: false,
      exists: false,
      contentStatus: 'CONSOLIDATED_ON_DECLARATION',
      approved: false,
      published: false,
      indexable: false,
      inSitemap: false,
      schemaSummary: 'None (consolidated under /declaration/)',
      status: 'NOT_REQUIRED',
      httpStatusExpected: 404,
    });
  }

  const systemRoutes: Array<{ id: string; page: string; route: string }> = [
    { id: 'SYS-01', page: 'Robots Directive', route: '/robots.txt' },
    { id: 'SYS-02', page: 'XML Sitemap', route: '/sitemap.xml' },
    { id: 'SYS-03', page: 'Contact Submission Endpoint', route: '/api/contact' },
    { id: 'SYS-04', page: 'Liveness Health Probe', route: '/api/health' },
    { id: 'SYS-05', page: 'Readiness Diagnostic Probe', route: '/api/ready' },
  ];

  for (const sys of systemRoutes) {
    entries.push({
      id: sys.id,
      page: sys.page,
      enRoute: sys.route,
      mrRoute: 'N/A',
      type: 'System / API',
      required: true,
      exists: true,
      contentStatus: 'SYSTEM_ENDPOINT',
      approved: true,
      published: true,
      indexable: false,
      inSitemap: false,
      schemaSummary: 'N/A (HTTP system/JSON response)',
      status: 'PUBLISHED',
      httpStatusExpected: sys.route === '/api/contact' ? null : 200,
    });
  }

  return entries;
}

/**
 * Computes the Practice × Location matrix across all 6 regional court-location practices and all 39 locations.
 */
export function getFullPracticeLocationMatrix(): PracticeLocationMatrixRow[] {
  const enContent = getContent('en');
  const mrContent = getContent('mr');
  const matrixEntries = getAllServiceLocationMatrixEntries('en');
  const entryByKey = new Map(matrixEntries.map((item) => [item.key, item]));
  const rows: PracticeLocationMatrixRow[] = [];

  for (const slug of DISTRICT_MATRIX_PRACTICE_SLUGS) {
    const area = enContent.practice.areas.find((a) => a.slug === slug);
    const mrArea = mrContent.practice.areas.find((a) => a.slug === slug);
    const areaEntries = matrixEntries.filter((e) => e.serviceSlug === slug);

    for (const item of areaEntries) {
      const matched = entryByKey.get(`${slug}:${item.locationSlug}`) ?? item;
      rows.push({
        practiceSlug: slug,
        practiceTitleEn: area?.title ?? matched.serviceTitle,
        practiceTitleMr: mrArea?.title ?? matched.serviceTitle,
        districtSlug: matched.districtSlug,
        districtNameEn: matched.districtName,
        locationSlug: matched.locationSlug,
        locationNameEn: matched.locationName,
        isActiveTaluka: true,
        dedicatedRouteSlug: matched.subpath,
        enRoute: matched.enHref,
        mrRoute: matched.mrHref,
        coverageVerified: matched.coverageVerified,
        contentReady: !matched.excluded,
        approved: matched.isIndexable,
        published: matched.isIndexable,
        indexable: matched.isIndexable,
        httpBehavior: matched.httpBehavior,
        status: matched.indexationState,
      });
    }
  }

  return rows;
}

export interface PracticeDistrictSummaryRow {
  practiceSlug: PracticeSlug;
  practiceTitleEn: string;
  districtSlug: DistrictSlug;
  districtNameEn: string;
  enRoute: string | null;
  mrRoute: string | null;
  coverageVerified: boolean;
  contentReady: boolean;
  approved: boolean;
  published: boolean;
  indexable: boolean;
  schemaSummary: string;
}

/**
 * Summarizes the 6 × 4 Practice × District matrix cleanly for reporting and tests.
 */
export function getPracticeDistrictMatrix(): PracticeDistrictSummaryRow[] {
  const enContent = getContent('en');
  const districts = getAllDistricts('en');
  const serviceDistricts = getServiceDistricts('en');
  const allSlugs = getAllPracticeLocationSlugs();
  const rows: PracticeDistrictSummaryRow[] = [];

  for (const area of enContent.practice.areas.filter((a) => isDistrictMatrixPracticeSlug(a.slug))) {
    for (const district of districts) {
      const sd = serviceDistricts.find((item) => item.slug === district.slug);
      const matched = allSlugs
        .map((slug) => getPracticeLocationEntry('en', slug))
        .find(
          (entry) =>
            entry &&
            entry.practiceAreaSlug === area.slug &&
            entry.district.slug === district.slug
        );

      const coverageVerified = Boolean(
        sd?.verifiedCoverage && sd.practiceAreas.includes(area.slug)
      );

      rows.push({
        practiceSlug: area.slug,
        practiceTitleEn: area.title,
        districtSlug: district.slug,
        districtNameEn: district.name,
        enRoute: matched ? localizedPath('en', matched.slug) : null,
        mrRoute: matched ? localizedPath('mr', matched.slug) : null,
        coverageVerified,
        contentReady: Boolean(matched?.copy),
        approved: Boolean(matched?.approved),
        published: matched?.editorialStatus === 'published',
        indexable: Boolean(matched?.isIndexable),
        schemaSummary: matched?.isIndexable
          ? 'WebPage, LegalService, BreadcrumbList'
          : matched
            ? 'WebPage, BreadcrumbList (LegalService suppressed)'
            : 'N/A (No standalone route; 404)',
      });
    }
  }

  return rows;
}

export function getTeamCoverageSummary(): AdvocateTeamMember[] {
  return getTeamMembers('en');
}

export interface PageInventorySummary {
  requiredBilingualSpecs: number;
  implementedBilingualSpecs: number;
  requiredLocalizedRoutes: number;
  implementedLocalizedRoutes: number;
  missingLocalizedRoutes: number;
  indexableLocalizedRoutes: number;
  noindexLocalizedRoutes: number;
  publishedTeamMembersCount: number;
  totalTeamSlotsCount: number;
  districtCount: number;
  verifiedDistrictCount: number;
  plannedLocationsTotalCount: number;
  activatedCitywiseLocationsCount: number;
  nonDhulePendingLocationsCount: number;
  dummyTeamSlotsCount: number;
  systemRoutes: number;
  notRequiredUtilitySpecs: number;
  expectedSitemapUrls: string[];
  expectedNoindexUrls: string[];
  allLivePublicUrls: string[];
}

export function getPageInventorySummary(): PageInventorySummary {
  const inventory = getMasterPageInventory();
  const bilingualRequired = inventory.filter(
    (item) => item.required && item.type !== 'System / API'
  );
  const systemRoutes = inventory.filter((item) => item.type === 'System / API');
  const notRequired = inventory.filter(
    (item) => item.status === 'NOT_REQUIRED' && item.type === 'Legal / Utility'
  );

  const expectedSitemapUrls: string[] = [];
  const expectedNoindexUrls: string[] = [];
  const allLivePublicUrls: string[] = [];
  let implementedLocalizedRoutes = 0;

  for (const item of bilingualRequired) {
    if (item.exists) {
      implementedLocalizedRoutes += 2;
      allLivePublicUrls.push(item.enRoute, item.mrRoute);
      if (item.indexable) {
        expectedSitemapUrls.push(item.enRoute, item.mrRoute);
      } else {
        expectedNoindexUrls.push(item.enRoute, item.mrRoute);
      }
    }
  }

  const requiredLocalizedRoutes = bilingualRequired.length * 2;
  const serviceDistricts = getServiceDistricts('en');
  const allTeam = getTeamMembers('en');
  const allServiceLocations = getAllServiceLocations();

  return {
    requiredBilingualSpecs: bilingualRequired.length,
    implementedBilingualSpecs: bilingualRequired.filter((item) => item.exists).length,
    requiredLocalizedRoutes,
    implementedLocalizedRoutes,
    missingLocalizedRoutes: requiredLocalizedRoutes - implementedLocalizedRoutes,
    indexableLocalizedRoutes: expectedSitemapUrls.length,
    noindexLocalizedRoutes: expectedNoindexUrls.length,
    publishedTeamMembersCount: getPublishedTeamMembers('en').length,
    totalTeamSlotsCount: allTeam.length,
    districtCount: serviceDistricts.length,
    verifiedDistrictCount: serviceDistricts.filter((d) => d.verifiedCoverage).length,
    plannedLocationsTotalCount: getTotalPlannedLocationsCount(),
    activatedCitywiseLocationsCount: allServiceLocations.filter((l) => l.isIndexable).length,
    nonDhulePendingLocationsCount: allServiceLocations.filter((l) => !l.isIndexable).length,
    dummyTeamSlotsCount: allTeam.filter((m) => m.isPlaceholder).length,
    systemRoutes: systemRoutes.length,
    notRequiredUtilitySpecs: notRequired.length,
    expectedSitemapUrls,
    expectedNoindexUrls,
    allLivePublicUrls,
  };
}
