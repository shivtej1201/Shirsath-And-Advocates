import { getContent } from '@/content';
import matrix from '@/content/approval-matrix.json';
import {
  HQ_CITY_SLUGS,
  SERVICE_DOMAIN_TEMPLATES,
  SERVICE_MATRIX_UI,
  getLocationLocalContext,
} from '@/content/service-location/matrix-copy';
import {
  getMatrixAdvocates,
  getVerifiedAdvocatesForCoverage,
  type AdvocateCoverage,
} from '@/lib/advocate-directory';
import {
  getAdvocateForLocation,
  type MappedDistrictSlug,
  type ResponsibleAdvocateId,
} from '@/lib/advocate-mapping';
import {
  DISTRICT_MATRIX_PRACTICE_SLUGS,
  SITE_CONFIG,
  type DistrictMatrixPracticeSlug,
  type Locale,
  type PracticeSlug,
} from '@/lib/constants';
import {
  computeWordCount,
  evaluateMatrixContentSimilarity,
  evaluateServiceLocationMatrixIndexability,
  hasVerifiedCoverageForLocation,
  PROHIBITED_SEO_PATTERNS,
  type IndexationState,
  type RouteHttpBehavior,
  type ServiceApprovalRecord,
  type ServiceLocationCombinationOverride,
} from '@/lib/indexation-validator';
import {
  getAllServiceLocations,
  getDistrictRecordBySlug,
  type DistrictSlug,
  type ServiceLocation,
} from '@/lib/location-directory';
import {
  getPracticeLocationLinksForDistrict,
  type PracticeLocationEntry,
} from '@/lib/practice-directory';
import { localizedPath } from '@/lib/utils';

export interface ServiceLocationExclusion {
  serviceSlug: PracticeSlug;
  locationSlug: string;
  districtSlug: DistrictSlug;
  reason: string;
}

/**
 * Centralized exclusion matrix for Service × Location combinations.
 * Currently all 6 approved services are applicable across all 39 approved locations (0 exclusions).
 */
export const SERVICE_LOCATION_EXCLUSIONS: readonly ServiceLocationExclusion[] = [];

export interface ServiceLocationMatrixFaq {
  question: string;
  answer: string;
}

export interface ServiceLocationMatrixEntry {
  key: string;
  locale: Locale;
  serviceSlug: PracticeSlug;
  serviceNumber: string;
  serviceTitle: string;
  serviceHref: string;
  locationSlug: string;
  locationName: string;
  locationDisplay: string;
  isHqCity: boolean;
  districtSlug: MappedDistrictSlug;
  districtName: string;
  districtHubHref: string;
  locationHref: string;
  subregionLabel: string;
  advocateId: ResponsibleAdvocateId;
  advocateSlug: string;
  advocateName: string;
  advocateDesignation: string;
  advocateHref: string;
  subpath: string;
  href: string;
  enHref: string;
  mrHref: string;
  eyebrow: string;
  h1: string;
  subtitle: string;
  seoTitle: string;
  seoDescription: string;
  introParagraphs: string[];
  workHeading: string;
  workItems: string[];
  forumHeading: string;
  forumParagraph: string;
  recordsHeading: string;
  recordsItems: string[];
  recordsNote: string;
  practicalConsiderationsHeading: string;
  practicalConsiderations: string[];
  advocateRoleHeading: string;
  advocateRoleParagraph: string;
  officeRelationNote: string;
  faqs: ServiceLocationMatrixFaq[];
  practiceDistrictGuide: PracticeLocationEntry | null;
  proseFingerprintText: string;
  fullFingerprintText: string;
  proseWordCount: number;
  maxProseSimilarity: number;
  maxFullSimilarity: number;
  published: boolean;
  verified: boolean;
  excluded: boolean;
  exclusionReason: string | null;
  coverageVerified: boolean;
  isIndexable: boolean;
  indexationState: IndexationState;
  httpBehavior: RouteHttpBehavior;
  validationReasons: string[];
}

export interface ServiceLocationMatrixSummary {
  totalServices: number;
  totalLocations: number;
  totalDistricts: number;
  expectedCombinations: number;
  excludedCombinations: number;
  applicableCombinations: number;
  totalBilingualPages: number;
}

export interface ServiceLocationGovernanceReport {
  totalServices: number;
  totalLocations: number;
  totalDistricts: number;
  theoreticalPairs: number;
  theoreticalCombinations: number;
  applicableCombinations: number;
  generated: number;
  published: number;
  verified: number;
  indexable: number;
  withheld: number;
  withheldReasons: string[];
  enCount: number;
  mrCount: number;
  maxProseSimilarityEn: number;
  maxProseSimilarityMr: number;
  maxFullSimilarityEn: number;
  maxFullSimilarityMr: number;
}

function getLocationDisplayName(loc: ServiceLocation, locale: Locale): string {
  const base = locale === 'mr' ? loc.nameMr : loc.name;
  const isHq = HQ_CITY_SLUGS.has(loc.slug as DistrictSlug) && loc.slug === loc.districtId;
  if (!isHq) {
    return base;
  }
  return locale === 'mr' ? `${base} शहर` : `${base} City`;
}

interface MatrixBuildContext {
  siteContent: ReturnType<typeof getContent>;
  coverages: AdvocateCoverage[];
  advocatesById: Map<string, ReturnType<typeof getMatrixAdvocates>[number]>;
  districtRecords: Map<string, ReturnType<typeof getDistrictRecordBySlug>>;
  practiceLinksByDistrict: Map<string, PracticeLocationEntry[]>;
}

function buildEntryForLocale(params: {
  locale: Locale;
  serviceSlug: DistrictMatrixPracticeSlug;
  location: ServiceLocation;
  ctx: MatrixBuildContext;
}): ServiceLocationMatrixEntry {
  const { locale, serviceSlug, location, ctx } = params;
  const isMr = locale === 'mr';
  const siteContent = ctx.siteContent;
  const serviceArea = siteContent.practice.areas.find((a) => a.slug === serviceSlug);
  if (!serviceArea) {
    throw new Error(`Unknown approved practice slug "${serviceSlug}".`);
  }

  const serviceTitle = serviceArea.shortTitle;
  const locName = isMr ? location.nameMr : location.name;
  const locDisplay = getLocationDisplayName(location, locale);
  const districtName = location.districtName[locale];
  const isHqCity =
    HQ_CITY_SLUGS.has(location.slug as DistrictSlug) && location.slug === location.districtId;
  const subregionLabel = location.subregionLabel[locale];

  // Single-source authoritative advocate lookup strictly for this location & district
  const advocateDef = getAdvocateForLocation(location.slug, location.districtId);
  const advocateName = advocateDef.name[locale];
  const advocateDesignation = advocateDef.designation[locale];
  const advocateHref = localizedPath(locale, `advocates/${advocateDef.slug}`);

  const districtRecord = ctx.districtRecords.get(location.districtId);
  const coverageCheck = hasVerifiedCoverageForLocation({
    districtRecord,
    locationSlug: location.slug,
    practiceAreaSlug: serviceSlug,
    coverages: ctx.coverages,
    advocatesById: ctx.advocatesById,
  });

  const exclusion = SERVICE_LOCATION_EXCLUSIONS.find(
    (ex) => ex.serviceSlug === serviceSlug && ex.locationSlug === location.slug
  );

  const verifiedCard = getVerifiedAdvocatesForCoverage({
    locale,
    districtSlug: location.districtId,
    citySlug: location.slug,
    practiceAreaSlug: serviceSlug,
  });
  const advocateVerified = verifiedCard.some((a) => a.advocateId === advocateDef.advocateId);

  const template = SERVICE_DOMAIN_TEMPLATES[serviceSlug][locale];
  const ui = SERVICE_MATRIX_UI[locale];
  const isPimpalnerHome = location.districtId === 'dhule' && location.slug === 'sakri';

  const locWithDistrictEn = isHqCity ? `${locDisplay}` : `${locDisplay}, ${districtName}`;
  const locWithDistrictMr = isHqCity ? `${locDisplay}` : `${locDisplay}, ${districtName}`;

  const baseTitleEn = `${serviceTitle} in ${locWithDistrictEn} | ${SITE_CONFIG.siteName}`;
  const baseTitleMr = `${serviceTitle} — ${locWithDistrictMr} | ${SITE_CONFIG.siteNameMr}`;
  const seoTitle = isMr
    ? baseTitleMr.length > 65
      ? `${serviceTitle} — ${locDisplay} | ${SITE_CONFIG.siteNameMr}`
      : baseTitleMr
    : baseTitleEn.length > 65
      ? `${serviceTitle} in ${locDisplay} | ${SITE_CONFIG.siteName}`
      : baseTitleEn;

  const seoDescription = isMr
    ? `${locWithDistrictMr} येथील ${serviceTitle} कामकाजासाठी ${advocateName} (${SITE_CONFIG.siteNameMr}) — विषय व्याप्ती, कागदपत्रे व संपर्क.`
    : `${serviceTitle} in ${locWithDistrictEn} handled by ${advocateName} (${SITE_CONFIG.siteName}) — scope, records, and enquiry guidance.`;

  const h1 = isMr
    ? isHqCity
      ? `${locDisplay} — ${serviceTitle}`
      : `${locDisplay}, ${districtName} — ${serviceTitle}`
    : isHqCity
      ? `${serviceTitle} in ${locDisplay}`
      : `${serviceTitle} in ${locDisplay}, ${districtName}`;

  const eyebrow = isMr
    ? `${serviceTitle} · ${districtName} जिल्हा, महाराष्ट्र`
    : `${serviceTitle} · ${districtName} District, Maharashtra`;

  const subtitle = isMr
    ? `${advocateName} (${advocateDesignation}) यांच्या मार्गदर्शनाखाली ${locWithDistrictMr} क्षेत्रातील ${serviceTitle} विषयांची वस्तुनिष्ठ माहिती.`
    : `Factual scope and procedural guidance for ${serviceTitle} matters in ${locWithDistrictEn} under ${advocateName} (${advocateDesignation}).`;

  const courtForumNote = isHqCity
    ? template.courtForumHq(locDisplay, districtName)
    : template.courtForumTaluka(locDisplay, districtName);

  const introParagraphs: string[] = isMr
    ? [
        `${locWithDistrictMr} (${subregionLabel}) परिसरातील ${serviceTitle} संबंधित प्रकरणांमध्ये ${serviceArea.overview} ${template.statuteScopeNote}`,
        `${location.description.mr} ${advocateName} हे या कार्यक्षेत्रासाठी जबाबदार अधिवक्ता असून, उपलब्ध दस्तऐवजांच्या तपासणीनुसार ${locDisplay} व ${districtName} जिल्ह्यातील कामकाज पाहिले जाते.`,
      ]
    : [
        `For matters relating to ${serviceTitle} arising in ${locWithDistrictEn} (${subregionLabel}), ${serviceArea.overview} ${template.statuteScopeNote}`,
        `${location.description.en} ${advocateName} oversees ${serviceTitle} instructions for ${locWithDistrictEn} within Shirsath & Associates' court coverage for ${districtName} District, subject to factual verification of records on hand.`,
      ];

  const workItems: string[] = [
    template.tailoredScopePoint(locDisplay, districtName, subregionLabel),
    ...serviceArea.servicesProvided,
  ];

  const isPropertyDomain = serviceSlug === 'property-law';
  const domainConsiderations = template.practicalConsiderations(
    locDisplay,
    districtName,
    subregionLabel,
    location.slug
  );

  const localCtx = getLocationLocalContext(location.slug, locale);

  const forumParagraph = isPropertyDomain
    ? isMr
      ? `${courtForumNote} ${location.districtRelationshipNote.mr} ${location.planningContext.mr}`
      : `${courtForumNote} ${location.districtRelationshipNote.en} ${location.planningContext.en}`
    : isMr
      ? `${courtForumNote} ${location.districtRelationshipNote.mr} स्थानिक व्याप्तीमध्ये ${localCtx.civic} यांचा समावेश होतो.`
      : `${courtForumNote} ${location.districtRelationshipNote.en} Forum assessment encompasses ${localCtx.civic}.`;

  const recordsNote = isPropertyDomain
    ? `${template.documentsReviewNote(locDisplay, districtName)} ${location.serviceExplanation[locale]}`
    : isMr
      ? `${template.documentsReviewNote(locDisplay, districtName)} ${localCtx.community} संदर्भातील उपलब्ध कागदपत्रे तपासतात.`
      : `${template.documentsReviewNote(locDisplay, districtName)} Evidentiary scrutiny reflects furnished records from ${localCtx.community}.`;
  const practicalConsiderations = domainConsiderations;

  const advocateRoleParagraph = isMr
    ? `${advocateName} (${advocateDesignation}) यांच्याकडे ${locWithDistrictMr} सह ${advocateDef.coveredRegionLabels.mr} कार्यक्षेत्रातील ${serviceTitle} प्रकरणांची जबाबदारी आहे. चौकशीसाठी +91 7887512383 वर संपर्क किंवा संपर्क नमुना उपलब्ध आहे; यामुळे परस्पर वकील-पक्षकार संबंध प्रस्थापित होत नाही.`
    : `${advocateName} (${advocateDesignation}) serves as the assigned counsel for ${serviceTitle} matters in ${locWithDistrictEn} within ${advocateDef.coveredRegionLabels.en}. Initial enquiries may be submitted through +91 7887512383 (WhatsApp/telephone) or the Contact page without establishing an advocate-client relationship.`;

  const officeRelationNote = isMr
    ? `नियुक्त अधिवक्ता कार्यक्षेत्र: ${locDisplay}, ${districtName} · संपर्क / व्हॉट्सअ‍ॅप: +91 7887512383 · कार्यालयीन वेळ: सकाळी ०८:०० ते सायंकाळी ०७:०० (सर्व दिवस) · ${
        isPimpalnerHome
          ? 'अधिकृत कार्यालय तपशीलासाठी कार्यालय पृष्ठ पहा.'
          : `${locDisplay} साठी स्वतंत्र स्थानिक शाखा पत्ता घोषित नाही; कार्यालय तपशील कार्यालय पृष्ठावर पहा.`
      }`
    : `Assigned Counsel Coverage: ${locDisplay}, ${districtName} · Mobile & WhatsApp: +91 7887512383 · Office Hours: 08:00 AM – 7:00 PM, All days · ${
        isPimpalnerHome
          ? 'See the Office page for official office particulars.'
          : `No standalone street branch is claimed in ${locDisplay}; official office particulars appear on the Office page.`
      }`;

  const faqs: ServiceLocationMatrixFaq[] = isMr
    ? [
        {
          question: `${locWithDistrictMr} मधील ${serviceTitle} कामकाज कोणते अधिवक्ता पाहतात?`,
          answer: `${advocateName} (${advocateDesignation}) हे शिरसाठ अँड असोसिएट्सतर्फे ${locWithDistrictMr} व संपूर्ण ${districtName} जिल्ह्यातील ${serviceTitle} कामकाजासाठी जबाबदार अधिवक्ता आहेत.`,
        },
        {
          question: `${locWithDistrictMr} येथील ${serviceTitle} संदर्भात प्राथमिक तपासणीसाठी कोणते कागदपत्र उपयुक्त ठरतात?`,
          answer: `${serviceArea.typicalDocuments.join('; ')}. उपलब्ध दस्तऐवजांच्या तपासणीनंतरच योग्य कायदेशीर पावले ठरवली जातात.`,
        },
        {
          question: `${locDisplay} मधून ${serviceTitle} विषयावर संपर्क कसा साधावा आणि कार्यालयीन वेळ काय आहे?`,
          answer: `कार्यालयीन वेळ सकाळी ०८:०० ते सायंकाळी ०७:०० (सर्व दिवस) असून दूरध्वनी/व्हॉट्सअ‍ॅप (+91 7887512383) व संपर्क पृष्ठावर २४/७ चौकशी नोंदविता येते. कृपया औपचारिक चर्चेपूर्वी गोपनीय कागदपत्रे पाठवू नयेत.`,
        },
      ]
    : [
        {
          question: `Which advocate handles ${serviceTitle} matters for ${locWithDistrictEn}?`,
          answer: `${advocateName} (${advocateDesignation}) is the assigned advocate at ${SITE_CONFIG.siteName} overseeing ${serviceTitle} matters across ${locWithDistrictEn} and ${districtName} District.`,
        },
        {
          question: `What records assist initial evaluation for ${serviceTitle} in ${locDisplay}?`,
          answer: `Relevant records typically include: ${serviceArea.typicalDocuments.join('; ')}. Procedural advice follows verification of original dates and documents on record.`,
        },
        {
          question: `How can an enquiry for ${serviceTitle} in ${locDisplay} be initiated without sharing confidential facts?`,
          answer: `You may briefly outline the general subject via WhatsApp or telephone on +91 7887512383 or the written Contact form (Availability: 24/7; Office Hours: 08:00 AM – 7:00 PM, All days) without transmitting privileged attachments.`,
        },
      ];

  let practiceDistrictGuides = ctx.practiceLinksByDistrict.get(location.districtId);
  if (!practiceDistrictGuides) {
    practiceDistrictGuides = getPracticeLocationLinksForDistrict(locale, location.districtId);
    ctx.practiceLinksByDistrict.set(location.districtId, practiceDistrictGuides);
  }
  const matchingDistrictGuide =
    practiceDistrictGuides.find((item) => item.practiceAreaSlug === serviceSlug) ?? null;

  const subpath = `practice/${serviceSlug}/${location.slug}`;
  const proseFingerprintText = [
    ...introParagraphs,
    template.tailoredScopePoint(locDisplay, districtName, subregionLabel),
    forumParagraph,
    recordsNote,
    ...practicalConsiderations,
    advocateRoleParagraph,
  ].join(' ');
  const combinedCopy = [
    eyebrow,
    h1,
    subtitle,
    seoTitle,
    seoDescription,
    proseFingerprintText,
    ...workItems,
    ...faqs.flatMap((f) => [f.question, f.answer]),
  ].join(' ');
  const hasProhibited = PROHIBITED_SEO_PATTERNS.some((p) => p.test(combinedCopy));

  const initialReasons = [...coverageCheck.reasons];
  if (!advocateVerified) initialReasons.push('advocate_coverage_mismatch');
  if (exclusion) initialReasons.push(`excluded:${exclusion.reason}`);
  if (hasProhibited) initialReasons.push('prohibited_claims');
  if (!location.isIndexable || location.indexationState !== 'INDEXABLE') {
    initialReasons.push('location_not_indexable');
  }

  return {
    key: `${serviceSlug}:${location.slug}`,
    locale,
    serviceSlug,
    serviceNumber: serviceArea.number,
    serviceTitle,
    serviceHref: localizedPath(locale, `practice/${serviceSlug}`),
    locationSlug: location.slug,
    locationName: locName,
    locationDisplay: locDisplay,
    isHqCity,
    districtSlug: location.districtId as MappedDistrictSlug,
    districtName,
    districtHubHref: localizedPath(locale, `areas-served/${location.districtId}`),
    locationHref: localizedPath(locale, `areas-served/${location.districtId}/${location.slug}`),
    subregionLabel,
    advocateId: advocateDef.advocateId,
    advocateSlug: advocateDef.slug,
    advocateName,
    advocateDesignation,
    advocateHref,
    subpath,
    href: localizedPath(locale, subpath),
    enHref: localizedPath('en', subpath),
    mrHref: localizedPath('mr', subpath),
    eyebrow,
    h1,
    subtitle,
    seoTitle,
    seoDescription,
    introParagraphs,
    workHeading: serviceArea.servicesHeading,
    workItems,
    forumHeading: ui.forumContextHeading,
    forumParagraph,
    recordsHeading: serviceArea.documentationHeading,
    recordsItems: serviceArea.typicalDocuments,
    recordsNote,
    practicalConsiderationsHeading: ui.practicalConsiderationsHeading,
    practicalConsiderations,
    advocateRoleHeading: ui.advocateRoleHeading,
    advocateRoleParagraph,
    officeRelationNote,
    faqs,
    practiceDistrictGuide: matchingDistrictGuide,
    proseFingerprintText,
    fullFingerprintText: combinedCopy,
    proseWordCount: computeWordCount(proseFingerprintText),
    maxProseSimilarity: 0,
    maxFullSimilarity: 0,
    published: false,
    verified: false,
    excluded: Boolean(exclusion),
    exclusionReason: exclusion?.reason ?? null,
    coverageVerified: coverageCheck.valid && advocateVerified,
    isIndexable: false,
    indexationState: 'DRAFT',
    httpBehavior: exclusion ? '404_NOT_FOUND' : '200_NOINDEX',
    validationReasons: initialReasons,
  };
}

const cachedByLocale: Partial<Record<Locale, ServiceLocationMatrixEntry[]>> = {};

export function getAllServiceLocationMatrixEntries(
  locale: Locale
): ServiceLocationMatrixEntry[] {
  const existing = cachedByLocale[locale];
  if (existing) {
    return existing;
  }

  const locations = getAllServiceLocations();
  const coverages = matrix.coverages as AdvocateCoverage[];
  const advocatesById = new Map(getMatrixAdvocates().map((a) => [a.id, a]));
  const districtRecords = new Map<string, ReturnType<typeof getDistrictRecordBySlug>>();
  for (const location of locations) {
    if (!districtRecords.has(location.districtId)) {
      districtRecords.set(location.districtId, getDistrictRecordBySlug(location.districtId));
    }
  }
  const ctx: MatrixBuildContext = {
    siteContent: getContent(locale),
    coverages,
    advocatesById,
    districtRecords,
    practiceLinksByDistrict: new Map(),
  };

  const rawEntries: ServiceLocationMatrixEntry[] = [];

  for (const serviceSlug of DISTRICT_MATRIX_PRACTICE_SLUGS) {
    for (const location of locations) {
      rawEntries.push(buildEntryForLocale({ locale, serviceSlug, location, ctx }));
    }
  }

  const governanceConfig = (
    matrix as unknown as {
      serviceLocationGovernance?: {
        thresholds?: {
          minEnWords?: number;
          minMrWords?: number;
          maxProseSimilarity?: number;
          maxFullSimilarity?: number;
        };
        serviceApprovals?: ServiceApprovalRecord[];
        combinationOverrides?: ServiceLocationCombinationOverride[];
      };
    }
  ).serviceLocationGovernance;

  const thresholds = {
    maxProseSimilarity: governanceConfig?.thresholds?.maxProseSimilarity ?? 0.62,
    maxFullSimilarity: governanceConfig?.thresholds?.maxFullSimilarity ?? 0.65,
  };
  const minWords =
    locale === 'mr'
      ? (governanceConfig?.thresholds?.minMrWords ?? 180)
      : (governanceConfig?.thresholds?.minEnWords ?? 220);

  const serviceApprovalsMap = new Map<PracticeSlug, ServiceApprovalRecord>(
    (governanceConfig?.serviceApprovals ?? []).map((item) => [item.service, item])
  );
  const overrideMap = new Map<string, ServiceLocationCombinationOverride>(
    (governanceConfig?.combinationOverrides ?? []).map((item) => [
      `${item.service}:${item.location}`,
      item,
    ])
  );

  // Run intra-locale 4-gram Jaccard fingerprint similarity across all sibling candidates
  const similarityByKey = evaluateMatrixContentSimilarity(
    rawEntries.map((entry) => ({
      key: entry.key,
      prose: entry.proseFingerprintText,
      fullText: entry.fullFingerprintText,
    })),
    thresholds
  );

  const locationBySlug = new Map(locations.map((l) => [l.slug, l]));
  const entries = rawEntries.map((entry) => {
    const loc = locationBySlug.get(entry.locationSlug);
    const fingerprint = similarityByKey.get(entry.key);
    const evaluation = evaluateServiceLocationMatrixIndexability({
      serviceSlug: entry.serviceSlug,
      districtSlug: entry.districtSlug,
      locationSlug: entry.locationSlug,
      locale,
      isParentLocationIndexable: Boolean(loc?.isIndexable && loc.indexationState === 'INDEXABLE'),
      hasAdvocateCoverage: entry.coverageVerified,
      serviceApproval: serviceApprovalsMap.get(entry.serviceSlug),
      override: overrideMap.get(entry.key),
      excluded: entry.excluded,
      exclusionReason: entry.exclusionReason,
      proseText: entry.proseFingerprintText,
      fullText: entry.fullFingerprintText,
      fingerprintResult: fingerprint,
      minWords,
    });

    const combinedReasons = Array.from(
      new Set([...entry.validationReasons, ...evaluation.reasons])
    );

    const finalIsIndexable = evaluation.indexable && combinedReasons.length === 0;
    const finalIndexationState: IndexationState = finalIsIndexable
      ? 'INDEXABLE'
      : evaluation.indexationState === 'INDEXABLE'
        ? 'VERIFIED'
        : evaluation.indexationState;

    return {
      ...entry,
      maxProseSimilarity: fingerprint?.maxProseSimilarity ?? 0,
      maxFullSimilarity: fingerprint?.maxFullSimilarity ?? 0,
      published: evaluation.published,
      verified: evaluation.verified,
      isIndexable: finalIsIndexable,
      indexationState: finalIndexationState,
      httpBehavior: evaluation.httpBehavior,
      validationReasons: combinedReasons,
    };
  });

  cachedByLocale[locale] = entries;
  return entries;
}

export function getIndexableServiceLocationMatrixEntries(
  locale: Locale
): ServiceLocationMatrixEntry[] {
  return getAllServiceLocationMatrixEntries(locale).filter(
    (entry) =>
      !entry.excluded &&
      entry.isIndexable &&
      entry.indexationState === 'INDEXABLE' &&
      entry.httpBehavior === '200_INDEXABLE'
  );
}

export function getServiceLocationMatrixEntry(
  locale: Locale,
  serviceSlug: string,
  locationSlug: string
): ServiceLocationMatrixEntry | undefined {
  return getAllServiceLocationMatrixEntries(locale).find(
    (entry) =>
      entry.serviceSlug === serviceSlug &&
      entry.locationSlug === locationSlug &&
      !entry.excluded
  );
}

export function getServiceLocationMatrixParams(): Array<{
  slug: PracticeSlug;
  location: string;
}> {
  return getAllServiceLocationMatrixEntries('en')
    .filter((entry) => !entry.excluded && entry.httpBehavior !== '404_NOT_FOUND')
    .map((entry) => ({
      slug: entry.serviceSlug,
      location: entry.locationSlug,
    }));
}

export function getServiceLocationEntriesForService(
  locale: Locale,
  serviceSlug: PracticeSlug
): ServiceLocationMatrixEntry[] {
  return getIndexableServiceLocationMatrixEntries(locale).filter(
    (entry) => entry.serviceSlug === serviceSlug
  );
}

export function getServiceLocationEntriesForLocation(
  locale: Locale,
  locationSlug: string
): ServiceLocationMatrixEntry[] {
  return getIndexableServiceLocationMatrixEntries(locale).filter(
    (entry) => entry.locationSlug === locationSlug
  );
}

export function getServiceLocationEntriesForDistrict(
  locale: Locale,
  districtSlug: DistrictSlug
): ServiceLocationMatrixEntry[] {
  return getIndexableServiceLocationMatrixEntries(locale).filter(
    (entry) => entry.districtSlug === districtSlug
  );
}

export function getServiceLocationEntriesForAdvocate(
  locale: Locale,
  advocateId: ResponsibleAdvocateId
): ServiceLocationMatrixEntry[] {
  return getIndexableServiceLocationMatrixEntries(locale).filter(
    (entry) => entry.advocateId === advocateId
  );
}

export function getMatrixExclusionSummary(): ServiceLocationMatrixSummary {
  const enEntries = getAllServiceLocationMatrixEntries('en');
  const excludedCount = enEntries.filter((e) => e.excluded).length;
  const applicableCount = enEntries.length - excludedCount;
  const totalLocations = getAllServiceLocations().length;

  return {
    totalServices: DISTRICT_MATRIX_PRACTICE_SLUGS.length,
    totalLocations,
    totalDistricts: 4,
    expectedCombinations: DISTRICT_MATRIX_PRACTICE_SLUGS.length * totalLocations,
    excludedCombinations: excludedCount,
    applicableCombinations: applicableCount,
    totalBilingualPages: applicableCount * 2,
  };
}

export function getMatrixGovernanceReport(): ServiceLocationGovernanceReport {
  const enEntries = getAllServiceLocationMatrixEntries('en');
  const mrEntries = getAllServiceLocationMatrixEntries('mr');
  const allLocalized = [...enEntries, ...mrEntries];
  const totalLocations = getAllServiceLocations().length;
  const theoreticalPairs = DISTRICT_MATRIX_PRACTICE_SLUGS.length * totalLocations;

  const withheldEntries = allLocalized.filter(
    (e) => e.excluded || !e.isIndexable || e.indexationState !== 'INDEXABLE'
  );
  const withheldReasons = Array.from(
    new Set(withheldEntries.flatMap((e) => e.validationReasons))
  );

  return {
    totalServices: DISTRICT_MATRIX_PRACTICE_SLUGS.length,
    totalLocations,
    totalDistricts: 4,
    theoreticalPairs,
    theoreticalCombinations: theoreticalPairs * 2,
    applicableCombinations: allLocalized.filter((e) => !e.excluded).length,
    generated: allLocalized.filter((e) => !e.excluded).length,
    published: allLocalized.filter((e) => e.published).length,
    verified: allLocalized.filter((e) => e.verified).length,
    indexable: allLocalized.filter((e) => e.isIndexable && e.indexationState === 'INDEXABLE').length,
    withheld: withheldEntries.length,
    withheldReasons,
    enCount: enEntries.filter((e) => e.isIndexable).length,
    mrCount: mrEntries.filter((e) => e.isIndexable).length,
    maxProseSimilarityEn: Number(
      Math.max(...enEntries.map((e) => e.maxProseSimilarity), 0).toFixed(4)
    ),
    maxProseSimilarityMr: Number(
      Math.max(...mrEntries.map((e) => e.maxProseSimilarity), 0).toFixed(4)
    ),
    maxFullSimilarityEn: Number(
      Math.max(...enEntries.map((e) => e.maxFullSimilarity), 0).toFixed(4)
    ),
    maxFullSimilarityMr: Number(
      Math.max(...mrEntries.map((e) => e.maxFullSimilarity), 0).toFixed(4)
    ),
  };
}
