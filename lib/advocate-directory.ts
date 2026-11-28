import matrix from '@/content/approval-matrix.json';
import { getContent } from '@/content';
import { SITE_CONFIG, type Locale, type PracticeSlug } from '@/lib/constants';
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
  slug?: string | null;
  placeholderName?: string;
  isPlaceholder?: boolean;
  role?: string;
  isPrincipal?: boolean;
  editorialStatus: EditorialStatus;
  approved: boolean;
  enrolmentStatus: 'pending_verification' | 'verified';
}

export interface AdvocateTeamMember {
  id: string;
  slug: string | null;
  name: string;
  role: string;
  qualifications?: string[];
  enrolment?: string;
  practiceAreas?: string[];
  districtIds?: string[];
  bio?: string;
  photo?: string;
  languages?: string;
  profileHref: string | null;
  status: 'pending_verification' | 'approved' | 'published';
  approved: boolean;
  enrolmentStatus: 'pending_verification' | 'verified';
  isPrincipal?: boolean;
  isPlaceholder: boolean;
  placeholderNotice?: string;
}

export interface VerifiedAdvocateCoverageProfile {
  advocateId: string;
  slug: string;
  name: string;
  designation: string;
  organization: string;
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

function resolveMemberStatus(record: MatrixAdvocateRecord): AdvocateTeamMember['status'] {
  if (record.approved && record.editorialStatus === 'published') {
    return 'published';
  }
  if (record.approved || record.editorialStatus === 'approved') {
    return 'approved';
  }
  return 'pending_verification';
}

const PLACEHOLDER_NAMES_MR: Record<string, string> = {
  John: 'जॉन (John)',
  Sunny: 'सनी (Sunny)',
  Shiva: 'शिवा (Shiva)',
  Modi: 'मोदी (Modi)',
};

/**
 * Returns the full 4–5 advocate team model configured in `approval-matrix.json`.
 * Pending positions expose only explicit development placeholder names and remain
 * strictly unverified without fabricated credentials, biographies, or photos.
 */
export function getTeamMembers(locale: Locale): AdvocateTeamMember[] {
  const siteContent = getContent(locale);
  const coverages = getAllCoverages();
  const isMr = locale === 'mr';

  return getMatrixAdvocates().map((record, index) => {
    const status = resolveMemberStatus(record);
    const activeCoverages = coverages.filter(
      (cov) =>
        cov.advocateId === record.id &&
        cov.approved &&
        cov.availabilityStatus === 'active'
    );
    const coveredPracticeSlugs = Array.from(
      new Set(activeCoverages.flatMap((cov) => cov.practiceAreaSlugs))
    );
    const coveredPracticeTitles = coveredPracticeSlugs
      .map((slug) => siteContent.practice.areas.find((a) => a.slug === slug)?.title)
      .filter((t): t is string => Boolean(t));
    const districtIds = Array.from(new Set(activeCoverages.map((cov) => cov.districtSlug)));

    if (
      record.id === 'adv-chandan-shirsath' &&
      status === 'published' &&
      record.slug &&
      !record.isPlaceholder
    ) {
      return {
        id: record.id,
        slug: record.slug,
        name: siteContent.advocate.name,
        role: siteContent.advocate.designation,
        qualifications: undefined,
        enrolment:
          record.enrolmentStatus === 'verified' ? siteContent.advocate.enrolmentNumberValue : undefined,
        practiceAreas: coveredPracticeTitles,
        districtIds,
        bio: siteContent.advocate.biographyParagraphs.join(' '),
        photo: siteContent.advocate.portraitSrc,
        languages: siteContent.advocate.languagesValue,
        profileHref: localizedPath(locale, `advocates/${record.slug}`),
        status,
        approved: record.approved,
        enrolmentStatus: record.enrolmentStatus,
        isPrincipal: Boolean(record.isPrincipal),
        isPlaceholder: false,
      };
    }

    const localizedRole =
      record.role === 'Additional Advocate'
        ? isMr
          ? 'सहयोगी / अतिरिक्त अधिवक्ता'
          : 'Additional Advocate'
        : isMr
          ? 'सहयोगी अधिवक्ता'
          : 'Associate Advocate';

    const basePlaceholderName = record.placeholderName?.trim();
    const resolvedName = basePlaceholderName
      ? isMr
        ? PLACEHOLDER_NAMES_MR[basePlaceholderName] ?? basePlaceholderName
        : basePlaceholderName
      : isMr
        ? `${localizedRole} (पद ${index + 1} — पडताळणी प्रलंबित)`
        : `${localizedRole} (Position ${index + 1} — Pending Verification)`;

    const placeholderSlug = record.slug ?? null;

    return {
      id: record.id,
      slug: placeholderSlug,
      name: resolvedName,
      role: localizedRole,
      qualifications: undefined,
      enrolment: undefined,
      practiceAreas: [],
      districtIds: [],
      bio: undefined,
      photo: undefined,
      profileHref: placeholderSlug ? localizedPath(locale, `advocates/${placeholderSlug}`) : null,
      status: 'pending_verification',
      approved: false,
      enrolmentStatus: 'pending_verification',
      isPrincipal: false,
      isPlaceholder: Boolean(record.isPlaceholder ?? true),
      placeholderNotice: isMr
        ? 'विकास प्लेसहोल्डर — पडताळणी प्रलंबित'
        : 'Development Placeholder — Pending Verification',
    };
  });
}

/**
 * Returns strictly verified, approved, and published advocate profiles eligible for
 * individual public profile indexation, sitemap inclusion, and Person JSON-LD nodes.
 * Dummy placeholders (`isPlaceholder: true`) are strictly excluded.
 */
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
  return getTeamMembers(locale).filter(
    (member) => member.isPlaceholder && !member.approved && Boolean(member.slug)
  );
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

  const profiles: VerifiedAdvocateCoverageProfile[] = [];
  for (const cov of matchingCoverages) {
    const advRecord = advocatesById.get(cov.advocateId);
    if (!advRecord?.slug) {
      continue;
    }
    profiles.push({
      advocateId: cov.advocateId,
      slug: advRecord.slug,
      name: siteContent.advocate.name,
      designation: siteContent.advocate.designation,
      organization: locale === 'mr' ? SITE_CONFIG.siteNameMr : SITE_CONFIG.siteName,
      location: siteContent.advocate.jurisdictionSummary,
      languagesValue: siteContent.advocate.languagesValue,
      enrolmentValue: siteContent.advocate.enrolmentNumberValue,
      portraitSrc: siteContent.advocate.portraitSrc,
      portraitAlt: siteContent.advocate.portraitAlt,
      profileHref: localizedPath(locale, `advocates/${advRecord.slug}`),
      practiceAreaSlugs: cov.practiceAreaSlugs,
      districtSlug: cov.districtSlug,
      citySlugs: cov.citySlugs,
    });
  }

  return profiles;
}
