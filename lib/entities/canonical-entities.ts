import { getContent } from '@/content';
import {
  ADVOCATE_COVERAGE_DEFINITIONS,
  getAdvocateDefinitionById,
} from '@/lib/advocate-mapping';
import {
  getAllCoverages,
  getMatrixAdvocates,
  getPublishedTeamMembers,
  getTeamMembers,
} from '@/lib/advocate-directory';
import {
  DISTRICT_MATRIX_PRACTICE_SLUGS,
  LOCALE_HTML_LANG,
  PRACTICE_SLUGS,
  SITE_CONFIG,
  getSiteUrl,
  type Locale,
  type PracticeSlug,
} from '@/lib/constants';
import { getContactChannels } from '@/lib/contact-directory';
import {
  getAllDistricts,
  getPublishedDistricts,
  getServiceDistricts,
  type DistrictSlug,
  type ServiceDistrict,
} from '@/lib/location-directory';
import { canonical, localizedPath } from '@/lib/utils';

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
  enrolmentStatus: 'pending_verification' | 'verified' | 'withheld';
  isPrincipal: boolean;
  knowsAbout: string[];
  coveredDistricts: DistrictSlug[];
  coveredRegionLabel: string;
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
    streetAddress: string;
    addressLocality: string;
    addressDistrict: string;
    addressRegion: string;
    postalCode: string;
    addressCountry: 'IN';
    availability: string;
    officeHours: string;
  };
  sameAs: string[];
}

const DISALLOWED_PROFILE_HOST_PATTERN =
  /(?:localhost|127\.0\.0\.1|facebook\.com|instagram\.com|linkedin\.com|x\.com|twitter\.com|youtube\.com|justdial\.com|indiamart\.com|lawrato\.com|sulekha\.com)/i;

const CANONICAL_DISTRICT_NAMES: Record<DistrictSlug, string> = {
  dhule: 'Dhule',
  nashik: 'Nashik',
  pune: 'Pune',
  nandurbar: 'Nandurbar',
};

const PRACTICE_TITLES_FOR_PERSON: Record<PracticeSlug, { en: string; mr: string }> = {
  'criminal-law': { en: 'Criminal Law & Litigation', mr: 'फौजदारी कायदा व न्यायालयीन कामकाज' },
  'civil-law': { en: 'Civil Law & Litigation', mr: 'दिवाणी कायदा व न्यायालयीन कामकाज' },
  'property-law': { en: 'Property & Land Disputes', mr: 'मालमत्ता व जमीन वाद' },
  'family-law': { en: 'Family & Matrimonial Matters', mr: 'कौटुंबिक व वैवाहिक प्रकरणे' },
  'high-court-matters': { en: 'High Court Matters', mr: 'उच्च न्यायालयीन कामकाज' },
  'banking-finance': { en: 'Financial & Banking Matters', mr: 'वित्तीय व बँकिंग प्रकरणे' },
  'legal-drafting': { en: 'Legal Drafting & Documentation', mr: 'कायदेशीर मसुदा लेखन व दस्तऐवज' },
  'legal-consultation': { en: 'Legal Consultation & Opinions', mr: 'कायदेशीर सल्ला व विधी अभिप्राय' },
};

/**
 * Resolves an absolute production URL respecting root `/` (EN) and `/mr/` (MR).
 */
export function buildAbsoluteCanonicalUrl(path: string, baseOrigin = getSiteUrl()): string {
  return canonical(path, baseOrigin);
}

/**
 * Deterministic `@id` map for all canonical entities across English & Marathi pages.
 */
export function getEntityIds(baseOrigin = getSiteUrl()): CanonicalEntityIds {
  const origin = baseOrigin.replace(/\/+$/, '');
  return {
    website: `${origin}/#website`,
    organization: `${origin}/#organization`,
    legalService: `${origin}/#legal-service`,
    person: `${origin}/#principal-advocate`,
    teamMember: (slug) =>
      slug === 'chandan-d-shirsath' || slug === 'chandan-shirsath'
        ? `${origin}/#principal-advocate`
        : `${origin}/#advocate-${slug}`,
    location: (districtSlug) => `${origin}/#place-${districtSlug}`,
    webPage: (pageUrl) => `${pageUrl}#webpage`,
    breadcrumb: (pageUrl) => `${pageUrl}#breadcrumb`,
    service: (pageUrl) => `${pageUrl}#service`,
    districtLegalService: (districtUrl) => `${districtUrl}#legal-service`,
    contactPoint: (contactUrl) => `${contactUrl}#contact-point`,
  };
}

/**
 * Parses `NEXT_PUBLIC_VERIFIED_SAME_AS` strictly rejecting unverified directories/social profiles.
 */
export function getApprovedSameAsProfiles(
  rawProfiles = process.env.NEXT_PUBLIC_VERIFIED_SAME_AS
): string[] {
  if (!rawProfiles) {
    return [];
  }

  return rawProfiles
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry) => {
      if (!entry) {
        return false;
      }
      try {
        const parsed = new URL(entry);
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
          return false;
        }
        return !DISALLOWED_PROFILE_HOST_PATTERN.test(parsed.hostname);
      } catch {
        return false;
      }
    });
}

function getValidatedLocale(locale: Locale): string {
  return LOCALE_HTML_LANG[locale];
}

/**
 * Builds the unified site-wide canonical entity model consumed by every JSON-LD builder.
 */
export function buildCanonicalEntityModel(locale: Locale): CanonicalEntityModel {
  const origin = getSiteUrl();
  const ids = getEntityIds(origin);
  const content = getContent(locale);
  const matrixAdvocates = getMatrixAdvocates();
  const allTeamSlots = getTeamMembers(locale);
  const publishedMembers = getPublishedTeamMembers(locale);
  const coverages = getAllCoverages();
  const publishedDistricts = getPublishedDistricts(locale);
  const allDistricts = getAllDistricts(locale);
  const serviceDistricts = getServiceDistricts(locale);
  const channels = getContactChannels(locale);

  void getValidatedLocale(locale);

  const verifiedLocations: CanonicalVerifiedLocation[] = publishedDistricts.map((district) => {
    const canonicalNameEn = CANONICAL_DISTRICT_NAMES[district.slug] ?? district.name;
    const activeLocalities = coverages
      .filter((cov) => cov.approved && cov.districtSlug === district.slug)
      .flatMap((cov) => cov.citySlugs);

    return {
      slug: district.slug,
      id: ids.location(district.slug),
      name: district.name,
      canonicalNameEn,
      district: canonicalNameEn,
      state: SITE_CONFIG.region,
      country: SITE_CONFIG.country,
      hubUrl: buildAbsoluteCanonicalUrl(district.hubHref, origin),
      activeLocalities: Array.from(new Set(activeLocalities)),
    };
  });

  const pendingLocationSlugs = allDistricts
    .filter((d) => !d.isIndexable)
    .map((d) => d.slug);

  const practiceAreas = content.practice.areas.map((area) => ({
    slug: area.slug,
    title: area.title,
    url: buildAbsoluteCanonicalUrl(localizedPath(locale, `practice/${area.slug}`), origin),
  }));

  const team: CanonicalTeamMemberEntity[] = publishedMembers.map((member) => {
    const def = getAdvocateDefinitionById(member.id) ?? ADVOCATE_COVERAGE_DEFINITIONS[0];
    const slug = member.slug ?? def.slug;
    const matrixRecord = matrixAdvocates.find((r) => r.id === member.id);
    const hasRealPhoto =
      Boolean(member.photo) && !String(member.photo).toLowerCase().includes('placeholder');
    const canonicalNameEn = def.name.en;
    const canonicalNameMr = def.name.mr;
    const personPracticeSlugs: PracticeSlug[] = member.isPrincipal
      ? [...PRACTICE_SLUGS]
      : Array.from(
          new Set([
            ...(member.practiceAreas.length > 0
              ? member.practiceAreas
              : [...DISTRICT_MATRIX_PRACTICE_SLUGS]),
            'legal-consultation' as PracticeSlug,
          ])
        );
    const mappedTitles = personPracticeSlugs
      .map((pSlug) => PRACTICE_TITLES_FOR_PERSON[pSlug]?.[locale])
      .filter((t): t is string => Boolean(t));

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
      enrolmentStatus: matrixRecord?.enrolmentStatus ?? 'withheld',
      isPrincipal: Boolean(member.isPrincipal),
      knowsAbout: mappedTitles,
      coveredDistricts: member.districtIds.length > 0 ? member.districtIds : [...def.coveredDistricts],
      coveredRegionLabel: def.coveredRegionLabels[locale],
    };
  });

  const primaryPerson: CanonicalTeamMemberEntity = team[0] ?? {
    id: ids.person,
    advocateId: 'adv-chandan-shirsath',
    slug: 'chandan-d-shirsath',
    canonicalNameEn: SITE_CONFIG.principalAdvocate,
    canonicalNameMr: SITE_CONFIG.principalAdvocateMr,
    name: locale === 'mr' ? SITE_CONFIG.principalAdvocateMr : SITE_CONFIG.principalAdvocate,
    alternateName: locale === 'mr' ? SITE_CONFIG.principalAdvocate : SITE_CONFIG.principalAdvocateMr,
    role: content.advocate.designation,
    url: buildAbsoluteCanonicalUrl(localizedPath(locale, 'advocates/chandan-d-shirsath'), origin),
    enrolmentStatus: 'withheld',
    isPrincipal: true,
    knowsAbout: practiceAreas.map((area) => area.title),
    coveredDistricts: ['dhule', 'nandurbar'],
    coveredRegionLabel:
      locale === 'mr' ? 'धुळे, नंदुरबार आणि खान्देश विभाग' : 'Dhule, Nandurbar & Khandesh Region',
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
      logo: buildAbsoluteCanonicalUrl('/logo/shirsath-associates-logo.webp', origin),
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
      streetAddress: SITE_CONFIG.officeAddress,
      addressLocality: SITE_CONFIG.officeLocality,
      addressDistrict: SITE_CONFIG.officeDistrict,
      addressRegion: SITE_CONFIG.region,
      postalCode: SITE_CONFIG.officePostalCode,
      addressCountry: 'IN',
      availability: SITE_CONFIG.availability,
      officeHours: SITE_CONFIG.officeHours,
    },
    sameAs: getApprovedSameAsProfiles(),
  };
}
