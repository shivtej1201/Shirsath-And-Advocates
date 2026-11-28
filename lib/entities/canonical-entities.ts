import { getContent } from '@/content';
import {
  getAllCoverages,
  getMatrixAdvocates,
  getPublishedTeamMembers,
  getTeamMembers,
} from '@/lib/advocate-directory';
import { getContactChannels } from '@/lib/contact-directory';
import {
  PRACTICE_SLUGS,
  SITE_CONFIG,
  getSiteUrl,
  type Locale,
  type PracticeSlug,
} from '@/lib/constants';
import {
  getAllDistricts,
  getPublishedDistricts,
  getServiceDistricts,
  type DistrictSlug,
  type ServiceDistrict,
} from '@/lib/location-directory';
import { detectHostLeakage } from '@/lib/technical-seo-audit';
import { localizedPath } from '@/lib/utils';

export interface CanonicalEntityIds {
  website: string;
  organization: string;
  legalService: string;
  person: string;
  teamMember: (slug: string) => string;
  location: (districtSlug: DistrictSlug) => string;
  webPage: (pageUrl: string) => string;
  breadcrumb: (pageUrl: string) => string;
  service: (pageUrl: string) => string;
  districtLegalService: (districtUrl: string) => string;
  contactPoint: (contactUrl: string) => string;
}

export interface CanonicalVerifiedLocation {
  slug: DistrictSlug;
  id: string;
  name: string;
  canonicalNameEn: string;
  district: string;
  state: string;
  country: string;
  hubUrl: string;
  activeLocalities: string[];
}

export interface CanonicalTeamMemberEntity {
  id: string;
  advocateId: string;
  slug: string;
  canonicalNameEn: string;
  canonicalNameMr: string;
  name: string;
  alternateName: string;
  role: string;
  url: string;
  image?: string;
  enrolmentStatus: 'pending_verification' | 'verified';
  isPrincipal: boolean;
  knowsAbout: string[];
}

export interface CanonicalEntityModel {
  origin: string;
  locale: Locale;
  ids: CanonicalEntityIds;
  website: {
    id: string;
    name: string;
    alternateName: string;
    url: string;
    description: string;
    inLanguage: ['en-IN', 'mr-IN'];
  };
  person: CanonicalTeamMemberEntity;
  team: CanonicalTeamMemberEntity[];
  teamSlotsTotal: number;
  organization: {
    id: string;
    legalServiceId: string;
    canonicalNameEn: string;
    canonicalNameMr: string;
    name: string;
    alternateName: string;
    url: string;
    teamDirectoryUrl: string;
    logo: string;
    image: string;
    description: string;
    practiceStructure: 'multi_district_legal_practice';
  };
  serviceDistricts: ServiceDistrict[];
  verifiedLocations: CanonicalVerifiedLocation[];
  pendingLocationSlugs: DistrictSlug[];
  practiceAreas: Array<{
    slug: PracticeSlug;
    title: string;
    url: string;
  }>;
  verifiedCoverage: string[];
  contact: {
    contactPageUrl: string;
    officePageUrl: string;
    telephone?: string;
    email?: string;
    addressLocality?: string;
    addressRegion: string;
    addressCountry: 'IN';
    streetAddress?: string;
    postalCode?: string;
    timings?: string;
  };
  sameAs: string[];
}

const DISALLOWED_SAME_AS_HOSTS: RegExp[] = [
  /(?:^|\.)facebook\.com$/i,
  /(?:^|\.)instagram\.com$/i,
  /(?:^|\.)linkedin\.com$/i,
  /(?:^|\.)x\.com$/i,
  /(?:^|\.)twitter\.com$/i,
  /(?:^|\.)youtube\.com$/i,
  /(?:^|\.)justdial\.com$/i,
  /(?:^|\.)indiamart\.com$/i,
  /(?:^|\.)lawrato\.com$/i,
  /(?:^|\.)sulekha\.com$/i,
  /(?:^|\.)google\.com$/i,
  /(?:^|\.)goo\.gl$/i,
  /(?:^|\.)g\.page$/i,
];

export function buildAbsoluteCanonicalUrl(path: string, baseOrigin = getSiteUrl()): string {
  const normalizedBase = baseOrigin.replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}`;
}

/**
 * Generates stable cross-locale entity `@id` identifiers anchored on the canonical origin.
 */
export function getEntityIds(baseOrigin = getSiteUrl()): CanonicalEntityIds {
  const origin = baseOrigin.replace(/\/+$/, '');
  return {
    website: `${origin}/#website`,
    organization: `${origin}/#organization`,
    legalService: `${origin}/#legal-service`,
    person: `${origin}/#principal-advocate`,
    teamMember: (slug) =>
      slug === 'chandan-shirsath' ? `${origin}/#principal-advocate` : `${origin}/#advocate-${slug}`,
    location: (districtSlug) => `${origin}/#place-${districtSlug}`,
    webPage: (pageUrl) => `${pageUrl}#webpage`,
    breadcrumb: (pageUrl) => `${pageUrl}#breadcrumb`,
    service: (pageUrl) => `${pageUrl}#service`,
    districtLegalService: (districtUrl) => `${districtUrl}#legal-service`,
    contactPoint: (contactUrl) => `${contactUrl}#contact-point`,
  };
}

/**
 * Returns explicitly verified official profile URLs for `sameAs` only.
 * Unverified social media and aggregator directory profiles are rejected.
 */
export function getApprovedSameAsProfiles(
  rawCsv = process.env.NEXT_PUBLIC_VERIFIED_SAME_AS
): string[] {
  const raw = rawCsv?.trim();
  if (!raw) {
    return [];
  }

  const verified = new Set<string>();
  for (const part of raw.split(',')) {
    const trimmed = part.trim();
    if (!trimmed) {
      continue;
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'https:') {
        continue;
      }
      if (detectHostLeakage(parsed.origin).length > 0) {
        continue;
      }
      if (DISALLOWED_SAME_AS_HOSTS.some((pattern) => pattern.test(parsed.hostname))) {
        continue;
      }
      verified.add(parsed.toString());
    } catch {
      // Ignore malformed URLs
    }
  }

  return Array.from(verified);
}

/**
 * Resolves the single authoritative entity model for Shirsath & Associates
 * directly from approved directory, 4-district, and team sources.
 */
export function buildCanonicalEntityModel(locale: Locale): CanonicalEntityModel {
  const origin = getSiteUrl();
  const ids = getEntityIds(origin);
  const content = getContent(locale);
  const enContent = getContent('en');
  const mrContent = getContent('mr');
  const channels = getContactChannels(locale);
  const publishedDistricts = getPublishedDistricts(locale);
  const allDistricts = getAllDistricts(locale);
  const serviceDistricts = getServiceDistricts(locale);
  const matrixAdvocates = getMatrixAdvocates();
  const allTeamSlots = getTeamMembers(locale);
  const publishedMembers = getPublishedTeamMembers(locale);
  const coverages = getAllCoverages();

  const verifiedLocations: CanonicalVerifiedLocation[] = publishedDistricts.map((district) => {
    const activeLocalities = coverages
      .filter(
        (cov) =>
          cov.approved &&
          cov.availabilityStatus === 'active' &&
          cov.districtSlug === district.slug
      )
      .flatMap((cov) => cov.citySlugs)
      .filter((citySlug, idx, arr) => arr.indexOf(citySlug) === idx)
      .filter((citySlug) =>
        district.talukas.some((taluka) => taluka.slug === citySlug && taluka.isActive)
      );

    const canonicalNameEn = district.slug.charAt(0).toUpperCase() + district.slug.slice(1);

    return {
      slug: district.slug,
      id: ids.location(district.slug),
      name: district.name,
      canonicalNameEn,
      district: canonicalNameEn,
      state: SITE_CONFIG.region,
      country: SITE_CONFIG.country,
      hubUrl: buildAbsoluteCanonicalUrl(district.hubHref, origin),
      activeLocalities,
    };
  });

  const pendingLocationSlugs = allDistricts
    .filter((district) => !district.isIndexable)
    .map((district) => district.slug);

  const practiceAreas = content.practice.areas
    .filter((area) => (PRACTICE_SLUGS as readonly string[]).includes(area.slug))
    .map((area) => ({
      slug: area.slug,
      title: area.title,
      url: buildAbsoluteCanonicalUrl(localizedPath(locale, `practice/${area.slug}`), origin),
    }));

  const team: CanonicalTeamMemberEntity[] = publishedMembers.map((member) => {
    const slug = member.slug ?? 'chandan-shirsath';
    const matrixRecord = matrixAdvocates.find((r) => r.id === member.id);
    const hasRealPhoto =
      Boolean(member.photo) && !String(member.photo).toLowerCase().includes('placeholder');
    const canonicalNameEn =
      member.id === 'adv-chandan-shirsath' ? SITE_CONFIG.principalAdvocate : enContent.advocate.name;
    const canonicalNameMr =
      member.id === 'adv-chandan-shirsath' ? SITE_CONFIG.principalAdvocateMr : mrContent.advocate.name;

    return {
      id: ids.teamMember(slug),
      advocateId: member.id,
      slug,
      canonicalNameEn,
      canonicalNameMr,
      name: member.name,
      alternateName: locale === 'mr' ? canonicalNameEn : canonicalNameMr,
      role: member.role,
      url: buildAbsoluteCanonicalUrl(localizedPath(locale, `advocates/${slug}`), origin),
      image: hasRealPhoto && member.photo ? buildAbsoluteCanonicalUrl(member.photo, origin) : undefined,
      enrolmentStatus: matrixRecord?.enrolmentStatus ?? 'pending_verification',
      isPrincipal: Boolean(member.isPrincipal),
      knowsAbout: member.practiceAreas ?? practiceAreas.map((area) => area.title),
    };
  });

  const primaryPerson: CanonicalTeamMemberEntity = team[0] ?? {
    id: ids.person,
    advocateId: 'adv-chandan-shirsath',
    slug: 'chandan-shirsath',
    canonicalNameEn: SITE_CONFIG.principalAdvocate,
    canonicalNameMr: SITE_CONFIG.principalAdvocateMr,
    name: locale === 'mr' ? SITE_CONFIG.principalAdvocateMr : SITE_CONFIG.principalAdvocate,
    alternateName: locale === 'mr' ? SITE_CONFIG.principalAdvocate : SITE_CONFIG.principalAdvocateMr,
    role: content.advocate.designation,
    url: buildAbsoluteCanonicalUrl(localizedPath(locale, 'advocates/chandan-shirsath'), origin),
    enrolmentStatus: 'pending_verification',
    isPrincipal: true,
    knowsAbout: practiceAreas.map((area) => area.title),
  };

  return {
    origin,
    locale,
    ids,
    website: {
      id: ids.website,
      name: locale === 'mr' ? SITE_CONFIG.siteNameMr : SITE_CONFIG.siteName,
      alternateName: locale === 'mr' ? SITE_CONFIG.siteName : SITE_CONFIG.siteNameMr,
      url: buildAbsoluteCanonicalUrl('/', origin),
      description: content.seo.defaultDescription,
      inLanguage: ['en-IN', 'mr-IN'],
    },
    person: primaryPerson,
    team,
    teamSlotsTotal: allTeamSlots.length,
    organization: {
      id: ids.organization,
      legalServiceId: ids.legalService,
      canonicalNameEn: SITE_CONFIG.siteName,
      canonicalNameMr: SITE_CONFIG.siteNameMr,
      name: locale === 'mr' ? SITE_CONFIG.siteNameMr : SITE_CONFIG.siteName,
      alternateName: locale === 'mr' ? SITE_CONFIG.siteName : SITE_CONFIG.siteNameMr,
      url: buildAbsoluteCanonicalUrl(localizedPath(locale), origin),
      teamDirectoryUrl: buildAbsoluteCanonicalUrl(localizedPath(locale, 'advocates'), origin),
      logo: buildAbsoluteCanonicalUrl('/logo/sa-monogram.svg', origin),
      image: buildAbsoluteCanonicalUrl(SITE_CONFIG.defaultOgImage, origin),
      description: content.seo.defaultDescription,
      practiceStructure: 'multi_district_legal_practice',
    },
    serviceDistricts,
    verifiedLocations,
    pendingLocationSlugs,
    practiceAreas,
    verifiedCoverage: verifiedLocations.map((loc) => `${loc.canonicalNameEn}, ${loc.state}`),
    contact: {
      contactPageUrl: buildAbsoluteCanonicalUrl(channels.contactFormHref, origin),
      officePageUrl: buildAbsoluteCanonicalUrl(channels.officeHref, origin),
      telephone: channels.hasVerifiedPhone ? channels.phoneDisplay : undefined,
      email: channels.hasVerifiedEmail ? channels.emailDisplay : undefined,
      addressRegion: SITE_CONFIG.region,
      addressCountry: 'IN',
    },
    sameAs: getApprovedSameAsProfiles(),
  };
}
