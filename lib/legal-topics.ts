import { getContent } from '@/content';
import { SELECTIVE_TOPIC_LOCATION_SEEDS } from '@/content/legal-resources/topic-locations-data';
import {
  LEGAL_RESOURCES_UI,
  LEGAL_TOPIC_DEFINITIONS,
  WITHHELD_TOPIC_CANDIDATES,
  type LegalTopicDefinition,
  type LegalTopicFaqItem,
  type LegalTopicLocalizedContent,
  type TopicLocationSeed,
  type WithheldTopicCandidate,
} from '@/content/legal-resources/topics-data';
import {
  ADVOCATE_COVERAGE_DEFINITIONS,
  getAdvocateForLocation,
  type MappedDistrictSlug,
  type ResponsibleAdvocateId,
} from '@/lib/advocate-mapping';
import {
  PRACTICE_SLUGS,
  isDistrictMatrixPracticeSlug,
  type Locale,
  type PracticeSlug,
} from '@/lib/constants';
import {
  computeWordCount,
  evaluateLegalTopicIndexability,
  evaluateMatrixContentSimilarity,
  type FingerprintSimilarityResult,
  type IndexationState,
  type RouteHttpBehavior,
} from '@/lib/indexation-validator';
import {
  getAllServiceLocations,
  getDistrictRecordBySlug,
  type DistrictSlug,
  type ServiceLocation,
} from '@/lib/location-directory';
import { getServiceLocationMatrixEntry } from '@/lib/service-location-matrix';
import { localizedPath } from '@/lib/utils';

export type { LegalTopicFaqItem, WithheldTopicCandidate };

export interface LegalTopicAdvocateSummary {
  advocateId: ResponsibleAdvocateId;
  slug: string;
  name: string;
  designation: string;
  regionLabel: string;
  href: string;
}

export interface LegalTopicServiceLocationRef {
  serviceSlug: PracticeSlug;
  serviceTitle: string;
  locationSlug: string;
  locationName: string;
  districtSlug: MappedDistrictSlug;
  href: string;
  advocateName: string;
  advocateHref: string;
}

export interface LegalTopicRelatedRef {
  slug: string;
  title: string;
  practiceTitle: string;
  href: string;
}

export interface LegalTopicEntry {
  slug: string;
  locale: Locale;
  practiceSlug: PracticeSlug;
  practiceNumber: string;
  practiceTitle: string;
  practiceHref: string;
  subpath: string;
  href: string;
  enHref: string;
  mrHref: string;
  title: string;
  h1: string;
  eyebrow: string;
  seoTitle: string;
  seoDescription: string;
  introduction: string;
  generalMeaning: string[];
  commonSituations: string[];
  relevantDocuments: string[];
  generalProcess: string;
  whenAdviceRelevant: string;
  faqs: LegalTopicFaqItem[];
  featuredLocationSlugs: string[];
  featuredLocations: ServiceLocation[];
  serviceLocationLinks: LegalTopicServiceLocationRef[];
  assignedAdvocates: LegalTopicAdvocateSummary[];
  relatedTopicSlugs: string[];
  relatedTopics: LegalTopicRelatedRef[];
  selectiveGuideCount: number;
  proseFingerprintText: string;
  fullFingerprintText: string;
  proseWordCount: number;
  maxProseSimilarity: number;
  maxFullSimilarity: number;
  published: boolean;
  verified: boolean;
  isIndexable: boolean;
  indexationState: IndexationState;
  httpBehavior: RouteHttpBehavior;
  validationReasons: string[];
}

export interface TopicLocationEntry {
  key: string;
  locale: Locale;
  topicSlug: string;
  topicTitle: string;
  topicH1: string;
  topicHref: string;
  practiceSlug: PracticeSlug;
  practiceNumber: string;
  practiceTitle: string;
  practiceHref: string;
  locationSlug: string;
  locationName: string;
  locationDisplay: string;
  locationHref: string;
  districtSlug: MappedDistrictSlug;
  districtName: string;
  districtHubHref: string;
  serviceLocationHref: string;
  advocateId: ResponsibleAdvocateId;
  advocateSlug: string;
  advocateName: string;
  advocateDesignation: string;
  advocateHref: string;
  subpath: string;
  href: string;
  enHref: string;
  mrHref: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  subtitle: string;
  localFocusParagraph: string;
  localForumConsiderations: string[];
  documentsLocalNote: string;
  topicIntroduction: string;
  generalMeaning: string[];
  commonSituations: string[];
  relevantDocuments: string[];
  generalProcess: string;
  whenAdviceRelevant: string;
  faqs: LegalTopicFaqItem[];
  proseFingerprintText: string;
  fullFingerprintText: string;
  proseWordCount: number;
  maxProseSimilarity: number;
  maxFullSimilarity: number;
  published: boolean;
  verified: boolean;
  isIndexable: boolean;
  indexationState: IndexationState;
  httpBehavior: RouteHttpBehavior;
  validationReasons: string[];
}

export interface LegalResourcesGovernanceSummary {
  topicsCandidateCount: number;
  topicsWithheldCount: number;
  topicsApplicableCount: number;
  topicsPublishedCount: number;
  topicsVerifiedCount: number;
  topicsIndexableCount: number;
  topicLocationsApplicableCount: number;
  topicLocationsPublishedCount: number;
  topicLocationsVerifiedCount: number;
  topicLocationsIndexableCount: number;
  hubRoutesBilingual: number;
  topicRoutesBilingual: number;
  topicLocationRoutesBilingual: number;
  totalBilingualIndexableRoutes: number;
  maxTopicProseSimilarityEn: number;
  maxTopicProseSimilarityMr: number;
  maxTopicLocationProseSimilarityEn: number;
  maxTopicLocationProseSimilarityMr: number;
}

const HQ_CITY_SLUGS = new Set<DistrictSlug>(['dhule', 'nashik', 'pune', 'nandurbar']);

function getLocationDisplay(loc: ServiceLocation, locale: Locale): string {
  const base = locale === 'mr' ? loc.nameMr : loc.name;
  if (HQ_CITY_SLUGS.has(loc.districtId) && loc.slug === loc.districtId) {
    return locale === 'mr' ? `${base} शहर` : `${base} City`;
  }
  return base;
}

function buildTopicProseText(copy: LegalTopicLocalizedContent): string {
  return [
    copy.introduction,
    ...copy.generalMeaning,
    ...copy.commonSituations,
    ...copy.relevantDocuments,
    copy.generalProcess,
    copy.whenAdviceRelevant,
  ].join(' ');
}

function buildTopicFullText(copy: LegalTopicLocalizedContent): string {
  return [
    copy.h1,
    copy.eyebrow,
    buildTopicProseText(copy),
    ...copy.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ].join(' ');
}

function buildTopicLocationProseText(
  seed: TopicLocationSeed['en'],
  topicCopy: LegalTopicLocalizedContent
): string {
  return [
    seed.subtitle,
    seed.localFocusParagraph,
    ...seed.localForumConsiderations,
    seed.documentsLocalNote,
    topicCopy.introduction,
    ...topicCopy.generalMeaning,
    ...topicCopy.commonSituations,
    ...topicCopy.relevantDocuments,
    topicCopy.generalProcess,
    topicCopy.whenAdviceRelevant,
  ].join(' ');
}

function buildTopicLocationFullText(
  seed: TopicLocationSeed['en'],
  topicCopy: LegalTopicLocalizedContent
): string {
  return [
    seed.h1,
    seed.subtitle,
    seed.localFocusParagraph,
    ...seed.localForumConsiderations,
    seed.documentsLocalNote,
    topicCopy.introduction,
    ...topicCopy.generalMeaning,
    ...topicCopy.commonSituations,
    ...topicCopy.relevantDocuments,
    topicCopy.generalProcess,
    topicCopy.whenAdviceRelevant,
    seed.faqQuestion,
    seed.faqAnswer,
    ...topicCopy.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ].join(' ');
}

const cachedTopicsByLocale = new Map<Locale, LegalTopicEntry[]>();
const cachedTopicLocationsByLocale = new Map<Locale, TopicLocationEntry[]>();

function computeTopicsForLocale(locale: Locale): LegalTopicEntry[] {
  const existing = cachedTopicsByLocale.get(locale);
  if (existing) {
    return existing;
  }

  const isMr = locale === 'mr';
  const siteContent = getContent(locale);
  const allLocations = getAllServiceLocations();
  const locationsBySlug = new Map(allLocations.map((loc) => [loc.slug, loc]));

  // Precompute cross-topic fingerprint similarity separately per language across the topic matrix.
  const enSimMap = evaluateMatrixContentSimilarity(
    LEGAL_TOPIC_DEFINITIONS.map((def) => ({
      key: def.slug,
      prose: buildTopicProseText(def.en),
      fullText: buildTopicFullText(def.en),
    })),
    { maxProseSimilarity: 0.55, maxFullSimilarity: 0.55 }
  );
  const mrSimMap = evaluateMatrixContentSimilarity(
    LEGAL_TOPIC_DEFINITIONS.map((def) => ({
      key: def.slug,
      prose: buildTopicProseText(def.mr),
      fullText: buildTopicFullText(def.mr),
    })),
    { maxProseSimilarity: 0.55, maxFullSimilarity: 0.55 }
  );

  const selectiveCountsByTopic = new Map<string, number>();
  for (const pair of SELECTIVE_TOPIC_LOCATION_SEEDS) {
    selectiveCountsByTopic.set(
      pair.topicSlug,
      (selectiveCountsByTopic.get(pair.topicSlug) ?? 0) + 1
    );
  }

  const rawBySlug = new Map(LEGAL_TOPIC_DEFINITIONS.map((def) => [def.slug, def]));

  const entries: LegalTopicEntry[] = LEGAL_TOPIC_DEFINITIONS.map((def) => {
    const localized = isMr ? def.mr : def.en;
    const practiceArea = siteContent.practice.areas.find((a) => a.slug === def.practiceSlug);
    if (!practiceArea) {
      throw new Error(`Unknown practiceSlug "${def.practiceSlug}" on topic "${def.slug}".`);
    }

    const enProse = buildTopicProseText(def.en);
    const mrProse = buildTopicProseText(def.mr);
    const activeProse = isMr ? mrProse : enProse;
    const activeFull = buildTopicFullText(localized);
    const simResult: FingerprintSimilarityResult | undefined = isMr
      ? mrSimMap.get(def.slug)
      : enSimMap.get(def.slug);

    const evaluation = evaluateLegalTopicIndexability({
      topicSlug: def.slug,
      practiceSlug: def.practiceSlug,
      hasPracticeScope: true,
      editorialStatus: def.editorialStatus,
      verified: def.verified,
      approvedForPublication: def.approvedForPublication,
      approvedForIndexing: def.approvedForIndexing,
      hasEnContent: Boolean(def.en.title && def.en.introduction && def.en.generalMeaning.length > 0),
      hasMrContent: Boolean(def.mr.title && def.mr.introduction && def.mr.generalMeaning.length > 0),
      enProse,
      mrProse,
      fingerprintResult: enSimMap.get(def.slug),
    });

    const featuredLocations = def.featuredLocationSlugs
      .map((locSlug) => locationsBySlug.get(locSlug))
      .filter((loc): loc is ServiceLocation => Boolean(loc && loc.isIndexable));

    const serviceLocationLinks: LegalTopicServiceLocationRef[] = isDistrictMatrixPracticeSlug(
      def.practiceSlug
    )
      ? featuredLocations.map((loc) => {
          const adv = getAdvocateForLocation(loc.slug, loc.districtId);
          const displayName = getLocationDisplay(loc, locale);
          return {
            serviceSlug: def.practiceSlug,
            serviceTitle: practiceArea.title,
            locationSlug: loc.slug,
            locationName: displayName,
            districtSlug: loc.districtId,
            href: localizedPath(locale, `practice/${def.practiceSlug}/${loc.slug}`),
            advocateName: adv.name[locale],
            advocateHref: localizedPath(locale, `advocates/${adv.slug}`),
          };
        })
      : [];

    const advocateIdSet = new Set<ResponsibleAdvocateId>();
    for (const loc of featuredLocations) {
      advocateIdSet.add(getAdvocateForLocation(loc.slug, loc.districtId).advocateId);
    }

    const assignedAdvocates: LegalTopicAdvocateSummary[] = ADVOCATE_COVERAGE_DEFINITIONS.filter(
      (adv) => advocateIdSet.has(adv.advocateId)
    ).map((adv) => ({
      advocateId: adv.advocateId,
      slug: adv.slug,
      name: adv.name[locale],
      designation: adv.designation[locale],
      regionLabel: adv.coveredRegionLabels[locale],
      href: localizedPath(locale, `advocates/${adv.slug}`),
    }));

    const relatedTopics: LegalTopicRelatedRef[] = def.relatedTopicSlugs
      .map((relSlug) => rawBySlug.get(relSlug))
      .filter((rel): rel is LegalTopicDefinition => Boolean(rel))
      .map((rel) => {
        const relPractice = siteContent.practice.areas.find((a) => a.slug === rel.practiceSlug);
        return {
          slug: rel.slug,
          title: (isMr ? rel.mr : rel.en).title,
          practiceTitle: relPractice?.title ?? '',
          href: localizedPath(locale, `legal-resources/${rel.slug}`),
        };
      });

    const subpath = `legal-resources/${def.slug}`;

    return {
      slug: def.slug,
      locale,
      practiceSlug: def.practiceSlug,
      practiceNumber: practiceArea.number,
      practiceTitle: practiceArea.title,
      practiceHref: localizedPath(locale, `practice/${def.practiceSlug}`),
      subpath,
      href: localizedPath(locale, subpath),
      enHref: localizedPath('en', subpath),
      mrHref: localizedPath('mr', subpath),
      title: localized.title,
      h1: localized.h1,
      eyebrow: localized.eyebrow,
      seoTitle: localized.seoTitle,
      seoDescription: localized.seoDescription,
      introduction: localized.introduction,
      generalMeaning: localized.generalMeaning,
      commonSituations: localized.commonSituations,
      relevantDocuments: localized.relevantDocuments,
      generalProcess: localized.generalProcess,
      whenAdviceRelevant: localized.whenAdviceRelevant,
      faqs: localized.faqs,
      featuredLocationSlugs: [...def.featuredLocationSlugs],
      featuredLocations,
      serviceLocationLinks,
      assignedAdvocates,
      relatedTopicSlugs: [...def.relatedTopicSlugs],
      relatedTopics,
      selectiveGuideCount: selectiveCountsByTopic.get(def.slug) ?? 0,
      proseFingerprintText: activeProse,
      fullFingerprintText: activeFull,
      proseWordCount: computeWordCount(activeFull),
      maxProseSimilarity: simResult?.maxProseSimilarity ?? 0,
      maxFullSimilarity: simResult?.maxFullSimilarity ?? 0,
      published: evaluation.published,
      verified: evaluation.verified,
      isIndexable: evaluation.indexable,
      indexationState: evaluation.indexationState,
      httpBehavior: evaluation.httpBehavior,
      validationReasons: evaluation.reasons,
    };
  });

  cachedTopicsByLocale.set(locale, entries);
  return entries;
}

function computeTopicLocationsForLocale(locale: Locale): TopicLocationEntry[] {
  const existing = cachedTopicLocationsByLocale.get(locale);
  if (existing) {
    return existing;
  }

  const isMr = locale === 'mr';
  const topics = computeTopicsForLocale(locale);
  const topicsBySlug = new Map(topics.map((t) => [t.slug, t]));
  const rawBySlug = new Map(LEGAL_TOPIC_DEFINITIONS.map((d) => [d.slug, d]));
  const locationsBySlug = new Map(getAllServiceLocations().map((loc) => [loc.slug, loc]));

  // Evaluate uniqueness strictly using local differentiation prose across Topic x Location peers
  const enSimMap = evaluateMatrixContentSimilarity(
    SELECTIVE_TOPIC_LOCATION_SEEDS.map((seed) => {
      const rawTopic = rawBySlug.get(seed.topicSlug)!;
      return {
        key: `${seed.topicSlug}:${seed.locationSlug}`,
        prose: [
          seed.en.subtitle,
          seed.en.localFocusParagraph,
          ...seed.en.localForumConsiderations,
          seed.en.documentsLocalNote,
        ].join(' '),
        fullText: buildTopicLocationFullText(seed.en, rawTopic.en),
      };
    }),
    { maxProseSimilarity: 0.45, maxFullSimilarity: 0.55 }
  );

  const mrSimMap = evaluateMatrixContentSimilarity(
    SELECTIVE_TOPIC_LOCATION_SEEDS.map((seed) => {
      const rawTopic = rawBySlug.get(seed.topicSlug)!;
      return {
        key: `${seed.topicSlug}:${seed.locationSlug}`,
        prose: [
          seed.mr.subtitle,
          seed.mr.localFocusParagraph,
          ...seed.mr.localForumConsiderations,
          seed.mr.documentsLocalNote,
        ].join(' '),
        fullText: buildTopicLocationFullText(seed.mr, rawTopic.mr),
      };
    }),
    { maxProseSimilarity: 0.45, maxFullSimilarity: 0.55 }
  );

  const entries: TopicLocationEntry[] = SELECTIVE_TOPIC_LOCATION_SEEDS.map((seed) => {
    const key = `${seed.topicSlug}:${seed.locationSlug}`;
    const rawTopic = rawBySlug.get(seed.topicSlug);
    const parentTopic = topicsBySlug.get(seed.topicSlug);
    const location = locationsBySlug.get(seed.locationSlug);
    if (!rawTopic || !parentTopic || !location) {
      throw new Error(`Invalid selective Topic x Location seed "${key}".`);
    }

    if (location.districtId !== seed.districtSlug) {
      throw new Error(
        `District mismatch on selective seed "${key}": expected "${location.districtId}", got "${seed.districtSlug}".`
      );
    }

    const districtRecord = getDistrictRecordBySlug(seed.districtSlug);
    const advocate = getAdvocateForLocation(seed.locationSlug, seed.districtSlug);
    const serviceMatrixEntry = getServiceLocationMatrixEntry(
      locale,
      parentTopic.practiceSlug,
      location.slug
    );
    const localizedSeed = isMr ? seed.mr : seed.en;

    const enProse = buildTopicLocationProseText(seed.en, rawTopic.en);
    const mrProse = buildTopicLocationProseText(seed.mr, rawTopic.mr);
    const activeProse = isMr ? mrProse : enProse;
    const activeFull = buildTopicLocationFullText(localizedSeed, isMr ? rawTopic.mr : rawTopic.en);

    const simResult: FingerprintSimilarityResult | undefined = isMr
      ? mrSimMap.get(key)
      : enSimMap.get(key);

    const evaluation = evaluateLegalTopicIndexability({
      topicSlug: key,
      practiceSlug: parentTopic.practiceSlug,
      hasPracticeScope:
        Boolean(districtRecord?.approved) &&
        location.isIndexable &&
        location.activeServiceClaim &&
        Boolean(serviceMatrixEntry?.isIndexable),
      editorialStatus: rawTopic.editorialStatus,
      verified: seed.verified && parentTopic.verified && location.verified,
      approvedForPublication: seed.approvedForPublication && rawTopic.approvedForPublication,
      approvedForIndexing: seed.approvedForIndexing && rawTopic.approvedForIndexing,
      hasEnContent: Boolean(seed.en.seoTitle && seed.en.localFocusParagraph),
      hasMrContent: Boolean(seed.mr.seoTitle && seed.mr.localFocusParagraph),
      enProse,
      mrProse,
      fingerprintResult: enSimMap.get(key),
    });

    const combinedFaqs: LegalTopicFaqItem[] = [
      {
        question: localizedSeed.faqQuestion,
        answer: localizedSeed.faqAnswer,
      },
      ...parentTopic.faqs.slice(0, 2),
    ];

    const subpath = `legal-resources/${seed.topicSlug}/${seed.locationSlug}`;

    return {
      key,
      locale,
      topicSlug: seed.topicSlug,
      topicTitle: parentTopic.title,
      topicH1: parentTopic.h1,
      topicHref: parentTopic.href,
      practiceSlug: parentTopic.practiceSlug,
      practiceNumber: parentTopic.practiceNumber,
      practiceTitle: parentTopic.practiceTitle,
      practiceHref: parentTopic.practiceHref,
      locationSlug: location.slug,
      locationName: isMr ? location.nameMr : location.name,
      locationDisplay: getLocationDisplay(location, locale),
      locationHref: localizedPath(locale, `areas-served/${location.districtId}/${location.slug}`),
      districtSlug: location.districtId,
      districtName: location.districtName[locale],
      districtHubHref: localizedPath(locale, `areas-served/${location.districtId}`),
      serviceLocationHref: localizedPath(
        locale,
        `practice/${parentTopic.practiceSlug}/${location.slug}`
      ),
      advocateId: advocate.advocateId,
      advocateSlug: advocate.slug,
      advocateName: advocate.name[locale],
      advocateDesignation: advocate.designation[locale],
      advocateHref: localizedPath(locale, `advocates/${advocate.slug}`),
      subpath,
      href: localizedPath(locale, subpath),
      enHref: localizedPath('en', subpath),
      mrHref: localizedPath('mr', subpath),
      seoTitle: localizedSeed.seoTitle,
      seoDescription: localizedSeed.seoDescription,
      h1: localizedSeed.h1,
      subtitle: localizedSeed.subtitle,
      localFocusParagraph: localizedSeed.localFocusParagraph,
      localForumConsiderations: localizedSeed.localForumConsiderations,
      documentsLocalNote: localizedSeed.documentsLocalNote,
      topicIntroduction: parentTopic.introduction,
      generalMeaning: parentTopic.generalMeaning,
      commonSituations: parentTopic.commonSituations,
      relevantDocuments: parentTopic.relevantDocuments,
      generalProcess: parentTopic.generalProcess,
      whenAdviceRelevant: parentTopic.whenAdviceRelevant,
      faqs: combinedFaqs,
      proseFingerprintText: activeProse,
      fullFingerprintText: activeFull,
      proseWordCount: computeWordCount(activeFull),
      maxProseSimilarity: simResult?.maxProseSimilarity ?? 0,
      maxFullSimilarity: simResult?.maxFullSimilarity ?? 0,
      published: evaluation.published,
      verified: evaluation.verified,
      isIndexable: evaluation.indexable,
      indexationState: evaluation.indexationState,
      httpBehavior: evaluation.httpBehavior,
      validationReasons: evaluation.reasons,
    };
  });

  cachedTopicLocationsByLocale.set(locale, entries);
  return entries;
}

export function getLegalResourcesUi(locale: Locale) {
  return LEGAL_RESOURCES_UI[locale];
}

export function getWithheldTopicCandidates(): readonly WithheldTopicCandidate[] {
  return WITHHELD_TOPIC_CANDIDATES;
}

export function isWithheldTopicSlug(slug: string): boolean {
  return WITHHELD_TOPIC_CANDIDATES.some((item) => item.slug === slug);
}

export function getAllLegalTopics(locale: Locale): LegalTopicEntry[] {
  return computeTopicsForLocale(locale);
}

export function getIndexableLegalTopics(locale: Locale): LegalTopicEntry[] {
  return computeTopicsForLocale(locale).filter((topic) => topic.isIndexable);
}

export function getLegalTopicBySlug(
  locale: Locale,
  slug: string
): LegalTopicEntry | undefined {
  if (isWithheldTopicSlug(slug)) {
    return undefined;
  }
  return computeTopicsForLocale(locale).find((topic) => topic.slug === slug);
}

export function getLegalTopicsForPractice(
  locale: Locale,
  practiceSlug: PracticeSlug
): LegalTopicEntry[] {
  return getIndexableLegalTopics(locale).filter((topic) => topic.practiceSlug === practiceSlug);
}

export function getLegalTopicsForLocation(
  locale: Locale,
  locationSlug: string,
  limit = 6
): LegalTopicEntry[] {
  const indexable = getIndexableLegalTopics(locale);
  const directFeatured = indexable.filter((topic) =>
    topic.featuredLocationSlugs.includes(locationSlug)
  );
  if (directFeatured.length >= 3) {
    return directFeatured.slice(0, limit);
  }
  // Ensure every district/taluka location page connects cleanly across practice domains without orphans.
  const seen = new Set(directFeatured.map((t) => t.slug));
  const combined = [...directFeatured];
  for (const slug of PRACTICE_SLUGS) {
    const firstInPractice = indexable.find((t) => t.practiceSlug === slug && !seen.has(t.slug));
    if (firstInPractice) {
      combined.push(firstInPractice);
      seen.add(firstInPractice.slug);
    }
    if (combined.length >= limit) break;
  }
  return combined.slice(0, limit);
}

export function getLegalTopicsForAdvocate(
  locale: Locale,
  advocateId: ResponsibleAdvocateId
): LegalTopicEntry[] {
  return getIndexableLegalTopics(locale).filter((topic) =>
    topic.assignedAdvocates.some((adv) => adv.advocateId === advocateId)
  );
}

export function getAllTopicLocationEntries(locale: Locale): TopicLocationEntry[] {
  return computeTopicLocationsForLocale(locale);
}

export function getIndexableTopicLocationEntries(locale: Locale): TopicLocationEntry[] {
  return computeTopicLocationsForLocale(locale).filter((entry) => entry.isIndexable);
}

export function getTopicLocationEntry(
  locale: Locale,
  topicSlug: string,
  locationSlug: string
): TopicLocationEntry | undefined {
  if (isWithheldTopicSlug(topicSlug)) {
    return undefined;
  }
  return computeTopicLocationsForLocale(locale).find(
    (entry) => entry.topicSlug === topicSlug && entry.locationSlug === locationSlug
  );
}

export function getTopicLocationEntriesForTopic(
  locale: Locale,
  topicSlug: string
): TopicLocationEntry[] {
  return getIndexableTopicLocationEntries(locale).filter((entry) => entry.topicSlug === topicSlug);
}

export function getTopicLocationEntriesForLocation(
  locale: Locale,
  locationSlug: string
): TopicLocationEntry[] {
  return getIndexableTopicLocationEntries(locale).filter(
    (entry) => entry.locationSlug === locationSlug
  );
}

export function getTopicLocationEntriesForDistrict(
  locale: Locale,
  districtSlug: DistrictSlug
): TopicLocationEntry[] {
  return getIndexableTopicLocationEntries(locale).filter(
    (entry) => entry.districtSlug === districtSlug
  );
}

export function getTopicLocationEntriesForAdvocate(
  locale: Locale,
  advocateId: ResponsibleAdvocateId
): TopicLocationEntry[] {
  return getIndexableTopicLocationEntries(locale).filter(
    (entry) => entry.advocateId === advocateId
  );
}

export function evaluateTopicGovernanceCandidate(
  input: Parameters<typeof evaluateLegalTopicIndexability>[0]
) {
  return evaluateLegalTopicIndexability(input);
}

export function getLegalResourcesSummary(): LegalResourcesGovernanceSummary {
  const topicsEn = computeTopicsForLocale('en');
  const topicsMr = computeTopicsForLocale('mr');
  const topicLocEn = computeTopicLocationsForLocale('en');
  const topicLocMr = computeTopicLocationsForLocale('mr');

  const topicsWithheldCount = WITHHELD_TOPIC_CANDIDATES.length;
  const topicsApplicableCount = topicsEn.length;
  const topicsCandidateCount = topicsWithheldCount + topicsApplicableCount;

  const topicsPublishedCount = topicsEn.filter((t) => t.published).length;
  const topicsVerifiedCount = topicsEn.filter((t) => t.verified).length;
  const topicsIndexableCount = topicsEn.filter((t) => t.isIndexable).length;

  const topicLocationsApplicableCount = topicLocEn.length;
  const topicLocationsPublishedCount = topicLocEn.filter((t) => t.published).length;
  const topicLocationsVerifiedCount = topicLocEn.filter((t) => t.verified).length;
  const topicLocationsIndexableCount = topicLocEn.filter((t) => t.isIndexable).length;

  const hubRoutesBilingual = 2;
  const topicRoutesBilingual = topicsIndexableCount * 2;
  const topicLocationRoutesBilingual = topicLocationsIndexableCount * 2;

  return {
    topicsCandidateCount,
    topicsWithheldCount,
    topicsApplicableCount,
    topicsPublishedCount,
    topicsVerifiedCount,
    topicsIndexableCount,
    topicLocationsApplicableCount,
    topicLocationsPublishedCount,
    topicLocationsVerifiedCount,
    topicLocationsIndexableCount,
    hubRoutesBilingual,
    topicRoutesBilingual,
    topicLocationRoutesBilingual,
    totalBilingualIndexableRoutes:
      hubRoutesBilingual + topicRoutesBilingual + topicLocationRoutesBilingual,
    maxTopicProseSimilarityEn: Math.max(...topicsEn.map((t) => t.maxProseSimilarity), 0),
    maxTopicProseSimilarityMr: Math.max(...topicsMr.map((t) => t.maxProseSimilarity), 0),
    maxTopicLocationProseSimilarityEn: Math.max(...topicLocEn.map((t) => t.maxProseSimilarity), 0),
    maxTopicLocationProseSimilarityMr: Math.max(...topicLocMr.map((t) => t.maxProseSimilarity), 0),
  };
}
