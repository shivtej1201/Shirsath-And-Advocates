import { PRACTICE_SLUGS, type Locale, type PracticeSlug } from '@/lib/constants';
import type { LocationDefinitionSeed } from '@/content/locations/service-locations';
import type { PracticeLocationCopy } from '@/content/practice-location/en';
import type {
  DistrictSlug,
  EditorialStatus,
  MatrixDistrictRecord,
} from '@/lib/location-directory';
import type { AdvocateCoverage, MatrixAdvocateRecord } from '@/lib/advocate-directory';

export type IndexationState =
  | 'DRAFT'
  | 'PENDING_REVIEW'
  | 'APPROVED'
  | 'PUBLISHED'
  | 'INDEXABLE';

export type RouteHttpBehavior = '200_INDEXABLE' | '200_NOINDEX' | '404_NOT_FOUND';

export type ServiceLocationStatus = 'VERIFIED' | 'PENDING_VERIFICATION' | 'NOT_APPROVED';

export interface PracticeLocationMatrixEntry {
  slug: string;
  practiceAreaSlug: PracticeSlug;
  districtSlug: DistrictSlug;
  locationSlug: string;
  phase: number;
  editorialStatus: EditorialStatus;
  approved: boolean;
}

export interface IndexationEvaluation {
  state: IndexationState;
  indexable: boolean;
  httpBehavior: RouteHttpBehavior;
  availableLocales: Locale[];
  reasons: string[];
}

export const PROHIBITED_SEO_PATTERNS: RegExp[] = [
  /\bbest\b/i,
  /\btop\b/i,
  /\bno\.?\s*1\b/i,
  /\bleading\b/i,
  /\bcheapest\b/i,
  /\baffordable\b/i,
  /\btrusted\b/i,
  /\bguaranteed\b/i,
  /\bwinning\b/i,
  /\bsuccess\s+rate\b/i,
  /\bresults\b/i,
  /\bfree\s+(consultation|legal\s+advice|case\s+evaluation)\b/i,
  /\b(book\s+now|get\s+started|call\s+now|hire\s+us)\b/i,
];

function normalizeComparisonText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, ' ').trim();
}

export function containsProhibitedClaims(copy: PracticeLocationCopy): boolean {
  const combined = [
    copy.eyebrow,
    copy.h1,
    copy.subtitle,
    ...copy.introParagraphs,
    ...copy.workItems,
    copy.forumParagraph,
    ...copy.recordsItems,
    copy.locationContextParagraph,
    copy.officeRelationNote,
    copy.seoTitle,
    copy.seoDescription,
  ].join(' ');

  return PROHIBITED_SEO_PATTERNS.some((pattern) => pattern.test(combined));
}

export function isSubstantiveLocationCopy(
  copy: PracticeLocationCopy | null | undefined,
  locale: Locale
): boolean {
  if (!copy) {
    return false;
  }
  if (
    !copy.h1.trim() ||
    !copy.subtitle.trim() ||
    !copy.seoTitle.trim() ||
    copy.seoDescription.trim().length < 40
  ) {
    return false;
  }
  if (copy.introParagraphs.length < 2 || copy.workItems.length < 3 || copy.recordsItems.length < 2) {
    return false;
  }
  if (copy.forumParagraph.trim().length < 40 || copy.locationContextParagraph.trim().length < 30) {
    return false;
  }

  const bodyText = [
    ...copy.introParagraphs,
    ...copy.workItems,
    copy.forumParagraph,
    ...copy.recordsItems,
    copy.locationContextParagraph,
  ].join(' ');

  if (locale === 'en') {
    const words = bodyText.trim().split(/\s+/).filter(Boolean);
    return words.length >= 60;
  }
  return bodyText.trim().length >= 150;
}

/**
 * Prevents mass-generated doorway pages by ensuring title, H1, description,
 * introductory narrative, and judicial context are materially differentiated from peer pages.
 */
export function isMateriallyDifferentiated(
  candidate: PracticeLocationCopy,
  peers: PracticeLocationCopy[]
): boolean {
  const candidateTitle = normalizeComparisonText(candidate.seoTitle);
  const candidateH1 = normalizeComparisonText(candidate.h1);
  const candidateDesc = normalizeComparisonText(candidate.seoDescription);
  const candidateIntro = normalizeComparisonText(candidate.introParagraphs.join(' '));
  const candidateForum = normalizeComparisonText(candidate.forumParagraph);

  for (const peer of peers) {
    if (peer.slug === candidate.slug) {
      continue;
    }
    if (
      normalizeComparisonText(peer.seoTitle) === candidateTitle ||
      normalizeComparisonText(peer.h1) === candidateH1 ||
      normalizeComparisonText(peer.seoDescription) === candidateDesc ||
      normalizeComparisonText(peer.introParagraphs.join(' ')) === candidateIntro ||
      normalizeComparisonText(peer.forumParagraph) === candidateForum
    ) {
      return false;
    }
  }
  return true;
}

export function hasVerifiedCoverageForLocation(params: {
  districtRecord?: MatrixDistrictRecord;
  locationSlug: string;
  practiceAreaSlug: PracticeSlug;
  coverages: AdvocateCoverage[];
  advocatesById: Map<string, MatrixAdvocateRecord>;
}): { valid: boolean; reasons: string[] } {
  const { districtRecord, locationSlug, practiceAreaSlug, coverages, advocatesById } = params;
  const reasons: string[] = [];

  if (!districtRecord) {
    reasons.push('missing_district');
    return { valid: false, reasons };
  }

  if (!districtRecord.talukas.includes(locationSlug)) {
    reasons.push('unknown_location');
  }

  if (!districtRecord.activeTalukas.includes(locationSlug)) {
    reasons.push('inactive_location');
  }

  if (!districtRecord.approved || districtRecord.editorialStatus !== 'published') {
    reasons.push('district_not_published');
  }

  if (!(PRACTICE_SLUGS as readonly string[]).includes(practiceAreaSlug)) {
    reasons.push('invalid_practice_area');
  }

  const matched = coverages.filter((cov) => {
    if (!cov.approved || cov.availabilityStatus !== 'active') {
      return false;
    }
    if (cov.districtSlug !== districtRecord.slug) {
      return false;
    }
    if (!cov.citySlugs.includes(locationSlug)) {
      return false;
    }
    if (!cov.practiceAreaSlugs.includes(practiceAreaSlug)) {
      return false;
    }
    const advocate = advocatesById.get(cov.advocateId);
    return Boolean(advocate && advocate.approved && advocate.editorialStatus === 'published');
  });

  if (matched.length === 0) {
    reasons.push('missing_verified_advocate_coverage');
  }

  return { valid: reasons.length === 0, reasons };
}

export function evaluateDistrictIndexability(params: {
  district: MatrixDistrictRecord;
  coverages: AdvocateCoverage[];
  advocatesById: Map<string, MatrixAdvocateRecord>;
}): { indexable: boolean; state: IndexationState; reasons: string[] } {
  const { district, coverages, advocatesById } = params;
  const reasons: string[] = [];

  const hasActiveCoverage = coverages.some((cov) => {
    if (!cov.approved || cov.availabilityStatus !== 'active') {
      return false;
    }
    if (cov.districtSlug !== district.slug) {
      return false;
    }
    const adv = advocatesById.get(cov.advocateId);
    return Boolean(adv && adv.approved && adv.editorialStatus === 'published');
  });

  if (!hasActiveCoverage) {
    reasons.push('missing_verified_advocate_coverage');
  }
  if (district.activeTalukas.length === 0) {
    reasons.push('no_active_locations');
  }
  if (!district.approved) {
    reasons.push('district_not_approved');
  }
  if (district.editorialStatus !== 'published') {
    reasons.push(`editorial_status_${district.editorialStatus}`);
  }

  let state: IndexationState = 'DRAFT';
  if (district.editorialStatus === 'pending_review') {
    state = 'PENDING_REVIEW';
  } else if (district.editorialStatus === 'approved') {
    state = 'APPROVED';
  } else if (district.editorialStatus === 'published') {
    state =
      district.approved && hasActiveCoverage && district.activeTalukas.length > 0
        ? 'INDEXABLE'
        : 'PUBLISHED';
  }

  return {
    indexable: state === 'INDEXABLE',
    state,
    reasons,
  };
}

export function evaluatePracticeLocationIndexability(params: {
  record: PracticeLocationMatrixEntry;
  districtRecord?: MatrixDistrictRecord;
  coverages: AdvocateCoverage[];
  advocatesById: Map<string, MatrixAdvocateRecord>;
  enCopy?: PracticeLocationCopy | null;
  mrCopy?: PracticeLocationCopy | null;
  peerEnCopies?: PracticeLocationCopy[];
  peerMrCopies?: PracticeLocationCopy[];
}): IndexationEvaluation {
  const {
    record,
    districtRecord,
    coverages,
    advocatesById,
    enCopy,
    mrCopy,
    peerEnCopies = [],
    peerMrCopies = [],
  } = params;

  const reasons: string[] = [];
  const coverageCheck = hasVerifiedCoverageForLocation({
    districtRecord,
    locationSlug: record.locationSlug,
    practiceAreaSlug: record.practiceAreaSlug,
    coverages,
    advocatesById,
  });
  reasons.push(...coverageCheck.reasons);

  const enValid = isSubstantiveLocationCopy(enCopy, 'en');
  const mrValid = isSubstantiveLocationCopy(mrCopy, 'mr');
  if (!enValid || !mrValid) {
    reasons.push('thin_content');
  }

  if (enCopy && containsProhibitedClaims(enCopy)) {
    reasons.push('prohibited_claims');
  }
  if (mrCopy && containsProhibitedClaims(mrCopy)) {
    reasons.push('prohibited_claims');
  }

  if (enCopy && !isMateriallyDifferentiated(enCopy, peerEnCopies)) {
    reasons.push('duplicate_doorway_content');
  }
  if (mrCopy && !isMateriallyDifferentiated(mrCopy, peerMrCopies)) {
    reasons.push('duplicate_doorway_content');
  }

  if (!record.approved) {
    reasons.push('content_not_approved');
  }
  if (record.editorialStatus !== 'published') {
    reasons.push(`editorial_status_${record.editorialStatus}`);
  }

  const availableLocales: Locale[] = [];
  if (enCopy) {
    availableLocales.push('en');
  }
  if (mrCopy) {
    availableLocales.push('mr');
  }
  if (availableLocales.length === 0) {
    availableLocales.push('en', 'mr');
  }

  const allGatesPass =
    coverageCheck.valid &&
    record.approved &&
    record.editorialStatus === 'published' &&
    enValid &&
    mrValid &&
    reasons.length === 0;

  let state: IndexationState = 'DRAFT';
  if (allGatesPass) {
    state = 'INDEXABLE';
  } else if (record.editorialStatus === 'published') {
    state = 'PUBLISHED';
  } else if (record.editorialStatus === 'approved' || record.approved) {
    state = 'APPROVED';
  } else if (record.editorialStatus === 'pending_review') {
    state = 'PENDING_REVIEW';
  }

  let httpBehavior: RouteHttpBehavior = '200_NOINDEX';
  if (state === 'INDEXABLE') {
    httpBehavior = '200_INDEXABLE';
  } else if (
    state === 'DRAFT' ||
    !districtRecord ||
    !districtRecord.talukas.includes(record.locationSlug)
  ) {
    httpBehavior = '404_NOT_FOUND';
  }

  return {
    state,
    indexable: state === 'INDEXABLE',
    httpBehavior,
    availableLocales,
    reasons,
  };
}

export interface ServiceLocationEvaluation {
  status: ServiceLocationStatus;
  approved: boolean;
  indexable: boolean;
  activeServiceClaim: boolean;
  indexationState: IndexationState;
  httpBehavior: RouteHttpBehavior;
  practiceAreas: PracticeSlug[];
  reasons: string[];
}

/**
 * Single authoritative validator determining whether a planned city/taluka
 * `ServiceLocation` may be verified, indexed, included in sitemap, or emit
 * active `LegalService` / `areaServed` claims.
 */
export function evaluateServiceLocationIndexability(params: {
  seed: LocationDefinitionSeed;
  districtRecord?: MatrixDistrictRecord;
  coverages: AdvocateCoverage[];
  advocatesById: Map<string, MatrixAdvocateRecord>;
}): ServiceLocationEvaluation {
  const { seed, districtRecord, coverages, advocatesById } = params;
  const reasons: string[] = [];

  if (!districtRecord) {
    reasons.push('missing_district');
    return {
      status: 'NOT_APPROVED',
      approved: false,
      indexable: false,
      activeServiceClaim: false,
      indexationState: 'DRAFT',
      httpBehavior: '404_NOT_FOUND',
      practiceAreas: [],
      reasons,
    };
  }

  if (!districtRecord.talukas.includes(seed.slug)) {
    reasons.push('unknown_location');
  }
  if (!districtRecord.approved) {
    reasons.push('district_not_approved');
  }
  if (districtRecord.editorialStatus !== 'published') {
    reasons.push(`editorial_status_${districtRecord.editorialStatus}`);
  }
  if (!districtRecord.activeTalukas.includes(seed.slug)) {
    reasons.push('location_pending_verification');
  }

  const verifiedPracticeAreas: PracticeSlug[] = [];
  for (const areaSlug of PRACTICE_SLUGS) {
    const check = hasVerifiedCoverageForLocation({
      districtRecord,
      locationSlug: seed.slug,
      practiceAreaSlug: areaSlug,
      coverages,
      advocatesById,
    });
    if (check.valid) {
      verifiedPracticeAreas.push(areaSlug);
    }
  }

  if (verifiedPracticeAreas.length === 0) {
    reasons.push('missing_verified_advocate_coverage');
  }

  const combinedCopy = [
    seed.seoTitleEn,
    seed.seoTitleMr,
    seed.seoDescriptionEn,
    seed.seoDescriptionMr,
    seed.descriptionEn,
    seed.descriptionMr,
    seed.districtRelationshipEn,
    seed.planningContextEn,
    seed.verificationNoteEn,
  ].join(' ');
  const hasProhibitedText = PROHIBITED_SEO_PATTERNS.some((pattern) => pattern.test(combinedCopy));
  if (hasProhibitedText) {
    reasons.push('prohibited_claims');
  }

  const hasSubstantiveCopy =
    seed.seoTitleEn.trim().length > 10 &&
    seed.seoTitleMr.trim().length > 10 &&
    seed.seoDescriptionEn.trim().length >= 40 &&
    seed.seoDescriptionMr.trim().length >= 40 &&
    seed.descriptionEn.trim().length >= 80 &&
    seed.descriptionMr.trim().length >= 80;
  if (!hasSubstantiveCopy) {
    reasons.push('thin_content');
  }

  const verified = reasons.length === 0;
  const approved =
    verified &&
    districtRecord.approved &&
    districtRecord.editorialStatus === 'published' &&
    districtRecord.activeTalukas.includes(seed.slug);

  const indexationState: IndexationState = verified
    ? 'INDEXABLE'
    : districtRecord.editorialStatus === 'draft'
      ? 'DRAFT'
      : 'PENDING_REVIEW';

  return {
    status: verified ? 'VERIFIED' : 'PENDING_VERIFICATION',
    approved,
    indexable: verified && approved,
    activeServiceClaim: verified && approved,
    indexationState,
    httpBehavior: verified ? '200_INDEXABLE' : '200_NOINDEX',
    practiceAreas: verified ? verifiedPracticeAreas : [...PRACTICE_SLUGS],
    reasons,
  };
}
