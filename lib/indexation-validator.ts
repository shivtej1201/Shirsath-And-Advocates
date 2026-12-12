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
  | 'VERIFIED'
  | 'INDEXABLE'
  | 'WITHHELD';

export interface LocationCoverageApproval {
  district: DistrictSlug;
  location: string;
  editorialStatus?: EditorialStatus;
  verified: boolean;
  approvedForPublication: boolean;
  approvedForIndexing: boolean;
  approvedAt?: string | null;
  approvedBy?: string | null;
}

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
    return Boolean(
      advocate && !advocate.isPlaceholder && advocate.approved && advocate.editorialStatus === 'published'
    );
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
    return Boolean(
      adv && !adv.isPlaceholder && adv.approved && adv.editorialStatus === 'published'
    );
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
  verified: boolean;
  approved: boolean;
  approvedForPublication: boolean;
  approvedForIndexing: boolean;
  indexable: boolean;
  isIndexable: boolean;
  activeServiceClaim: boolean;
  indexationState: IndexationState;
  httpBehavior: RouteHttpBehavior;
  practiceAreas: PracticeSlug[];
  assignedAdvocateIds: string[];
  reasons: string[];
}

const DEVANAGARI_SCRIPT_REGEX = /[\u0900-\u097F]/;

/**
 * Validates that both English and Marathi copy fields for a city/taluka
 * `LocationDefinitionSeed` contain substantive, non-empty, bilingual content.
 */
export function isSubstantiveServiceLocationSeed(seed: LocationDefinitionSeed): {
  enValid: boolean;
  mrValid: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];

  const enBody = [
    seed.descriptionEn,
    seed.districtRelationshipEn,
    seed.planningContextEn,
    seed.serviceExplanationEn ?? '',
    ...(seed.faqsEn ?? []).flatMap((faq) => [faq.question, faq.answer]),
  ]
    .join(' ')
    .trim();
  const enWordCount = enBody.split(/\s+/).filter(Boolean).length;

  const enValid =
    seed.seoTitleEn.trim().length >= 15 &&
    seed.seoDescriptionEn.trim().length >= 60 &&
    seed.descriptionEn.trim().length >= 80 &&
    seed.districtRelationshipEn.trim().length >= 40 &&
    seed.planningContextEn.trim().length >= 40 &&
    enWordCount >= 60;

  if (!enValid) {
    reasons.push('thin_content_en');
  }

  const mrBody = [
    seed.descriptionMr,
    seed.districtRelationshipMr,
    seed.planningContextMr,
    seed.serviceExplanationMr ?? '',
    ...(seed.faqsMr ?? []).flatMap((faq) => [faq.question, faq.answer]),
  ]
    .join(' ')
    .trim();

  const mrHasDevanagari =
    DEVANAGARI_SCRIPT_REGEX.test(seed.seoTitleMr) &&
    DEVANAGARI_SCRIPT_REGEX.test(seed.seoDescriptionMr) &&
    DEVANAGARI_SCRIPT_REGEX.test(mrBody);

  const mrValid =
    mrHasDevanagari &&
    seed.seoTitleMr.trim().length >= 15 &&
    seed.seoDescriptionMr.trim().length >= 60 &&
    seed.descriptionMr.trim().length >= 80 &&
    seed.districtRelationshipMr.trim().length >= 40 &&
    seed.planningContextMr.trim().length >= 40 &&
    mrBody.length >= 150;

  if (!mrValid) {
    reasons.push('thin_content_mr');
  }

  return { enValid, mrValid, reasons };
}

/**
 * Ensures each city/taluka page has unique bilingual SEO metadata and
 * materially distinct local descriptions relative to all peer location seeds.
 */
export function isServiceLocationMateriallyDifferentiated(
  candidate: LocationDefinitionSeed,
  peers: LocationDefinitionSeed[]
): boolean {
  const candTitleEn = normalizeComparisonText(candidate.seoTitleEn);
  const candTitleMr = normalizeComparisonText(candidate.seoTitleMr);
  const candDescEn = normalizeComparisonText(candidate.seoDescriptionEn);
  const candDescMr = normalizeComparisonText(candidate.seoDescriptionMr);
  const candBodyEn = normalizeComparisonText(
    `${candidate.descriptionEn} ${candidate.districtRelationshipEn} ${candidate.planningContextEn}`
  );
  const candBodyMr = normalizeComparisonText(
    `${candidate.descriptionMr} ${candidate.districtRelationshipMr} ${candidate.planningContextMr}`
  );

  for (const peer of peers) {
    if (peer.slug === candidate.slug && peer.districtSlug === candidate.districtSlug) {
      continue;
    }
    if (
      normalizeComparisonText(peer.seoTitleEn) === candTitleEn ||
      normalizeComparisonText(peer.seoTitleMr) === candTitleMr ||
      normalizeComparisonText(peer.seoDescriptionEn) === candDescEn ||
      normalizeComparisonText(peer.seoDescriptionMr) === candDescMr ||
      normalizeComparisonText(
        `${peer.descriptionEn} ${peer.districtRelationshipEn} ${peer.planningContextEn}`
      ) === candBodyEn ||
      normalizeComparisonText(
        `${peer.descriptionMr} ${peer.districtRelationshipMr} ${peer.planningContextMr}`
      ) === candBodyMr
    ) {
      return false;
    }
  }
  return true;
}

/**
 * Single authoritative validator determining whether a planned city/taluka
 * `ServiceLocation` may advance through the 6-stage lifecycle
 * (`DRAFT -> PENDING_REVIEW -> APPROVED -> PUBLISHED -> VERIFIED -> INDEXABLE`),
 * enter `sitemap.xml`, or emit active `Service` / `LegalService` claims.
 */
export function evaluateServiceLocationIndexability(params: {
  seed: LocationDefinitionSeed;
  peerSeeds?: LocationDefinitionSeed[];
  districtRecord?: MatrixDistrictRecord;
  locationApproval?: LocationCoverageApproval;
  coverages: AdvocateCoverage[];
  advocatesById: Map<string, MatrixAdvocateRecord>;
}): ServiceLocationEvaluation {
  const {
    seed,
    peerSeeds = [],
    districtRecord,
    locationApproval,
    coverages,
    advocatesById,
  } = params;
  const reasons: string[] = [];

  if (!districtRecord || !districtRecord.talukas.includes(seed.slug)) {
    reasons.push(!districtRecord ? 'missing_district' : 'unknown_location');
    return {
      status: 'NOT_APPROVED',
      verified: false,
      approved: false,
      approvedForPublication: false,
      approvedForIndexing: false,
      indexable: false,
      isIndexable: false,
      activeServiceClaim: false,
      indexationState: 'DRAFT',
      httpBehavior: '404_NOT_FOUND',
      practiceAreas: [],
      assignedAdvocateIds: [],
      reasons,
    };
  }

  // Strictly gather only verified, approved, published, NON-PLACEHOLDER advocate coverages
  const verifiedPracticeAreas: PracticeSlug[] = [];
  const assignedAdvocateIdSet = new Set<string>();

  for (const areaSlug of PRACTICE_SLUGS) {
    const matched = coverages.filter((cov) => {
      if (!cov.approved || cov.availabilityStatus !== 'active') {
        return false;
      }
      if (cov.districtSlug !== districtRecord.slug || !cov.citySlugs.includes(seed.slug)) {
        return false;
      }
      if (!cov.practiceAreaSlugs.includes(areaSlug)) {
        return false;
      }
      const adv = advocatesById.get(cov.advocateId);
      return Boolean(
        adv && !adv.isPlaceholder && adv.approved && adv.editorialStatus === 'published'
      );
    });

    if (matched.length > 0) {
      verifiedPracticeAreas.push(areaSlug);
      for (const m of matched) {
        assignedAdvocateIdSet.add(m.advocateId);
      }
    }
  }

  const combinedCopy = [
    seed.seoTitleEn,
    seed.seoTitleMr,
    seed.seoDescriptionEn,
    seed.seoDescriptionMr,
    seed.descriptionEn,
    seed.descriptionMr,
    seed.districtRelationshipEn,
    seed.districtRelationshipMr,
    seed.planningContextEn,
    seed.planningContextMr,
    seed.serviceExplanationEn ?? '',
    seed.serviceExplanationMr ?? '',
    ...(seed.faqsEn ?? []).flatMap((f) => [f.question, f.answer]),
    ...(seed.faqsMr ?? []).flatMap((f) => [f.question, f.answer]),
    seed.verificationNoteEn,
    seed.verificationNoteMr,
  ].join(' ');

  const hasProhibitedText = PROHIBITED_SEO_PATTERNS.some((pattern) => pattern.test(combinedCopy));
  if (hasProhibitedText) {
    reasons.push('prohibited_claims');
  }

  const substantive = isSubstantiveServiceLocationSeed(seed);
  if (!substantive.enValid || !substantive.mrValid) {
    reasons.push('thin_content', ...substantive.reasons);
  }

  const differentiated =
    peerSeeds.length > 0 ? isServiceLocationMateriallyDifferentiated(seed, peerSeeds) : true;
  if (!differentiated) {
    reasons.push('duplicate_doorway_content');
  }

  let approvedForPublication = false;
  let verified = false;
  let approvedForIndexing = false;
  let indexationState: IndexationState = 'DRAFT';

  const contentHealthy = !hasProhibitedText && substantive.enValid && substantive.mrValid && differentiated;

  if (locationApproval) {
    const editorial =
      locationApproval.editorialStatus ??
      (locationApproval.approvedForPublication ? 'published' : 'pending_review');

    approvedForPublication = Boolean(locationApproval.approvedForPublication) && editorial === 'published';
    verified = Boolean(locationApproval.verified) && approvedForPublication;
    approvedForIndexing = Boolean(locationApproval.approvedForIndexing) && verified;

    if (!locationApproval.approvedForPublication && editorial === 'draft') {
      reasons.push('editorial_status_draft');
      indexationState = 'DRAFT';
    } else if (!locationApproval.approvedForPublication) {
      reasons.push(editorial === 'approved' ? 'editorial_status_approved' : 'not_approved_for_publication');
      indexationState = editorial === 'approved' ? 'APPROVED' : 'PENDING_REVIEW';
    } else if (editorial !== 'published') {
      reasons.push(`editorial_status_${editorial}`);
      indexationState = editorial === 'approved' ? 'APPROVED' : editorial === 'draft' ? 'DRAFT' : 'PENDING_REVIEW';
    } else if (!locationApproval.verified) {
      reasons.push('location_pending_verification');
      indexationState = 'PUBLISHED';
    } else if (!locationApproval.approvedForIndexing) {
      reasons.push('not_approved_for_indexing');
      indexationState = 'VERIFIED';
    } else if (!contentHealthy) {
      indexationState = 'VERIFIED';
    } else {
      indexationState = 'INDEXABLE';
    }
  } else {
    // Fallback governance when explicit LocationCoverageApproval is absent:
    // requires verified district approval + activeTaluka + verified non-placeholder advocate coverage.
    if (!districtRecord.approved) {
      reasons.push('district_not_approved');
    }
    if (districtRecord.editorialStatus !== 'published') {
      reasons.push(`editorial_status_${districtRecord.editorialStatus}`);
    }
    if (!districtRecord.activeTalukas.includes(seed.slug)) {
      reasons.push('location_pending_verification');
    }
    if (verifiedPracticeAreas.length === 0) {
      reasons.push('missing_verified_advocate_coverage');
    }

    approvedForPublication = districtRecord.approved && districtRecord.editorialStatus === 'published';
    verified =
      approvedForPublication &&
      districtRecord.activeTalukas.includes(seed.slug) &&
      verifiedPracticeAreas.length > 0;
    approvedForIndexing = verified;

    if (districtRecord.editorialStatus === 'draft') {
      indexationState = 'DRAFT';
    } else if (!districtRecord.approved || districtRecord.editorialStatus === 'pending_review') {
      indexationState = 'PENDING_REVIEW';
    } else if (districtRecord.editorialStatus === 'approved') {
      indexationState = 'APPROVED';
    } else if (!districtRecord.activeTalukas.includes(seed.slug) || verifiedPracticeAreas.length === 0) {
      indexationState = 'PUBLISHED';
    } else if (!contentHealthy) {
      indexationState = 'VERIFIED';
    } else {
      indexationState = 'INDEXABLE';
    }
  }

  const isIndexable = indexationState === 'INDEXABLE' && reasons.length === 0;
  const assignedAdvocateIds = Array.from(assignedAdvocateIdSet);

  return {
    status: verified ? 'VERIFIED' : 'PENDING_VERIFICATION',
    verified,
    approved: isIndexable,
    approvedForPublication,
    approvedForIndexing,
    indexable: isIndexable,
    isIndexable,
    activeServiceClaim: isIndexable && verified,
    indexationState,
    httpBehavior: isIndexable ? '200_INDEXABLE' : '200_NOINDEX',
    practiceAreas: verifiedPracticeAreas.length > 0 ? verifiedPracticeAreas : [...PRACTICE_SLUGS],
    assignedAdvocateIds,
    reasons,
  };
}

export interface ServiceApprovalRecord {
  service: PracticeSlug;
  editorialStatus: EditorialStatus;
  verified: boolean;
  approvedForPublication: boolean;
  approvedForIndexing: boolean;
  approvedDistricts: DistrictSlug[];
  approvedAt?: string | null;
  approvedBy?: string | null;
}

export interface ServiceLocationCombinationOverride {
  service: PracticeSlug;
  location: string;
  editorialStatus?: EditorialStatus;
  verified?: boolean;
  approvedForPublication?: boolean;
  approvedForIndexing?: boolean;
  reason?: string;
}

export interface ServiceLocationMatrixEvaluation {
  applicable: boolean;
  generated: boolean;
  published: boolean;
  verified: boolean;
  indexable: boolean;
  activeServiceClaim: boolean;
  indexationState: IndexationState;
  httpBehavior: RouteHttpBehavior;
  reasons: string[];
}

export interface FingerprintCheckInput {
  key: string;
  prose: string;
  fullText: string;
}

export interface FingerprintSimilarityResult {
  key: string;
  maxProseSimilarity: number;
  closestProsePeer: string | null;
  maxFullSimilarity: number;
  closestFullPeer: string | null;
  isUnique: boolean;
}

export function computeWordCount(text: string): number {
  const normalized = normalizeComparisonText(text);
  return normalized ? normalized.split(/\s+/).filter(Boolean).length : 0;
}

export function computeShingleSet(text: string, shingleSize = 4): Set<string> {
  const normalized = normalizeComparisonText(text);
  const words = normalized ? normalized.split(/\s+/).filter(Boolean) : [];
  const shingles = new Set<string>();
  if (words.length < shingleSize) {
    if (normalized) shingles.add(normalized);
    return shingles;
  }
  for (let i = 0; i <= words.length - shingleSize; i += 1) {
    shingles.add(words.slice(i, i + shingleSize).join(' '));
  }
  return shingles;
}

export function computeJaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) {
    return 0;
  }
  let intersection = 0;
  const [smaller, larger] = a.size <= b.size ? [a, b] : [b, a];
  for (const item of smaller) {
    if (larger.has(item)) {
      intersection += 1;
    }
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function internShingleDocs(texts: string[], shingleSize = 4): {
  docIds: Uint32Array[];
  docSizes: Uint32Array;
  postings: number[][];
} {
  const shingleToId = new Map<string, number>();
  const postings: number[][] = [];
  const docIds: Uint32Array[] = new Array(texts.length);
  const docSizes = new Uint32Array(texts.length);

  for (let docIdx = 0; docIdx < texts.length; docIdx += 1) {
    const shingleSet = computeShingleSet(texts[docIdx], shingleSize);
    const ids = new Uint32Array(shingleSet.size);
    let pos = 0;
    for (const s of shingleSet) {
      let id = shingleToId.get(s);
      if (id === undefined) {
        id = postings.length;
        shingleToId.set(s, id);
        postings.push([docIdx]);
      } else {
        postings[id].push(docIdx);
      }
      ids[pos] = id;
      pos += 1;
    }
    docIds[docIdx] = ids;
    docSizes[docIdx] = ids.length;
  }

  return { docIds, docSizes, postings };
}

function accumulateMaxPairwiseSimilarity(
  docIds: Uint32Array[],
  docSizes: Uint32Array,
  postings: number[][]
): { maxScores: Float64Array; bestPeers: Int32Array } {
  const n = docIds.length;
  const maxScores = new Float64Array(n);
  const bestPeers = new Int32Array(n).fill(-1);
  const inter = new Uint32Array(n);

  for (let i = 0; i < n; i += 1) {
    const sizeI = docSizes[i];
    if (sizeI === 0) continue;
    const ids = docIds[i];
    for (let k = 0; k < ids.length; k += 1) {
      const docs = postings[ids[k]];
      for (let p = 0; p < docs.length; p += 1) {
        const j = docs[p];
        if (j > i) {
          inter[j] += 1;
        }
      }
    }
    for (let j = i + 1; j < n; j += 1) {
      const shared = inter[j];
      if (shared === 0) continue;
      inter[j] = 0;
      const union = sizeI + docSizes[j] - shared;
      if (union === 0) continue;
      const sim = shared / union;
      if (sim > maxScores[i]) {
        maxScores[i] = sim;
        bestPeers[i] = j;
      }
      if (sim > maxScores[j]) {
        maxScores[j] = sim;
        bestPeers[j] = i;
      }
    }
  }

  return { maxScores, bestPeers };
}

/**
 * Evaluates 4-gram Jaccard content fingerprints across sibling Service × Location
 * candidates within a single locale so template reuse never degrades into doorway pages.
 * Uses an integer-interned inverted shingle index for exact O(pairs) computation.
 */
export function evaluateMatrixContentSimilarity(
  items: FingerprintCheckInput[],
  thresholds: { maxProseSimilarity: number; maxFullSimilarity: number }
): Map<string, FingerprintSimilarityResult> {
  const proseIndex = internShingleDocs(
    items.map((item) => item.prose),
    4
  );
  const fullIndex = internShingleDocs(
    items.map((item) => item.fullText),
    4
  );

  const proseSim = accumulateMaxPairwiseSimilarity(
    proseIndex.docIds,
    proseIndex.docSizes,
    proseIndex.postings
  );
  const fullSim = accumulateMaxPairwiseSimilarity(
    fullIndex.docIds,
    fullIndex.docSizes,
    fullIndex.postings
  );

  const results = new Map<string, FingerprintSimilarityResult>();
  for (let i = 0; i < items.length; i += 1) {
    const maxProse = proseSim.maxScores[i];
    const maxFull = fullSim.maxScores[i];
    const closestProseIdx = proseSim.bestPeers[i];
    const closestFullIdx = fullSim.bestPeers[i];

    const isUnique =
      maxProse <= thresholds.maxProseSimilarity && maxFull <= thresholds.maxFullSimilarity;

    results.set(items[i].key, {
      key: items[i].key,
      maxProseSimilarity: Number(maxProse.toFixed(4)),
      closestProsePeer: closestProseIdx >= 0 ? items[closestProseIdx].key : null,
      maxFullSimilarity: Number(maxFull.toFixed(4)),
      closestFullPeer: closestFullIdx >= 0 ? items[closestFullIdx].key : null,
      isUnique,
    });
  }

  return results;
}

/**
 * Phase 18 6-stage lifecycle evaluator for Service × Location pages:
 *   DRAFT -> PENDING_REVIEW -> APPROVED -> PUBLISHED -> VERIFIED -> INDEXABLE
 * Enforces approved service, parent location verification, centralized advocate coverage,
 * compliance patterns, substantive word count, and anti-doorway fingerprint uniqueness.
 */
export function evaluateServiceLocationMatrixIndexability(params: {
  serviceSlug: PracticeSlug;
  districtSlug: DistrictSlug;
  locationSlug: string;
  locale: Locale;
  isParentLocationIndexable: boolean;
  hasAdvocateCoverage: boolean;
  serviceApproval?: ServiceApprovalRecord;
  override?: ServiceLocationCombinationOverride;
  excluded?: boolean;
  exclusionReason?: string | null;
  proseText: string;
  fullText: string;
  fingerprintResult?: FingerprintSimilarityResult;
  minWords?: number;
}): ServiceLocationMatrixEvaluation {
  const {
    serviceSlug,
    districtSlug,
    locale,
    isParentLocationIndexable,
    hasAdvocateCoverage,
    serviceApproval,
    override,
    excluded = false,
    exclusionReason = null,
    proseText,
    fullText,
    fingerprintResult,
    minWords,
  } = params;

  const reasons: string[] = [];

  if (!PRACTICE_SLUGS.includes(serviceSlug)) {
    reasons.push('unknown_service');
    return {
      applicable: false,
      generated: false,
      published: false,
      verified: false,
      indexable: false,
      activeServiceClaim: false,
      indexationState: 'DRAFT',
      httpBehavior: '404_NOT_FOUND',
      reasons,
    };
  }

  if (excluded) {
    reasons.push(exclusionReason ? `excluded:${exclusionReason}` : 'excluded_combination');
    return {
      applicable: false,
      generated: false,
      published: false,
      verified: false,
      indexable: false,
      activeServiceClaim: false,
      indexationState: 'DRAFT',
      httpBehavior: '404_NOT_FOUND',
      reasons,
    };
  }

  const editorial: EditorialStatus =
    override?.editorialStatus ?? serviceApproval?.editorialStatus ?? 'draft';
  const approvedForPublication =
    override?.approvedForPublication ?? serviceApproval?.approvedForPublication ?? false;
  const approvedDistrict = serviceApproval
    ? serviceApproval.approvedDistricts.includes(districtSlug)
    : false;
  const explicitlyVerified = override?.verified ?? serviceApproval?.verified ?? false;
  const explicitlyApprovedForIndexing =
    override?.approvedForIndexing ?? serviceApproval?.approvedForIndexing ?? false;

  if (!isParentLocationIndexable) {
    reasons.push('parent_location_not_indexable');
  }
  if (!hasAdvocateCoverage) {
    reasons.push('missing_verified_advocate_coverage');
  }
  if (!serviceApproval || !approvedDistrict) {
    reasons.push('service_district_not_approved');
  }
  if (override?.reason) {
    reasons.push(override.reason);
  }

  const hasProhibited = PROHIBITED_SEO_PATTERNS.some((pattern) => pattern.test(fullText));
  if (hasProhibited) {
    reasons.push('prohibited_claims');
  }

  const wordThreshold = minWords ?? (locale === 'mr' ? 180 : 220);
  const wordCount = computeWordCount(proseText);
  if (wordCount < wordThreshold) {
    reasons.push('thin_content');
  }

  if (fingerprintResult && !fingerprintResult.isUnique) {
    reasons.push('duplicate_doorway_fingerprint');
  }

  let indexationState: IndexationState = 'DRAFT';
  if (editorial === 'draft') {
    reasons.push('editorial_status_draft');
    indexationState = 'DRAFT';
  } else if (editorial === 'pending_review') {
    reasons.push('editorial_status_pending_review');
    indexationState = 'PENDING_REVIEW';
  } else if (editorial === 'approved' || !approvedForPublication) {
    reasons.push('not_approved_for_publication');
    indexationState = 'APPROVED';
  } else if (!explicitlyVerified || !isParentLocationIndexable || !hasAdvocateCoverage || !approvedDistrict) {
    reasons.push('pending_verification');
    indexationState = 'PUBLISHED';
  } else if (!explicitlyApprovedForIndexing || reasons.length > 0) {
    if (!explicitlyApprovedForIndexing) {
      reasons.push('not_approved_for_indexing');
    }
    indexationState = 'VERIFIED';
  } else {
    indexationState = 'INDEXABLE';
  }

  const uniqueReasons = Array.from(new Set(reasons));
  const withheld = Boolean(override?.reason?.includes('withheld')) && !explicitlyApprovedForIndexing;
  const published = !withheld && editorial === 'published' && approvedForPublication;
  const verified =
    published &&
    explicitlyVerified &&
    isParentLocationIndexable &&
    hasAdvocateCoverage &&
    approvedDistrict;
  const indexable = indexationState === 'INDEXABLE' && uniqueReasons.length === 0;

  return {
    applicable: true,
    generated: true,
    published,
    verified,
    indexable,
    activeServiceClaim: indexable && verified,
    indexationState: withheld ? 'WITHHELD' : indexationState,
    httpBehavior: withheld ? '404_NOT_FOUND' : indexable ? '200_INDEXABLE' : '200_NOINDEX',
    reasons: uniqueReasons,
  };
}

export interface LegalTopicEvaluation {
  applicable: boolean;
  generated: boolean;
  published: boolean;
  verified: boolean;
  indexable: boolean;
  indexationState: IndexationState;
  httpBehavior: RouteHttpBehavior;
  reasons: string[];
}

export function evaluateLegalTopicIndexability(params: {
  topicSlug: string;
  practiceSlug: PracticeSlug;
  hasPracticeScope: boolean;
  withheldReason?: string | null;
  editorialStatus: EditorialStatus;
  verified: boolean;
  approvedForPublication: boolean;
  approvedForIndexing: boolean;
  hasEnContent: boolean;
  hasMrContent: boolean;
  enProse: string;
  mrProse: string;
  fingerprintResult?: FingerprintSimilarityResult;
}): LegalTopicEvaluation {
  const {
    practiceSlug,
    hasPracticeScope,
    withheldReason,
    editorialStatus,
    verified,
    approvedForPublication,
    approvedForIndexing,
    hasEnContent,
    hasMrContent,
    enProse,
    mrProse,
    fingerprintResult,
  } = params;

  const reasons: string[] = [];

  if (!PRACTICE_SLUGS.includes(practiceSlug) || !hasPracticeScope) {
    reasons.push('unsupported_practice_scope');
  }
  if (withheldReason) {
    reasons.push(withheldReason);
    return {
      applicable: false,
      generated: false,
      published: false,
      verified: false,
      indexable: false,
      indexationState: 'WITHHELD',
      httpBehavior: '404_NOT_FOUND',
      reasons,
    };
  }
  if (!hasEnContent || !hasMrContent) {
    reasons.push('missing_bilingual_parity');
  }
  if (
    PROHIBITED_SEO_PATTERNS.some((p) => p.test(enProse)) ||
    PROHIBITED_SEO_PATTERNS.some((p) => p.test(mrProse))
  ) {
    reasons.push('prohibited_claims');
  }
  if (computeWordCount(enProse) < 180 || computeWordCount(mrProse) < 140) {
    reasons.push('thin_content');
  }
  if (fingerprintResult && !fingerprintResult.isUnique) {
    reasons.push('duplicate_doorway_fingerprint');
  }

  let indexationState: IndexationState = 'DRAFT';
  if (editorialStatus === 'draft') {
    reasons.push('editorial_status_draft');
    indexationState = 'DRAFT';
  } else if (editorialStatus === 'pending_review') {
    reasons.push('editorial_status_pending_review');
    indexationState = 'PENDING_REVIEW';
  } else if (editorialStatus === 'approved' || !approvedForPublication) {
    reasons.push('not_approved_for_publication');
    indexationState = 'APPROVED';
  } else if (!verified) {
    reasons.push('pending_verification');
    indexationState = 'PUBLISHED';
  } else if (!approvedForIndexing || reasons.length > 0) {
    if (!approvedForIndexing) reasons.push('not_approved_for_indexing');
    indexationState = 'VERIFIED';
  } else {
    indexationState = 'INDEXABLE';
  }

  const uniqueReasons = Array.from(new Set(reasons));
  const published = editorialStatus === 'published' && approvedForPublication;
  const isVerified = published && verified;
  const indexable = indexationState === 'INDEXABLE' && uniqueReasons.length === 0;

  return {
    applicable: true,
    generated: true,
    published,
    verified: isVerified,
    indexable,
    indexationState,
    httpBehavior: indexable ? '200_INDEXABLE' : '200_NOINDEX',
    reasons: uniqueReasons,
  };
}
