import { getContent } from '@/content';
import { getPublishedTeamMembers } from '@/lib/advocate-directory';
import {
  PRACTICE_SLUGS,
  getSiteUrl,
  type Locale,
  type PracticeSlug,
} from '@/lib/constants';
import {
  buildAbsoluteCanonicalUrl,
  buildCanonicalEntityModel,
  getApprovedSameAsProfiles,
  getEntityIds,
} from '@/lib/entities/canonical-entities';
import {
  getPublishedDistricts,
  getPublishedServiceLocations,
  type DistrictSlug,
} from '@/lib/location-directory';
import { getLegalTopicsForPractice } from '@/lib/legal-topics';
import { OFFICE_CONFIG } from '@/lib/office';
import { SITE_ENTITY } from '@/lib/site-entity';
import { localizedPath } from '@/lib/utils';

export type LocalAuthorityTier = 'tier_1_core_khandesh' | 'tier_2_nashik' | 'tier_3_pune';

export interface RegistryOrganizationEntity {
  id: string;
  legalServiceId: string;
  canonicalNameEn: string;
  canonicalNameMr: string;
  designationEn: string;
  designationMr: string;
  url: string;
  officialOfficeAddressEn: string;
  officialOfficeAddressMr: string;
  telephone: string;
  email: string;
  officeHoursEn: string;
  officeHoursMr: string;
  enquiryAvailability: string;
  hasStandaloneBranchOfficesOutsideMainOffice: false;
  sameAs: string[];
  knowsAbout: PracticeSlug[];
  areaServedDistricts: DistrictSlug[];
}

export interface RegistryPersonEntity {
  advocateId: string;
  schemaId: string;
  slug: string;
  canonicalNameEn: string;
  canonicalNameMr: string;
  roleEn: string;
  roleMr: string;
  qualifications: string | null;
  enrolmentPublished: false;
  worksForOrganizationId: string;
  coveredDistricts: DistrictSlug[];
  coveredLocationSlugs: string[];
  knowsAbout: PracticeSlug[];
  profileUrl: string;
}

export interface RegistryPlaceEntity {
  slug: string;
  schemaId: string;
  nameEn: string;
  nameMr: string;
  districtSlug: DistrictSlug;
  tier: LocalAuthorityTier;
  isMainOfficeLocation: boolean;
  isPhysicalBranchOffice: false;
  assignedAdvocateId: string;
  url: string;
}

export interface RegistryCourtEntity {
  id: string;
  level: 'taluka' | 'district' | 'high_court';
  nameEn: string;
  nameMr: string;
  isPhysicalOffice: false;
  coveredDistricts: DistrictSlug[];
  url: string;
}

export interface RegistryPracticeAreaEntity {
  slug: PracticeSlug;
  title: string;
  url: string;
  districtMatrixEnabled: boolean;
  topicSlugs: string[];
}

export interface CanonicalEntityGraphRegistry {
  generatedAt: string;
  lastReviewedIso: string;
  origin: string;
  locale: Locale;
  organization: RegistryOrganizationEntity;
  people: RegistryPersonEntity[];
  places: RegistryPlaceEntity[];
  courts: RegistryCourtEntity[];
  practiceAreas: RegistryPracticeAreaEntity[];
}

export function getDistrictAuthorityTier(districtSlug: DistrictSlug): LocalAuthorityTier {
  if (districtSlug === 'dhule' || districtSlug === 'nandurbar') {
    return 'tier_1_core_khandesh';
  }
  if (districtSlug === 'nashik') {
    return 'tier_2_nashik';
  }
  return 'tier_3_pune';
}

/**
 * Unified Phase 2 Central Entity Graph Registry combining Organization, Person (3 verified advocates),
 * LegalService, Tier 1/2/3 Places (39 locations), Court Hierarchy (strictly Aurangabad Bench for High Court),
 * 8 PracticeAreas with topic cluster mappings, sameAs, areaServed, and knowsAbout.
 */
export function getCanonicalEntityGraph(
  locale: Locale = 'en',
  baseOrigin = getSiteUrl()
): CanonicalEntityGraphRegistry {
  const origin = baseOrigin.replace(/\/+$/, '');
  const ids = getEntityIds(origin);
  const model = buildCanonicalEntityModel(locale);
  const content = getContent(locale);
  const locations = getPublishedServiceLocations();
  const teamMembers = getPublishedTeamMembers(locale);
  const districts = getPublishedDistricts(locale);

  const organization: RegistryOrganizationEntity = {
    id: ids.organization,
    legalServiceId: ids.legalService,
    canonicalNameEn: SITE_ENTITY.legalNameEn,
    canonicalNameMr: SITE_ENTITY.legalNameMr,
    designationEn: SITE_ENTITY.designationEn,
    designationMr: SITE_ENTITY.designationMr,
    url: buildAbsoluteCanonicalUrl(localizedPath(locale), origin),
    officialOfficeAddressEn: OFFICE_CONFIG.addressEn,
    officialOfficeAddressMr: OFFICE_CONFIG.addressMr,
    telephone: OFFICE_CONFIG.phoneE164,
    email: OFFICE_CONFIG.email,
    officeHoursEn: OFFICE_CONFIG.officeHoursEn,
    officeHoursMr: OFFICE_CONFIG.officeHoursMr,
    enquiryAvailability: OFFICE_CONFIG.availabilityEn,
    hasStandaloneBranchOfficesOutsideMainOffice: false,
    sameAs: getApprovedSameAsProfiles(),
    knowsAbout: [...PRACTICE_SLUGS],
    areaServedDistricts: districts.map((d) => d.slug),
  };

  const people: RegistryPersonEntity[] = SITE_ENTITY.advocateAssignments.map((assignment) => {
    const member = teamMembers.find((m) => m.id === assignment.advocateId);
    const slug =
      member?.slug ??
      (assignment.advocateId === 'adv-chandan-shirsath'
        ? 'chandan-d-shirsath'
        : assignment.advocateId === 'adv-himanshu-sonawane'
          ? 'himanshu-sonawane'
          : 'yugandhara-gadage');
    const locSlugs = locations
      .filter((loc) => assignment.districts.includes(loc.districtId))
      .map((loc) => loc.slug);

    return {
      advocateId: assignment.advocateId,
      schemaId: ids.teamMember(slug),
      slug,
      canonicalNameEn: assignment.nameEn,
      canonicalNameMr: assignment.nameMr,
      roleEn: assignment.roleEn,
      roleMr: assignment.roleMr,
      qualifications: assignment.qualifications,
      enrolmentPublished: false,
      worksForOrganizationId: ids.organization,
      coveredDistricts: [...assignment.districts],
      coveredLocationSlugs: locSlugs,
      knowsAbout: member?.practiceAreas ?? [...PRACTICE_SLUGS],
      profileUrl: buildAbsoluteCanonicalUrl(localizedPath(locale, `advocates/${slug}`), origin),
    };
  });

  const places: RegistryPlaceEntity[] = locations.map((loc) => ({
    slug: loc.slug,
    schemaId: `${origin}/#place-${loc.districtId}-${loc.slug}`,
    nameEn: loc.name,
    nameMr: loc.nameMr,
    districtSlug: loc.districtId,
    tier: getDistrictAuthorityTier(loc.districtId),
    isMainOfficeLocation: loc.districtId === 'dhule' && loc.slug === 'sakri',
    isPhysicalBranchOffice: false,
    assignedAdvocateId: loc.assignedAdvocateIds[0] ?? 'adv-chandan-shirsath',
    url: buildAbsoluteCanonicalUrl(locale === 'mr' ? loc.mrHref : loc.enHref, origin),
  }));

  const courts: RegistryCourtEntity[] = [
    {
      id: `${origin}/#court-taluka-maharashtra`,
      level: 'taluka',
      nameEn: 'Taluka & Subordinate Courts across Dhule, Nandurbar, Nashik, and Pune Districts',
      nameMr: 'धुळे, नंदुरबार, नाशिक आणि पुणे जिल्ह्यातील तालुका व अधीनस्थ न्यायालये',
      isPhysicalOffice: false,
      coveredDistricts: ['dhule', 'nandurbar', 'nashik', 'pune'],
      url: buildAbsoluteCanonicalUrl(localizedPath(locale, 'areas'), origin),
    },
    {
      id: `${origin}/#court-district-maharashtra`,
      level: 'district',
      nameEn: 'District & Sessions Courts (Dhule, Nandurbar, Nashik, Pune)',
      nameMr: 'जिल्हा व सत्र न्यायालये (धुळे, नंदुरबार, नाशिक, पुणे)',
      isPhysicalOffice: false,
      coveredDistricts: ['dhule', 'nandurbar', 'nashik', 'pune'],
      url: buildAbsoluteCanonicalUrl(localizedPath(locale, 'areas'), origin),
    },
    {
      id: `${origin}/#place-aurangabad-high-court`,
      level: 'high_court',
      nameEn: SITE_ENTITY.courtHierarchy.highCourtScope.benchNameEn,
      nameMr: SITE_ENTITY.courtHierarchy.highCourtScope.benchNameMr,
      isPhysicalOffice: false,
      coveredDistricts: ['dhule', 'nandurbar', 'nashik', 'pune'],
      url: buildAbsoluteCanonicalUrl(
        localizedPath(locale, 'practice/high-court-matters'),
        origin
      ),
    },
  ];

  const practiceAreas: RegistryPracticeAreaEntity[] = content.practice.areas.map((area) => ({
    slug: area.slug,
    title: area.title,
    url: buildAbsoluteCanonicalUrl(localizedPath(locale, `practice/${area.slug}`), origin),
    districtMatrixEnabled: area.slug !== 'high-court-matters' && area.slug !== 'legal-consultation',
    topicSlugs: getLegalTopicsForPractice(locale, area.slug).map((t) => t.slug),
  }));

  void model;

  return {
    generatedAt: '2026-12-03',
    lastReviewedIso: SITE_ENTITY.editorialGovernance.lastReviewedIso,
    origin,
    locale,
    organization,
    people,
    places,
    courts,
    practiceAreas,
  };
}

export const TIER_1_LOCATION_SLUGS = [
  'dhule',
  'sakri',
  'shirpur',
  'shindkheda',
  'nandurbar',
  'shahada',
  'taloda',
  'navapur',
  'akkalkuwa',
  'akrani',
] as const;

export const TIER_2_LOCATION_SLUGS = [
  'nashik',
  'malegaon',
  'sinnar',
  'niphad',
  'yeola',
  'nandgaon',
  'chandwad',
  'deola',
  'baglan',
  'kalwan',
  'dindori',
  'peth',
  'surgana',
  'igatpuri',
  'trimbakeshwar',
] as const;

export const TIER_3_LOCATION_SLUGS = [
  'pune',
  'haveli',
  'maval',
  'mulshi',
  'shirur',
  'baramati',
  'daund',
  'indapur',
  'bhor',
  'velhe',
  'purandar',
  'khed',
  'junnar',
  'ambegaon',
] as const;
