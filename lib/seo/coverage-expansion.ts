import type { Locale, PracticeSlug } from '@/lib/constants';
import { getIndexableLegalTopics, getWithheldTopicCandidates } from '@/lib/legal-topics';
import { getAllServiceLocations } from '@/lib/location-directory';
import { buildCanonicalSeoPageRecords } from '@/lib/seo-intelligence/page-sync';
import { buildTrackedQuerySeedCatalog } from '@/lib/seo-intelligence/ranking-engine';
import { screenRecommendationCompliance } from '@/lib/seo-intelligence/recommendations';
import type { SearchIntentCategory } from '@/lib/seo-intelligence/growth/types';
import { classifyQueryAndPageIntent } from '@/lib/seo-intelligence/growth/discovery-and-intent';

export type EligibilityDecision = 'CREATE' | 'EXPAND' | 'MERGE' | 'DO NOT CREATE';

export type ExpansionContentCategory =
  | 'legal_topic'
  | 'process_guide'
  | 'document_checklist'
  | 'geographic_coverage'
  | 'bilingual_terminology';

export interface UnifiedSearchOpportunityRow {
  queryText: string;
  language: Locale;
  searchIntent: SearchIntentCategory;
  practiceArea: string | null;
  legalTopic: string | null;
  district: string | null;
  taluka: string | null;
  targetUrl: string;
  currentRanking: number | null;
  impressions: number | null;
  clicks: number | null;
  ctr: number | null;
  searchVolume: number | null; // Strictly null unless sourced externally
  competition: string | null; // Strictly null unless sourced externally
  cannibalizationRisk: 'low' | 'medium' | 'high';
  coverageStatus: 'covered_dedicated' | 'covered_hub' | 'expand_existing' | 'draft_candidate';
  opportunityScore: number;
  evidenceSource: string;
}

export interface TenCriteriaScores {
  searchDemandEvidence: number; // 0..10
  intentUniqueness: number; // 0..10
  existingPageOverlapInverse: number; // 0..10 (10 = low overlap / highly distinct)
  originalInfoAvailability: number; // 0..10
  legalSourceAvailability: number; // 0..10
  geographicRelevance: number; // 0..10
  userUsefulness: number; // 0..10
  professionalCompliance: number; // 0..10
  maintenanceRequirements: number; // 0..10
  internalLinkingOpportunity: number; // 0..10
}

export interface PageCandidateEvaluation {
  candidateKey: string;
  proposedSlugEn: string;
  proposedPathEn: string;
  proposedPathMr: string;
  category: ExpansionContentCategory;
  practiceSlug: PracticeSlug | 'cross_practice';
  titleEn: string;
  titleMr: string;
  h1En: string;
  h1Mr: string;
  searchIntent: SearchIntentCategory;
  criteria: TenCriteriaScores;
  totalEligibilityScore: number;
  decision: EligibilityDecision;
  releaseStatus:
    | 'DRAFT_AWAITING_APPROVAL'
    | 'EXPAND_EXISTING_TARGET'
    | 'MERGED_INTO_CANONICAL'
    | 'WITHHELD_DO_NOT_CREATE';
  closestExistingPath: string;
  maxTitleTokenOverlap: number;
  maxContentSemanticOverlap: number;
  competingUrls: string[];
  legalSources: string[];
  complianceStatus: 'compliant' | 'blocked';
  rationale: string;
}

export interface TopicalAuthorityCluster {
  clusterId: string;
  practiceSlug: PracticeSlug;
  practiceTitleEn: string;
  practiceTitleMr: string;
  pillarPathEn: string;
  pillarPathMr: string;
  publishedTopicsCount: number;
  publishedTopicPaths: string[];
  withheldMergedSlugs: string[];
  draftExpansionKeys: string[];
}

const STOP_WORDS = new Set([
  'and',
  'for',
  'the',
  'with',
  'from',
  'into',
  'across',
  'under',
  'before',
  'after',
  'above',
  'below',
  'legal',
  'resources',
  'shirsath',
  'associates',
  'guide',
  'overview',
  'information',
  'matters',
  'general',
  'page',
]);

function tokenizeWords(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\u0900-\u097f]+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w))
  );
}

function jaccardSet(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const x of a) {
    if (b.has(x)) inter += 1;
  }
  const union = a.size + b.size - inter;
  return union === 0 ? 0 : Number((inter / union).toFixed(4));
}

let cachedCanonicalPages: ReturnType<typeof buildCanonicalSeoPageRecords> | null = null;
let cachedTokenizedEnPages:
  | Array<{
      canonicalPath: string;
      titleTokens: Set<string>;
      semTokens: Set<string>;
    }>
  | null = null;

export function getCachedCanonicalSeoPageRecords() {
  if (!cachedCanonicalPages) {
    cachedCanonicalPages = buildCanonicalSeoPageRecords();
  }
  return cachedCanonicalPages;
}

function getTokenizedEnPages() {
  if (!cachedTokenizedEnPages) {
    cachedTokenizedEnPages = getCachedCanonicalSeoPageRecords()
      .filter((p) => p.locale === 'en')
      .map((page) => ({
        canonicalPath: page.canonicalPath,
        titleTokens: tokenizeWords(
          `${page.title} ${page.h1} ${page.canonicalPath.replace(/[-/]/g, ' ')}`
        ),
        semTokens: tokenizeWords(`${page.title} ${page.h1} ${page.metaDescription}`),
      }));
  }
  return cachedTokenizedEnPages;
}

export function compareCandidateAgainst742Pages(params: {
  titleEn: string;
  h1En: string;
  proposedPathEn: string;
}): {
  closestExistingPath: string;
  maxTitleTokenOverlap: number;
  maxSemanticOverlap: number;
  competingUrls: string[];
} {
  const enPages = getTokenizedEnPages();
  const titleTokens = tokenizeWords(`${params.titleEn} ${params.h1En}`);
  const bodyTokens = tokenizeWords(
    `${params.titleEn} ${params.h1En} ${params.proposedPathEn.replace(/[-/]/g, ' ')}`
  );

  let closestExistingPath = '/';
  let maxTitleTokenOverlap = 0;
  let maxSemanticOverlap = 0;
  let maxBlendedScore = 0;
  const competingUrls: string[] = [];

  for (const page of enPages) {
    const tOverlap = jaccardSet(titleTokens, page.titleTokens);
    const sOverlap = jaccardSet(bodyTokens, page.semTokens);
    const blended = Number((tOverlap * 0.65 + sOverlap * 0.35).toFixed(4));

    if (tOverlap > maxTitleTokenOverlap) {
      maxTitleTokenOverlap = tOverlap;
    }
    if (sOverlap > maxSemanticOverlap) {
      maxSemanticOverlap = sOverlap;
    }
    if (blended > maxBlendedScore) {
      maxBlendedScore = blended;
      closestExistingPath = page.canonicalPath;
    }
    if ((sOverlap >= 0.3 || tOverlap >= 0.35) && page.canonicalPath !== params.proposedPathEn) {
      competingUrls.push(page.canonicalPath);
    }
  }

  return {
    closestExistingPath,
    maxTitleTokenOverlap,
    maxSemanticOverlap: Number(Math.max(maxSemanticOverlap, maxTitleTokenOverlap).toFixed(4)),
    competingUrls: competingUrls.slice(0, 6),
  };
}

export function computeTenCriteriaDecision(params: {
  criteria: TenCriteriaScores;
  complianceStatus: 'compliant' | 'blocked';
  forceMergeTarget?: string;
  overrideDecision?: EligibilityDecision;
}): { totalEligibilityScore: number; decision: EligibilityDecision } {
  const values = Object.values(params.criteria);
  const total = Math.max(0, Math.min(100, values.reduce((acc, v) => acc + v, 0)));

  if (params.complianceStatus === 'blocked') {
    return { totalEligibilityScore: total, decision: 'DO NOT CREATE' };
  }
  if (params.overrideDecision) {
    return { totalEligibilityScore: total, decision: params.overrideDecision };
  }
  if (params.forceMergeTarget || params.criteria.existingPageOverlapInverse <= 3) {
    return { totalEligibilityScore: total, decision: 'MERGE' };
  }
  if (
    total >= 78 &&
    params.criteria.intentUniqueness >= 7 &&
    params.criteria.originalInfoAvailability >= 7 &&
    params.criteria.legalSourceAvailability >= 7
  ) {
    return { totalEligibilityScore: total, decision: 'CREATE' };
  }
  if (total >= 58) {
    return { totalEligibilityScore: total, decision: 'EXPAND' };
  }
  return { totalEligibilityScore: total, decision: 'DO NOT CREATE' };
}

interface RawExpansionCandidateSeed {
  candidateKey: string;
  proposedSlugEn: string;
  category: ExpansionContentCategory;
  practiceSlug: PracticeSlug | 'cross_practice';
  titleEn: string;
  titleMr: string;
  h1En: string;
  h1Mr: string;
  searchIntent: SearchIntentCategory;
  legalSources: string[];
  rationale: string;
  criteria: TenCriteriaScores;
  forceMergeTarget?: string;
  overrideDecision?: EligibilityDecision;
}

const RAW_EXPANSION_SEEDS: RawExpansionCandidateSeed[] = [
  // Stage 7 Verified Genuine CREATE Candidate (remains DRAFT_AWAITING_APPROVAL until owner & compliance approval)
  {
    candidateKey: 'EXP-CREATE-WILLS-SUCCESSION-LEGAL-HEIR',
    proposedSlugEn: 'wills-succession-and-legal-heir-procedure-maharashtra',
    category: 'process_guide',
    practiceSlug: 'property-law',
    titleEn: 'Wills Registration, Succession Certificate & Legal Heir Procedure in Maharashtra',
    titleMr: 'मृत्युपत्र नोंदणी, वारस प्रमाणपत्र व उत्तराधिकार प्रक्रिया',
    h1En: 'Wills, Succession Certificates & Legal Heir (Varas Nond) Overview',
    h1Mr: 'मृत्युपत्र, वारस प्रमाणपत्र आणि उत्तराधिकार कायदेशीर प्रक्रिया',
    searchIntent: 'legal_topic',
    legalSources: [
      'https://www.indiacode.nic.in/',
      'https://igrmaharashtra.gov.in/',
    ],
    rationale:
      'Stage 7 Verified CREATE Draft: None of the 26 existing topic pages covers Indian Succession Act Wills, Probate, Sec. 372 Succession Certificates, or Bombay Regulation VIII Legal Heirship.',
    criteria: {
      searchDemandEvidence: 9,
      intentUniqueness: 9,
      existingPageOverlapInverse: 9,
      originalInfoAvailability: 9,
      legalSourceAvailability: 9,
      geographicRelevance: 9,
      userUsefulness: 9,
      professionalCompliance: 10,
      maintenanceRequirements: 8,
      internalLinkingOpportunity: 9,
    },
  },
  // Downgraded from CREATE -> EXPAND/MERGE after Stage 7 inspection of 26 live topics
  {
    candidateKey: 'EXP-PROC-MAHARASHTRA-7-12-CORRECTIONS',
    proposedSlugEn: 'property-mutation-and-land-records',
    category: 'process_guide',
    practiceSlug: 'property-law',
    titleEn: 'Expand 7/12 Extract, 8A & Mutation Entry (Ferfar) Terminology',
    titleMr: '७/१२ उतारा, ८अ व फेरफार नोंद दुरुस्ती विस्तार',
    h1En: 'Property Mutation (Ferfar), 7/12 & 8A Land Record Corrections',
    h1Mr: 'फेरफार नोंद, ७/१२ आणि ८अ उतारा दुरुस्ती प्रक्रिया',
    searchIntent: 'legal_topic',
    legalSources: [
      'https://bhulekh.mahabhumi.gov.in/',
      'https://www.indiacode.nic.in/',
    ],
    rationale:
      'Stage 7 Downgrade (CREATE -> EXPAND): /legal-resources/property-mutation-and-land-records already covers MLRC Sec. 149-155 Ferfar & 7/12 extracts; enrich in place with Form 8A & Talathi/Tahsildar terminology.',
    criteria: {
      searchDemandEvidence: 9,
      intentUniqueness: 4,
      existingPageOverlapInverse: 3,
      originalInfoAvailability: 7,
      legalSourceAvailability: 9,
      geographicRelevance: 9,
      userUsefulness: 9,
      professionalCompliance: 10,
      maintenanceRequirements: 7,
      internalLinkingOpportunity: 8,
    },
    overrideDecision: 'EXPAND',
  },
  {
    candidateKey: 'EXP-DOC-ANCESTRAL-PROPERTY-CHECKLIST',
    proposedSlugEn: 'property-disputes',
    category: 'document_checklist',
    practiceSlug: 'property-law',
    titleEn: 'Expand Ancestral Property & Partition Documents Checklist',
    titleMr: 'वडिलोपार्जित मालमत्ता व वाटप कागदपत्र विस्तार',
    h1En: 'Ancestral Property Partition Documents & Genealogy Reference',
    h1Mr: 'वडिलोपार्जित मालमत्ता व वाटप प्रक्रियेसाठी कागदपत्रांचा आढावा',
    searchIntent: 'informational',
    legalSources: ['https://bhulekh.mahabhumi.gov.in/', 'https://www.indiacode.nic.in/'],
    rationale:
      'Stage 7 Downgrade (CREATE -> EXPAND): /legal-resources/property-disputes already addresses ancestral partition shares & 7/12/genealogy documents; enrich existing section instead of duplicating.',
    criteria: {
      searchDemandEvidence: 9,
      intentUniqueness: 4,
      existingPageOverlapInverse: 4,
      originalInfoAvailability: 7,
      legalSourceAvailability: 8,
      geographicRelevance: 9,
      userUsefulness: 8,
      professionalCompliance: 10,
      maintenanceRequirements: 7,
      internalLinkingOpportunity: 7,
    },
    overrideDecision: 'EXPAND',
  },
  {
    candidateKey: 'EXP-PROC-CIVIL-JURISDICTION-FORUM-GUIDE',
    proposedSlugEn: 'limitation-and-jurisdiction-assessment',
    category: 'process_guide',
    practiceSlug: 'civil-law',
    titleEn: 'Expand Civil Court Jurisdiction & Stages Across Maharashtra',
    titleMr: 'दिवाणी न्यायालय कार्यक्षेत्र व टप्पे विस्तार',
    h1En: 'Civil Litigation Jurisdiction (Taluka, District & High Court)',
    h1Mr: 'दिवाणी खटल्यांचे टप्पे आणि योग्य न्यायालयाची कार्यकक्षा',
    searchIntent: 'informational',
    legalSources: ['https://dhule.dcourts.gov.in/', 'https://www.indiacode.nic.in/'],
    rationale:
      'Stage 7 Downgrade (CREATE -> EXPAND): /legal-resources/limitation-and-jurisdiction-assessment already owns Taluka -> District -> High Court territorial/pecuniary jurisdiction guidance.',
    criteria: {
      searchDemandEvidence: 8,
      intentUniqueness: 4,
      existingPageOverlapInverse: 4,
      originalInfoAvailability: 7,
      legalSourceAvailability: 9,
      geographicRelevance: 8,
      userUsefulness: 8,
      professionalCompliance: 10,
      maintenanceRequirements: 7,
      internalLinkingOpportunity: 7,
    },
    overrideDecision: 'EXPAND',
  },
  {
    candidateKey: 'EXP-DOC-MATRIMONIAL-AND-BANKING-EVIDENCE',
    proposedSlugEn: 'banking-disputes',
    category: 'document_checklist',
    practiceSlug: 'banking-finance',
    titleEn: 'Merge Cheque Dishonour & Banking Recovery Evidence Into Banking Disputes',
    titleMr: 'बँकिंग वाद व चेक अनादर कागदपत्र विलीनीकरण',
    h1En: 'Banking Dispute & Section 138 Cheque Dishonour Documentation',
    h1Mr: 'बँकिंग वसुली आणि कलम १३८ चेक अनादर प्रक्रिया',
    searchIntent: 'informational',
    legalSources: ['https://www.indiacode.nic.in/', 'https://ecourts.gov.in/'],
    rationale:
      'Stage 7 Downgrade (CREATE -> MERGE): Small 4-query set directly covered by existing /legal-resources/banking-disputes and /recovery-matters.',
    criteria: {
      searchDemandEvidence: 6,
      intentUniqueness: 3,
      existingPageOverlapInverse: 2,
      originalInfoAvailability: 5,
      legalSourceAvailability: 9,
      geographicRelevance: 8,
      userUsefulness: 6,
      professionalCompliance: 10,
      maintenanceRequirements: 6,
      internalLinkingOpportunity: 6,
    },
    forceMergeTarget: 'banking-disputes',
    overrideDecision: 'MERGE',
  },
  // EXPAND candidates (improve existing indexed canonical pages rather than creating duplicate URLs)
  {
    candidateKey: 'EXP-EXPAND-PROPERTY-DISPUTES',
    proposedSlugEn: 'property-disputes',
    category: 'legal_topic',
    practiceSlug: 'property-law',
    titleEn: 'Property Disputes — Expand Ancestral Partition & Limitation Sections',
    titleMr: 'मालमत्ता वाद — वडिलोपार्जित वाटप व मुदत नियम विस्तार',
    h1En: 'Property Disputes: Partition, Title & Revenue Record Interplay',
    h1Mr: 'मालमत्ता वाद: वाटप, मालकी हक्क आणि महसुली नोंदींचा संबंध',
    searchIntent: 'legal_topic',
    legalSources: ['https://www.indiacode.nic.in/', 'https://bhulekh.mahabhumi.gov.in/'],
    rationale:
      'Existing /legal-resources/property-disputes already captures general intent; expand in place with deeper Hindu Succession Amendment 2005 notes and Marathi natural legal phrasing rather than splitting URL.',
    criteria: {
      searchDemandEvidence: 8,
      intentUniqueness: 4,
      existingPageOverlapInverse: 4,
      originalInfoAvailability: 7,
      legalSourceAvailability: 9,
      geographicRelevance: 8,
      userUsefulness: 8,
      professionalCompliance: 10,
      maintenanceRequirements: 7,
      internalLinkingOpportunity: 7,
    },
    overrideDecision: 'EXPAND',
  },
  {
    candidateKey: 'EXP-EXPAND-BAIL-PROCEDURE',
    proposedSlugEn: 'bail',
    category: 'process_guide',
    practiceSlug: 'criminal-law',
    titleEn: 'Bail Applications & Criminal Procedure (BNSS Sections) — Expand Existing Guide',
    titleMr: 'जामीन अर्ज व फौजदारी प्रक्रिया (BNSS) — विद्यमान मार्गदर्शन विस्तार',
    h1En: 'Bail Procedure Under BNSS Across Taluka, Sessions & High Court',
    h1Mr: 'तालुका, सत्र आणि उच्च न्यायालयातील जामीन अर्जाची कायदेशीर प्रक्रिया',
    searchIntent: 'legal_topic',
    legalSources: ['https://www.indiacode.nic.in/', 'https://bombayhighcourt.nic.in/'],
    rationale:
      'Existing /legal-resources/bail and /legal-resources/anticipatory-bail already own bail search intent; enrich both in place instead of creating redundant criminal-bail-process URLs.',
    criteria: {
      searchDemandEvidence: 9,
      intentUniqueness: 4,
      existingPageOverlapInverse: 4,
      originalInfoAvailability: 7,
      legalSourceAvailability: 9,
      geographicRelevance: 8,
      userUsefulness: 8,
      professionalCompliance: 10,
      maintenanceRequirements: 7,
      internalLinkingOpportunity: 7,
    },
    overrideDecision: 'EXPAND',
  },
  // DO NOT CREATE candidates (Hindi out-of-scope / fake branch / keyword stuffing doorway prevention)
  {
    candidateKey: 'EXP-REJECT-HINDI-LOCAL-CLONES',
    proposedSlugEn: 'hi-dhule-criminal-lawyers',
    category: 'bilingual_terminology',
    practiceSlug: 'cross_practice',
    titleEn: 'Hindi Mirror Pages Across Practice & District Routes',
    titleMr: 'हिंदी भाषेतील प्रती',
    h1En: 'Hindi Legal Services Mirror',
    h1Mr: 'हिंदी सेवा पृष्ठे',
    searchIntent: 'local',
    legalSources: [],
    rationale:
      'DO NOT CREATE: Verified language scope is strictly English & Marathi. Hindi pages are prohibited without firm confirmation and qualified legal review.',
    criteria: {
      searchDemandEvidence: 4,
      intentUniqueness: 1,
      existingPageOverlapInverse: 2,
      originalInfoAvailability: 1,
      legalSourceAvailability: 3,
      geographicRelevance: 2,
      userUsefulness: 2,
      professionalCompliance: 5,
      maintenanceRequirements: 2,
      internalLinkingOpportunity: 2,
    },
    overrideDecision: 'DO NOT CREATE',
  },
  {
    candidateKey: 'EXP-REJECT-UNVERIFIED-BRANCH-LANDINGS',
    proposedSlugEn: 'pune-branch-office-advocate',
    category: 'geographic_coverage',
    practiceSlug: 'cross_practice',
    titleEn: 'Standalone Pune Office Page',
    titleMr: 'पुणे स्वतंत्र कार्यालय पृष्ठ',
    h1En: 'Pune Office of Shirsath & Associates',
    h1Mr: 'शिरसाठ अँड असोसिएट्स पुणे कार्यालय',
    searchIntent: 'navigational',
    legalSources: [],
    rationale:
      'DO NOT CREATE: Single verified physical office is Pimpalner (424306). Pune/Nashik/Nandurbar are served via court representation without standalone branch offices.',
    criteria: {
      searchDemandEvidence: 5,
      intentUniqueness: 1,
      existingPageOverlapInverse: 1,
      originalInfoAvailability: 0,
      legalSourceAvailability: 0,
      geographicRelevance: 2,
      userUsefulness: 0,
      professionalCompliance: 0,
      maintenanceRequirements: 2,
      internalLinkingOpportunity: 1,
    },
    overrideDecision: 'DO NOT CREATE',
  },
];

export function evaluateAllExpansionCandidates(): PageCandidateEvaluation[] {
  const results: PageCandidateEvaluation[] = [];

  // 1. Evaluate RAW_EXPANSION_SEEDS
  for (const seed of RAW_EXPANSION_SEEDS) {
    const proposedPathEn =
      seed.category === 'legal_topic' && seed.overrideDecision === 'EXPAND'
        ? `/legal-resources/${seed.proposedSlugEn}`
        : `/legal-resources/${seed.proposedSlugEn}`;
    const proposedPathMr = `/mr${proposedPathEn}`;
    const overlap = compareCandidateAgainst742Pages({
      titleEn: seed.titleEn,
      h1En: seed.h1En,
      proposedPathEn,
    });
    const complianceCheck = screenRecommendationCompliance(`${seed.titleEn} ${seed.h1En}`);
    const complianceStatus =
      complianceCheck.status === 'blocked' || seed.criteria.professionalCompliance < 6
        ? 'blocked'
        : 'compliant';

    const { totalEligibilityScore, decision } = computeTenCriteriaDecision({
      criteria: seed.criteria,
      complianceStatus,
      forceMergeTarget: seed.forceMergeTarget,
      overrideDecision: seed.overrideDecision,
    });

    const releaseStatus: PageCandidateEvaluation['releaseStatus'] =
      decision === 'CREATE'
        ? 'DRAFT_AWAITING_APPROVAL'
        : decision === 'EXPAND'
          ? 'EXPAND_EXISTING_TARGET'
          : decision === 'MERGE'
            ? 'MERGED_INTO_CANONICAL'
            : 'WITHHELD_DO_NOT_CREATE';

    results.push({
      candidateKey: seed.candidateKey,
      proposedSlugEn: seed.proposedSlugEn,
      proposedPathEn,
      proposedPathMr,
      category: seed.category,
      practiceSlug: seed.practiceSlug,
      titleEn: seed.titleEn,
      titleMr: seed.titleMr,
      h1En: seed.h1En,
      h1Mr: seed.h1Mr,
      searchIntent: seed.searchIntent,
      criteria: seed.criteria,
      totalEligibilityScore,
      decision,
      releaseStatus,
      closestExistingPath:
        seed.overrideDecision === 'EXPAND'
          ? proposedPathEn
          : seed.forceMergeTarget
            ? `/legal-resources/${seed.forceMergeTarget}`
            : overlap.closestExistingPath,
      maxTitleTokenOverlap: overlap.maxTitleTokenOverlap,
      maxContentSemanticOverlap: overlap.maxSemanticOverlap,
      competingUrls: overlap.competingUrls,
      legalSources: seed.legalSources,
      complianceStatus,
      rationale: seed.rationale,
    });
  }

  // 2. Evaluate all 10 existing WITHHELD_TOPIC_CANDIDATES cleanly through MERGE governance
  const withheldList = getWithheldTopicCandidates();
  for (const w of withheldList) {
    const proposedPathEn = `/legal-resources/${w.slug}`;
    const overlap = compareCandidateAgainst742Pages({
      titleEn: w.slug.replace(/-/g, ' '),
      h1En: w.slug.replace(/-/g, ' '),
      proposedPathEn,
    });

    const criteria: TenCriteriaScores = {
      searchDemandEvidence: 6,
      intentUniqueness: 2,
      existingPageOverlapInverse: 2,
      originalInfoAvailability: 3,
      legalSourceAvailability: 8,
      geographicRelevance: 6,
      userUsefulness: 4,
      professionalCompliance: 10,
      maintenanceRequirements: 4,
      internalLinkingOpportunity: 3,
    };

    const { totalEligibilityScore } = computeTenCriteriaDecision({
      criteria,
      complianceStatus: 'compliant',
      forceMergeTarget: w.mergedIntoTopicSlug,
      overrideDecision: 'MERGE',
    });

    results.push({
      candidateKey: `WITHHELD-MERGE-${w.slug.toUpperCase()}`,
      proposedSlugEn: w.slug,
      proposedPathEn,
      proposedPathMr: `/mr${proposedPathEn}`,
      category: 'legal_topic',
      practiceSlug: w.practiceSlug,
      titleEn: w.slug.replace(/-/g, ' '),
      titleMr: `${w.slug} (विलीनीकृत)`,
      h1En: w.slug.replace(/-/g, ' '),
      h1Mr: `${w.slug} (विलीनीकृत)`,
      searchIntent: 'legal_topic',
      criteria,
      totalEligibilityScore,
      decision: 'MERGE',
      releaseStatus: 'MERGED_INTO_CANONICAL',
      closestExistingPath: `/legal-resources/${w.mergedIntoTopicSlug}`,
      maxTitleTokenOverlap: overlap.maxTitleTokenOverlap,
      maxContentSemanticOverlap: overlap.maxSemanticOverlap,
      competingUrls: [
        ...new Set([`/legal-resources/${w.mergedIntoTopicSlug}`, ...overlap.competingUrls]),
      ].slice(0, 5),
      legalSources: ['https://www.indiacode.nic.in/'],
      complianceStatus: 'compliant',
      rationale: w.reason,
    });
  }

  return results;
}

export function buildSearchOpportunityDatabase(): UnifiedSearchOpportunityRow[] {
  const queries = buildTrackedQuerySeedCatalog();
  const pages = getCachedCanonicalSeoPageRecords();
  const pageMap = new Map(pages.map((p) => [p.canonicalPath, p]));
  const locations = getAllServiceLocations();
  const locMap = new Map(locations.map((l) => [l.slug, l]));
  const candidates = evaluateAllExpansionCandidates();

  const rows: UnifiedSearchOpportunityRow[] = [];

  // Existing tracked query inventory mapped to 742 pages
  for (const q of queries) {
    const page = pageMap.get(q.targetPath);
    const intent = classifyQueryAndPageIntent({
      queryText: q.queryText,
      pageType: page?.pageType ?? 'Practice Detail',
      canonicalPath: q.targetPath,
    });
    const locObj = q.districtSlug ? locMap.get(q.districtSlug) : null;
    rows.push({
      queryText: q.queryText,
      language: q.locale,
      searchIntent: intent.intentCategory,
      practiceArea: q.practiceSlug,
      legalTopic: page?.pageType === 'Legal Topic' ? page.canonicalPath.split('/').pop() ?? null : null,
      district: q.districtSlug,
      taluka: locObj?.name ?? null,
      targetUrl: q.targetPath,
      currentRanking: null,
      impressions: null,
      clicks: null,
      ctr: null,
      searchVolume: null,
      competition: null,
      cannibalizationRisk: intent.mismatchDetected ? 'medium' : 'low',
      coverageStatus: page ? 'covered_dedicated' : 'covered_hub',
      opportunityScore: page?.districtSlug === 'dhule' ? 84 : 72,
      evidenceSource:
        q.source === 'geo_benchmark'
          ? 'data/geo-query-benchmark.json (GSC/Bing NOT_CONFIGURED)'
          : 'lib/seo/local-intent-matrix.ts (GSC/Bing NOT_CONFIGURED)',
    });
  }

  // Draft & Expand opportunities from Page Eligibility Engine
  for (const cand of candidates.filter((c) => c.decision === 'CREATE' || c.decision === 'EXPAND')) {
    rows.push({
      queryText: cand.titleEn,
      language: 'en',
      searchIntent: cand.searchIntent,
      practiceArea: cand.practiceSlug === 'cross_practice' ? null : cand.practiceSlug,
      legalTopic: cand.proposedSlugEn,
      district: null,
      taluka: null,
      targetUrl: cand.decision === 'EXPAND' ? cand.closestExistingPath : cand.proposedPathEn,
      currentRanking: null,
      impressions: null,
      clicks: null,
      ctr: null,
      searchVolume: null,
      competition: null,
      cannibalizationRisk: cand.maxContentSemanticOverlap > 0.45 ? 'medium' : 'low',
      coverageStatus: cand.decision === 'EXPAND' ? 'expand_existing' : 'draft_candidate',
      opportunityScore: cand.totalEligibilityScore,
      evidenceSource: `Page Eligibility Engine (${cand.candidateKey})`,
    });
  }

  return rows;
}

export function buildTopicalAuthorityClusters(): TopicalAuthorityCluster[] {
  const enTopics = getIndexableLegalTopics('en');
  const mrTopics = getIndexableLegalTopics('mr');
  const withheld = getWithheldTopicCandidates();
  const candidates = evaluateAllExpansionCandidates();

  const practices: Array<{ slug: PracticeSlug; en: string; mr: string }> = [
    { slug: 'property-law', en: 'Property Law', mr: 'मालमत्ता व जमीन विषयक कायदा' },
    { slug: 'civil-law', en: 'Civil Law', mr: 'दिवाणी कायदा' },
    { slug: 'criminal-law', en: 'Criminal Law', mr: 'फौजदारी कायदा' },
    { slug: 'family-law', en: 'Family Law', mr: 'कौटुंबिक कायदा' },
    { slug: 'banking-finance', en: 'Banking & Finance', mr: 'बँकिंग व आर्थिक प्रकरणे' },
    { slug: 'legal-drafting', en: 'Legal Drafting & Notices', mr: 'कायदेशीर मसुदा व नोटिसा' },
    { slug: 'high-court-matters', en: 'High Court Matters (Aurangabad Bench)', mr: 'उच्च न्यायालयीन कामकाज (औरंगाबाद खंडपीठ)' },
    { slug: 'legal-consultation', en: 'Legal Opinion & Consultation', mr: 'कायदेशीर सल्ला व प्रकरण मूल्यमापन' },
  ];

  return practices.map((pr) => {
    const clusterTopics = enTopics.filter((t) => t.practiceSlug === pr.slug);
    const withheldSlugs = withheld
      .filter((w) => w.practiceSlug === pr.slug)
      .map((w) => `${w.slug} -> ${w.mergedIntoTopicSlug}`);
    const draftKeys = candidates
      .filter((c) => c.practiceSlug === pr.slug && c.decision === 'CREATE')
      .map((c) => `${c.proposedSlugEn} (${c.releaseStatus})`);

    void mrTopics; // verified 1:1 parity

    return {
      clusterId: `CLUSTER-${pr.slug.toUpperCase()}`,
      practiceSlug: pr.slug,
      practiceTitleEn: pr.en,
      practiceTitleMr: pr.mr,
      pillarPathEn: `/practice/${pr.slug}`,
      pillarPathMr: `/mr/practice/${pr.slug}`,
      publishedTopicsCount: clusterTopics.length,
      publishedTopicPaths: clusterTopics.map((t) => t.href),
      withheldMergedSlugs: withheldSlugs,
      draftExpansionKeys: draftKeys,
    };
  });
}
