import { getContent } from '@/content';
import matrix from '@/content/approval-matrix.json';
import {
  ADVOCATE_COVERAGE_DEFINITIONS,
  getAdvocateDefinitionById,
  normalizeMappedLocationSlug,
} from '@/lib/advocate-mapping';
import { PRACTICE_SLUGS, type Locale, type PracticeSlug } from '@/lib/constants';
import type { DistrictSlug, EditorialStatus } from '@/lib/location-directory';
import { localizedPath } from '@/lib/utils';

export interface AdvocateCoverage {
  id?: string;
  advocateId: string;
  districtSlug: DistrictSlug;
  citySlugs: string[];
  practiceAreaSlugs: PracticeSlug[];
  approved: boolean;
  availabilityStatus: 'active' | 'pending' | 'paused';
}

export interface MatrixAdvocateRecord {
  id: string;
  slug?: string | null;
  role?: 'principal' | 'associate';
  placeholderName?: string;
  isPlaceholder?: boolean;
  approved: boolean;
  editorialStatus: EditorialStatus;
  enrolmentStatus: 'pending_verification' | 'verified' | 'withheld';
}

export interface AdvocateTeamMember {
  id: string;
  slug: string | null;
  name: string;
  role: string;
  designation: string;
  isPrincipal: boolean;
  approved: boolean;
  status: 'pending_verification' | 'approved' | 'published';
  enrolmentStatus: 'pending_verification' | 'verified' | 'withheld';
  isPlaceholder: boolean;
  placeholderNotice?: string;
  bio?: string;
  biographyParagraphs: string[];
  jurisdictionSummary: string;
  practiceFocusNote: string;
  photo?: string;
  languages?: string;
  enrolment?: string;
  qualifications?: string;
  districtIds: DistrictSlug[];
  citySlugs: string[];
  practiceAreas: PracticeSlug[];
  profileHref: string | null;
  seoTitle?: string;
  seoDescription?: string;
}

export interface VerifiedAdvocateCoverageProfile {
  advocateId: string;
  slug: string;
  name: string;
  designation: string;
  isPrincipal: boolean;
  qualifications?: string;
  enrolmentNumber: string;
  languages: string;
  profileHref: string;
  practiceAreas: PracticeSlug[];
  districtSlugs: DistrictSlug[];
  coveredRegionLabel: string;
}

export function getMatrixAdvocates(): MatrixAdvocateRecord[] {
  return matrix.advocates as MatrixAdvocateRecord[];
}

export function getAllCoverages(): AdvocateCoverage[] {
  return matrix.coverages as AdvocateCoverage[];
}

function resolveMemberStatus(record: MatrixAdvocateRecord): AdvocateTeamMember['status'] {
  if (record.editorialStatus === 'published' && record.approved) {
    return 'published';
  }
  if (record.editorialStatus === 'approved' || record.approved) {
    return 'approved';
  }
  return 'pending_verification';
}

function getApprovedDistrictSet(): Set<DistrictSlug> {
  return new Set(
    (
      matrix.districts as Array<{
        slug: DistrictSlug;
        approved: boolean;
        editorialStatus: EditorialStatus;
      }>
    )
      .filter((d) => d.approved && d.editorialStatus === 'published')
      .map((d) => d.slug)
  );
}

export function getTeamMembers(locale: Locale): AdvocateTeamMember[] {
  const siteContent = getContent(locale);
  const advocates = getMatrixAdvocates();
  const coverages = getAllCoverages();
  const approvedDistricts = getApprovedDistrictSet();

  return advocates.map((record) => {
    const def = getAdvocateDefinitionById(record.id);
    const activeCoverages = coverages.filter(
      (cov) =>
        cov.advocateId === record.id &&
        cov.approved &&
        cov.availabilityStatus === 'active' &&
        approvedDistricts.has(cov.districtSlug)
    );

    const practiceAreaSet = new Set<PracticeSlug>();
    const districtSet = new Set<DistrictSlug>();
    const citySet = new Set<string>();

    for (const cov of activeCoverages) {
      districtSet.add(cov.districtSlug);
      for (const area of cov.practiceAreaSlugs) {
        if ((PRACTICE_SLUGS as readonly string[]).includes(area)) {
          practiceAreaSet.add(area);
        }
      }
      for (const city of cov.citySlugs) {
        citySet.add(city);
      }
    }

    const isPublishedRealMember =
      record.approved &&
      record.editorialStatus === 'published' &&
      Boolean(record.slug) &&
      !record.isPlaceholder &&
      Boolean(def);

    if (isPublishedRealMember && def) {
      const slug = def.slug;
      const districtIds = Array.from(districtSet);
      const citySlugs = Array.from(citySet);
      return {
        id: record.id,
        slug,
        name: def.name[locale],
        role: def.designation[locale],
        designation: def.designation[locale],
        isPrincipal: def.isPrincipal,
        approved: record.approved,
        status: resolveMemberStatus(record),
        enrolmentStatus: record.enrolmentStatus,
        isPlaceholder: false,
        bio: def.biographyParagraphs[locale][0],
        biographyParagraphs: def.biographyParagraphs[locale],
        jurisdictionSummary: def.jurisdictionSummary[locale],
        practiceFocusNote: def.practiceFocusNote[locale],
        photo: siteContent.advocate.portraitSrc,
        languages: siteContent.advocate.languagesValue,
        enrolment: undefined,
        qualifications: def.qualifications,
        districtIds,
        citySlugs,
        practiceAreas: Array.from(practiceAreaSet),
        profileHref: localizedPath(locale, `advocates/${slug}`),
        seoTitle: def.seoTitle[locale],
        seoDescription: def.seoDescription[locale],
      };
    }

    return {
      id: record.id,
      slug: null,
      name: siteContent.advocate.organization,
      role: siteContent.advocate.designation,
      designation: siteContent.advocate.designation,
      isPrincipal: false,
      approved: false,
      status: 'pending_verification',
      enrolmentStatus: 'withheld',
      isPlaceholder: Boolean(record.isPlaceholder ?? false),
      biographyParagraphs: [],
      jurisdictionSummary: '',
      practiceFocusNote: '',
      districtIds: [],
      citySlugs: [],
      practiceAreas: [],
      profileHref: null,
    };
  });
}

export function getPublishedTeamMembers(locale: Locale): AdvocateTeamMember[] {
  return getTeamMembers(locale).filter(
    (member) =>
      !member.isPlaceholder &&
      member.status === 'published' &&
      member.approved &&
      Boolean(member.slug)
  );
}

export function getPlaceholderTeamMembers(locale: Locale): AdvocateTeamMember[] {
  return getTeamMembers(locale).filter((member) => member.isPlaceholder && !member.approved);
}

export function getAllTeamProfileMembers(locale: Locale): AdvocateTeamMember[] {
  return getTeamMembers(locale).filter((member) => Boolean(member.slug));
}

export function getTeamMemberBySlug(
  locale: Locale,
  slug: string
): AdvocateTeamMember | undefined {
  return getAllTeamProfileMembers(locale).find((member) => member.slug === slug);
}

export function getPublishedTeamMemberBySlug(
  locale: Locale,
  slug: string
): AdvocateTeamMember | undefined {
  return getPublishedTeamMembers(locale).find((member) => member.slug === slug);
}

export function getVerifiedAdvocatesForCoverage(params: {
  locale: Locale;
  districtSlug: DistrictSlug;
  practiceAreaSlug?: PracticeSlug;
  locationSlug?: string;
  citySlug?: string;
}): VerifiedAdvocateCoverageProfile[] {
  const { locale, districtSlug, practiceAreaSlug, locationSlug, citySlug } = params;
  const siteContent = getContent(locale);
  const publishedTeam = getPublishedTeamMembers(locale);
  const coverages = getAllCoverages();
  const rawLocation = locationSlug ?? citySlug;
  const normalizedLocation = rawLocation ? normalizeMappedLocationSlug(rawLocation) : null;

  const eligibleAdvocateIds = new Set(
    coverages
      .filter((cov) => {
        if (!cov.approved || cov.availabilityStatus !== 'active') return false;
        if (cov.districtSlug !== districtSlug) return false;
        if (normalizedLocation && !cov.citySlugs.includes(normalizedLocation)) return false;
        if (practiceAreaSlug && !cov.practiceAreaSlugs.includes(practiceAreaSlug)) return false;
        return true;
      })
      .map((cov) => cov.advocateId)
  );

  const profiles: VerifiedAdvocateCoverageProfile[] = [];
  for (const member of publishedTeam) {
    if (!eligibleAdvocateIds.has(member.id) || !member.slug || !member.profileHref) {
      continue;
    }
    const def = ADVOCATE_COVERAGE_DEFINITIONS.find((d) => d.advocateId === member.id);
    profiles.push({
      advocateId: member.id,
      slug: member.slug,
      name: member.name,
      designation: member.designation,
      isPrincipal: member.isPrincipal,
      qualifications: member.qualifications,
      enrolmentNumber: siteContent.advocate.enrolmentNumberValue,
      languages: member.languages ?? siteContent.advocate.languagesValue,
      profileHref: member.profileHref,
      practiceAreas: member.practiceAreas,
      districtSlugs: member.districtIds,
      coveredRegionLabel: def ? def.coveredRegionLabels[locale] : member.jurisdictionSummary,
    });
  }

  return profiles;
}
