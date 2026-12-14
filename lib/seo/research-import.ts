import rawWorkbook from '@/data/search-research-import.json';
import { type Locale, type PracticeSlug } from '@/lib/constants';
import { getAdvocateForDistrict } from '@/lib/advocate-mapping';
import { getAllDistrictSlugs, getAllServiceLocations } from '@/lib/location-directory';
import { screenRecommendationCompliance } from '@/lib/seo-intelligence/recommendations';
import { compareCandidateAgainst742Pages, getCachedCanonicalSeoPageRecords } from '@/lib/seo/coverage-expansion';

export type ResearchClusterDecision =
  | 'CREATE'
  | 'EXPAND'
  | 'MERGE'
  | 'REJECT'
  | 'HOLD FOR LEGAL REVIEW';

export type DetectedLanguageBucket =
  | 'english'
  | 'marathi_devanagari'
  | 'marathi_roman'
  | 'hinglish'
  | 'hindi_devanagari'
  | 'urdu_script'
  | 'hinglish_urdu'
  | 'spelling_variant'
  | 'voice_query';

export type LocationReconciliationStatus =
  | 'existing_canonical_match'
  | 'spelling_variant_canonical_match'
  | 'taluka_hq_synonym_match'
  | 'primary_office_hq_within_taluka'
  | 'sub_taluka_or_urban_area_unapproved';

export interface ImportedKeywordRow {
  rowNumber: number;
  index: number;
  category: string;
  keyword: string;
  intentType: string;
  priority: string;
  language: string;
}

export interface ImportedLocationRow {
  rowNumber: number;
  index: number;
  state: string;
  district: string;
  taluka: string;
  cityOrArea: string;
  type: string;
  focus: string;
  localCourt: string | null;
}

export interface ImportedComboRow {
  rowNumber: number;
  index: number;
  district: string;
  cityOrArea: string;
  baseKeyword: string;
  finalTitle: string;
  category: string;
}

export interface WorkbookImportAudit {
  sourceFile: string;
  sheetCounts: {
    keywords: number;
    locations: number;
    pageCombos: number;
    pagePatterns: number;
    notes: number;
  };
  duplicateKeywordsExact: Array<{ keyword: string; count: number; rowNumbers: number[] }>;
  locationsMissingLocalCourtCount: number;
  locationsWithVerifyTagCount: number;
  placeholderKeywordCount: number;
  spellingVariantKeywordCount: number;
  voiceStyleKeywordCount: number;
  complianceRiskKeywordCount: number;
  comboUniqueCities: number;
  comboUniqueBaseKeywords: number;
  combosBlockedReason: string;
}

export interface ReconciledLocationRow {
  rowNumber: number;
  index: number;
  district: string;
  taluka: string;
  cityOrArea: string;
  type: string;
  focus: string;
  rawLocalCourt: string | null;
  reconciliationStatus: LocationReconciliationStatus;
  matchedCanonicalSlug: string | null;
  matchedCanonicalUrlEn: string | null;
  matchedCanonicalUrlMr: string | null;
  assignedAdvocateSlug: string;
  talukaMismatch: boolean;
  districtMismatch: boolean;
  spellingVariantNote: string | null;
  courtVerificationStatus: 'missing_unverified' | 'requires_verification';
  singleOfficeRuleCompliant: boolean;
  publicExpansionAction: 'RETAIN_CANONICAL_ONLY' | 'RETAIN_OFFICE_AND_TALUKA' | 'DO_NOT_AUTO_ADD';
  notes: string;
}

export interface NormalizedKeywordRecord {
  rowNumber: number;
  index: number;
  rawCategory: string;
  rawKeyword: string;
  normalizedKeyword: string;
  rawIntentType: string;
  rawPriority: string;
  rawLanguage: string;
  detectedLanguageBucket: DetectedLanguageBucket;
  isDuplicateInWorkbook: boolean;
  hasPlaceholder: boolean;
  isSpellingVariant: boolean;
  complianceFlag:
    | 'compliant'
    | 'promo_superlative'
    | 'free_or_fee_bait'
    | 'urgent_cta'
    | 'out_of_scope_language'
    | 'unverified_practice_scope';
  clusterId: string;
  clusterName: string;
  normalizationAction: string;
}

export interface KeywordToExistingUrlMapRow {
  index: number;
  primaryQuery: string;
  secondaryVariants: string;
  rawKeyword: string;
  searchIntent: string;
  clusterId: string;
  targetUrl: string;
  currentPageCoverage:
    | 'direct_topic_covered'
    | 'practice_hub_covered'
    | 'expand_existing_topic'
    | 'draft_expansion_candidate'
    | 'hold_for_legal_review'
    | 'rejected_non_compliant';
  existingQueryOverlap: number;
  language: Locale | 'non_canonical';
  geographicRelevance: string;
  evidenceSource: string;
  opportunityScore: number;
  searchVolume: null;
  keywordDifficulty: null;
  currentRanking: null;
  impressions: null;
  clicks: null;
}

export interface SearchIntentClusterEvaluation {
  clusterId: string;
  priorityOrder: number;
  isStage7InitialPriority: boolean;
  clusterName: string;
  practiceSlug: PracticeSlug | 'unconfirmed_external' | 'out_of_scope';
  decision: ResearchClusterDecision;
  releaseStatus:
    | 'DRAFT_AWAITING_APPROVAL'
    | 'EXPAND_EXISTING_TARGET'
    | 'MERGED_INTO_CANONICAL'
    | 'REJECTED_DO_NOT_CREATE'
    | 'HOLD_FOR_LEGAL_REVIEW';
  keywordCount: number;
  sampleQueries: string[];
  languagesObserved: string[];
  targetCanonicalUrls: string[];
  proposedDraftSlugEn: string | null;
  proposedDraftPathEn: string | null;
  proposedDraftPathMr: string | null;
  distinctSearchIntent: string;
  originalContentRequirement: string;
  verifiedLegalSources: string[];
  accurateJurisdiction: string;
  confirmedPracticeRelevance: boolean;
  geographicJustification: string;
  bilingualReviewStatus: 'requires_en_mr_review' | 'en_mr_verified_pair' | 'not_applicable';
  complianceApprovalStatus: 'compliant_educational' | 'blocked_compliance' | 'pending_scope_review';
  opportunityScore: number;
  semanticOverlapPct: number;
  searchVolume: null;
  keywordDifficulty: null;
  currentRanking: null;
  rationale: string;
}

export interface PdfTemplateAuditItem {
  templateSection: string;
  rawTemplateElement: string;
  verdict: 'REJECTED' | 'ADAPT_WITH_CONTROLS';
  ruleCategory: string;
  reasonAndAction: string;
}

const KNOWN_SPELLING_TOKENS = new Set([
  'vakil',
  'vakeel',
  'wakil',
  'advokat',
  'adwocate',
  'lawer',
  'satbara',
  'ferfar',
  'kharedikhat',
  'ghatsphot',
  'potgi',
  'nawapur',
]);

const TALUKA_HQ_SYNONYMS: Record<string, string> = {
  dhadgaon: 'akrani',
  satana: 'baglan',
  rajgurunagar: 'khed',
  ghodegaon: 'ambegaon',
  saswad: 'purandar',
};

const CLUSTER_DEFINITIONS: Omit<
  SearchIntentClusterEvaluation,
  'keywordCount' | 'sampleQueries' | 'languagesObserved' | 'semanticOverlapPct'
>[] = [
  {
    clusterId: 'CLU-P1-ANCESTRAL-PARTITION',
    priorityOrder: 1,
    isStage7InitialPriority: true,
    clusterName: 'Ancestral Property, Partition & Coparcenary Rights',
    practiceSlug: 'property-law',
    decision: 'EXPAND',
    releaseStatus: 'EXPAND_EXISTING_TARGET',
    targetCanonicalUrls: ['/legal-resources/property-disputes', '/mr/legal-resources/property-disputes'],
    proposedDraftSlugEn: null,
    proposedDraftPathEn: null,
    proposedDraftPathMr: null,
    distinctSearchIntent: 'Educational documentation & partition law process (batwara / pita ki property)',
    originalContentRequirement:
      'Stage 7 Review: /legal-resources/property-disputes already covers ancestral partition shares & 7/12/genealogy documents. Expand in place with Hindu Succession (Amendment) 2005 daughter rights rather than creating a competing URL.',
    verifiedLegalSources: ['https://www.indiacode.nic.in/', 'https://bhulekh.mahabhumi.gov.in/'],
    accurateJurisdiction: 'Taluka Civil Courts (Junior/Senior Division), District Courts across Maharashtra',
    confirmedPracticeRelevance: true,
    geographicJustification: 'High applicability across Dhule, Nandurbar, Nashik & Pune revenue divisions.',
    bilingualReviewStatus: 'en_mr_verified_pair',
    complianceApprovalStatus: 'compliant_educational',
    opportunityScore: 76,
    searchVolume: null,
    keywordDifficulty: null,
    currentRanking: null,
    rationale: 'Downgraded from CREATE -> EXPAND in Stage 7 quality audit: existing /legal-resources/property-disputes already addresses ancestral partition and co-owner succession.',
  },
  {
    clusterId: 'CLU-P2-7-12-MUTATION-RECORDS',
    priorityOrder: 2,
    isStage7InitialPriority: true,
    clusterName: 'Maharashtra 7/12 Extract, 8A & Mutation (Ferfar) Disputes',
    practiceSlug: 'property-law',
    decision: 'EXPAND',
    releaseStatus: 'EXPAND_EXISTING_TARGET',
    targetCanonicalUrls: [
      '/legal-resources/property-mutation-and-land-records',
      '/mr/legal-resources/property-mutation-and-land-records',
    ],
    proposedDraftSlugEn: null,
    proposedDraftPathEn: null,
    proposedDraftPathMr: null,
    distinctSearchIntent: 'Step-by-step MLRC 7/12, Form 8A & Ferfar entry correction procedure',
    originalContentRequirement:
      'Stage 7 Review: /legal-resources/property-mutation-and-land-records ALREADY covers MLRC Sec. 149-155 Ferfar & 7/12 corrections. Enrich in place with 8A, dakhil kharij & Talathi/Tahsildar/SDO steps.',
    verifiedLegalSources: ['https://bhulekh.mahabhumi.gov.in/', 'https://www.indiacode.nic.in/'],
    accurateJurisdiction: 'Tahsildar / SDO Revenue Forums & Civil Courts in Maharashtra',
    confirmedPracticeRelevance: true,
    geographicJustification: 'Core agricultural and town revenue demand across Sakri, Dhule, Nandurbar, Baglan, Niphad, Pune.',
    bilingualReviewStatus: 'en_mr_verified_pair',
    complianceApprovalStatus: 'compliant_educational',
    opportunityScore: 79,
    searchVolume: null,
    keywordDifficulty: null,
    currentRanking: null,
    rationale: 'Downgraded from CREATE -> EXPAND in Stage 7 quality audit: standalone 7/12 URL would directly cannibalize existing /legal-resources/property-mutation-and-land-records.',
  },
  {
    clusterId: 'CLU-P3-AGRICULTURAL-BOUNDARY-POSSESSION',
    priorityOrder: 3,
    isStage7InitialPriority: true,
    clusterName: 'Agricultural Land, Possession, Boundary & Sale-Deed Disputes',
    practiceSlug: 'property-law',
    decision: 'EXPAND',
    releaseStatus: 'EXPAND_EXISTING_TARGET',
    targetCanonicalUrls: [
      '/legal-resources/property-disputes',
      '/legal-resources/sale-deed',
      '/legal-resources/property-document-review',
    ],
    proposedDraftSlugEn: null,
    proposedDraftPathEn: null,
    proposedDraftPathMr: null,
    distinctSearchIntent: 'Property possession, encroachment, fake sale deed & title verification intent',
    originalContentRequirement:
      'Expand existing /legal-resources/property-disputes & /sale-deed in place with agricultural boundary demarcation & Mamlatdar Courts Act notes.',
    verifiedLegalSources: ['https://www.indiacode.nic.in/', 'https://igrmaharashtra.gov.in/'],
    accurateJurisdiction: 'Taluka Civil Courts, Mamlatdar Revenue Courts, District Courts',
    confirmedPracticeRelevance: true,
    geographicJustification: 'Covers zameen kabza, plot encroachment & title review across all 4 districts.',
    bilingualReviewStatus: 'en_mr_verified_pair',
    complianceApprovalStatus: 'compliant_educational',
    opportunityScore: 76,
    searchVolume: null,
    keywordDifficulty: null,
    currentRanking: null,
    rationale: 'Existing Property canonical URLs already target general title & dispute intent; EXPAND in place avoids cannibalization.',
  },
  {
    clusterId: 'CLU-P4-INHERITANCE-WILL-SUCCESSION',
    priorityOrder: 4,
    isStage7InitialPriority: true,
    clusterName: 'Wills, Succession Certificate & Legal Heir (Varas Nond) Process',
    practiceSlug: 'property-law',
    decision: 'CREATE',
    releaseStatus: 'DRAFT_AWAITING_APPROVAL',
    targetCanonicalUrls: ['/legal-resources/property-disputes', '/legal-resources/agreements'],
    proposedDraftSlugEn: 'wills-succession-and-legal-heir-procedure-maharashtra',
    proposedDraftPathEn: '/legal-resources/wills-succession-and-legal-heir-procedure-maharashtra',
    proposedDraftPathMr: '/mr/legal-resources/wills-succession-and-legal-heir-procedure-maharashtra',
    distinctSearchIntent: 'Distinction between Will registration, Heirship Certificate (Bombay Regulation VIII) & Succession Certificate (ISA Sec. 372)',
    originalContentRequirement:
      'Explain non-litigation succession/will execution vs contested heirship and post-death ferfar mutation steps.',
    verifiedLegalSources: ['https://www.indiacode.nic.in/', 'https://igrmaharashtra.gov.in/'],
    accurateJurisdiction: 'Civil Judge Senior Division / District Court (Probate/Succession) & Revenue Mutation Office',
    confirmedPracticeRelevance: true,
    geographicJustification: 'High Marathi & Hinglish demand (`वारस नोंद`, `मृत्युपत्र`, `succession certificate`, `legal heir`) with zero dedicated existing topic across 742 pages.',
    bilingualReviewStatus: 'requires_en_mr_review',
    complianceApprovalStatus: 'compliant_educational',
    opportunityScore: 84,
    searchVolume: null,
    keywordDifficulty: null,
    currentRanking: null,
    rationale: 'Stage 7 Verified CREATE Draft (remains DRAFT_AWAITING_APPROVAL): fills true Wills, Succession Certificate & Heirship content gap across all 26 existing legal topics.',
  },
  {
    clusterId: 'CLU-P5-CRIMINAL-FIR-BAIL',
    priorityOrder: 5,
    isStage7InitialPriority: true,
    clusterName: 'Criminal Procedure, FIR, Arrest Rights & Bail Overview',
    practiceSlug: 'criminal-law',
    decision: 'EXPAND',
    releaseStatus: 'EXPAND_EXISTING_TARGET',
    targetCanonicalUrls: [
      '/legal-resources/bail',
      '/legal-resources/anticipatory-bail',
      '/legal-resources/criminal-complaints',
      '/legal-resources/discharge-and-trial-process',
      '/practice/high-court-matters',
    ],
    proposedDraftSlugEn: null,
    proposedDraftPathEn: null,
    proposedDraftPathMr: null,
    distinctSearchIntent: 'Regular/Anticipatory Bail, BNSS FIR/Zero FIR procedure, 498A/420/NDPS/POCSO defence & HC quashing basics',
    originalContentRequirement:
      'Expand /legal-resources/criminal-complaints and /bail in place with BNSS zero-FIR/arrest rights notes rather than spawning duplicate FIR/bail slugs.',
    verifiedLegalSources: ['https://www.indiacode.nic.in/', 'https://bombayhighcourt.nic.in/'],
    accurateJurisdiction: 'JMFC (Taluka) -> Sessions Court (District) -> Bombay High Court (Aurangabad Bench)',
    confirmedPracticeRelevance: true,
    geographicJustification: 'Owned across Dhule, Nandurbar, Nashik & Pune criminal practice routes.',
    bilingualReviewStatus: 'en_mr_verified_pair',
    complianceApprovalStatus: 'compliant_educational',
    opportunityScore: 78,
    searchVolume: null,
    keywordDifficulty: null,
    currentRanking: null,
    rationale: 'Dedicated canonical topic pages already exist for bail, anticipatory bail, complaints, and trial discharge.',
  },
  {
    clusterId: 'CLU-P6-FAMILY-MATRIMONIAL',
    priorityOrder: 6,
    isStage7InitialPriority: true,
    clusterName: 'Family & Matrimonial Law (Divorce, Maintenance, Custody, DV)',
    practiceSlug: 'family-law',
    decision: 'MERGE',
    releaseStatus: 'MERGED_INTO_CANONICAL',
    targetCanonicalUrls: [
      '/legal-resources/divorce',
      '/legal-resources/maintenance',
      '/legal-resources/child-custody',
      '/legal-resources/domestic-violence-protection',
    ],
    proposedDraftSlugEn: null,
    proposedDraftPathEn: null,
    proposedDraftPathMr: null,
    distinctSearchIntent: 'Mutual/contested divorce, Sec. 125 CrPC/144 BNSS maintenance, custody, DV Act & RCR queries',
    originalContentRequirement:
      'Add factual subsection on Restitution of Conjugal Rights (RCR) & mutual consent cooling period inside existing /legal-resources/divorce.',
    verifiedLegalSources: ['https://www.indiacode.nic.in/'],
    accurateJurisdiction: 'Family Courts & Civil Judge Senior Division (Taluka/District)',
    confirmedPracticeRelevance: true,
    geographicJustification: 'Existing family-law bilingual cluster covers all 4 approved districts.',
    bilingualReviewStatus: 'en_mr_verified_pair',
    complianceApprovalStatus: 'compliant_educational',
    opportunityScore: 71,
    searchVolume: null,
    keywordDifficulty: null,
    currentRanking: null,
    rationale: 'WITHHELD mutual-consent-divorce & family-disputes are already merged into /divorce and /maintenance; zero new pages needed.',
  },
  {
    clusterId: 'CLU-P7-CIVIL-RECOVERY-JURISDICTION',
    priorityOrder: 7,
    isStage7InitialPriority: true,
    clusterName: 'Civil Litigation Jurisdiction, Money Recovery, NI 138 & Notices',
    practiceSlug: 'civil-law',
    decision: 'EXPAND',
    releaseStatus: 'EXPAND_EXISTING_TARGET',
    targetCanonicalUrls: [
      '/legal-resources/limitation-and-jurisdiction-assessment',
      '/legal-resources/recovery-of-money',
      '/legal-resources/civil-disputes',
      '/legal-resources/injunction',
      '/legal-resources/legal-notice',
    ],
    proposedDraftSlugEn: null,
    proposedDraftPathEn: null,
    proposedDraftPathMr: null,
    distinctSearchIntent: 'Court jurisdiction tiers (Taluka CJJD/CJSD -> District -> High Court), money suits & notices',
    originalContentRequirement:
      'Stage 7 Review: /legal-resources/limitation-and-jurisdiction-assessment already owns Taluka/District/High Court pecuniary & territorial jurisdiction. Expand existing pages in place.',
    verifiedLegalSources: ['https://dhule.dcourts.gov.in/', 'https://ecourts.gov.in/', 'https://www.indiacode.nic.in/'],
    accurateJurisdiction: 'Taluka Courts -> District Courts -> Bombay High Court (Aurangabad Bench)',
    confirmedPracticeRelevance: true,
    geographicJustification: 'Resolves cross-practice civil & court-tier confusion across all 4 districts.',
    bilingualReviewStatus: 'en_mr_verified_pair',
    complianceApprovalStatus: 'compliant_educational',
    opportunityScore: 74,
    searchVolume: null,
    keywordDifficulty: null,
    currentRanking: null,
    rationale: 'Downgraded from CREATE -> EXPAND in Stage 7 quality audit: overlaps existing /legal-resources/limitation-and-jurisdiction-assessment and /recovery-of-money.',
  },
  {
    clusterId: 'CLU-P8-MARATHI-NATURAL-TERMINOLOGY',
    priorityOrder: 8,
    isStage7InitialPriority: true,
    clusterName: 'Natural Marathi Legal Terminology & Devanagari Parity',
    practiceSlug: 'property-law',
    decision: 'EXPAND',
    releaseStatus: 'EXPAND_EXISTING_TARGET',
    targetCanonicalUrls: [
      '/mr/legal-resources/property-mutation-and-land-records',
      '/mr/legal-resources/sale-deed',
      '/mr/legal-resources/divorce',
      '/mr/legal-resources/maintenance',
      '/mr/legal-resources/bail',
    ],
    proposedDraftSlugEn: null,
    proposedDraftPathEn: null,
    proposedDraftPathMr: null,
    distinctSearchIntent: 'Devanagari Marathi search terms (`सातबारा उतारा`, `फेरफार नोंद`, `धनादेश अनादर`, `घटस्फोट`, `पोटगी`, `जामीन`)',
    originalContentRequirement:
      'Audit and refine natural Marathi legal headings & glossary subsections inside existing /mr/* pages; enforce 1:1 EN/MR route parity.',
    verifiedLegalSources: ['https://bhulekh.mahabhumi.gov.in/', 'https://www.indiacode.nic.in/'],
    accurateJurisdiction: 'Maharashtra State Bilingual Public Content',
    confirmedPracticeRelevance: true,
    geographicJustification: 'Essential for organic Marathi search visibility across rural & semi-urban Maharashtra.',
    bilingualReviewStatus: 'requires_en_mr_review',
    complianceApprovalStatus: 'compliant_educational',
    opportunityScore: 82,
    searchVolume: null,
    keywordDifficulty: null,
    currentRanking: null,
    rationale: 'Never spin separate Marathi-only or Roman-Marathi URLs (`satbara utara` merges into canonical `/mr/legal-resources/*`).',
  },
  {
    clusterId: 'CLU-SEC-DRAFTING-CONTRACTS-AFFIDAVITS',
    priorityOrder: 9,
    isStage7InitialPriority: false,
    clusterName: 'Agreements, Affidavits, Power of Attorney & Legal Notices',
    practiceSlug: 'legal-drafting',
    decision: 'MERGE',
    releaseStatus: 'MERGED_INTO_CANONICAL',
    targetCanonicalUrls: [
      '/legal-resources/agreements',
      '/legal-resources/affidavits',
      '/legal-resources/legal-notice',
    ],
    proposedDraftSlugEn: null,
    proposedDraftPathEn: null,
    proposedDraftPathMr: null,
    distinctSearchIntent: 'Agreement drafting, affidavits, rent deed, PoA, and legal notice queries',
    originalContentRequirement: 'Add factual Power of Attorney & Rent Agreement subsections inside /legal-resources/agreements.',
    verifiedLegalSources: ['https://www.indiacode.nic.in/'],
    accurateJurisdiction: 'Maharashtra Sub-Registrar / Notarial / Civil Forums',
    confirmedPracticeRelevance: true,
    geographicJustification: 'Fully covered under /practice/legal-drafting & service-location matrix.',
    bilingualReviewStatus: 'en_mr_verified_pair',
    complianceApprovalStatus: 'compliant_educational',
    opportunityScore: 68,
    searchVolume: null,
    keywordDifficulty: null,
    currentRanking: null,
    rationale: 'Existing canonical URLs own agreement/affidavit/notice search intent.',
  },
  {
    clusterId: 'CLU-SEC-BANKING-CHEQUE-BOUNCE',
    priorityOrder: 10,
    isStage7InitialPriority: false,
    clusterName: 'Banking Recovery & NI Act Sec. 138 Cheque Dishonour Documentation',
    practiceSlug: 'banking-finance',
    decision: 'MERGE',
    releaseStatus: 'MERGED_INTO_CANONICAL',
    targetCanonicalUrls: [
      '/legal-resources/banking-disputes',
      '/legal-resources/recovery-matters',
      '/legal-resources/loan-documentation',
    ],
    proposedDraftSlugEn: null,
    proposedDraftPathEn: null,
    proposedDraftPathMr: null,
    distinctSearchIntent: 'Checklists for Sec. 138 cheque bounce memo, statutory demand notice, and loan recovery',
    originalContentRequirement:
      'Stage 7 Review: Only 4 keywords and directly duplicates /legal-resources/banking-disputes (NI Act Sec. 138 Cheque Dishonour) + /recovery-matters. Consolidate into existing canonical routes.',
    verifiedLegalSources: ['https://www.indiacode.nic.in/', 'https://ecourts.gov.in/'],
    accurateJurisdiction: 'JMFC Courts (NI Act 138), Civil Courts & DRT Coordination',
    confirmedPracticeRelevance: true,
    geographicJustification: 'Covers Dhule, Nandurbar, Nashik & Pune banking queries cleanly.',
    bilingualReviewStatus: 'en_mr_verified_pair',
    complianceApprovalStatus: 'compliant_educational',
    opportunityScore: 64,
    searchVolume: null,
    keywordDifficulty: null,
    currentRanking: null,
    rationale: 'Downgraded from CREATE -> MERGE in Stage 7 quality audit: small 4-query volume already owned by /legal-resources/banking-disputes.',
  },
  {
    clusterId: 'CLU-SEC-COURT-FORUM-NAVIGATION',
    priorityOrder: 11,
    isStage7InitialPriority: false,
    clusterName: 'Taluka, District, Sessions, Magistrate & High Court Navigation',
    practiceSlug: 'high-court-matters',
    decision: 'MERGE',
    releaseStatus: 'MERGED_INTO_CANONICAL',
    targetCanonicalUrls: [
      '/areas',
      '/practice/high-court-matters',
      '/legal-resources/writ-petitions',
      '/legal-resources/high-court-appeals-and-bail',
    ],
    proposedDraftSlugEn: null,
    proposedDraftPathEn: null,
    proposedDraftPathMr: null,
    distinctSearchIntent: 'Forum navigation queries (tehsil court, district court, sessions court, high court)',
    originalContentRequirement: 'Absorbed into /areas, /areas-served/[district], and existing High Court Aurangabad hubs.',
    verifiedLegalSources: ['https://bombayhighcourt.nic.in/', 'https://dhule.dcourts.gov.in/'],
    accurateJurisdiction: 'Taluka Courts -> District Courts -> Bombay High Court (Aurangabad Bench)',
    confirmedPracticeRelevance: true,
    geographicJustification: 'Already served across 39 canonical locations and 4 district hubs.',
    bilingualReviewStatus: 'en_mr_verified_pair',
    complianceApprovalStatus: 'compliant_educational',
    opportunityScore: 65,
    searchVolume: null,
    keywordDifficulty: null,
    currentRanking: null,
    rationale: 'Existing district & location pages own court-tier navigation (`Supreme Court advocate` split to REJECT).',
  },
  {
    clusterId: 'CLU-HOLD-CONSUMER-LABOUR-RTI',
    priorityOrder: 12,
    isStage7InitialPriority: false,
    clusterName: 'Consumer Forum, Labour/Service, PF/Gratuity & RTI Matters',
    practiceSlug: 'unconfirmed_external',
    decision: 'HOLD FOR LEGAL REVIEW',
    releaseStatus: 'HOLD_FOR_LEGAL_REVIEW',
    targetCanonicalUrls: ['/practice', '/legal-resources/legal-opinion-and-case-assessment'],
    proposedDraftSlugEn: null,
    proposedDraftPathEn: null,
    proposedDraftPathMr: null,
    distinctSearchIntent: 'Consumer disputes, labour court, salary dues, PF/gratuity, wrongful termination, RTI, service pension',
    originalContentRequirement: 'Hold until partners confirm whether firm accepts standalone Consumer/Labour/Service Commission briefs.',
    verifiedLegalSources: [],
    accurateJurisdiction: 'District Consumer Commission / Labour Court / CAT-MAT (Unconfirmed Firm Scope)',
    confirmedPracticeRelevance: false,
    geographicJustification: 'Spread across imported workbook Category "Consumer / Service / Labour".',
    bilingualReviewStatus: 'not_applicable',
    complianceApprovalStatus: 'pending_scope_review',
    opportunityScore: 44,
    searchVolume: null,
    keywordDifficulty: null,
    currentRanking: null,
    rationale: 'Never assume unconfirmed practice areas; hold pending Advocate confirmation.',
  },
  {
    clusterId: 'CLU-HOLD-MACT-CYBER-TAX-CORP',
    priorityOrder: 13,
    isStage7InitialPriority: false,
    clusterName: 'MACT Accident Claims, Cyber Crime, GST/ITR & IP/Company Law',
    practiceSlug: 'unconfirmed_external',
    decision: 'HOLD FOR LEGAL REVIEW',
    releaseStatus: 'HOLD_FOR_LEGAL_REVIEW',
    targetCanonicalUrls: ['/practice', '/legal-resources/legal-opinion-and-case-assessment'],
    proposedDraftSlugEn: null,
    proposedDraftPathEn: null,
    proposedDraftPathMr: null,
    distinctSearchIntent: 'Motor accident MACT claims, cyber fraud/sextortion, GST/ITR tax notices, company & trademark filings',
    originalContentRequirement: 'Requires partner verification before any public service claim or practice landing creation.',
    verifiedLegalSources: [],
    accurateJurisdiction: 'MACT / Cyber PS / Tax Tribunals (Unconfirmed Firm Scope)',
    confirmedPracticeRelevance: false,
    geographicJustification: 'Imported under "Accident / Cyber / Tax" (rows 100-110, 240-241).',
    bilingualReviewStatus: 'not_applicable',
    complianceApprovalStatus: 'pending_scope_review',
    opportunityScore: 41,
    searchVolume: null,
    keywordDifficulty: null,
    currentRanking: null,
    rationale: 'Not in current 8 verified PRACTICE_SLUGS; held to protect factual accuracy.',
  },
  {
    clusterId: 'CLU-HOLD-RERA-SOCIETY-TENANCY',
    priorityOrder: 14,
    isStage7InitialPriority: false,
    clusterName: 'RERA Builder Delay, Housing Society, Rent & Agricultural Tenancy (Kul Kayda)',
    practiceSlug: 'unconfirmed_external',
    decision: 'HOLD FOR LEGAL REVIEW',
    releaseStatus: 'HOLD_FOR_LEGAL_REVIEW',
    targetCanonicalUrls: ['/practice/property-law', '/legal-resources/property-disputes'],
    proposedDraftSlugEn: null,
    proposedDraftPathEn: null,
    proposedDraftPathMr: null,
    distinctSearchIntent: 'MahaRERA builder delay, flat possession, CHS society disputes, rent eviction & Maharashtra Kul Kayda tenancy',
    originalContentRequirement: 'Review with Adv. Yugandhara Gadage (Pune) & Adv. Chandan Shirsath (Khandesh) to confirm RERA/Rent/Kul Kayda scope.',
    verifiedLegalSources: ['https://maharera.maharashtra.gov.in/', 'https://www.indiacode.nic.in/'],
    accurateJurisdiction: 'MahaRERA / Cooperative Court / Rent & Mamlatdar Tenancy Tribunals',
    confirmedPracticeRelevance: false,
    geographicJustification: 'Pune/Nashik urban flat buyers plus rural Nashik/Dhule Kul Kayda tenants.',
    bilingualReviewStatus: 'not_applicable',
    complianceApprovalStatus: 'pending_scope_review',
    opportunityScore: 54,
    searchVolume: null,
    keywordDifficulty: null,
    currentRanking: null,
    rationale: 'High potential relevance under Property Law, but tribunal specialization needs explicit sign-off.',
  },
  {
    clusterId: 'CLU-HOLD-TRIBAL-AGRI-RURAL-ECONOMY',
    priorityOrder: 15,
    isStage7InitialPriority: false,
    clusterName: 'Dhule-Nandurbar Tribal Land / Forest Rights & Baglan Farm/APMC Dues',
    practiceSlug: 'unconfirmed_external',
    decision: 'HOLD FOR LEGAL REVIEW',
    releaseStatus: 'HOLD_FOR_LEGAL_REVIEW',
    targetCanonicalUrls: ['/areas-served/dhule', '/areas-served/nandurbar', '/areas-served/nashik/baglan'],
    proposedDraftSlugEn: null,
    proposedDraftPathEn: null,
    proposedDraftPathMr: null,
    distinctSearchIntent: 'MLRC Sec. 36/36A tribal land restrictions, Forest Rights Act, irrigation/dam compensation, APMC/sugar/crop loan disputes',
    originalContentRequirement:
      'Requires verified statutory review (MLRC 36/36A, FRA 2006) & local Ahirani terminology validation per workbook Notes before drafting.',
    verifiedLegalSources: ['https://www.indiacode.nic.in/'],
    accurateJurisdiction: 'Collector / Sub-Divisional Officer / Civil Courts in Dhule, Nandurbar & Baglan',
    confirmedPracticeRelevance: false,
    geographicJustification: 'Specifically relevant to Sakri, Nandurbar, Taloda, Akkalkuwa, Dhadgaon & Satana.',
    bilingualReviewStatus: 'not_applicable',
    complianceApprovalStatus: 'pending_scope_review',
    opportunityScore: 58,
    searchVolume: null,
    keywordDifficulty: null,
    currentRanking: null,
    rationale: 'Workbook Notes explicitly state Ahirani/tribal terminology needs local legal validation.',
  },
  {
    clusterId: 'CLU-HOLD-MALEGAON-PERSONAL-LABOUR',
    priorityOrder: 16,
    isStage7InitialPriority: false,
    clusterName: 'Malegaon Specific (Muslim Personal Law, Wakf, Powerloom Dues, Urdu)',
    practiceSlug: 'unconfirmed_external',
    decision: 'HOLD FOR LEGAL REVIEW',
    releaseStatus: 'HOLD_FOR_LEGAL_REVIEW',
    targetCanonicalUrls: ['/areas-served/nashik/malegaon'],
    proposedDraftSlugEn: null,
    proposedDraftPathEn: null,
    proposedDraftPathMr: null,
    distinctSearchIntent: 'Khula, Mehr, Wakf property, powerloom worker dues, and Urdu legal consultation in Malegaon',
    originalContentRequirement:
      'Hold until partner confirms advocate capacity across Wakf Tribunal, Labour Dues, Muslim Personal Law & Urdu-language support.',
    verifiedLegalSources: [],
    accurateJurisdiction: 'Malegaon Courts / Maharashtra State Wakf Tribunal (Unconfirmed Scope & Language)',
    confirmedPracticeRelevance: false,
    geographicJustification: 'Targeted at Malegaon, Nashik district (covered by Adv. Himanshu Sonawane).',
    bilingualReviewStatus: 'not_applicable',
    complianceApprovalStatus: 'pending_scope_review',
    opportunityScore: 46,
    searchVolume: null,
    keywordDifficulty: null,
    currentRanking: null,
    rationale: 'Neither Wakf/Khula specialization nor Urdu language capability is confirmed in public registry.',
  },
  {
    clusterId: 'CLU-REJECT-920-DOORWAY-COMBOS',
    priorityOrder: 17,
    isStage7InitialPriority: false,
    clusterName: '920 Programmatic Page Combos (Base Hinglish Keyword x 23 Towns)',
    practiceSlug: 'out_of_scope',
    decision: 'REJECT',
    releaseStatus: 'REJECTED_DO_NOT_CREATE',
    targetCanonicalUrls: [],
    proposedDraftSlugEn: null,
    proposedDraftPathEn: null,
    proposedDraftPathMr: null,
    distinctSearchIntent: 'Scaled 920 template doorways (`FIR kaise kare in Sakri, Dhule` ...)',
    originalContentRequirement: 'Strict rejection — thin programmatic swapping violates Google Scaled Content Abuse policy and BCI ethics.',
    verifiedLegalSources: [],
    accurateJurisdiction: 'Rejected Programmatic Doorway Matrix',
    confirmedPracticeRelevance: false,
    geographicJustification: 'Already served properly by verified 468 Practice x Location EN/MR pages & topic hubs.',
    bilingualReviewStatus: 'not_applicable',
    complianceApprovalStatus: 'blocked_compliance',
    opportunityScore: 8,
    searchVolume: null,
    keywordDifficulty: null,
    currentRanking: null,
    rationale: 'User directive & architectural quality standards strictly prohibit generating 920 doorway pages.',
  },
  {
    clusterId: 'CLU-REJECT-HINDI-SPELLING-PLACEHOLDER',
    priorityOrder: 18,
    isStage7InitialPriority: false,
    clusterName: 'Hindi Clones, Roman/Typo Clones, Placeholders & Supreme Court Claims',
    practiceSlug: 'out_of_scope',
    decision: 'REJECT',
    releaseStatus: 'REJECTED_DO_NOT_CREATE',
    targetCanonicalUrls: [],
    proposedDraftSlugEn: null,
    proposedDraftPathEn: null,
    proposedDraftPathMr: null,
    distinctSearchIntent: 'Out-of-scope Hindi script pages (`वकील`, `एफआईआर कैसे करे`), typo variants (`vakeel/wakil/lawer`), unverified `[pincode]` / `Supreme Court`',
    originalContentRequirement: 'Consolidate legitimate intent synonyms into canonical EN/MR glossary/copy; never create typo or Hindi/Supreme Court URLs.',
    verifiedLegalSources: [],
    accurateJurisdiction: 'Unauthorized / Unverified Language or Jurisdiction',
    confirmedPracticeRelevance: false,
    geographicJustification: 'Firm language scope is strictly English & Marathi across Maharashtra.',
    bilingualReviewStatus: 'not_applicable',
    complianceApprovalStatus: 'blocked_compliance',
    opportunityScore: 10,
    searchVolume: null,
    keywordDifficulty: null,
    currentRanking: null,
    rationale: 'Languages outside EN/MR and unconfirmed Supreme Court practice claims are prohibited.',
  },
  {
    clusterId: 'CLU-REJECT-PROMO-FEES-TRUST-BAIT',
    priorityOrder: 19,
    isStage7InitialPriority: false,
    clusterName: 'Promotional Superlatives, Free Consultation, Fee Bait, 24x7 & Reviews',
    practiceSlug: 'out_of_scope',
    decision: 'REJECT',
    releaseStatus: 'REJECTED_DO_NOT_CREATE',
    targetCanonicalUrls: ['/contact', '/office'],
    proposedDraftSlugEn: null,
    proposedDraftPathEn: null,
    proposedDraftPathMr: null,
    distinctSearchIntent: '`best lawyer`, `top advocate`, `cheap lawyer`, `free consultation`, `lawyer fees kitni hoti hai`, `24x7`, `call now`, `reviews`, `woman/lady lawyer`',
    originalContentRequirement:
      'Blocked under Bar Council of India Rule 36 (no solicitation, ranking superiority, price competition, or unverified identity claims).',
    verifiedLegalSources: [],
    accurateJurisdiction: 'Bar Council Rule 36 Non-Compliant',
    confirmedPracticeRelevance: false,
    geographicJustification: 'Blocked statewide across all districts.',
    bilingualReviewStatus: 'not_applicable',
    complianceApprovalStatus: 'blocked_compliance',
    opportunityScore: 0,
    searchVolume: null,
    keywordDifficulty: null,
    currentRanking: null,
    rationale: 'Solicitation, superlatives, fee schedules, and unverified personal/gender claims are prohibited.',
  },
  {
    clusterId: 'CLU-MERGE-GENERIC-MODIFIERS-VOICE',
    priorityOrder: 20,
    isStage7InitialPriority: false,
    clusterName: 'Generic Research Modifiers, Local Near-Me & Voice Search Variations',
    practiceSlug: 'legal-consultation',
    decision: 'MERGE',
    releaseStatus: 'MERGED_INTO_CANONICAL',
    targetCanonicalUrls: ['/areas', '/office', '/contact', '/advocates'],
    proposedDraftSlugEn: null,
    proposedDraftPathEn: null,
    proposedDraftPathMr: null,
    distinctSearchIntent: 'Generic modifiers (`kaise kare`, `documents required`, `vakil near me`, voice queries)',
    originalContentRequirement: 'Fold natural conversational FAQs into existing /areas, /contact, /office, and legal-resources pages.',
    verifiedLegalSources: ['https://nalsa.gov.in/'],
    accurateJurisdiction: 'All 4 Approved Districts (Single Pimpalner Office + DLSA Legal Aid Context)',
    confirmedPracticeRelevance: true,
    geographicJustification: 'General navigation queries resolve to existing hubs without spawning duplicate pages.',
    bilingualReviewStatus: 'en_mr_verified_pair',
    complianceApprovalStatus: 'compliant_educational',
    opportunityScore: 60,
    searchVolume: null,
    keywordDifficulty: null,
    currentRanking: null,
    rationale: 'Voice & `near me` phrases merge into /areas and /areas-served/[district] cleanly (`free legal aid` factual NALSA 15100 note only).',
  },
];

export function inspectImportedWorkbook(): WorkbookImportAudit {
  const keywords = rawWorkbook.keywords as ImportedKeywordRow[];
  const locations = rawWorkbook.locations as ImportedLocationRow[];
  const combos = rawWorkbook.pageCombos as ImportedComboRow[];

  const kwTracker = new Map<string, number[]>();
  for (const row of keywords) {
    const k = row.keyword.trim();
    const list = kwTracker.get(k) ?? [];
    list.push(row.rowNumber);
    kwTracker.set(k, list);
  }

  const duplicateKeywordsExact = [...kwTracker.entries()]
    .filter(([, rows]) => rows.length > 1)
    .map(([keyword, rowNumbers]) => ({ keyword, count: rowNumbers.length, rowNumbers }));

  const normalized = normalizeAndClusterWorkbookKeywords();

  return {
    sourceFile: rawWorkbook.sourceFile,
    sheetCounts: {
      keywords: keywords.length,
      locations: locations.length,
      pageCombos: combos.length,
      pagePatterns: rawWorkbook.pagePatterns.length,
      notes: rawWorkbook.notes.length,
    },
    duplicateKeywordsExact,
    locationsMissingLocalCourtCount: locations.filter((l) => !l.localCourt).length,
    locationsWithVerifyTagCount: locations.filter((l) => l.localCourt?.includes('(verify)')).length,
    placeholderKeywordCount: normalized.filter((k) => k.hasPlaceholder).length,
    spellingVariantKeywordCount: normalized.filter((k) => k.isSpellingVariant).length,
    voiceStyleKeywordCount: normalized.filter((k) => k.detectedLanguageBucket === 'voice_query').length,
    complianceRiskKeywordCount: normalized.filter((k) => k.complianceFlag !== 'compliant').length,
    comboUniqueCities: new Set(combos.map((c) => c.cityOrArea)).size,
    comboUniqueBaseKeywords: new Set(combos.map((c) => c.baseKeyword)).size,
    combosBlockedReason:
      'All 920 Hinglish city-combo titles follow thin programmatic doorway swapping (`[Base Keyword] in [City]`) and are blocked from public creation.',
  };
}

export function reconcileWorkbookLocations(): ReconciledLocationRow[] {
  const approvedLocations = getAllServiceLocations();
  const approvedBySlug = new Map(approvedLocations.map((l) => [l.slug.toLowerCase(), l]));
  const approvedByName = new Map(approvedLocations.map((l) => [l.name.toLowerCase(), l]));
  const approvedDistricts = new Set<string>(getAllDistrictSlugs());
  const rows = rawWorkbook.locations as ImportedLocationRow[];

  return rows.map((row) => {
    const cityLower = row.cityOrArea.trim().toLowerCase();
    const talukaLower = row.taluka.trim().toLowerCase();
    const districtSlug = row.district.trim().toLowerCase();
    const validDistrict = approvedDistricts.has(districtSlug);
    const advSlug = validDistrict ? getAdvocateForDistrict(districtSlug).slug : 'unassigned';

    // Known administrative mismatch: Dondaicha is in Shindkheda Taluka, not Dhule Taluka
    const isDondaichaMismatch = cityLower === 'dondaicha' && talukaLower === 'dhule';
    const spellingNormalized = cityLower === 'nawapur' ? 'navapur' : cityLower;
    const directSlugMatch =
      approvedBySlug.get(spellingNormalized) ?? approvedByName.get(spellingNormalized);

    let reconciliationStatus: LocationReconciliationStatus;
    let matchedSlug: string | null = null;
    let spellingVariantNote: string | null = null;
    let publicExpansionAction: ReconciledLocationRow['publicExpansionAction'] = 'DO_NOT_AUTO_ADD';
    let notes = '';

    if (cityLower === 'pimpalner') {
      reconciliationStatus = 'primary_office_hq_within_taluka';
      matchedSlug = 'sakri';
      publicExpansionAction = 'RETAIN_OFFICE_AND_TALUKA';
      notes =
        'Single verified firm office address (Pimpalner, Tal. Sakri, Dist. Dhule 424306). Served via /office and /areas-served/dhule/sakri.';
    } else if (cityLower === 'nawapur' && directSlugMatch) {
      reconciliationStatus = 'spelling_variant_canonical_match';
      matchedSlug = directSlugMatch.slug;
      spellingVariantNote = 'Spreadsheet uses "Nawapur"; canonical approved registry uses "Navapur" (slug: navapur).';
      publicExpansionAction = 'RETAIN_CANONICAL_ONLY';
      notes = 'Maps to existing canonical /areas-served/nandurbar/navapur without creating duplicate spelling route.';
    } else if (directSlugMatch && directSlugMatch.districtId === districtSlug) {
      reconciliationStatus = 'existing_canonical_match';
      matchedSlug = directSlugMatch.slug;
      publicExpansionAction = 'RETAIN_CANONICAL_ONLY';
      notes = 'Already published in the 39-location bilingual registry.';
    } else if (TALUKA_HQ_SYNONYMS[cityLower] && approvedBySlug.has(TALUKA_HQ_SYNONYMS[cityLower])) {
      matchedSlug = TALUKA_HQ_SYNONYMS[cityLower];
      reconciliationStatus = 'taluka_hq_synonym_match';
      spellingVariantNote = `City / Area "${row.cityOrArea}" is HQ town of approved taluka slug "${matchedSlug}".`;
      publicExpansionAction = 'RETAIN_CANONICAL_ONLY';
      notes = `Mapped to existing canonical taluka route /areas-served/${districtSlug}/${matchedSlug}.`;
    } else {
      reconciliationStatus = 'sub_taluka_or_urban_area_unapproved';
      matchedSlug = approvedBySlug.has(talukaLower) ? talukaLower : null;
      notes = isDondaichaMismatch
        ? 'TALUKA MISMATCH: Spreadsheet lists Dondaicha under Dhule Taluka; Dondaicha falls under Shindkheda Taluka, Dist. Dhule. Do NOT auto-add public page.'
        : `Sub-taluka town/urban locality inside ${row.taluka} Taluka; omitted from 39-location public matrix unless individually approved.`;
    }

    const matchedObj = matchedSlug ? approvedBySlug.get(matchedSlug) : undefined;
    const matchedCanonicalUrlEn = matchedObj
      ? `/areas-served/${matchedObj.districtId}/${matchedObj.slug}`
      : null;
    const matchedCanonicalUrlMr = matchedObj
      ? `/mr/areas-served/${matchedObj.districtId}/${matchedObj.slug}`
      : null;

    return {
      rowNumber: row.rowNumber,
      index: row.index,
      district: row.district,
      taluka: row.taluka,
      cityOrArea: row.cityOrArea,
      type: row.type,
      focus: row.focus,
      rawLocalCourt: row.localCourt,
      reconciliationStatus,
      matchedCanonicalSlug: matchedSlug,
      matchedCanonicalUrlEn,
      matchedCanonicalUrlMr,
      assignedAdvocateSlug: advSlug,
      talukaMismatch: isDondaichaMismatch,
      districtMismatch: !validDistrict,
      spellingVariantNote,
      courtVerificationStatus: row.localCourt ? 'requires_verification' : 'missing_unverified',
      singleOfficeRuleCompliant: true,
      publicExpansionAction,
      notes,
    };
  });
}

function classifyLanguageBucket(rawLang: string, keyword: string): DetectedLanguageBucket {
  const l = rawLang.toLowerCase();
  if (l.includes('hindi script')) return 'hindi_devanagari';
  if (l.includes('spelling')) return 'spelling_variant';
  if (l.includes('voice')) return 'voice_query';
  if (l.includes('marathi (roman)')) return 'marathi_roman';
  if (l === 'marathi') return 'marathi_devanagari';
  if (/[\u0600-\u06ff]/.test(keyword)) return 'urdu_script';
  if (l.includes('urdu')) return 'hinglish_urdu';
  if (l === 'english') return 'english';
  return 'hinglish';
}

function assignClusterAndCompliance(row: ImportedKeywordRow): {
  clusterId: string;
  complianceFlag: NormalizedKeywordRecord['complianceFlag'];
  normalizationAction: string;
} {
  const kwLower = row.keyword.toLowerCase();
  const cat = row.category;

  // Reject promo / superlatives / free fee / call now / reviews / woman advocate unsupported
  if (
    /\b(best lawyer|top advocate|cheap lawyer|free consultation|lawyer fees|advocate fees|consultation fee|kitni hoti hai|kitni hai|kitna kharcha|24x7|call now|lawyer reviews|verified advocate|woman advocate|lady lawyer|महिला वकील|वकील की फीस|वकील फी)\b/i.test(
      row.keyword
    )
  ) {
    return {
      clusterId: 'CLU-REJECT-PROMO-FEES-TRUST-BAIT',
      complianceFlag: kwLower.includes('fee') || kwLower.includes('free') || kwLower.includes('फी') ? 'free_or_fee_bait' : kwLower.includes('24x7') || kwLower.includes('call now') ? 'urgent_cta' : 'promo_superlative',
      normalizationAction: 'reject_bar_council_non_compliant',
    };
  }

  // Hindi clones, typos, Supreme Court, placeholders -> Reject standalone creation (merge legitimate intent elsewhere or block)
  if (
    row.language === 'Hindi script' ||
    row.language === 'Spelling variants' ||
    kwLower.includes('supreme court') ||
    kwLower === 'urdu mein vakil' ||
    row.keyword === 'وکیل مالیگاؤں' ||
    /\[[^\]]+\]/.test(row.keyword)
  ) {
    return {
      clusterId: 'CLU-REJECT-HINDI-SPELLING-PLACEHOLDER',
      complianceFlag: 'out_of_scope_language',
      normalizationAction: 'reject_out_of_scope_language_or_typo',
    };
  }

  // Stage 7 & unconfirmed scope holds
  if (cat === 'Consumer / Service / Labour') {
    if (kwLower.includes('high court writ')) {
      return {
        clusterId: 'CLU-SEC-COURT-FORUM-NAVIGATION',
        complianceFlag: 'compliant',
        normalizationAction: 'map_to_high_court_writ_petitions',
      };
    }
    return {
      clusterId: 'CLU-HOLD-CONSUMER-LABOUR-RTI',
      complianceFlag: 'unverified_practice_scope',
      normalizationAction: 'hold_for_scope_confirmation',
    };
  }

  if (
    cat === 'Accident / Cyber / Tax' ||
    kwLower.includes('it employee termination') ||
    kwLower.includes('cyber crime lawyer pune')
  ) {
    return {
      clusterId: 'CLU-HOLD-MACT-CYBER-TAX-CORP',
      complianceFlag: 'unverified_practice_scope',
      normalizationAction: 'hold_for_scope_confirmation',
    };
  }

  if (
    kwLower.includes('rera') ||
    kwLower.includes('flat possession') ||
    kwLower.includes('society dispute') ||
    kwLower.includes('tenant eviction') ||
    kwLower.includes('kiraya') ||
    kwLower.includes('कुळ कायदा') ||
    kwLower.includes('भाडे करार')
  ) {
    return {
      clusterId: 'CLU-HOLD-RERA-SOCIETY-TENANCY',
      complianceFlag: 'unverified_practice_scope',
      normalizationAction: 'hold_for_scope_confirmation',
    };
  }

  if (cat === 'Tribal / Rural (Dhule-Nandurbar)' || cat === 'Satana / Baglan (agri)') {
    if (kwLower.includes('crop loan') || kwLower.includes('farmer notice')) {
      return {
        clusterId: 'CLU-SEC-BANKING-CHEQUE-BOUNCE',
        complianceFlag: 'compliant',
        normalizationAction: 'merge_into_banking_recovery_draft',
      };
    }
    return {
      clusterId: 'CLU-HOLD-TRIBAL-AGRI-RURAL-ECONOMY',
      complianceFlag: 'unverified_practice_scope',
      normalizationAction: 'hold_for_local_statute_and_ahirani_review',
    };
  }

  if (cat === 'Malegaon-specific') {
    if (kwLower === 'talaq vakil malegaon') {
      return {
        clusterId: 'CLU-P6-FAMILY-MATRIMONIAL',
        complianceFlag: 'compliant',
        normalizationAction: 'merge_into_divorce_canonical',
      };
    }
    return {
      clusterId: 'CLU-HOLD-MALEGAON-PERSONAL-LABOUR',
      complianceFlag: 'unverified_practice_scope',
      normalizationAction: 'hold_for_personal_law_and_urdu_review',
    };
  }

  // Confirmed Practice Clusters (Priorities 1..8 + Secondary)
  if (
    /\b(satbara|7\/12|ferfar|8a|mutation|dakhil kharij|khasra|khatauni|chakbandi|patwari|jamabandi|tehsildar)\b/i.test(
      row.keyword
    ) ||
    /सातबारा|फेरफार|८अ/.test(row.keyword)
  ) {
    return {
      clusterId: 'CLU-P2-7-12-MUTATION-RECORDS',
      complianceFlag: 'compliant',
      normalizationAction: 'expand_existing_7_12_mutation_page',
    };
  }

  if (
    /\b(ancestral|partition|batwara|virasat|hissa|haq)\b/i.test(row.keyword)
  ) {
    return {
      clusterId: 'CLU-P1-ANCESTRAL-PARTITION',
      complianceFlag: 'compliant',
      normalizationAction: 'expand_existing_property_partition_page',
    };
  }

  if (
    cat === 'Inheritance / Will' ||
    /वारस नोंद|मृत्युपत्र|varas nond/.test(row.keyword)
  ) {
    return {
      clusterId: 'CLU-P4-INHERITANCE-WILL-SUCCESSION',
      complianceFlag: 'compliant',
      normalizationAction: 'map_to_draft_wills_succession_guide',
    };
  }

  if (
    cat === 'Property' ||
    /\b(zameen|plot|possession|registry|title search|property verification|agricultural land|boundary|encroachment|property lawyer|kharedikhat)\b/i.test(
      row.keyword
    ) ||
    /जमीन वाद|खरेदीखत/.test(row.keyword)
  ) {
    return {
      clusterId:
        row.language.startsWith('Marathi') ? 'CLU-P8-MARATHI-NATURAL-TERMINOLOGY' : 'CLU-P3-AGRICULTURAL-BOUNDARY-POSSESSION',
      complianceFlag: 'compliant',
      normalizationAction: 'expand_existing_property_canonical_pages',
    };
  }

  if (kwLower.includes('cheque bounce')) {
    return {
      clusterId: 'CLU-SEC-BANKING-CHEQUE-BOUNCE',
      complianceFlag: 'compliant',
      normalizationAction: 'merge_into_existing_banking_disputes',
    };
  }

  if (cat === 'Criminal' || kwLower.includes('criminal lawyer') || kwLower.includes('police case') || kwLower.includes('jamin vakil') || /जामीन|एफआयआर|धनादेश अनादर/.test(row.keyword)) {
    return {
      clusterId:
        kwLower.includes('धनादेश अनादर')
          ? 'CLU-SEC-BANKING-CHEQUE-BOUNCE'
          : row.language === 'Marathi'
            ? 'CLU-P8-MARATHI-NATURAL-TERMINOLOGY'
            : 'CLU-P5-CRIMINAL-FIR-BAIL',
      complianceFlag: 'compliant',
      normalizationAction: 'expand_existing_criminal_bail_canonical_pages',
    };
  }

  if (cat === 'Family' || /\b(divorce|talaq|ghatsphot|potgi)\b/i.test(row.keyword) || /घटस्फोट|पोटगी/.test(row.keyword)) {
    return {
      clusterId: row.language === 'Marathi' ? 'CLU-P8-MARATHI-NATURAL-TERMINOLOGY' : 'CLU-P6-FAMILY-MATRIMONIAL',
      complianceFlag: 'compliant',
      normalizationAction: 'merge_into_existing_family_canonical_pages',
    };
  }

  if (/\b(agreement|affidavit|power of attorney)\b/i.test(row.keyword)) {
    return {
      clusterId: 'CLU-SEC-DRAFTING-CONTRACTS-AFFIDAVITS',
      complianceFlag: 'compliant',
      normalizationAction: 'merge_into_legal_drafting_canonical_pages',
    };
  }

  if (cat === 'Civil / Money') {
    return {
      clusterId: 'CLU-P7-CIVIL-RECOVERY-JURISDICTION',
      complianceFlag: 'compliant',
      normalizationAction: 'expand_existing_civil_jurisdiction_pages',
    };
  }

  if (cat === 'Court-based' && !kwLower.includes('supreme court')) {
    return {
      clusterId: 'CLU-SEC-COURT-FORUM-NAVIGATION',
      complianceFlag: 'compliant',
      normalizationAction: 'merge_into_areas_and_court_hubs',
    };
  }

  if (row.language === 'Marathi' || row.language === 'Marathi (roman)') {
    return {
      clusterId: 'CLU-P8-MARATHI-NATURAL-TERMINOLOGY',
      complianceFlag: 'compliant',
      normalizationAction: 'merge_marathi_glossary_into_mr_routes',
    };
  }

  return {
    clusterId: 'CLU-MERGE-GENERIC-MODIFIERS-VOICE',
    complianceFlag: 'compliant',
    normalizationAction: 'merge_generic_or_voice_into_core_hubs',
  };
}

function resolveSpecificCanonicalTargetUrl(
  row: NormalizedKeywordRecord,
  cluster: SearchIntentClusterEvaluation
): string {
  const kw = row.normalizedKeyword;
  const fallback = cluster.targetCanonicalUrls[0] ?? 'NONE';
  if (cluster.decision === 'REJECT') return fallback;

  if (kw === 'वकील' || kw === 'अधिवक्ता') return '/advocates';
  if (kw.includes('जवळचा') || kw.includes('jawal')) return '/areas';
  if (kw.includes('free legal aid')) return '/legal-resources/legal-opinion-and-case-assessment';
  if (kw.includes('anticipatory bail')) return '/legal-resources/anticipatory-bail';
  if (kw.includes('bail') || kw.includes('जामीन') || /\bjamin\s+vakil\b/.test(kw)) {
    return '/legal-resources/bail';
  }
  if (kw.includes('quash fir') || kw.includes('writ')) return '/legal-resources/writ-petitions';
  if (kw.includes('charge sheet') || kw.includes('302')) return '/legal-resources/discharge-and-trial-process';
  if (kw.includes('fir') || kw.includes('police') || kw.includes('arrest') || kw.includes('एफआयआर')) {
    return '/legal-resources/criminal-complaints';
  }
  if (kw.includes('maintenance') || kw.includes('125 crpc') || kw.includes('potgi') || kw.includes('पोटगी')) {
    return '/legal-resources/maintenance';
  }
  if (kw.includes('custody')) return '/legal-resources/child-custody';
  if (kw.includes('domestic violence') || kw.includes('ghar se nikala') || kw.includes('dahej')) {
    return '/legal-resources/domestic-violence-protection';
  }
  if (kw.includes('divorce') || kw.includes('talaq') || kw.includes('ghatsphot') || kw.includes('घटस्फोट')) {
    return '/legal-resources/divorce';
  }
  if (kw.includes('sale') || kw.includes('registry') || kw.includes('kharedikhat') || kw.includes('खरेदीखत')) {
    return '/legal-resources/sale-deed';
  }
  if (kw.includes('verification') || kw.includes('title search')) {
    return '/legal-resources/property-document-review';
  }
  if (kw.includes('injunction') || kw.includes('stay')) return '/legal-resources/injunction';
  if (kw.includes('legal notice')) return '/legal-resources/legal-notice';
  if (kw.includes('affidavit')) return '/legal-resources/affidavits';
  if (kw.includes('agreement') || kw.includes('power of attorney')) return '/legal-resources/agreements';
  if (kw.includes('cheque') || kw.includes('धनादेश')) return '/legal-resources/banking-disputes';
  if (
    kw.includes('zameen') ||
    kw.includes('जमीन') ||
    kw.includes('jamin vad') ||
    (kw.includes('property') && cluster.decision !== 'HOLD FOR LEGAL REVIEW')
  ) {
    return '/legal-resources/property-disputes';
  }
  if (kw.includes('high court')) return '/practice/high-court-matters';
  if (kw.includes('district court') || kw.includes('sessions court') || kw.includes('tehsil court') || kw.includes('lok adalat')) {
    return '/areas';
  }
  return fallback;
}

export function normalizeAndClusterWorkbookKeywords(): NormalizedKeywordRecord[] {
  const keywords = rawWorkbook.keywords as ImportedKeywordRow[];
  const clusterNames = new Map(CLUSTER_DEFINITIONS.map((c) => [c.clusterId, c.clusterName]));
  const seenNormalized = new Map<string, number>();

  return keywords.map((row) => {
    const normalizedKeyword = row.keyword.trim().toLowerCase().replace(/\s+/g, ' ');
    const countSeen = (seenNormalized.get(normalizedKeyword) ?? 0) + 1;
    seenNormalized.set(normalizedKeyword, countSeen);

    const detectedLanguageBucket = classifyLanguageBucket(row.language, row.keyword);
    const hasPlaceholder = /\[[^\]]+\]/.test(row.keyword);
    const tokens = normalizedKeyword.split(/\s+/);
    const isSpellingVariant =
      row.language === 'Spelling variants' || tokens.some((t) => KNOWN_SPELLING_TOKENS.has(t));
    const { clusterId, complianceFlag, normalizationAction } = assignClusterAndCompliance(row);

    return {
      rowNumber: row.rowNumber,
      index: row.index,
      rawCategory: row.category,
      rawKeyword: row.keyword,
      normalizedKeyword,
      rawIntentType: row.intentType,
      rawPriority: row.priority,
      rawLanguage: row.language,
      detectedLanguageBucket,
      isDuplicateInWorkbook: countSeen > 1,
      hasPlaceholder,
      isSpellingVariant,
      complianceFlag,
      clusterId,
      clusterName: clusterNames.get(clusterId) ?? clusterId,
      normalizationAction,
    };
  });
}

export function evaluateResearchClustersForExpansion(): SearchIntentClusterEvaluation[] {
  const normalizedRows = normalizeAndClusterWorkbookKeywords();

  return CLUSTER_DEFINITIONS.map((def) => {
    const members = normalizedRows.filter((r) => r.clusterId === def.clusterId);
    const targetRef = def.proposedDraftPathEn ?? def.targetCanonicalUrls[0] ?? '/';
    const overlapCheck = compareCandidateAgainst742Pages({
      titleEn: def.clusterName,
      h1En: def.distinctSearchIntent,
      proposedPathEn: targetRef,
    });

    const keywordCount =
      def.clusterId === 'CLU-REJECT-920-DOORWAY-COMBOS'
        ? (rawWorkbook.pageCombos as ImportedComboRow[]).length
        : members.length;

    const sampleQueries =
      def.clusterId === 'CLU-REJECT-920-DOORWAY-COMBOS'
        ? (rawWorkbook.pageCombos as ImportedComboRow[]).slice(0, 5).map((c) => c.finalTitle)
        : members.slice(0, 6).map((m) => m.rawKeyword);

    const languagesObserved =
      def.clusterId === 'CLU-REJECT-920-DOORWAY-COMBOS'
        ? ['Hinglish (920 generated titles)']
        : [...new Set(members.map((m) => m.detectedLanguageBucket))];

    // Screen educational text cleanly through existing Bar Council compliance filter
    const complianceCheck = screenRecommendationCompliance(
      `${def.clusterName} ${def.distinctSearchIntent}`
    );
    const finalComplianceStatus =
      def.decision === 'REJECT' || complianceCheck.status === 'blocked'
        ? 'blocked_compliance'
        : def.complianceApprovalStatus;

    return {
      ...def,
      complianceApprovalStatus: finalComplianceStatus,
      keywordCount,
      sampleQueries,
      languagesObserved,
      semanticOverlapPct: Number((overlapCheck.maxSemanticOverlap * 100).toFixed(1)),
    };
  });
}

export function mapImportedKeywordsToExisting742Pages(): KeywordToExistingUrlMapRow[] {
  const normalizedRows = normalizeAndClusterWorkbookKeywords();
  const clusterMap = new Map(
    evaluateResearchClustersForExpansion().map((c) => [c.clusterId, c])
  );
  const canonicalSet = new Set(getCachedCanonicalSeoPageRecords().map((p) => p.canonicalPath));

  return normalizedRows.map((row) => {
    const cluster = clusterMap.get(row.clusterId)!;
    const isMr =
      row.detectedLanguageBucket === 'marathi_devanagari' ||
      row.detectedLanguageBucket === 'marathi_roman';

    let targetUrl = resolveSpecificCanonicalTargetUrl(row, cluster);
    if (isMr && cluster.decision !== 'REJECT') {
      const candidateMr = targetUrl === '/' ? '/mr' : `/mr${targetUrl}`;
      if (canonicalSet.has(candidateMr)) {
        targetUrl = candidateMr;
      } else {
        const mrFallback = cluster.targetCanonicalUrls.find((u) => u.startsWith('/mr/'));
        if (mrFallback) {
          targetUrl = mrFallback;
        }
      }
    }

    const lower = row.normalizedKeyword;
    const catLower = row.rawCategory.toLowerCase();
    let geographicRelevance = 'pan_maharashtra_4_districts';
    if (lower.includes('pune')) geographicRelevance = 'pune';
    else if (lower.includes('nashik')) geographicRelevance = 'nashik';
    else if (lower.includes('malegaon') || catLower.includes('malegaon')) {
      geographicRelevance = 'nashik (malegaon)';
    } else if (
      lower.includes('baglan') ||
      lower.includes('satana') ||
      catLower.includes('satana') ||
      catLower.includes('baglan')
    ) {
      geographicRelevance = 'nashik (baglan)';
    } else if (lower.includes('nandurbar')) geographicRelevance = 'nandurbar';
    else if (lower.includes('dhule')) geographicRelevance = 'dhule';

    if (
      cluster.decision === 'HOLD FOR LEGAL REVIEW' &&
      geographicRelevance === 'nashik (baglan)' &&
      targetUrl === '/areas-served/dhule'
    ) {
      targetUrl = isMr ? '/mr/areas-served/nashik/baglan' : '/areas-served/nashik/baglan';
    }

    let currentPageCoverage: KeywordToExistingUrlMapRow['currentPageCoverage'];
    if (cluster.decision === 'REJECT') {
      currentPageCoverage = 'rejected_non_compliant';
      targetUrl = targetUrl === 'NONE' ? 'NONE (REJECTED)' : `${targetUrl} (BLOCKED_QUERY)`;
    } else if (cluster.decision === 'HOLD FOR LEGAL REVIEW') {
      currentPageCoverage = 'hold_for_legal_review';
    } else if (cluster.decision === 'CREATE') {
      currentPageCoverage = 'draft_expansion_candidate';
    } else if (cluster.decision === 'EXPAND') {
      currentPageCoverage = 'expand_existing_topic';
    } else if (targetUrl.startsWith('/legal-resources/') || targetUrl.startsWith('/mr/legal-resources/')) {
      currentPageCoverage = 'direct_topic_covered';
    } else {
      currentPageCoverage = 'practice_hub_covered';
    }

    const primaryQuery = cluster.sampleQueries[0] ?? row.rawKeyword;
    const secondaryVariants = cluster.sampleQueries
      .filter((q) => q !== primaryQuery)
      .slice(0, 4)
      .join(' | ');

    const language: KeywordToExistingUrlMapRow['language'] = isMr
      ? 'mr'
      : row.detectedLanguageBucket === 'hindi_devanagari' ||
          row.detectedLanguageBucket === 'urdu_script'
        ? 'non_canonical'
        : 'en';

    return {
      index: row.index,
      primaryQuery,
      secondaryVariants,
      rawKeyword: row.rawKeyword,
      searchIntent: row.rawIntentType,
      clusterId: cluster.clusterId,
      targetUrl,
      currentPageCoverage,
      existingQueryOverlap: cluster.semanticOverlapPct,
      language,
      geographicRelevance,
      evidenceSource: `advocate_keywords_maharashtra(1).xlsx#Keywords:${row.rowNumber} (GSC/Bing UNMEASURED)`,
      opportunityScore: cluster.opportunityScore,
      searchVolume: null,
      keywordDifficulty: null,
      currentRanking: null,
      impressions: null,
      clicks: null,
    };
  });
}

export function evaluatePdfTemplateCompliance(): PdfTemplateAuditItem[] {
  return [
    {
      templateSection: 'Global Quality Rule (Page 1)',
      rawTemplateElement: 'Har page pe minimum 40% unique local content rakho',
      verdict: 'REJECTED',
      ruleCategory: 'Thin Doorway Content Threshold',
      reasonAndAction:
        'Rejected. A 40% uniqueness floor permits 60% template duplication; existing site enforces deep unique prose (546+ min EN words) and strict 78/100 eligibility.',
    },
    {
      templateSection: 'SEO Meta & Mongo Page Pattern (Pages 1 & 5)',
      rawTemplateElement: 'URL /{{problem_slug}}-lawyer-in-{{city_slug}} generating 920 pages (Page Combos)',
      verdict: 'REJECTED',
      ruleCategory: 'Scaled Content Abuse / Canonical Conflict',
      reasonAndAction:
        'Rejected. Conflicts with canonical bilingual /practice/[slug]/[location] & /mr/practice/[slug]/[location] routes and would create 920 Hinglish doorway pages.',
    },
    {
      templateSection: 'Hero Trust Line & Advocate Cards (Pages 1 & 3)',
      rawTemplateElement: 'Bar Council verified badge | {{years}}+ saal experience | {{cases}}+ cases | rating',
      verdict: 'REJECTED',
      ruleCategory: 'Bar Council Rule 36 & Factual Entity Audit',
      reasonAndAction:
        'Rejected. Unverified Bar Council badges, experience counts, case counts, star ratings, and reviews are prohibited under BCI Rule 36 and firm factual verification.',
    },
    {
      templateSection: 'Hero Headline & Language Parity (Pages 1 & 5)',
      rawTemplateElement: 'Headline (Hinglish) + Marathi / Hinglish / name_hi schema + typo "विकलाशी"',
      verdict: 'REJECTED',
      ruleCategory: 'Language Scope & Devanagari Accuracy',
      reasonAndAction:
        'Rejected. Approved public languages are English (en-IN) and proper Marathi (mr-IN). Do not deploy Hinglish copy, Hindi name_hi fields, or typoed Devanagari strings.',
    },
    {
      templateSection: 'Hero & Footer CTAs (Pages 1 & 4)',
      rawTemplateElement: 'Free callback request + "hum 30 minute mein sahi vakil se connect karenge"',
      verdict: 'REJECTED',
      ruleCategory: 'Unverified SLA / Commercial Solicitation',
      reasonAndAction:
        'Rejected. Guaranteed 30-minute SLA callbacks and free-callback bait violate Bar Council advertising standards and factual operations.',
    },
    {
      templateSection: 'Local Court Section (Page 2)',
      rawTemplateElement: '{{distance_km}} km + unverified {{court_address}} + District before Taluka order',
      verdict: 'REJECTED',
      ruleCategory: 'Factual Accuracy & Court Hierarchy Policy',
      reasonAndAction:
        'Rejected. Never fabricate distance_km metrics or unverified addresses. Court hierarchy must follow Taluka Courts -> District Courts -> High Court.',
    },
    {
      templateSection: 'Fees Section & JSON-LD priceRange (Pages 2, 3, 4)',
      rawTemplateElement: '{{consult_fee}} (ya Free), ₹{{notice_fee_range}}, ₹{{filing_fee_range}}, priceRange',
      verdict: 'REJECTED',
      ruleCategory: 'Commercial Fee Solicitation / Free Consultation Bait',
      reasonAndAction:
        'Rejected. Free consultation promises and speculative fee ranges are disallowed; keep matter-specific fee estimation private during formal intake.',
    },
    {
      templateSection: 'Advocate Cards (Page 3)',
      rawTemplateElement: 'Generic 3-advocate listing cards on every city with photo + Hindi/Ahirani/Urdu tags',
      verdict: 'REJECTED',
      ruleCategory: 'Advocate Isolation & Unverified Claims',
      reasonAndAction:
        'Rejected. Breaks strict district-to-advocate isolation (Chandan: Dhule/Nandurbar; Himanshu: Nashik; Yugandhara: Pune) and claims unverified portraits/languages.',
    },
    {
      templateSection: 'LocalBusiness / LegalService JSON-LD (Page 4)',
      rawTemplateElement: 'PostalAddress addressLocality: "{{City}}" for every target city',
      verdict: 'REJECTED',
      ruleCategory: 'Single Verified Office Rule',
      reasonAndAction:
        'Rejected. Sets false branch addresses across 55 towns. Preserve single verified Pimpalner, Tal. Sakri, Dist. Dhule 424306 address with areaServed.',
    },
    {
      templateSection: 'Promotional Keywords Embedded in Template (Pages 1-5)',
      rawTemplateElement: '"best/top/verified/experienced vakil se aaj hi baat karein"',
      verdict: 'REJECTED',
      ruleCategory: 'Bar Council Rule 36 Non-Solicitation',
      reasonAndAction:
        'Rejected. Superlatives and urgent solicitation phrases are filtered out by screenRecommendationCompliance().',
    },
    {
      templateSection: 'Structural Information Flow (Pages 2, 3, 4)',
      rawTemplateElement: 'Problem explanation -> Quick preparation steps -> Documents Checklist -> FAQPage -> Nearby & Related internal links',
      verdict: 'ADAPT_WITH_CONTROLS',
      ruleCategory: 'Educational Legal Resource Structure',
      reasonAndAction:
        'Adapted cleanly inside existing LegalResource & ServiceLocation components using verified statutory references, neutral prose, EN/MR parity, and factual DLSA 15100 reference where relevant.',
    },
  ];
}
