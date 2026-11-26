import matrix from '@/content/approval-matrix.json';
import { getContent } from '@/content';
import type { Locale, PracticeSlug } from '@/lib/constants';
import { isApprovedPublished, type DistrictSlug, type EditorialStatus } from '@/lib/location-directory';
import { localizedPath } from '@/lib/utils';

export interface AdvocateCoverage {
  advocateId: string;
  districtSlug: DistrictSlug;
  citySlugs: string[];
  practiceAreaSlugs: PracticeSlug[];
  availabilityStatus: 'active' | 'inactive';
  approved: boolean;
}

export interface MatrixAdvocateRecord {
  id: string;
  editorialStatus: EditorialStatus;
  approved: boolean;
  enrolmentStatus: 'pending_verification' | 'verified';
}

export interface VerifiedAdvocateCoverageProfile {
  advocateId: string;
  name: string;
  designation: string;
  chamber: string;
  location: string;
  languagesValue: string;
  enrolmentValue: string;
  portraitSrc: string;
  portraitAlt: string;
  profileHref: string;
  practiceAreaSlugs: PracticeSlug[];
  districtSlug: DistrictSlug;
  citySlugs: string[];
}

export function getMatrixAdvocates(): MatrixAdvocateRecord[] {
  return matrix.advocates as MatrixAdvocateRecord[];
}

export function getAllCoverages(): AdvocateCoverage[] {
  return matrix.coverages as AdvocateCoverage[];
}

export function getVerifiedAdvocatesForCoverage(params: {
  locale: Locale;
  districtSlug: DistrictSlug;
  citySlug?: string;
  practiceAreaSlug?: PracticeSlug;
}): VerifiedAdvocateCoverageProfile[] {
  const { locale, districtSlug, citySlug, practiceAreaSlug } = params;
  const siteContent = getContent(locale);
  const advocatesById = new Map(getMatrixAdvocates().map((item) => [item.id, item]));

  const matchingCoverages = getAllCoverages().filter((cov) => {
    if (!cov.approved || cov.availabilityStatus !== 'active') {
      return false;
    }
    if (cov.districtSlug !== districtSlug) {
      return false;
    }
    if (citySlug && !cov.citySlugs.includes(citySlug)) {
      return false;
    }
    if (practiceAreaSlug && !cov.practiceAreaSlugs.includes(practiceAreaSlug)) {
      return false;
    }
    const advRecord = advocatesById.get(cov.advocateId);
    return Boolean(advRecord && isApprovedPublished(advRecord.editorialStatus, advRecord.approved));
  });

  // Currently single verified Principal Advocate record backed by content/{locale}.ts
  return matchingCoverages
    .filter((cov) => cov.advocateId === 'adv-chandan-shirsath')
    .map((cov) => ({
      advocateId: cov.advocateId,
      name: siteContent.advocate.name,
      designation: siteContent.advocate.designation,
      chamber: siteContent.advocate.chamber,
      location: siteContent.advocate.location,
      languagesValue: siteContent.advocate.languagesValue,
      enrolmentValue: siteContent.advocate.enrolmentNumberValue,
      portraitSrc: siteContent.advocate.portraitSrc,
      portraitAlt: siteContent.advocate.portraitAlt,
      profileHref: localizedPath(locale, 'advocate'),
      practiceAreaSlugs: cov.practiceAreaSlugs,
      districtSlug: cov.districtSlug,
      citySlugs: cov.citySlugs,
    }));
}
