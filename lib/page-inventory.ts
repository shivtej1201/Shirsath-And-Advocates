import { getContent } from '@/content';
import {
  getPublishedTeamMembers,
  getTeamMembers,
  getVerifiedAdvocatesForCoverage,
  type AdvocateTeamMember,
} from '@/lib/advocate-directory';
import {
  PRACTICE_SLUGS,
  STATIC_PAGE_PATHS,
  type PracticeSlug,
} from '@/lib/constants';
import {
  getAllDistricts,
  getAllServiceLocations,
  getDistrictRecordBySlug,
  getServiceDistricts,
  getTotalPlannedLocationsCount,
  type DistrictSlug,
} from '@/lib/location-directory';
import {
  getAllPracticeLocationSlugs,
  getPracticeLocationEntry,
} from '@/lib/practice-directory';
import { localizedPath } from '@/lib/utils';

export type InventoryStatus =
  | 'PLANNED'
  | 'DRAFT'
  | 'PENDING_REVIEW'
  | 'APPROVED'
  | 'PUBLISHED'
  | 'VERIFIED'
  | 'INDEXABLE'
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
    contentStatus: 'COMPLETE_EN_MR (Associate Positions Pending Verification)',
    approved: true,
    schemaSummary: 'WebPage, Organization, Person, BreadcrumbList',
    ownerGate: 'Associate advocate profiles & Bar Council credentials (PENDING)',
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
    contentStatus: 'COMPLETE_EN_MR (Street Particulars Pending)',
    approved: true,
    schemaSummary: 'WebPage, LegalService, AdministrativeArea, BreadcrumbList',
    ownerGate: 'Official street address, telephone, email, timings & photo (PENDING)',
  },
  '/contact': {
    id: 'CORE-06',
    page: 'Contact & Written Enquiry',
    type: 'Core',
    contentStatus: 'COMPLETE_EN_MR',
    approved: true,
    schemaSummary: 'WebPage, ContactPoint, BreadcrumbList',
    ownerGate: 'Direct tel/email channels & Resend production credentials (PENDING)',
  },
  '/declaration': {
    id: 'CORE-07',
    page: 'Professional Declaration & Disclaimer',
    type: 'Core',
    contentStatus: 'PROVISIONAL_EN_MR (Pending Legal Sign-off)',
    approved: false,
    schemaSummary: 'WebPage, BreadcrumbList',
    ownerGate: 'Final binding Professional Declaration wording approval (PENDING)',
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
    const isDeclaration = staticPath === '/declaration';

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
      status: isDeclaration ? 'PENDING_REVIEW' : 'INDEXABLE',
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
        contentStatus: 'COMPLETE_EN_MR (Enrolment & Qualifications Pending)',
        approved: true,
        published: true,
        indexable: true,
        inSitemap: true,
        schemaSummary: 'WebPage, Person, BreadcrumbList',
        status: 'INDEXABLE',
        httpStatusExpected: 200,
        ownerGate: 'Advocate enrolment, Bar Council & qualifications verification (PENDING)',
      });
    } else if (member.slug) {
      entries.push({
        id,
        page: `Dummy Placeholder Profile — ${member.name}`,
        enRoute: localizedPath('en', `advocates/${member.slug}`),
        mrRoute: localizedPath('mr', `advocates/${member.slug}`),
        type: 'Advocate Profile',
        required: true,
        exists: true,
        contentStatus: 'DUMMY_PLACEHOLDER_EN_MR (Pending Verification)',
        approved: false,
        published: false,
        indexable: false,
        inSitemap: false,
        schemaSummary: 'WebPage, BreadcrumbList (Person suppressed for placeholder)',
        status: 'PENDING_REVIEW',
        httpStatusExpected: 200,
        ownerGate: 'Real associate advocate name, credentials & bio awaiting owner submission',
      });
    } else {
      entries.push({
        id,
        page: `Team Slot ${idx + 1} — ${member.role}`,
        enRoute: 'N/A (Pending Profile Creation)',
        mrRoute: 'N/A (Pending Profile Creation)',
        type: 'Advocate Profile',
        required: false,
        exists: false,
        contentStatus: 'PENDING_OWNER_DATA',
        approved: false,
        published: false,
        indexable: false,
        inSitemap: false,
        schemaSummary: 'None until verified & approved',
        status: 'PENDING_REVIEW',
        httpStatusExpected: 404,
        ownerGate: 'Associate advocate name, credentials & bio awaiting owner submission',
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
    page: 'Areas Served Four-District Hub',
    enRoute: localizedPath('en', 'areas-served'),
    mrRoute: localizedPath('mr', 'areas-served'),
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

  entries.push({
    id: 'RED-01',
    page: 'Legacy Single-Advocate Redirect (`/advocate/` -> `/advocates/chandan-shirsath/`)',
    enRoute: '/advocate/',
    mrRoute: '/mr/advocate/',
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
    { id: 'UTIL-01', page: 'Privacy Policy (`/privacy/`)', route: '/privacy/' },
    { id: 'UTIL-02', page: 'Terms of Use (`/terms/`)', route: '/terms/' },
    { id: 'UTIL-03', page: 'Accessibility Statement (`/accessibility/`)', route: '/accessibility/' },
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
 * Computes the Practice × Location matrix across all 6 practices and all 39 locations.
 */
export function getFullPracticeLocationMatrix(): PracticeLocationMatrixRow[] {
  const enContent = getContent('en');
  const mrContent = getContent('mr');
  const districts = getAllDistricts('en');
  const allPracticeLocationSlugs = getAllPracticeLocationSlugs();
  const rows: PracticeLocationMatrixRow[] = [];

  for (const area of enContent.practice.areas) {
    const mrArea = mrContent.practice.areas.find((a) => a.slug === area.slug);

    for (const district of districts) {
      const districtRecord = getDistrictRecordBySlug(district.slug);

      for (const taluka of district.talukas) {
        const matchedEntry = allPracticeLocationSlugs
          .map((slug) => getPracticeLocationEntry('en', slug))
          .find(
            (entry) =>
              entry &&
              entry.practiceAreaSlug === area.slug &&
              entry.district.slug === district.slug &&
              entry.locationSlug === taluka.slug
          );

        const verifiedAdvocates = getVerifiedAdvocatesForCoverage({
          locale: 'en',
          districtSlug: district.slug,
          citySlug: taluka.slug,
          practiceAreaSlug: area.slug,
        });

        const coverageVerified =
          Boolean(districtRecord?.approved) &&
          districtRecord?.editorialStatus === 'published' &&
          taluka.isActive &&
          verifiedAdvocates.length > 0;

        if (matchedEntry) {
          rows.push({
            practiceSlug: area.slug,
            practiceTitleEn: area.title,
            practiceTitleMr: mrArea?.title ?? area.title,
            districtSlug: district.slug,
            districtNameEn: district.name,
            locationSlug: taluka.slug,
            locationNameEn: taluka.name.replace(/\s*\(.*\)$/, ''),
            isActiveTaluka: taluka.isActive,
            dedicatedRouteSlug: matchedEntry.slug,
            enRoute: localizedPath('en', matchedEntry.slug),
            mrRoute: localizedPath('mr', matchedEntry.slug),
            coverageVerified,
            contentReady: Boolean(matchedEntry.copy),
            approved: matchedEntry.approved,
            published: matchedEntry.editorialStatus === 'published',
            indexable: matchedEntry.isIndexable,
            httpBehavior: matchedEntry.httpBehavior,
            status: matchedEntry.indexationState,
          });
        } else {
          rows.push({
            practiceSlug: area.slug,
            practiceTitleEn: area.title,
            practiceTitleMr: mrArea?.title ?? area.title,
            districtSlug: district.slug,
            districtNameEn: district.name,
            locationSlug: taluka.slug,
            locationNameEn: taluka.name.replace(/\s*\(.*\)$/, ''),
            isActiveTaluka: taluka.isActive,
            dedicatedRouteSlug: null,
            enRoute: null,
            mrRoute: null,
            coverageVerified,
            contentReady: false,
            approved: false,
            published: false,
            indexable: false,
            httpBehavior: '404_NOT_FOUND',
            status: coverageVerified ? 'NOT_REQUIRED' : 'PLANNED',
          });
        }
      }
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

  for (const area of enContent.practice.areas) {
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
