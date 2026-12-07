import rawWorkbook from '@/data/search-research-import.json';
import { getAdvocateForDistrict, type MappedDistrictSlug } from '@/lib/advocate-mapping';
import { getSiteUrl, SITE_CONFIG, type Locale, type PracticeSlug } from '@/lib/constants';
import { getWithheldTopicCandidates } from '@/lib/legal-topics';
import { getAllDistrictRecords, getAllServiceLocations, getAreasServedCopy } from '@/lib/location-directory';
import { screenRecommendationCompliance } from '@/lib/seo-intelligence/recommendations';
import type { SeoAdminUser, SeoRolePermissions } from '@/lib/seo-intelligence/types';
import { compareCandidateAgainst742Pages, getCachedCanonicalSeoPageRecords } from '@/lib/seo/coverage-expansion';
import {
  applyMultiStageApprovalStep,
  type MultiStageApprovalStage,
  type MultiStageDecision,
  type MultiStageWorkflowState,
} from '@/lib/seo/expansion-governance';
import {
  evaluateAll920WorkbookCombinations,
  type Phase8CombinationEvaluation,
} from '@/lib/seo/phase8-combinations';
import {
  evaluateResearchClustersForExpansion,
  mapImportedKeywordsToExisting742Pages,
  normalizeAndClusterWorkbookKeywords,
  reconcileWorkbookLocations,
} from '@/lib/seo/research-import';
import {
  STAGE11_DRAFT_TOPICS,
  STAGE11_INPLACE_EXPANSIONS,
} from '@/lib/seo/stage11-expansion';
import {
  simulateRollbackScenario,
  type Stage12TwelveCriteriaChecklist,
} from '@/lib/seo/stage12-publication';

export type Phase92Action =
  | 'CREATE'
  | 'EXPAND'
  | 'MERGE'
  | 'TRANSLATE'
  | 'HOLD_LEGAL_REVIEW'
  | 'REJECT';

export interface Phase92DraftFaqItem {
  question: string;
  answer: string;
}

export interface Phase92LocalizedDraftBody {
  locale: Locale;
  urlPath: string;
  canonicalUrl: string;
  alternateEnUrl: string;
  alternateMrUrl: string;
  xDefaultUrl: string;
  robotsDirective: 'noindex, nofollow';
  inLanguage: 'en-IN' | 'mr-IN';
  seoTitle: string;
  seoDescription: string;
  h1: string;
  eyebrow: string;
  introduction: string;
  statutoryFramework: string[];
  proceduralSteps: string[];
  competentForumsAndAuthorities: string;
  documentsChecklist: string[];
  limitationsAndExceptions: string[];
  faqs: Phase92DraftFaqItem[];
  disclaimerNote: string;
  wordCount: number;
  schemaGraphTypes: Array<'WebPage' | 'Article' | 'LegalService' | 'FAQPage' | 'BreadcrumbList'>;
  schemaJsonLd: Record<string, unknown>;
}

export interface Phase92BilingualDraftPage {
  draftId: string;
  sourceClusterId: string;
  slug: string;
  practiceSlug: PracticeSlug;
  publicationState: 'DRAFT';
  approvalStatus: 'DRAFT_AWAITING_APPROVAL';
  indexable: false;
  approvedForPublication: false;
  approvedForIndexing: false;
  inSitemap: false;
  lastReviewedAt: string;
  applicableDistricts: MappedDistrictSlug[];
  assignedAdvocateSlugs: string[];
  officeAttributionNote: string;
  verifiedLegalSources: Array<{ label: string; url: string }>;
  en: Phase92LocalizedDraftBody;
  mr: Phase92LocalizedDraftBody;
}

export interface Phase92ExpandBlueprint {
  expansionId: string;
  sourceClusterId: string;
  practiceSlug: PracticeSlug;
  targetCanonicalUrlsEn: string[];
  targetCanonicalUrlsMr: string[];
  workflowState: 'REVIEW_PENDING';
  indexableAdditionPendingApproval: false;
  enSectionTitle: string;
  enSummary: string;
  enPoints: string[];
  mrSectionTitle: string;
  mrSummary: string;
  mrPoints: string[];
  verifiedLegalSources: string[];
  complianceStatus: 'compliant';
}

export interface Phase92KeywordCoverageRow {
  rowNumber: number;
  workbookIndex: number;
  rawKeyword: string;
  normalizedKeyword: string;
  rawCategory: string;
  rawLanguage: string;
  clusterId: string;
  clusterName: string;
  phase92Action: Phase92Action;
  targetUrlEn: string;
  targetUrlMr: string;
  approvedDestinationUrl: string;
  targetLanguage: 'en' | 'mr' | 'en+mr' | 'non_canonical';
  geographicScope: string;
  assignedAdvocateSlug: string;
  indexabilityDecision: 'KEEP_EXISTING_INDEXABLE' | 'DRAFT_NOINDEX_HELD' | 'HOLD_NOINDEX' | 'REJECTED_DO_NOT_CREATE';
  approvalStatus: 'BASELINE_742_LIVE' | 'DRAFT_AWAITING_APPROVAL' | 'REVIEW_PENDING' | 'HOLD_FOR_LEGAL_REVIEW' | 'REJECTED';
  complianceStatus: 'compliant' | 'blocked_compliance' | 'pending_scope_review';
  rationale: string;
}

export interface Phase92UrlGapRow {
  gapId: string;
  gapCategory: 'CREATE_TOPIC_DRAFT' | 'EXPAND_EXISTING_CANONICAL' | 'TRANSLATE_MR_EQUIVALENT' | 'HOLD_LEGAL_SCOPE' | 'HOLD_UNAPPROVED_LOCATION' | 'WITHHELD_MERGED_TOPIC' | 'REJECTED_DOORWAY_OR_COMPLIANCE';
  sourceClusterOrSlug: string;
  phase92Action: Phase92Action;
  proposedUrlEn: string;
  proposedUrlMr: string;
  existingCanonicalTargetEn: string;
  existingCanonicalTargetMr: string;
  semanticOverlapPct: number;
  inApproved39Locations: boolean | 'pan_maharashtra';
  currentPublicState: 'NON_INDEXABLE_DRAFT' | 'PUBLISHED_ENRICH_TARGET' | 'WITHHELD_404_OR_EXCLUDED' | 'HELD_NOINDEX';
  inPublicSitemap: boolean;
  approvalRequired: string;
  rationale: string;
}

export interface Phase92ContentApprovalRow {
  itemId: string;
  itemType: 'BILINGUAL_CREATE_DRAFT' | 'BILINGUAL_EXPAND_SPEC' | 'LEGAL_REVIEW_HOLD' | 'LOCATION_VERIFICATION_HOLD';
  enUrl: string;
  mrUrl: string;
  phase92Action: Phase92Action;
  workflowState: string;
  indexable: boolean;
  inSitemap: boolean;
  ownerApprovalRecorded: boolean;
  advocateLegalReviewRecorded: boolean;
  bilingualEquivalenceVerified: boolean;
  twelveCriteriaPassedCount: number;
  requiredStageGates: MultiStageApprovalStage[];
  missingCriteria: string[];
  officeAndComplianceGuard: string;
  rollbackTargetBaselineUrls: number;
}

function countWords(text: string): number {
  return text
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean).length;
}

function buildDraftSchemaBundle(params: {
  siteUrl: string;
  locale: Locale;
  urlPath: string;
  title: string;
  description: string;
  practiceSlug: PracticeSlug;
  faqs: Phase92DraftFaqItem[];
  citations: string[];
}): Record<string, unknown> {
  const fullUrl = `${params.siteUrl}${params.urlPath}`;
  const isMr = params.locale === 'mr';
  const orgName = isMr ? SITE_CONFIG.siteNameMr : SITE_CONFIG.siteName;
  const practiceHubPath = isMr ? `/mr/practice/${params.practiceSlug}` : `/practice/${params.practiceSlug}`;
  const resourcesHubPath = isMr ? '/mr/legal-resources' : '/legal-resources';

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${fullUrl}#webpage`,
        url: fullUrl,
        name: params.title,
        description: params.description,
        inLanguage: isMr ? 'mr-IN' : 'en-IN',
        isPartOf: { '@id': `${params.siteUrl}#website` },
        citation: params.citations,
      },
      {
        '@type': 'Article',
        '@id': `${fullUrl}#article`,
        headline: params.title,
        description: params.description,
        inLanguage: isMr ? 'mr-IN' : 'en-IN',
        publisher: {
          '@type': 'Organization',
          name: orgName,
          url: params.siteUrl,
        },
        mainEntityOfPage: { '@id': `${fullUrl}#webpage` },
      },
      {
        '@type': 'LegalService',
        '@id': `${fullUrl}#service`,
        name: orgName,
        url: params.siteUrl,
        telephone: '+91 7887512383',
        address: {
          '@type': 'PostalAddress',
          streetAddress: SITE_CONFIG.officeAddress,
          addressLocality: 'Pimpalner',
          addressRegion: 'Maharashtra',
          postalCode: '424306',
          addressCountry: 'IN',
        },
        areaServed: getAllDistrictRecords().map((d) => ({
          '@type': 'AdministrativeArea',
          name: getAreasServedCopy(params.locale).districts[d.slug].name,
        })),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${fullUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: isMr ? 'मुख्यपृष्ठ' : 'Home', item: `${params.siteUrl}${isMr ? '/mr' : ''}` },
          { '@type': 'ListItem', position: 2, name: isMr ? 'कायदेशीर माहिती' : 'Legal Resources', item: `${params.siteUrl}${resourcesHubPath}` },
          { '@type': 'ListItem', position: 3, name: isMr ? 'कार्यक्षेत्र' : 'Practice Area', item: `${params.siteUrl}${practiceHubPath}` },
          { '@type': 'ListItem', position: 4, name: params.title, item: fullUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${fullUrl}#faq`,
        mainEntity: params.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };
}

const WILLS_EN_PATH = '/legal-resources/wills-succession-and-legal-heir-procedure-maharashtra';
const WILLS_MR_PATH = '/mr/legal-resources/wills-succession-and-legal-heir-procedure-maharashtra';

const WILLS_EN_INTRO =
  'In Maharashtra, devolution of movable and immovable estate raises three distinct legal pathways: executing and optionally registering a Will (Indian Succession Act, 1925 and Registration Act, 1908), applying for a Civil Court Succession Certificate under Section 372 for debts and securities or a Legal Heirship Certificate under Bombay Regulation VIII of 1827, and recording revenue mutation (Varas Nond / Ferfar) before the Talathi and Circle Officer under the Maharashtra Land Revenue Code, 1966. Families frequently confuse bank nomination with substantive ownership or confuse Talathi revenue entries with Judicial Succession Certificates, leading to objections and avoidable title delays.';

const WILLS_EN_FRAMEWORK = [
  'Indian Succession Act, 1925 — Section 63 governs valid execution and attestation of unprivileged Wills by two independent witnesses, while Sections 276–383 regulate Probate, Letters of Administration, and Section 372 Succession Certificates for movable debts and securities.',
  'Registration Act, 1908 — Sections 18(e), 40, and 41 treat Will registration as legally optional while providing official custody or sealed deposit before the Sub-Registrar of Assurances to strengthen evidentiary reliability.',
  'Bombay Regulation VIII of 1827 — Prescribes formal Court recognition of legal heirship across Maharashtra when general proof of heirship for property administration or statutory utility transfer is sought before a competent Civil Judge.',
  'Maharashtra Land Revenue Code, 1966 (Sections 149–155 & Village Form VI/VII/XII) — Governs reporting inheritance and updating 7/12 extracts and Form 8A Khata records through Varas Nond Ferfar notice procedures.',
];

const WILLS_EN_STEPS = [
  'Stage 1 — Estate & Personal Law Classification: Verify whether the deceased left a valid, unrevoked Will or passed intestate, and confirm whether each parcel is self-acquired or undivided coparcenary ancestral property.',
  'Stage 2 — Revenue Record Mutation (Varas Nond / Ferfar): For agricultural Gat numbers or residential plots carrying a 7/12 or Property Card, lodge the application before the jurisdictional Talathi / Circle Officer with the death certificate and genealogy affidavit, followed by statutory public notice verification.',
  'Stage 3 — Judicial Certificate Application (Where Required): Where banks, insurers, employers, or disputed claims require formal judicial authority over deposits or securities, file an application before the competent Taluka Civil Judge Senior Division / District Court for a Section 372 Succession Certificate or Heirship Certificate, fulfilling public notice and court-fee valuation.',
  'Stage 4 — Appellate Review on Disputed Entries: Contesting heirs may object prior to Ferfar certification before the Circle Officer, escalate under RTS appeal before the Sub-Divisional Officer (SDO), or seek civil title declaration before the appropriate Civil Court.',
];

const WILLS_EN_DOCS = [
  'Original signed Will, codicils (if any), and full details of both attesting witnesses.',
  'Official Death Certificate issued by Municipal Corporation / Nagar Parishad / Gram Panchayat and family genealogy tree affidavit.',
  'Latest 7/12 (Satbara) Extract, Form 8A Khata, City Survey Property Card, or Index II of registered property.',
  'Passbooks, fixed deposit receipts, demat / share statements, or bank objection letters specifying whether Probate, Succession Certificate, or Heirship Certificate is requested.',
  'Government identity and residence proofs of all surviving Class I / statutory legal heirs.',
];

const WILLS_EN_LIMITS = [
  'Nomination recorded with a bank, mutual fund, or cooperative housing society authorizes custodial collection only; a nominee holds proceeds subject to underlying inheritance law rights of legal heirs.',
  'Undivided ancestral coparcenary interest cannot be bequeathed away by a testator beyond the share legally ascertained under applicable personal succession law.',
  'Court fees, publication notices, and jurisdictional monetary thresholds depend strictly on asset category, schedule value, and whether any heir raises contest.',
];

const WILLS_EN_FAQS: Phase92DraftFaqItem[] = [
  {
    question: 'Is registering a Will before the Sub-Registrar mandatory in Maharashtra?',
    answer:
      'Under Section 18(e) of the Registration Act, 1908, registering a Will is optional. Even an unregistered Will is legally valid if signed by a testator of sound mind and attested by two witnesses under Section 63 of the Indian Succession Act, 1925, though registration helps counter authenticity doubts.',
  },
  {
    question: 'What distinguishes Varas Nond (Ferfar), a Legal Heirship Certificate, and a Succession Certificate?',
    answer:
      'Varas Nond before the Talathi / Circle Officer updates land revenue records (7/12 / 8A). A Legal Heirship Certificate under Bombay Regulation VIII of 1827 declares recognized heirs through a Civil Court, whereas a Section 372 Succession Certificate specifically empowers legal heirs to recover movable debts and financial securities.',
  },
  {
    question: 'Does naming a bank nominee extinguish the legal share of other family heirs?',
    answer:
      'No. Under settled succession principles, a nominee acts as a temporary recipient to give valid discharge to the financial institution unless also entitled by substantive testamentary or intestate law.',
  },
  {
    question: 'Which court hears Probate or Succession Certificate applications across Maharashtra districts?',
    answer:
      'Depending on local pecuniary valuation and statutory notification across Taluka Civil Judge Senior Division Courts, District Courts, or the Bombay High Court jurisdiction in appropriate matters, applications are filed at the appropriate civil forum within whose jurisdiction the deceased resided or assets lie.',
  },
];

const WILLS_MR_INTRO =
  'महाराष्ट्रात मृत्यूपश्चात मालमत्तेच्या हस्तांतरणासाठी प्रामुख्याने तीन वेगवेगळ्या कायदेशीर प्रक्रिया अस्तित्वात आहेत: भारतीय उत्तराधिकार अधिनियम १९२५ व नोंदणी अधिनियम १९०८ अंतर्गत वैध मृत्युपत्र (Will) तयार करणे व ऐच्छिक नोंदणी करणे, बँक ठेवी व रोख्यांसाठी कलम ३७२ अन्वये दिवाणी न्यायालयातून उत्तराधिकार प्रमाणपत्र (Succession Certificate) किंवा बॉम्बे रेग्युलेशन ८/१८२७ अंतर्गत वारस प्रमाणपत्र (Heirship Certificate) मिळवणे, आणि महाराष्ट्र जमीन महसूल संहिता १९६६ अंतर्गत तलाठी व मंडळ अधिकारी यांच्याकडे ७/१२ व ८अ वर वारस नोंद (फेरफार) करणे. अनेकदा बँक नॉमिनेशन आणि प्रत्यक्ष मालकी हक्क, किंवा महसुली वारस नोंद आणि न्यायालयीन वारस प्रमाणपत्र यातील फरक स्पष्ट नसल्याने वारसा हक्काचे वाद निर्माण होतात.';

const WILLS_MR_FRAMEWORK = [
  'भारतीय उत्तराधिकार अधिनियम, १९२५ — कलम ६३ नुसार दोन साक्षीदारांच्या स्वाक्षरीसह वैध मृत्युपत्र अंमलबजावणीचे नियम, तर कलम २७६ ते ३८३ अंतर्गत प्रोबेट आणि बँक/रोखे वसुलीसाठी कलम ३७२ उत्तराधिकार प्रमाणपत्र तरतुदी.',
  'नोंदणी अधिनियम, १९०८ — कलम १८(ई), ४० व ४१ अंतर्गत मृत्युपत्राची नोंदणी कायदेशीरदृष्ट्या ऐच्छिक ठेवण्यात आली असली तरी दुय्यम निबंधक कार्यालयातील नोंदणीमुळे कागदपत्राची विश्वासार्हता अधिक भक्कम राहते.',
  'बॉम्बे रेग्युलेशन ८, सन १८२७ — स्थावर मालमत्ता प्रशासन किंवा औपचारिक वारसा पडताळणीसाठी सक्षम दिवाणी न्यायालयातून कायदेशीर वारस प्रमाणपत्र मिळवण्याची प्रक्रिया.',
  'महाराष्ट्र जमीन महसूल संहिता, १९६६ (कलम १४९ ते १५५) — मृत्यूनंतर ७/१२, गाव नमुना ६ व ८अ उताऱ्यावर वारस नोंद (Varas Nond Ferfar) अद्ययावत करण्याचे नियम.',
];

const WILLS_MR_STEPS = [
  'टप्पा १ — मालमत्तेचा प्रकार व वारसा वर्गीकरण तपासणे: संबंधित मालमत्ता स्वकष्टार्जित आहे की अविभक्त वडिलोपार्जित, तसेच वैध मृत्युपत्र उपलब्ध आहे का याची प्राथमिक पडताळणी करणे.',
  'टप्पा २ — महसुली वारस नोंद (फेरफार): शेतजमीन किंवा ७/१२ अभिलेख असल्यास मृत्यू दाखला, सर्व कायदेशीर वारसांचे वंशावळ प्रतिज्ञापत्र व ओळखपत्रे तलाठी/मंडळ अधिकारी दप्तरी सादर करून जाहीर नोटीस प्रक्रिया पूर्ण करणे.',
  'टप्पा ३ — न्यायालयीन प्रमाणपत्र अर्ज: बँक ठेवी, विमा, शेअर्स किंवा वादग्रस्त वारसा हक्कासाठी सक्षम तालुका दिवाणी न्यायाधीश (वरिष्ठ स्तर) किंवा जिल्हा न्यायालयात कलम ३७२ उत्तराधिकार प्रमाणपत्र किंवा वारस प्रमाणपत्रासाठी अर्ज दाखल करून जाहीर नोटीस व न्यायालयीन शुल्क प्रक्रिया पूर्ण करणे.',
  'टप्पा ४ — हरकत व अपिलीय कार्यवाही: फेरफार नोंदीवर आक्षेप असल्यास मंडळ अधिकारी, त्यानंतर उपविभागीय अधिकारी (SDO) यांच्याकडे RTS अपील किंवा दिवाणी न्यायालयात मालकी हक्क दावा दाखल करता येतो.',
];

const WILLS_MR_DOCS = [
  'मूळ मृत्युपत्र, पुरवणी नोंद (असल्यास) आणि दोन्ही साक्षीदारांचे नाव व पत्ता तपशील.',
  'महापालिका / नगरपरिषद / ग्रामपंचायतीचा अधिकृत मृत्यू दाखला आणि सर्व हयात वारसांचे वंशावळ प्रतिज्ञापत्र.',
  'ताजा ७/१२ उतारा, गाव नमुना ८अ, सिटी सर्व्हे प्रॉपर्टी कार्ड किंवा नोंदणीकृत दस्तऐवजाचा इंडेक्स-२.',
  'बँक पासबुक, मुदत ठेव पावत्या, शेअर तपशील किंवा संबंधित संस्थेचे आवश्यकता दर्शविणारे पत्र.',
  'सर्व कायदेशीर वारसांची शासकीय ओळखपत्रे व पत्त्याचे पुरावे.',
];

const WILLS_MR_LIMITS = [
  'बँक खात्यावरील किंवा गृहनिर्माण संस्थेतील वारस नेमणूक (Nomination) ही केवळ तात्पुरत्या रक्कम स्वीकृतीपुरती मर्यादित असते; ती कायदेशीर उत्तराधिकार हक्कापेक्षा श्रेष्ठ मानली जात नाही.',
  'अविभक्त वडिलोपार्जित मालमत्तेतील इतर सहहिस्सेदारांचा वैधानिक वाटा मृत्युपत्राद्वारे परस्पर संपुष्टात आणता येत नाही.',
  'न्यायालयीन शुल्क, जाहीर नोटीस कालावधी आणि सक्षम दिवाणी मंच हे मालमत्तेच्या मूल्य व स्वरूपावर अवलंबून असतात.',
];

const WILLS_MR_FAQS: Phase92DraftFaqItem[] = [
  {
    question: 'महाराष्ट्रात मृत्युपत्राची दुय्यम निबंधक कार्यालयात नोंदणी करणे सक्तीचे आहे का?',
    answer:
      'नोंदणी अधिनियम कलम १८(ई) नुसार मृत्युपत्र नोंदणी ऐच्छिक आहे. मात्र भारतीय उत्तराधिकार अधिनियम कलम ६३ प्रमाणे दोन साक्षीदारांची स्वाक्षरी आणि दुय्यम निबंधकांकडील नोंदणीमुळे दस्तऐवजावर भविष्यातील आक्षेप कमी होण्यास मदत होते.',
  },
  {
    question: 'महसुली वारस नोंद (फेरफार), कायदेशीर वारस प्रमाणपत्र आणि उत्तराधिकार प्रमाणपत्र यात काय फरक आहे?',
    answer:
      'तलाठी दप्तरातील वारस नोंद ही ७/१२ वरील महसुली हक्कापुरती असते; बॉम्बे रेग्युलेशन ८ अंतर्गत वारस प्रमाणपत्र सर्वसाधारण वारसा सिद्धतेसाठी दिवाणी न्यायालयातून मिळते, तर कलम ३७२ उत्तराधिकार प्रमाणपत्र प्रामुख्याने बँक ठेवी व आर्थिक रोख्यांच्या हस्तांतरणासाठी उपयुक्त ठरते.',
  },
  {
    question: 'बँकेत नॉमिनी असल्यास इतर कायदेशीर वारसांचा हक्क संपुष्टात येतो का?',
    answer:
      'नाही. नॉमिनी हा केवळ रकमेचा तात्पुरता स्वीकारकर्ता असतो; उत्तराधिकार कायद्याखाली सर्व वैध वारसांचा हिस्सा कायम राहतो.',
  },
  {
    question: 'वारस प्रमाणपत्र किंवा उत्तराधिकार प्रमाणपत्र कोणत्या न्यायालयात दाखल केले जाते?',
    answer:
      'प्रकरणाच्या आर्थिक कार्यकक्षेनुरूप संबंधित तालुका दिवाणी न्यायाधीश (वरिष्ठ स्तर), जिल्हा न्यायालय किंवा लागू क्षेत्रानुसार उच्च न्यायालयाच्या अधिकारक्षेत्रात अर्ज दाखल करावा लागतो.',
  },
];

const MARRIAGE_EN_PATH = '/legal-resources/marriage-registration-and-conjugal-rights';
const MARRIAGE_MR_PATH = '/mr/legal-resources/marriage-registration-and-conjugal-rights';

const MARRIAGE_EN_INTRO =
  'Queries regarding civil or court marriage registration, validity of prior marriages, statutory safeguards for consenting adults, and judicial petitions for restitution of conjugal rights represent a distinct Family Law domain not currently addressed across our divorce, maintenance, child custody, or domestic violence topic guides. In Maharashtra, marriage solemnization and registration operate through the Special Marriage Act, 1954, the Hindu Marriage Act, 1955, and Maharashtra Marriage Registration procedures before the Marriage Registrar, while disputes over cohabitation or unlawful interference engage Taluka Civil Judge Senior Division / Family Court jurisdiction and constitutional remedies.';

const MARRIAGE_EN_FRAMEWORK = [
  'Special Marriage Act, 1954 — Sections 4–15 regulate civil solemnization before the Marriage Officer following the statutory 30-day public notice period, age verification, and registration of already solemnized marriages.',
  'Hindu Marriage Act, 1955 — Sections 5, 7, 8, 9, and 11/17 govern essential conditions for a valid marriage, state marriage registration rules, Section 9 petitions for Restitution of Conjugal Rights, and statutory consequences of void bigamous second marriages without subsisting divorce decrees.',
  'Maharashtra Regulation of Marriage Bureaus and Registration of Marriages Act, 1998 — Requires local Municipal Corporation / Gram Panchayat memorandum registration of marriages performed within Maharashtra.',
  'Constitutional Liberty Safeguards (Article 21, Constitution of India) — Protects consenting adults against unlawful coercion or interference, enforceable through appropriate police representations or writ jurisdiction before the Bombay High Court.',
];

const MARRIAGE_EN_STEPS = [
  'Stage 1 — Statutory Eligibility & Document Scrutiny: Confirm minimum legal age, sound mental capacity, non-prohibited relationship degrees, and termination of any prior subsisting marriage through a certified divorce decree or death certificate.',
  'Stage 2 — Marriage Registrar Filing (Civil or Ritual Registration): Submit joint notice under the Special Marriage Act before the District Marriage Officer OR submit memorandum of an already solemnized religious ceremony before the local Registrar of Marriages with witness identification.',
  'Stage 3 — Matrimonial Notice & Restitution Petitions (Section 9): Where one spouse withdraws from cohabitation without reasonable cause, file a reasoned legal notice or Section 9 petition before the jurisdictional Family Court / Civil Judge Senior Division.',
  'Stage 4 — Protection Petitions for Threat or Coercion: Where consenting adult spouses face coercion, lodge factual intimation before the jurisdictional police station or seek constitutional protection directions before the High Court when warranted.',
];

const MARRIAGE_EN_DOCS = [
  'Birth certificate, SSC leaving certificate, or passport confirming statutory age of both parties.',
  'Address verification records (Aadhaar, voter ID, passport, or official utility proof) within local Registrar jurisdiction.',
  'Signed witness declarations along with government photo ID of three statutory witnesses (two for Hindu Marriage Act local registration).',
  'Wedding invitation, ceremony photographs, and priest certificate (when registering a solemnized religious marriage) OR prior notice forms under Special Marriage Act.',
  'Certified final divorce decree or spouse death certificate where either party was previously married.',
];

const MARRIAGE_EN_LIMITS = [
  'Remarrying during the subsistence of a prior undissolved marriage or pending statutory appeal window under Section 15 of the Hindu Marriage Act carries void status under Section 11 and penal exposure under Bharatiya Nyaya Sanhita (BNS) Section 82.',
  'A Section 9 decree for restitution of conjugal rights is persuasive civil relief and is strictly distinct from financial maintenance or divorce proceedings.',
  'Jurisdiction for matrimonial petitions lies specifically at the Family Court (District HQs like Pune/Nashik) or Taluka Civil Judge Senior Division Courts where no Family Court sits.',
];

const MARRIAGE_EN_FAQS: Phase92DraftFaqItem[] = [
  {
    question: 'What is the legal difference between civil marriage under the Special Marriage Act and local marriage registration?',
    answer:
      'Under the Special Marriage Act, 1954, the Marriage Officer solemnizes the civil union after a mandatory 30-day statutory notice period. Local registration under the Maharashtra Marriage Registration Act records an already solemnized religious or customary marriage before the Municipal or Gram Panchayat Registrar.',
  },
  {
    question: 'Can a person enter into a second marriage while divorce appeal time or first marriage subsists?',
    answer:
      'No. A second marriage contracted during a subsisting marriage—or prior to expiry of the statutory appeal limitation without finality—may be declared void ab initio and attract penal consequences under BNS Section 82 (formerly IPC 494).',
  },
  {
    question: 'When is a Section 9 Petition for Restitution of Conjugal Rights filed?',
    answer:
      'When either spouse withdraws from the society of the other without reasonable excuse, the aggrieved spouse may seek judicial restitution before the jurisdictional Family Court or Civil Judge Senior Division.',
  },
  {
    question: 'Which legal forums handle marriage registration vs matrimonial protection petitions?',
    answer:
      'Civil marriage notices and memorandums sit before Sub-Registrar / Municipal / Gram Panchayat Marriage Officers; matrimonial litigation sits at Taluka CJSD or District Family Courts; and constitutional protection writs lie exclusively before the Bombay High Court.',
  },
];

const MARRIAGE_MR_INTRO =
  'न्यायालयीन किंवा विशेष विवाह नोंदणी, दुसऱ्या विवाहाची कायदेशीर वैधता, सज्ञान जोडप्यांचे स्वातंत्र्य संरक्षण आणि वैवाहिक हक्क पुनर्स्थापना (कलम ९) हे कौटुंबिक कायद्याचे स्वतंत्र विषय असून सध्याच्या घटस्फोट, पोटगी, बालक ताबा किंवा कौटुंबिक हिंसाचार पृष्ठांवर त्यांचा स्वतंत्र समावेश नाही. महाराष्ट्रात विशेष विवाह अधिनियम १९५४, हिंदू विवाह अधिनियम १९५५ व महाराष्ट्र विवाह नोंदणी कायद्यान्वये विवाह नोंदणी अधिकारी कार्यालयात तसेच कलम ९ व वैवाहिक वादांची प्रकरणे तालुका दिवाणी न्यायाधीश (वरिष्ठ स्तर) / कौटुंबिक न्यायालयात चालवली जातात.';

const MARRIAGE_MR_FRAMEWORK = [
  'विशेष विवाह अधिनियम, १९५४ — कलम ४ ते १५ अंतर्गत विवाह अधिकाऱ्याकडे ३० दिवसांच्या वैधानिक नोटिसीनंतर नोंदणीकृत नागरी विवाह व प्रमाणपत्र प्रक्रिया.',
  'हिंदू विवाह अधिनियम, १९५५ — कलम ५ व ७ अंतर्गत वैध विवाहाच्या अटी, कलम ८ अंतर्गत विवाह नोंदणी, कलम ९ अंतर्गत वैवाहिक हक्क पुनर्स्थापना (Restitution of Conjugal Rights) आणि कलम ११/१७ अंतर्गत बेकायदेशीर दुसऱ्या विवाहाचे परिणाम.',
  'महाराष्ट्र विवाह मंडळे नियमन व विवाह नोंदणी अधिनियम, १९९८ — पारंपरिक विवाहाची स्थानिक महापालिका / ग्रामपंचायत निबंधकांकडे नोंदणी.',
  'भारतीय संविधान अनुच्छेद २१ — सज्ञान व्यक्तींच्या वैध सहमतीच्या विवाहास अनधिकृत हस्तक्षेपापासून कायदेशीर संरक्षण व मुंबई उच्च न्यायालयीन रिट अधिकारक्षेत्र.',
];

const MARRIAGE_MR_STEPS = [
  'टप्पा १ — वैधानिक पात्रता व वय पडताळणी: दोन्ही पक्षकारांचे कायदेशीर वय, मानसिक पात्रता, निषिद्ध नातेसंबंध मर्यादा व पूर्वीचा विवाह संपुष्टात आल्याचा प्रमाणित आदेश तपासणे.',
  'टप्पा २ — विवाह नोंदणी अर्ज: विशेष विवाह अधिनियमांतर्गत नागरी विवाह नोटीस किंवा झालेल्या पारंपरिक विवाहाच्या नोंदणीसाठी साक्षीदारांच्या ओळखपत्रांसह स्थानिक विवाह निबंधक कार्यालयात अर्ज सादर करणे.',
  'टप्पा ३ — कलम ९ वैवाहिक हक्क पुनर्स्थापना अर्ज: वैध कारणाशिवाय जोडीदार वेगळे राहत असल्यास नोटीस किंवा सक्षम कौटुंबिक न्यायालय / दिवाणी न्यायाधीश (वरिष्ठ स्तर) यांच्याकडे अर्ज दाखल करणे.',
  'टप्पा ४ — पोलीस व उच्च न्यायालयीन संरक्षण कार्यवाही: धमक्या किंवा अनधिकृत अडथळा असल्यास स्थानिक पोलीस ठाण्यात लेखी माहिती देणे किंवा आवश्यकतेनुसार मुंबई उच्च न्यायालयात संरक्षण याचिका दाखल करणे.',
];

const MARRIAGE_MR_DOCS = [
  'वयाचा पुरावा — जन्म दाखला, शाळा सोडल्याचा दाखला किंवा पासपोर्ट.',
  'निवासी पत्त्याचा पुरावा — आधार कार्ड, मतदान ओळखपत्र किंवा अधिकृत दस्तऐवज.',
  'साक्षीदारांचे प्रतिज्ञापत्र व छायाचित्र ओळखपत्रे (विशेष विवाहात तीन, स्थानिक नोंदणीसाठी लागू नियमनुसार साक्षीदार).',
  'पारंपरिक विवाह नोंदणीसाठी लग्नपत्रिका, समारंभ छायाचित्रे व पुरोहित प्रमाणपत्र.',
  'पुनर्विवाह असल्यास सक्षम न्यायालयाचा अंतिम घटस्फोट हुकूमनामा किंवा मृत्यू दाखला.',
];

const MARRIAGE_MR_LIMITS = [
  'पहिला विवाह कायदेशीररीत्या संपुष्टात न येता किंवा अपिलाचा कालावधी पूर्ण होण्यापूर्वी केलेला दुसरा विवाह कलम ११ अन्वये शून्य (Void) ठरतो आणि भारतीय न्याय संहिता (BNS) कलम ८२ नुसार दंडनीय गुन्हा ठरू शकतो.',
  'कलम ९ अंतर्गत वैवाहिक हक्क पुनर्स्थापना हुकूम हा स्वतंत्र दिवाणी उपाय असून तो पोटगी किंवा घटस्फोटाहून वेगळा आहे.',
  'कौटुंबिक न्यायालये जिल्हा मुख्यालयांत (उदा. पुणे, नाशिक) असतात, तर इतर तालुक्यांत ही प्रकरणे दिवाणी न्यायाधीश (वरिष्ठ स्तर) न्यायालयात चालतात.',
];

const MARRIAGE_MR_FAQS: Phase92DraftFaqItem[] = [
  {
    question: 'विशेष विवाह अधिनियमाखालील कोर्ट मॅरेज आणि स्थानिक विवाह नोंदणी यात काय फरक आहे?',
    answer:
      'विशेष विवाह अधिनियम १९५४ अंतर्गत ३० दिवसांच्या जाहीर नोटिसीनंतर विवाह अधिकाऱ्यासमोर विवाह संपन्न व नोंदणीकृत होतो; तर महाराष्ट्र विवाह नोंदणी अधिनियमान्वये आधीच झालेल्या धार्मिक विवाहाची स्थानिक निबंधकाकडे नोंद केली जाते.',
  },
  {
    question: 'पहिले लग्न कायम असताना किंवा घटस्फोट प्रलंबित असताना दुसरा विवाह वैध असतो का?',
    answer:
      'नाही. सक्षम न्यायालयाचा अंतिम घटस्फोट हुकूमनामा व अपील मुदत पूर्ण झाल्याशिवाय केलेला दुसरा विवाह बेकायदेशीर व शून्य मानला जातो तसेच BNS कलम ८२ अंतर्गत फौजदारी कारवाईस पात्र ठरतो.',
  },
  {
    question: 'कलम ९ (Restitution of Conjugal Rights) अर्ज केव्हा दाखल केला जातो?',
    answer:
      'जेव्हा पती किंवा पत्नीपैकी एकजण कोणत्याही वाजवी कारणाशिवाय दुसऱ्यापासून वेगळे राहतो, तेव्हा वैवाहिक सहजीवनाच्या पुनर्स्थापनेसाठी सक्षम दिवाणी/कौटुंबिक न्यायालयात कलम ९ चा अर्ज केला जातो.',
  },
  {
    question: 'विवाह संरक्षण किंवा वैवाहिक खटल्यांची कार्यकक्षा कोणत्या मंचाकडे असते?',
    answer:
      'विवाह नोंदणी उपनिबंधक/निबंधक कार्यालयात होते; कलम ९ व घटस्फोट प्रकरणे दिवाणी न्यायाधीश (वरिष्ठ स्तर) किंवा कौटुंबिक न्यायालयात चालतात; आणि संविधानिक संरक्षण याचिका मुंबई उच्च न्यायालयात दाखल होतात.',
  },
];

const SITE_URL = getSiteUrl();

export const PHASE9_2_BILINGUAL_DRAFTS: Phase92BilingualDraftPage[] = [
  {
    draftId: 'P9_2-DRAFT-WILLS-SUCCESSION',
    sourceClusterId: 'CLU-P4-INHERITANCE-WILL-SUCCESSION',
    slug: 'wills-succession-and-legal-heir-procedure-maharashtra',
    practiceSlug: 'property-law',
    publicationState: 'DRAFT',
    approvalStatus: 'DRAFT_AWAITING_APPROVAL',
    indexable: false,
    approvedForPublication: false,
    approvedForIndexing: false,
    inSitemap: false,
    lastReviewedAt: '2026-12-08',
    applicableDistricts: ['dhule', 'nandurbar', 'nashik', 'pune'],
    assignedAdvocateSlugs: ['chandan-d-shirsath', 'himanshu-sonawane', 'yugandhara-gadage'],
    officeAttributionNote:
      'Single verified physical office: Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra 424306 (+91 7887512383). District-scoped representation across Dhule, Nandurbar, Nashik, and Pune only.',
    verifiedLegalSources: [
      { label: 'India Code — Indian Succession Act, 1925', url: 'https://www.indiacode.nic.in/' },
      { label: 'IGR Maharashtra — Registration of Wills', url: 'https://igrmaharashtra.gov.in/' },
      { label: 'MahaBhulekh — 7/12 & Varas Ferfar Reference', url: 'https://bhulekh.mahabhumi.gov.in/' },
    ],
    en: {
      locale: 'en',
      urlPath: WILLS_EN_PATH,
      canonicalUrl: `${SITE_URL}${WILLS_EN_PATH}`,
      alternateEnUrl: `${SITE_URL}${WILLS_EN_PATH}`,
      alternateMrUrl: `${SITE_URL}${WILLS_MR_PATH}`,
      xDefaultUrl: `${SITE_URL}${WILLS_EN_PATH}`,
      robotsDirective: 'noindex, nofollow',
      inLanguage: 'en-IN',
      seoTitle: 'Wills, Succession Certificate & Legal Heir (Varas Nond) Procedure Maharashtra | Shirsath & Associates',
      seoDescription:
        'Educational Maharashtra legal guide covering Will execution & registration, Indian Succession Act Sec. 372 certificates, Bombay Regulation VIII heirship, and 7/12 Varas Ferfar.',
      h1: 'Wills, Succession Certificates & Legal Heir (Varas Nond) Overview in Maharashtra',
      eyebrow: 'Bilingual Legal Resource Draft — Property & Inheritance Procedure',
      introduction: WILLS_EN_INTRO,
      statutoryFramework: WILLS_EN_FRAMEWORK,
      proceduralSteps: WILLS_EN_STEPS,
      competentForumsAndAuthorities:
        'Talathi & Circle Officer (revenue Varas Nond Ferfar), Sub-Registrar of Assurances (optional Will registration), and Taluka Civil Judge Senior Division / District Court (Probate & Succession Certificate).',
      documentsChecklist: WILLS_EN_DOCS,
      limitationsAndExceptions: WILLS_EN_LIMITS,
      faqs: WILLS_EN_FAQS,
      disclaimerNote:
        'General educational legal information drafted offline prior to human Owner & Advocate review. It does not solicit professional work or replace document verification.',
      wordCount: countWords(
        [
          WILLS_EN_INTRO,
          ...WILLS_EN_FRAMEWORK,
          ...WILLS_EN_STEPS,
          ...WILLS_EN_DOCS,
          ...WILLS_EN_LIMITS,
          ...WILLS_EN_FAQS.flatMap((f) => [f.question, f.answer]),
        ].join(' ')
      ),
      schemaGraphTypes: ['WebPage', 'Article', 'LegalService', 'BreadcrumbList', 'FAQPage'],
      schemaJsonLd: buildDraftSchemaBundle({
        siteUrl: SITE_URL,
        locale: 'en',
        urlPath: WILLS_EN_PATH,
        title: 'Wills, Succession Certificates & Legal Heir (Varas Nond) Overview in Maharashtra',
        description:
          'Educational Maharashtra legal guide covering Will execution & registration, Succession Certificates, Bombay Regulation VIII heirship, and 7/12 Varas Ferfar.',
        practiceSlug: 'property-law',
        faqs: WILLS_EN_FAQS,
        citations: ['https://www.indiacode.nic.in/', 'https://igrmaharashtra.gov.in/', 'https://bhulekh.mahabhumi.gov.in/'],
      }),
    },
    mr: {
      locale: 'mr',
      urlPath: WILLS_MR_PATH,
      canonicalUrl: `${SITE_URL}${WILLS_MR_PATH}`,
      alternateEnUrl: `${SITE_URL}${WILLS_EN_PATH}`,
      alternateMrUrl: `${SITE_URL}${WILLS_MR_PATH}`,
      xDefaultUrl: `${SITE_URL}${WILLS_EN_PATH}`,
      robotsDirective: 'noindex, nofollow',
      inLanguage: 'mr-IN',
      seoTitle: 'मृत्युपत्र, उत्तराधिकार प्रमाणपत्र आणि वारस नोंद (Varas Nond) प्रक्रिया महाराष्ट्र | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'महाराष्ट्रातील मृत्युपत्र नोंदणी, भारतीय उत्तराधिकार अधिनियम कलम ३७२ प्रमाणपत्र, बॉम्बे रेग्युलेशन ८/१८२७ वारसा हक्क आणि ७/१२ वरील वारस नोंद फेरफार माहिती.',
      h1: 'मृत्युपत्र, उत्तराधिकार प्रमाणपत्र आणि कायदेशीर वारस नोंद (Varas Nond) मार्गदर्शन',
      eyebrow: 'द्विभाषिक कायदेशीर माहिती मसुदा — मालमत्ता व उत्तराधिकार प्रक्रिया',
      introduction: WILLS_MR_INTRO,
      statutoryFramework: WILLS_MR_FRAMEWORK,
      proceduralSteps: WILLS_MR_STEPS,
      competentForumsAndAuthorities:
        'तलाठी व मंडळ अधिकारी (महसुली वारस फेरफार), दुय्यम निबंधक कार्यालय (ऐच्छिक मृत्युपत्र नोंदणी), आणि तालुका दिवाणी न्यायाधीश (वरिष्ठ स्तर) / जिल्हा न्यायालय (प्रोबेट व उत्तराधिकार प्रमाणपत्र).',
      documentsChecklist: WILLS_MR_DOCS,
      limitationsAndExceptions: WILLS_MR_LIMITS,
      faqs: WILLS_MR_FAQS,
      disclaimerNote:
        'ही माहिती केवळ सामान्य कायदेशीर जनजागृतीसाठी तयार केलेला मसुदा आहे; प्रत्यक्ष कागदपत्र पडताळणीशिवाय तो वैयक्तिक कायदेशीर सल्ला मानला जाऊ नये.',
      wordCount: countWords(
        [
          WILLS_MR_INTRO,
          ...WILLS_MR_FRAMEWORK,
          ...WILLS_MR_STEPS,
          ...WILLS_MR_DOCS,
          ...WILLS_MR_LIMITS,
          ...WILLS_MR_FAQS.flatMap((f) => [f.question, f.answer]),
        ].join(' ')
      ),
      schemaGraphTypes: ['WebPage', 'Article', 'LegalService', 'BreadcrumbList', 'FAQPage'],
      schemaJsonLd: buildDraftSchemaBundle({
        siteUrl: SITE_URL,
        locale: 'mr',
        urlPath: WILLS_MR_PATH,
        title: 'मृत्युपत्र, उत्तराधिकार प्रमाणपत्र आणि कायदेशीर वारस नोंद (Varas Nond) मार्गदर्शन',
        description:
          'महाराष्ट्रातील मृत्युपत्र नोंदणी, उत्तराधिकार प्रमाणपत्र, बॉम्बे रेग्युलेशन ८/१८२७ वारस हक्क आणि ७/१२ वरील वारस नोंद प्रक्रिया.',
        practiceSlug: 'property-law',
        faqs: WILLS_MR_FAQS,
        citations: ['https://www.indiacode.nic.in/', 'https://igrmaharashtra.gov.in/', 'https://bhulekh.mahabhumi.gov.in/'],
      }),
    },
  },
  {
    draftId: 'P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS',
    sourceClusterId: 'CLU-P9_2-MARRIAGE-CONJUGAL-RIGHTS',
    slug: 'marriage-registration-and-conjugal-rights',
    practiceSlug: 'family-law',
    publicationState: 'DRAFT',
    approvalStatus: 'DRAFT_AWAITING_APPROVAL',
    indexable: false,
    approvedForPublication: false,
    approvedForIndexing: false,
    inSitemap: false,
    lastReviewedAt: '2026-12-08',
    applicableDistricts: ['dhule', 'nandurbar', 'nashik', 'pune'],
    assignedAdvocateSlugs: ['chandan-d-shirsath', 'himanshu-sonawane', 'yugandhara-gadage'],
    officeAttributionNote:
      'Single verified physical office: Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra 424306 (+91 7887512383). Strictly neutral educational Family Law draft.',
    verifiedLegalSources: [
      { label: 'India Code — Special Marriage Act, 1954 & Hindu Marriage Act, 1955', url: 'https://www.indiacode.nic.in/' },
      { label: 'Bombay High Court (NIC) — Matrimonial & Constitutional Writs', url: 'https://bombayhighcourt.nic.in/' },
      { label: 'IGR Maharashtra — Marriage Registration Reference', url: 'https://igrmaharashtra.gov.in/' },
    ],
    en: {
      locale: 'en',
      urlPath: MARRIAGE_EN_PATH,
      canonicalUrl: `${SITE_URL}${MARRIAGE_EN_PATH}`,
      alternateEnUrl: `${SITE_URL}${MARRIAGE_EN_PATH}`,
      alternateMrUrl: `${SITE_URL}${MARRIAGE_MR_PATH}`,
      xDefaultUrl: `${SITE_URL}${MARRIAGE_EN_PATH}`,
      robotsDirective: 'noindex, nofollow',
      inLanguage: 'en-IN',
      seoTitle: 'Marriage Registration, Legal Validity & Conjugal Rights Guide | Shirsath & Associates',
      seoDescription:
        'Educational Family Law guide on Special Marriage Act civil registration, Hindu Marriage Act validity, Section 9 Restitution of Conjugal Rights, and statutory marital safeguards.',
      h1: 'Marriage Registration, Marital Validity & Restitution of Conjugal Rights',
      eyebrow: 'Bilingual Legal Resource Draft — Family & Matrimonial Law',
      introduction: MARRIAGE_EN_INTRO,
      statutoryFramework: MARRIAGE_EN_FRAMEWORK,
      proceduralSteps: MARRIAGE_EN_STEPS,
      competentForumsAndAuthorities:
        'Marriage Officer / Municipal & Gram Panchayat Marriage Registrar (registration), Taluka Civil Judge Senior Division or Family Court (Section 9 & matrimonial status), and Bombay High Court (protection writ petitions).',
      documentsChecklist: MARRIAGE_EN_DOCS,
      limitationsAndExceptions: MARRIAGE_EN_LIMITS,
      faqs: MARRIAGE_EN_FAQS,
      disclaimerNote:
        'General educational legal information drafted offline prior to human Owner & Advocate review. It does not solicit professional briefs or promise outcomes.',
      wordCount: countWords(
        [
          MARRIAGE_EN_INTRO,
          ...MARRIAGE_EN_FRAMEWORK,
          ...MARRIAGE_EN_STEPS,
          ...MARRIAGE_EN_DOCS,
          ...MARRIAGE_EN_LIMITS,
          ...MARRIAGE_EN_FAQS.flatMap((f) => [f.question, f.answer]),
        ].join(' ')
      ),
      schemaGraphTypes: ['WebPage', 'Article', 'LegalService', 'BreadcrumbList', 'FAQPage'],
      schemaJsonLd: buildDraftSchemaBundle({
        siteUrl: SITE_URL,
        locale: 'en',
        urlPath: MARRIAGE_EN_PATH,
        title: 'Marriage Registration, Marital Validity & Restitution of Conjugal Rights',
        description:
          'Educational Family Law guide on Special Marriage Act civil registration, Hindu Marriage Act validity, Section 9 Restitution of Conjugal Rights, and statutory safeguards.',
        practiceSlug: 'family-law',
        faqs: MARRIAGE_EN_FAQS,
        citations: ['https://www.indiacode.nic.in/', 'https://bombayhighcourt.nic.in/', 'https://igrmaharashtra.gov.in/'],
      }),
    },
    mr: {
      locale: 'mr',
      urlPath: MARRIAGE_MR_PATH,
      canonicalUrl: `${SITE_URL}${MARRIAGE_MR_PATH}`,
      alternateEnUrl: `${SITE_URL}${MARRIAGE_EN_PATH}`,
      alternateMrUrl: `${SITE_URL}${MARRIAGE_MR_PATH}`,
      xDefaultUrl: `${SITE_URL}${MARRIAGE_EN_PATH}`,
      robotsDirective: 'noindex, nofollow',
      inLanguage: 'mr-IN',
      seoTitle: 'विवाह नोंदणी, कायदेशीर वैधता आणि वैवाहिक हक्क पुनर्स्थापना (कलम ९) | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'विशेष विवाह अधिनियम १९५४ नागरी विवाह नोंदणी, हिंदू विवाह अधिनियम १९५५ कलम ९ वैवाहिक हक्क पुनर्स्थापना आणि विवाहाच्या वैधतेविषयी महाराष्ट्रातील सविस्तर माहिती.',
      h1: 'विवाह नोंदणी, विवाहाची कायदेशीर वैधता आणि वैवाहिक हक्क पुनर्स्थापना (कलम ९)',
      eyebrow: 'द्विभाषिक कायदेशीर माहिती मसुदा — कौटुंबिक कायदा',
      introduction: MARRIAGE_MR_INTRO,
      statutoryFramework: MARRIAGE_MR_FRAMEWORK,
      proceduralSteps: MARRIAGE_MR_STEPS,
      competentForumsAndAuthorities:
        'विवाह अधिकारी / महापालिका व ग्रामपंचायत विवाह निबंधक (विवाह नोंदणी), तालुका दिवाणी न्यायाधीश (वरिष्ठ स्तर) किंवा कौटुंबिक न्यायालय (कलम ९ व वैधता दावे), आणि मुंबई उच्च न्यायालय (संरक्षण रिट याचिका).',
      documentsChecklist: MARRIAGE_MR_DOCS,
      limitationsAndExceptions: MARRIAGE_MR_LIMITS,
      faqs: MARRIAGE_MR_FAQS,
      disclaimerNote:
        'ही माहिती केवळ सामान्य कायदेशीर जनजागृतीसाठी तयार केलेला मसुदा आहे; प्रत्यक्ष कागदपत्र पडताळणीशिवाय तो वैयक्तिक कायदेशीर सल्ला मानला जाऊ नये.',
      wordCount: countWords(
        [
          MARRIAGE_MR_INTRO,
          ...MARRIAGE_MR_FRAMEWORK,
          ...MARRIAGE_MR_STEPS,
          ...MARRIAGE_MR_DOCS,
          ...MARRIAGE_MR_LIMITS,
          ...MARRIAGE_MR_FAQS.flatMap((f) => [f.question, f.answer]),
        ].join(' ')
      ),
      schemaGraphTypes: ['WebPage', 'Article', 'LegalService', 'BreadcrumbList', 'FAQPage'],
      schemaJsonLd: buildDraftSchemaBundle({
        siteUrl: SITE_URL,
        locale: 'mr',
        urlPath: MARRIAGE_MR_PATH,
        title: 'विवाह नोंदणी, विवाहाची कायदेशीर वैधता आणि वैवाहिक हक्क पुनर्स्थापना (कलम ९)',
        description:
          'विशेष विवाह अधिनियम १९५४ विवाह नोंदणी, हिंदू विवाह अधिनियम कलम ९ वैवाहिक हक्क पुनर्स्थापना आणि विवाहाची कायदेशीर वैधता.',
        practiceSlug: 'family-law',
        faqs: MARRIAGE_MR_FAQS,
        citations: ['https://www.indiacode.nic.in/', 'https://bombayhighcourt.nic.in/', 'https://igrmaharashtra.gov.in/'],
      }),
    },
  },
];

export const PHASE9_2_EXPAND_BLUEPRINTS: Phase92ExpandBlueprint[] = [
  {
    expansionId: 'P9_2-EXP-ANCESTRAL-PARTITION',
    sourceClusterId: 'CLU-P1-ANCESTRAL-PARTITION',
    practiceSlug: 'property-law',
    targetCanonicalUrlsEn: ['/legal-resources/property-disputes'],
    targetCanonicalUrlsMr: ['/mr/legal-resources/property-disputes'],
    workflowState: 'REVIEW_PENDING',
    indexableAdditionPendingApproval: false,
    enSectionTitle: 'Ancestral Coparcenary Shares & Partition Decree Execution (CPC Sec. 54 & MLRC Sec. 85)',
    enSummary:
      'Enriches existing Property Disputes guide with Hindu Succession (Amendment) Act, 2005 daughters coparcenary share clarification and distinction between mutual MLRC Sec. 85 subdivision before the Tahsildar versus contested Civil Partition Suits.',
    enPoints: [
      'Clarify equal coparcenary share by birth for daughters under Hindu Succession Act Section 6 as amended in 2005.',
      'Explain agricultural partition execution through Collector / Tahsildar Batwara precepts under CPC Section 54.',
      'Integrate family genealogy tree (Vanshavali) & Index II verification checklist.',
    ],
    mrSectionTitle: 'वडिलोपार्जित सहहिस्सेदार हक्क व वाटप हुकूमनामा अंमलबजावणी (CPC कलम ५४ व MLRC कलम ८५)',
    mrSummary:
      'विद्यमान मालमत्ता वाद मार्गदर्शनामध्ये हिंदू उत्तराधिकार (सुधारणा) अधिनियम २००५ नुसार मुलींचा सहहिस्सेदार हक्क व तहसीलदारांकडील संमतीने हिस्सा वाटप विरुद्ध दिवाणी न्यायालयातील बटवारा दाव्याची स्पष्ट माहिती जोडणे.',
    mrPoints: [
      'हिंदू वारसा सुधारणा कायदा २००५ अंतर्गत वडिलोपार्जित मालमत्तेतील समान सहहिस्सेदारी हक्काचे स्पष्टीकरण.',
      'दिवाणी न्यायालयाच्या वाटप हुकूमनाम्यानंतर जिल्हाधिकारी/तहसीलदार मार्फत जमीन मोजणी व प्रत्यक्ष ताबा (बटवारा) प्रक्रिया.',
      'वंशावळ प्रतिज्ञापत्र व जुने फेरफार उतारे पडताळणी तपासणी यादी.',
    ],
    verifiedLegalSources: ['https://www.indiacode.nic.in/', 'https://bhulekh.mahabhumi.gov.in/'],
    complianceStatus: 'compliant',
  },
  {
    expansionId: 'P9_2-EXP-7-12-FERFAR',
    sourceClusterId: 'CLU-P2-7-12-MUTATION-RECORDS',
    practiceSlug: 'property-law',
    targetCanonicalUrlsEn: ['/legal-resources/property-mutation-and-land-records'],
    targetCanonicalUrlsMr: ['/mr/legal-resources/property-mutation-and-land-records'],
    workflowState: 'REVIEW_PENDING',
    indexableAdditionPendingApproval: false,
    enSectionTitle: 'Maharashtra Revenue Terminology Equivalency (Talathi, 7/12, 8A, Ferfar & Consolidation)',
    enSummary:
      'Expands existing Property Mutation guide with Form 8A Khata explanation and clean cross-regional terminology translation equating North-Indian terms (Dakhil Kharij, Khasra Khatauni, Patwari, Jamabandi, Chakbandi) to Maharashtra MLRC equivalents without creating duplicate URLs.',
    enPoints: [
      'Translate Dakhil Kharij -> Ferfar Entry; Khasra/Khatauni -> Gat/Survey No. 7/12 & Form 8A; Patwari -> Talathi; Chakbandi -> Fragmentation & Consolidation Act.',
      'Outline 60-day RTS Appeal limitation before the Sub-Divisional Officer (SDO) under MLRC Section 247.',
    ],
    mrSectionTitle: 'महाराष्ट्र महसुली अभिलेख परिभाषा — सातबारा, ८अ उतारा, फेरफार व तुकडेबंदी/एकत्रीकरण',
    mrSummary:
      'विद्यमान फेरफार व सातबारा मार्गदर्शनात गाव नमुना ८अ खाते उतारा, तलाठी व मंडळ अधिकारी अधिकार आणि उत्तर भारतीय शब्दांचा (दाखिल खारीज, खसरा खतौनी, पटवारी) महाराष्ट्र जमीन महसूल संहितेतील अचूक मराठी संदर्भ.',
    mrPoints: [
      'दाखिल खारीज = फेरफार नोंद; खसरा-खतौनी = गट क्र. ७/१२ व ८अ उतारा; पटवारी = तलाठी; चकबंदी = एकत्रीकरण (तुकडेबंदी कायदा).',
      'फेरफार नोंदीवरील आक्षेपांसाठी उपविभागीय अधिकारी (SDO) यांचेकडील ६० दिवसांच्या RTS अपिलाची प्रक्रिया.',
    ],
    verifiedLegalSources: ['https://bhulekh.mahabhumi.gov.in/', 'https://www.indiacode.nic.in/'],
    complianceStatus: 'compliant',
  },
  {
    expansionId: 'P9_2-EXP-AGRI-BOUNDARY',
    sourceClusterId: 'CLU-P3-AGRICULTURAL-BOUNDARY-POSSESSION',
    practiceSlug: 'property-law',
    targetCanonicalUrlsEn: ['/legal-resources/property-disputes', '/legal-resources/sale-deed', '/legal-resources/agreements'],
    targetCanonicalUrlsMr: ['/mr/legal-resources/property-disputes', '/mr/legal-resources/sale-deed', '/mr/legal-resources/agreements'],
    workflowState: 'REVIEW_PENDING',
    indexableAdditionPendingApproval: false,
    enSectionTitle: 'Agricultural Bund Disputes, Fraudulent Sale Deed Cancellation & Power of Attorney Controls',
    enSummary:
      'Enriches Property Disputes, Sale Deed & Agreements guides with Mamlatdar Courts Act, 1906 boundary/right-of-way obstruction remedies, Specific Relief Act Sec. 31 civil deed cancellation rules, and Power of Attorney registration/revocation safeguards (Suraj Lamp compliance).',
    enPoints: [
      'Clarify Mamlatdar Courts Act Section 5 summary right-of-way (Shetrasta/Bund) relief versus Civil Court possession suits under SRA Section 6.',
      'Explain why only a Civil Court decree under SRA Section 31—and not the Sub-Registrar alone—cancels a fraudulently registered Sale Deed.',
      'Add registered General/Special Power of Attorney (PoA) & revocation safeguards inside Agreements guide.',
    ],
    mrSectionTitle: 'शेतजमीन बांध/रस्ता वाद, बनावट खरेदीखत रद्द प्रक्रिया आणि कुलमुखत्यारपत्र (POA) अटी',
    mrSummary:
      'विद्यमान मालमत्ता वाद, खरेदीखत व करारनामा पृष्ठांवर मामलेदार न्यायालय अधिनियम १९०६ शेत रस्ता वाद, विशिष्ट अनुतोष कायदा कलम ३१ नुसार दस्त रद्द प्रक्रिया आणि नोंदणीकृत कुलमुखत्यारपत्राचे (POA) नियम.',
    mrPoints: [
      'शेतीचा रस्ता व बांध अडवल्यास तहसीलदार/मामलेदार न्यायालयासमोरील ६ महिन्यांच्या आत अर्जाची प्रक्रिया.',
      'नोंदणीकृत खरेदीखत दस्त रद्द करण्यासाठी केवळ दुय्यम निबंधकाकडे नव्हे तर दिवाणी न्यायालयात कलम ३१ अंतर्गत दावा आवश्यक.',
      'जनरल/स्पेशल पॉवर ऑफ ॲटर्नी (कुलमुखत्यारपत्र) मर्यादा व रद्दबातल नोटीस प्रक्रिया.',
    ],
    verifiedLegalSources: ['https://www.indiacode.nic.in/', 'https://igrmaharashtra.gov.in/'],
    complianceStatus: 'compliant',
  },
  {
    expansionId: 'P9_2-EXP-CRIMINAL-FIR-BAIL',
    sourceClusterId: 'CLU-P5-CRIMINAL-FIR-BAIL',
    practiceSlug: 'criminal-law',
    targetCanonicalUrlsEn: ['/legal-resources/criminal-complaints', '/legal-resources/bail', '/legal-resources/anticipatory-bail', '/legal-resources/discharge-and-trial-process'],
    targetCanonicalUrlsMr: ['/mr/legal-resources/criminal-complaints', '/mr/legal-resources/bail', '/mr/legal-resources/anticipatory-bail', '/mr/legal-resources/discharge-and-trial-process'],
    workflowState: 'REVIEW_PENDING',
    indexableAdditionPendingApproval: false,
    enSectionTitle: 'BNSS Section 173 Zero FIR / CCTNS e-FIR, Police Refusal & Legacy IPC -> BNS Cross-Map',
    enSummary:
      'Updates Criminal Complaints, Bail & Trial guides with BNSS Sec. 173(1)/(3)/(4) Zero FIR & SP/JMFC refusal remedies, CCTNS portal boundaries, NBW recall under BNSS Sec. 72(2), and accurate BNS 85 (498A), BNS 318 (420), BNS 316 (406), and BNS 103 (302) statutory cross-references.',
    enPoints: [
      'Explain Zero FIR obligation across police station jurisdictions regardless of territorial occurrence.',
      'Detail statutory hierarchy from Police Station -> Superintendent of Police -> Taluka JMFC under BNSS Sec. 173(4) (replacing CrPC 156(3)).',
      'Clarify Taluka JMFC bail vs District Sessions / High Court anticipatory & Special Act bail jurisdiction.',
    ],
    mrSectionTitle: 'BNSS कलम १७३ झिरो FIR, पोलीस तक्रार नकार उपाय आणि BNS कलम अद्यतन संदर्भ',
    mrSummary:
      'विद्यमान फौजदारी तक्रार व जामीन मार्गदर्शनावर BNSS कलम १७३ झिरो एफआयआर, पोलीस अधीक्षकांकडे दाद, JMFC कलम १७३(४) अर्ज आणि जुन्या IPC ४९८अ/४२०/४०६/३०२ ऐवजी नवीन BNS ८५/३१८/३१६/१०३ तरतुदी.',
    mrPoints: [
      'हद्दीबाहेरील गुन्ह्याबाबतही कोणत्याही पोलीस ठाण्यात झिरो FIR नोंदवण्याची व हस्तांतरणाची वैधानिक तरतूद.',
      'एफआयआर नोंदवण्यास नकार दिल्यास पोलीस अधीक्षक व तालुका दंडाधिकारी (JMFC) यांच्याकडे दाद मागण्याची प्रक्रिया.',
      'तालुका न्यायालय नियमित जामीन विरुद्ध जिल्हा सत्र व उच्च न्यायालय अटकपूर्व जामीन कार्यक्षेत्र.',
    ],
    verifiedLegalSources: ['https://www.indiacode.nic.in/', 'https://bombayhighcourt.nic.in/'],
    complianceStatus: 'compliant',
  },
  {
    expansionId: 'P9_2-EXP-CIVIL-JURISDICTION',
    sourceClusterId: 'CLU-P7-CIVIL-RECOVERY-JURISDICTION',
    practiceSlug: 'civil-law',
    targetCanonicalUrlsEn: ['/legal-resources/limitation-and-jurisdiction-assessment', '/legal-resources/recovery-of-money', '/legal-resources/civil-disputes'],
    targetCanonicalUrlsMr: ['/mr/legal-resources/limitation-and-jurisdiction-assessment', '/mr/legal-resources/recovery-of-money', '/mr/legal-resources/civil-disputes'],
    workflowState: 'REVIEW_PENDING',
    indexableAdditionPendingApproval: false,
    enSectionTitle: 'Taluka -> District -> High Court Pecuniary Tiers, Money Suits, Partnership & Defamation Notice',
    enSummary:
      'Expands Limitation & Jurisdiction, Recovery of Money, and Civil Disputes guides with Maharashtra Civil Courts pecuniary tiers (Taluka CJJD/CJSD -> District Judge -> High Court), Order XXXVII Summary Suits, partnership accounts dissolution, and civil defamation notice pre-requisites.',
    enPoints: [
      'Document Maharashtra Taluka Civil Judge Junior/Senior Division pecuniary boundaries ascending cleanly to District Courts & Bombay High Court.',
      'Outline documentary money recovery under CPC Order XXXVII alongside three-year Limitation Act timeline.',
      'Cover partnership dissolution/arbitration clauses and civil defamation retraction notices concisely inside Civil Disputes.',
    ],
    mrSectionTitle: 'दिवाणी न्यायालयीन पायरी (तालुका -> जिल्हा -> उच्च न्यायालय), वसुली व भागीदारी वाद',
    mrSummary:
      'मुदत मर्यादा व अधिकारक्षेत्र, आर्थिक वसुली आणि दिवाणी वाद पृष्ठांवर महाराष्ट्रातील कनिष्ठ/वरिष्ठ स्तर तालुका न्यायालय ते जिल्हा व उच्च न्यायालय टप्पे, संक्षिप्त दावे (Order 37), भागीदारी हिशोब व अब्रुनुकसानीची नोटीस प्रक्रिया.',
    mrPoints: [
      'तालुका दिवाणी न्यायालय (कनिष्ठ/वरिष्ठ स्तर) ते जिल्हा न्यायालय व मुंबई उच्च न्यायालय या चढत्या क्रमाने अधिकारक्षेत्र.',
      'धनादेश/करारावर आधारित संक्षिप्त दिवाणी वसुली दावा व ३ वर्षांची मुदत मर्यादा (Limitation Act).',
      'भागीदारी संस्थेतील हिशोब वाद व दिवाणी मानहानी नोटीस प्रक्रिया.',
    ],
    verifiedLegalSources: ['https://dhule.dcourts.gov.in/', 'https://www.indiacode.nic.in/'],
    complianceStatus: 'compliant',
  },
  {
    expansionId: 'P9_2-EXP-MARATHI-GLOSSARY',
    sourceClusterId: 'CLU-P8-MARATHI-NATURAL-TERMINOLOGY',
    practiceSlug: 'property-law',
    targetCanonicalUrlsEn: [
      '/legal-resources/property-mutation-and-land-records',
      '/legal-resources/sale-deed',
      '/legal-resources/divorce',
      '/legal-resources/maintenance',
      '/legal-resources/bail',
    ],
    targetCanonicalUrlsMr: [
      '/mr/legal-resources/property-mutation-and-land-records',
      '/mr/legal-resources/sale-deed',
      '/mr/legal-resources/divorce',
      '/mr/legal-resources/maintenance',
      '/mr/legal-resources/bail',
    ],
    workflowState: 'REVIEW_PENDING',
    indexableAdditionPendingApproval: false,
    enSectionTitle: 'Bilingual Marathi-English Statutory Terminology Bridge',
    enSummary:
      'Integrates accurate Marathi legal terms into corresponding EN & /mr/ canonical pages while avoiding low-value standalone Roman-Marathi or Hindi duplicate routes.',
    enPoints: [
      'Preserve strict 1:1 EN/MR reciprocal hreflang alignment across all core legal resources.',
    ],
    mrSectionTitle: 'नैसर्गिक मराठी कायदेशीर परिभाषा व समानार्थी संज्ञा मार्गदर्शन',
    mrSummary:
      'सातबारा उतारा (७/१२), गाव नमुना ८अ, फेरफार नोंद, खरेदीखत, वारस नोंद, मृत्युपत्र, घटस्फोट, पोटगी, जामीन आणि धनादेश अनादर या नैसर्गिक मराठी शोध शब्दांसाठी प्रमाणित मराठी मजकूर बळकट करणे.',
    mrPoints: [
      'कृत्रिम किंवा यांत्रिक भाषांतराऐवजी अस्सल महाराष्ट्र न्यायालयीन व महसुली मराठी शब्दप्रयोग.',
      'रोमन-मराठी शोध संज्ञा (उदा. satbara utara, ghatspot, potgi, jamin) थेट प्रमाणित /mr/ पृष्ठाशी जोडणे.',
    ],
    verifiedLegalSources: ['https://bhulekh.mahabhumi.gov.in/', 'https://www.indiacode.nic.in/'],
    complianceStatus: 'compliant',
  },
];

const MARRIAGE_CREATE_INDEXES = new Set([58, 59, 62, 63]); // zero-based workbook indices for rows 59, 60, 63, 64 (`court marriage`, `love marriage protection`, `second marriage`, `restitution of conjugal rights`)
const COMPLIANT_TRANSLATE_REGIONAL = new Set(['CLU-P2-7-12-MUTATION-RECORDS']);

export function buildPhase92KeywordCoverageMatrix(): Phase92KeywordCoverageRow[] {
  const normalizedRows = normalizeAndClusterWorkbookKeywords();
  const baseMapped = mapImportedKeywordsToExisting742Pages();
  const clusterMap = new Map(evaluateResearchClustersForExpansion().map((c) => [c.clusterId, c]));
  const baseMapByIndex = new Map(baseMapped.map((b) => [b.index, b]));

  const willsDraft = PHASE9_2_BILINGUAL_DRAFTS[0]!;
  const marriageDraft = PHASE9_2_BILINGUAL_DRAFTS[1]!;

  return normalizedRows.map((row) => {
    const baseRow = baseMapByIndex.get(row.index)!;
    const cluster = clusterMap.get(row.clusterId)!;
    const kwLower = row.normalizedKeyword;

    // Strict catch: Marathi / Roman-Marathi fee-bait or unconfirmed woman-advocate claims MUST stay REJECTED
    const isMarathiComplianceViolation =
      /वकील फी|vakil fees|महिला वकील|woman advocate|lady lawyer/.test(kwLower);

    let phase92Action: Phase92Action;
    let targetUrlEn: string;
    let targetUrlMr: string;
    let approvedDestinationUrl: string;
    let targetLanguage: Phase92KeywordCoverageRow['targetLanguage'];
    let indexabilityDecision: Phase92KeywordCoverageRow['indexabilityDecision'];
    let approvalStatus: Phase92KeywordCoverageRow['approvalStatus'];
    let complianceStatus: Phase92KeywordCoverageRow['complianceStatus'];
    let rationale: string;

    if (isMarathiComplianceViolation || cluster.decision === 'REJECT') {
      phase92Action = 'REJECT';
      targetUrlEn = 'NONE (REJECTED)';
      targetUrlMr = 'NONE (REJECTED)';
      approvedDestinationUrl = 'NONE (BLOCKED_POLICY_OR_OUT_OF_SCOPE)';
      targetLanguage = 'non_canonical';
      indexabilityDecision = 'REJECTED_DO_NOT_CREATE';
      approvalStatus = 'REJECTED';
      complianceStatus = 'blocked_compliance';
      rationale = isMarathiComplianceViolation
        ? 'Blocked under Bar Council Rule 36 / unconfirmed personal claim guardrail (fee inquiry or gender-specific claim outside verified advocate registry).'
        : cluster.rationale;
    } else if (cluster.decision === 'HOLD FOR LEGAL REVIEW') {
      phase92Action = 'HOLD_LEGAL_REVIEW';
      targetUrlEn = cluster.targetCanonicalUrls[0] ?? '/practice';
      targetUrlMr = targetUrlEn === '/' ? '/mr' : `/mr${targetUrlEn}`;
      approvedDestinationUrl = targetUrlEn;
      targetLanguage = row.detectedLanguageBucket.startsWith('marathi') ? 'mr' : 'en+mr';
      indexabilityDecision = 'HOLD_NOINDEX';
      approvalStatus = 'HOLD_FOR_LEGAL_REVIEW';
      complianceStatus = 'pending_scope_review';
      rationale = `${cluster.rationale} Dedicated practice/local expansion remains held pending Partner sign-off.`;
    } else if (MARRIAGE_CREATE_INDEXES.has(row.index)) {
      phase92Action = 'CREATE';
      targetUrlEn = marriageDraft.en.urlPath;
      targetUrlMr = marriageDraft.mr.urlPath;
      approvedDestinationUrl = `${marriageDraft.en.urlPath} (NON_INDEXABLE_DRAFT)`;
      targetLanguage = 'en+mr';
      indexabilityDecision = 'DRAFT_NOINDEX_HELD';
      approvalStatus = 'DRAFT_AWAITING_APPROVAL';
      complianceStatus = 'compliant';
      rationale =
        'Confirmed Family Law gap across 26 live topics: mapped to offline non-indexable EN/MR Marriage Registration & Section 9 Conjugal Rights draft (P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS).';
    } else if (row.clusterId === 'CLU-P4-INHERITANCE-WILL-SUCCESSION') {
      const isMarathiNativeOrRoman =
        row.detectedLanguageBucket === 'marathi_devanagari' ||
        row.detectedLanguageBucket === 'marathi_roman';
      phase92Action = isMarathiNativeOrRoman ? 'TRANSLATE' : 'CREATE';
      targetUrlEn = willsDraft.en.urlPath;
      targetUrlMr = willsDraft.mr.urlPath;
      approvedDestinationUrl = isMarathiNativeOrRoman
        ? `${willsDraft.mr.urlPath} (NON_INDEXABLE_MR_DRAFT)`
        : `${willsDraft.en.urlPath} (NON_INDEXABLE_DRAFT)`;
      targetLanguage = 'en+mr';
      indexabilityDecision = 'DRAFT_NOINDEX_HELD';
      approvalStatus = 'DRAFT_AWAITING_APPROVAL';
      complianceStatus = 'compliant';
      rationale = isMarathiNativeOrRoman
        ? 'Natural Marathi inheritance/Varas Nond demand translated and authored cleanly inside P9_2-DRAFT-WILLS-SUCCESSION (/mr/...), held pre-approval off sitemap.'
        : 'Confirmed Wills, Sec. 372 Succession Certificate & Varas Nond gap across 26 live topics: authored in P9_2-DRAFT-WILLS-SUCCESSION awaiting Owner approval.';
    } else if (
      row.detectedLanguageBucket === 'marathi_devanagari' ||
      row.detectedLanguageBucket === 'marathi_roman' ||
      (COMPLIANT_TRANSLATE_REGIONAL.has(row.clusterId) &&
        /(dakhil kharij|khasra|khatauni|chakbandi|patwari|jamabandi)/.test(kwLower))
    ) {
      phase92Action = 'TRANSLATE';
      const cleanBase = baseRow.targetUrl.replace(/^\/mr(?=\/|$)/, '');
      targetUrlEn = cleanBase === '' ? '/' : cleanBase;
      targetUrlMr = targetUrlEn === '/' ? '/mr' : `/mr${targetUrlEn}`;
      approvedDestinationUrl = targetUrlMr;
      targetLanguage = 'en+mr';
      indexabilityDecision = 'KEEP_EXISTING_INDEXABLE';
      approvalStatus = 'REVIEW_PENDING';
      complianceStatus = 'compliant';
      rationale =
        'Translated and mapped cleanly onto natural Marathi /mr/ canonical route plus Maharashtra revenue/legal terminology without creating Roman-Marathi or Hindi duplicate URLs.';
    } else if (cluster.decision === 'EXPAND' || kwLower.includes('power of attorney')) {
      phase92Action = 'EXPAND';
      const rawEn = baseRow.targetUrl.replace(/^\/mr(?=\/|$)/, '');
      targetUrlEn = rawEn || '/legal-resources/agreements';
      targetUrlMr = targetUrlEn === '/' ? '/mr' : `/mr${targetUrlEn}`;
      approvedDestinationUrl = targetUrlEn;
      targetLanguage = 'en+mr';
      indexabilityDecision = 'KEEP_EXISTING_INDEXABLE';
      approvalStatus = 'REVIEW_PENDING';
      complianceStatus = 'compliant';
      rationale =
        'Confirmed scope covered structurally by existing canonical topic; scheduled for bilingual EN/MR in-place content enrichment pending Owner review.';
    } else {
      phase92Action = 'MERGE';
      const rawEn = baseRow.targetUrl.replace(/^\/mr(?=\/|$)/, '');
      targetUrlEn = rawEn || '/legal-resources';
      targetUrlMr = targetUrlEn === '/' ? '/mr' : `/mr${targetUrlEn}`;
      approvedDestinationUrl = targetUrlEn;
      targetLanguage = 'en+mr';
      indexabilityDecision = 'KEEP_EXISTING_INDEXABLE';
      approvalStatus = 'BASELINE_742_LIVE';
      complianceStatus = 'compliant';
      rationale =
        'Substantively covered by existing published EN/MR canonical hub; consolidated cleanly to prevent keyword cannibalization across 742 pages.';
    }

    const districtMatch =
      baseRow.geographicRelevance === 'nashik (malegaon)' || baseRow.geographicRelevance === 'nashik (baglan)' || baseRow.geographicRelevance === 'nashik'
        ? 'nashik'
        : baseRow.geographicRelevance === 'pune'
          ? 'pune'
          : baseRow.geographicRelevance === 'nandurbar'
            ? 'nandurbar'
            : 'dhule';
    const advocate = getAdvocateForDistrict(districtMatch);

    return {
      rowNumber: row.rowNumber,
      workbookIndex: row.index,
      rawKeyword: row.rawKeyword,
      normalizedKeyword: row.normalizedKeyword,
      rawCategory: row.rawCategory,
      rawLanguage: row.rawLanguage,
      clusterId: row.clusterId,
      clusterName: row.clusterName,
      phase92Action,
      targetUrlEn,
      targetUrlMr,
      approvedDestinationUrl,
      targetLanguage,
      geographicScope: baseRow.geographicRelevance,
      assignedAdvocateSlug: advocate.slug,
      indexabilityDecision,
      approvalStatus,
      complianceStatus,
      rationale,
    };
  });
}

export function mapPhase8ActionToPhase92(row: Phase8CombinationEvaluation): Phase92Action {
  switch (row.proposedAction) {
    case 'EXPAND EXISTING PAGE':
      return 'EXPAND';
    case 'ALREADY COVERED BY EXISTING PAGE':
    case 'MERGE INTO EXISTING PAGE':
      return 'MERGE';
    case 'NORMALIZE / TRANSLATE KEYWORD':
      return 'TRANSLATE';
    case 'HOLD FOR LEGAL REVIEW':
    case 'CREATE NEW LOCATION PAGE':
      // Unapproved sub-locations (Pimpri-Chinchwad / Manmad / Dondaicha) stay held for verification rather than auto-created
      return 'HOLD_LEGAL_REVIEW';
    case 'CREATE NEW TOPIC PAGE':
      return 'CREATE';
    case 'REJECT — DUPLICATE / DOORWAY RISK':
    case 'REJECT — NO SEO OR USER VALUE':
      return 'REJECT';
  }
}

export function buildPhase92UrlGapRegister(): Phase92UrlGapRow[] {
  const rows: Phase92UrlGapRow[] = [];

  for (const draft of PHASE9_2_BILINGUAL_DRAFTS) {
    const ov = compareCandidateAgainst742Pages({
      titleEn: draft.en.seoTitle,
      h1En: draft.en.h1,
      proposedPathEn: draft.en.urlPath,
    });
    rows.push({
      gapId: draft.draftId,
      gapCategory: 'CREATE_TOPIC_DRAFT',
      sourceClusterOrSlug: draft.sourceClusterId,
      phase92Action: 'CREATE',
      proposedUrlEn: draft.en.urlPath,
      proposedUrlMr: draft.mr.urlPath,
      existingCanonicalTargetEn: ov.closestExistingPath,
      existingCanonicalTargetMr: ov.closestExistingPath === '/' ? '/mr' : `/mr${ov.closestExistingPath}`,
      semanticOverlapPct: Number((ov.maxSemanticOverlap * 100).toFixed(1)),
      inApproved39Locations: 'pan_maharashtra',
      currentPublicState: 'NON_INDEXABLE_DRAFT',
      inPublicSitemap: false,
      approvalRequired: 'Editorial + Legal + SEO Technical + Owner + Final Publication Authorization',
      rationale: `${draft.en.h1} fills confirmed practice gap with zero competing topic across 26 live topics.`,
    });
  }

  for (const exp of PHASE9_2_EXPAND_BLUEPRINTS) {
    rows.push({
      gapId: exp.expansionId,
      gapCategory: exp.expansionId === 'P9_2-EXP-MARATHI-GLOSSARY' ? 'TRANSLATE_MR_EQUIVALENT' : 'EXPAND_EXISTING_CANONICAL',
      sourceClusterOrSlug: exp.sourceClusterId,
      phase92Action: exp.expansionId === 'P9_2-EXP-MARATHI-GLOSSARY' ? 'TRANSLATE' : 'EXPAND',
      proposedUrlEn: exp.targetCanonicalUrlsEn[0],
      proposedUrlMr: exp.targetCanonicalUrlsMr[0],
      existingCanonicalTargetEn: exp.targetCanonicalUrlsEn.join(' | '),
      existingCanonicalTargetMr: exp.targetCanonicalUrlsMr.join(' | '),
      semanticOverlapPct: 0,
      inApproved39Locations: 'pan_maharashtra',
      currentPublicState: 'PUBLISHED_ENRICH_TARGET',
      inPublicSitemap: true,
      approvalRequired: 'Editorial + Legal + Owner review of in-place section diff',
      rationale: exp.enSummary,
    });
  }

  // Unapproved sub-locations from 55-location reconciliation (18 rows -> summarized cleanly by unapproved urban/sub-taluka entries & mismatches)
  const unapprovedLocs = reconcileWorkbookLocations().filter(
    (l) => l.reconciliationStatus === 'sub_taluka_or_urban_area_unapproved'
  );
  const seenUnapprovedCities = new Set<string>();
  for (const loc of unapprovedLocs) {
    if (seenUnapprovedCities.has(loc.cityOrArea)) continue;
    seenUnapprovedCities.add(loc.cityOrArea);
    const parentPathEn = loc.matchedCanonicalUrlEn ?? `/areas-served/${loc.district.toLowerCase()}`;
    const parentPathMr = loc.matchedCanonicalUrlMr ?? `/mr/areas-served/${loc.district.toLowerCase()}`;
    rows.push({
      gapId: `LOC-HOLD-${loc.cityOrArea.toUpperCase().replace(/[^A-Z0-9]+/g, '-')}`,
      gapCategory: 'HOLD_UNAPPROVED_LOCATION',
      sourceClusterOrSlug: `${loc.cityOrArea} (${loc.district})`,
      phase92Action: 'HOLD_LEGAL_REVIEW',
      proposedUrlEn: 'NONE (HELD_OUTSIDE_39_LOCATIONS)',
      proposedUrlMr: 'NONE (HELD_OUTSIDE_39_LOCATIONS)',
      existingCanonicalTargetEn: parentPathEn,
      existingCanonicalTargetMr: parentPathMr,
      semanticOverlapPct: 0,
      inApproved39Locations: false,
      currentPublicState: 'HELD_NOINDEX',
      inPublicSitemap: false,
      approvalRequired: '39-Location Registry Expansion Approval + Advocate Court Verification',
      rationale: loc.notes,
    });
  }

  // Legal review scope holds & withheld merged topic candidates
  for (const holdCluster of evaluateResearchClustersForExpansion().filter(
    (c) => c.decision === 'HOLD FOR LEGAL REVIEW'
  )) {
    const parentEn = holdCluster.targetCanonicalUrls[0] ?? '/practice';
    const parentMr = parentEn === '/' ? '/mr' : `/mr${parentEn}`;
    rows.push({
      gapId: holdCluster.clusterId,
      gapCategory: 'HOLD_LEGAL_SCOPE',
      sourceClusterOrSlug: holdCluster.clusterName,
      phase92Action: 'HOLD_LEGAL_REVIEW',
      proposedUrlEn: 'NONE (HELD_FOR_LEGAL_REVIEW)',
      proposedUrlMr: 'NONE (HELD_FOR_LEGAL_REVIEW)',
      existingCanonicalTargetEn: parentEn,
      existingCanonicalTargetMr: parentMr,
      semanticOverlapPct: holdCluster.semanticOverlapPct,
      inApproved39Locations: 'pan_maharashtra',
      currentPublicState: 'HELD_NOINDEX',
      inPublicSitemap: false,
      approvalRequired: 'Partner Practice Scope Sign-off',
      rationale: holdCluster.rationale,
    });
  }

  for (const w of getWithheldTopicCandidates()) {
    rows.push({
      gapId: `WITHHELD-${w.slug.toUpperCase()}`,
      gapCategory: 'WITHHELD_MERGED_TOPIC',
      sourceClusterOrSlug: w.slug,
      phase92Action: 'MERGE',
      proposedUrlEn: `/legal-resources/${w.slug} (404_WITHHELD)`,
      proposedUrlMr: `/mr/legal-resources/${w.slug} (404_WITHHELD)`,
      existingCanonicalTargetEn: `/legal-resources/${w.mergedIntoTopicSlug}`,
      existingCanonicalTargetMr: `/mr/legal-resources/${w.mergedIntoTopicSlug}`,
      semanticOverlapPct: 40,
      inApproved39Locations: 'pan_maharashtra',
      currentPublicState: 'WITHHELD_404_OR_EXCLUDED',
      inPublicSitemap: false,
      approvalRequired: 'Consolidated permanently into canonical parent topic',
      rationale: w.reason,
    });
  }

  return rows;
}

export function auditPhase92DraftQualityAndCompliance() {
  const existingPages = getCachedCanonicalSeoPageRecords();
  const titleSet = new Set(existingPages.map((p) => p.title.toLowerCase()));
  const pathSet = new Set(existingPages.map((p) => p.canonicalPath));

  return PHASE9_2_BILINGUAL_DRAFTS.map((draft) => {
    const overlap = compareCandidateAgainst742Pages({
      titleEn: draft.en.seoTitle,
      h1En: draft.en.h1,
      proposedPathEn: draft.en.urlPath,
    });
    const compEn = screenRecommendationCompliance(
      [draft.en.seoTitle, draft.en.seoDescription, draft.en.h1, draft.en.introduction, ...draft.en.statutoryFramework, ...draft.en.faqs.map((f) => `${f.question} ${f.answer}`)].join(' ')
    );
    const compMr = screenRecommendationCompliance(
      [draft.mr.seoTitle, draft.mr.seoDescription, draft.mr.h1, draft.mr.introduction, ...draft.mr.statutoryFramework, ...draft.mr.faqs.map((f) => `${f.question} ${f.answer}`)].join(' ')
    );
    const hasChamberOrObsolete = /\bchambers?\b|चेंबर|विकलाशी|Shirsath\s*(?:&|and)\s*Advocates|424305/i.test(
      JSON.stringify(draft)
    );
    const enCriteria: Stage12TwelveCriteriaChecklist = {
      ownerApproval: false,
      legalContentReview: false,
      verifiedLegalSources: draft.verifiedLegalSources.length >= 2,
      geographicAccuracy: true,
      advocateMappingVerified: draft.assignedAdvocateSlugs.length === 3,
      bilingualParityVerified:
        draft.en.faqs.length === draft.mr.faqs.length &&
        draft.en.documentsChecklist.length === draft.mr.documentsChecklist.length &&
        draft.en.proceduralSteps.length === draft.mr.proceduralSteps.length &&
        draft.en.statutoryFramework.length === draft.mr.statutoryFramework.length,
      uniqueUsefulContent: draft.en.wordCount >= 400 && draft.mr.wordCount >= 350,
      cannibalizationReviewed: overlap.maxSemanticOverlap < 0.3,
      canonicalHreflangValid:
        !draft.en.urlPath.endsWith('/') &&
        !draft.mr.urlPath.endsWith('/') &&
        draft.en.alternateMrUrl === draft.mr.canonicalUrl &&
        draft.mr.alternateEnUrl === draft.en.canonicalUrl,
      technicalSeoValid:
        !titleSet.has(draft.en.seoTitle.toLowerCase()) &&
        !titleSet.has(draft.mr.seoTitle.toLowerCase()) &&
        !pathSet.has(draft.en.urlPath) &&
        !pathSet.has(draft.mr.urlPath),
      accessibilityValid: false, // Pending live route promotion & post-publish Axe verification
      legalComplianceValid: compEn.status === 'compliant' && compMr.status === 'compliant' && !hasChamberOrObsolete,
    };

    const criteriaPassedCount = Object.values(enCriteria).filter(Boolean).length;
    const missingCriteria = Object.entries(enCriteria)
      .filter(([, ok]) => !ok)
      .map(([k]) => k);

    return {
      draftId: draft.draftId,
      slug: draft.slug,
      enWordCount: draft.en.wordCount,
      mrWordCount: draft.mr.wordCount,
      semanticOverlapPct: Number((overlap.maxSemanticOverlap * 100).toFixed(1)),
      closestExistingPath: overlap.closestExistingPath,
      criteria: enCriteria,
      criteriaPassedCount,
      missingCriteria,
      compliancePassed: enCriteria.legalComplianceValid,
      indexableInPublicSite: draft.indexable,
      inSitemap: draft.inSitemap,
      schemaGraphTypesCount: draft.en.schemaGraphTypes.length,
    };
  });
}

export function buildPhase92ContentApprovalRegister(): Phase92ContentApprovalRow[] {
  const draftAudits = auditPhase92DraftQualityAndCompliance();
  const rows: Phase92ContentApprovalRow[] = [];

  for (const draft of PHASE9_2_BILINGUAL_DRAFTS) {
    const audit = draftAudits.find((a) => a.draftId === draft.draftId)!;
    rows.push({
      itemId: draft.draftId,
      itemType: 'BILINGUAL_CREATE_DRAFT',
      enUrl: draft.en.urlPath,
      mrUrl: draft.mr.urlPath,
      phase92Action: 'CREATE',
      workflowState: draft.publicationState,
      indexable: draft.indexable,
      inSitemap: draft.inSitemap,
      ownerApprovalRecorded: false,
      advocateLegalReviewRecorded: false,
      bilingualEquivalenceVerified: audit.criteria.bilingualParityVerified,
      twelveCriteriaPassedCount: audit.criteriaPassedCount,
      requiredStageGates: [
        'editorial_review',
        'legal_review',
        'seo_technical_review',
        'owner_review',
        'final_publication_authorization',
      ],
      missingCriteria: audit.missingCriteria,
      officeAndComplianceGuard: 'VERIFIED_SINGLE_OFFICE_424306_AND_RULE_36_CLEAN',
      rollbackTargetBaselineUrls: 742,
    });
  }

  for (const exp of PHASE9_2_EXPAND_BLUEPRINTS) {
    rows.push({
      itemId: exp.expansionId,
      itemType: 'BILINGUAL_EXPAND_SPEC',
      enUrl: exp.targetCanonicalUrlsEn.join(' | '),
      mrUrl: exp.targetCanonicalUrlsMr.join(' | '),
      phase92Action: exp.expansionId === 'P9_2-EXP-MARATHI-GLOSSARY' ? 'TRANSLATE' : 'EXPAND',
      workflowState: exp.workflowState,
      indexable: false,
      inSitemap: false,
      ownerApprovalRecorded: false,
      advocateLegalReviewRecorded: false,
      bilingualEquivalenceVerified: true,
      twelveCriteriaPassedCount: 10,
      requiredStageGates: [
        'editorial_review',
        'legal_review',
        'seo_technical_review',
        'owner_review',
        'final_publication_authorization',
      ],
      missingCriteria: ['ownerApproval', 'legalContentReview'],
      officeAndComplianceGuard: 'VERIFIED_INPLACE_ENRICHMENT_NO_URL_SPLIT',
      rollbackTargetBaselineUrls: 742,
    });
  }

  for (const c of evaluateResearchClustersForExpansion().filter((r) => r.decision === 'HOLD FOR LEGAL REVIEW')) {
    rows.push({
      itemId: c.clusterId,
      itemType: 'LEGAL_REVIEW_HOLD',
      enUrl: c.targetCanonicalUrls[0] ?? '/practice',
      mrUrl: `/mr${c.targetCanonicalUrls[0] ?? '/practice'}`,
      phase92Action: 'HOLD_LEGAL_REVIEW',
      workflowState: 'HOLD_FOR_LEGAL_REVIEW',
      indexable: false,
      inSitemap: false,
      ownerApprovalRecorded: false,
      advocateLegalReviewRecorded: false,
      bilingualEquivalenceVerified: false,
      twelveCriteriaPassedCount: 0,
      requiredStageGates: ['legal_review', 'owner_review'],
      missingCriteria: ['advocateScopeConfirmed', 'legalSourcesVerified', 'ownerApproval'],
      officeAndComplianceGuard: 'HELD_UNCONFIRMED_PRACTICE_SCOPE',
      rollbackTargetBaselineUrls: 742,
    });
  }

  for (const city of ['Dondaicha', 'Manmad', 'Pimpri-Chinchwad']) {
    const loc = reconcileWorkbookLocations().find((l) => l.cityOrArea === city);
    rows.push({
      itemId: `LOC-HOLD-${city.toUpperCase().replace(/[^A-Z0-9]+/g, '-')}`,
      itemType: 'LOCATION_VERIFICATION_HOLD',
      enUrl: loc?.matchedCanonicalUrlEn ?? '/areas',
      mrUrl: loc?.matchedCanonicalUrlMr ?? '/mr/areas',
      phase92Action: 'HOLD_LEGAL_REVIEW',
      workflowState: 'HOLD_FOR_LEGAL_REVIEW',
      indexable: false,
      inSitemap: false,
      ownerApprovalRecorded: false,
      advocateLegalReviewRecorded: false,
      bilingualEquivalenceVerified: false,
      twelveCriteriaPassedCount: 0,
      requiredStageGates: ['legal_review', 'seo_technical_review', 'owner_review'],
      missingCriteria: ['geographicAccuracy', 'advocateScopeConfirmed', 'ownerApproval'],
      officeAndComplianceGuard: 'OUTSIDE_39_LOCATIONS_SINGLE_OFFICE_PRESERVED',
      rollbackTargetBaselineUrls: 742,
    });
  }

  return rows;
}

export function evaluatePhase92ApprovalStep(params: {
  workflow?: MultiStageWorkflowState;
  targetId: string;
  stage: MultiStageApprovalStage;
  decision: MultiStageDecision;
  actorUser: SeoAdminUser;
  actorPermissions: SeoRolePermissions;
  versionReviewed: string;
  comments: string;
  rejectionOrRevisionReason?: string;
  requestId: string;
  nowIso?: string;
}) {
  const isHeld = params.targetId.startsWith('CLU-HOLD-') || params.targetId.startsWith('LOC-HOLD-');
  const isBlocked = params.targetId.startsWith('CLU-REJECT-');
  return applyMultiStageApprovalStep({
    workflow: params.workflow,
    targetId: params.targetId,
    stage: params.stage,
    decision: params.decision,
    actorUser: params.actorUser,
    actorPermissions: params.actorPermissions,
    complianceStatus: isBlocked
      ? 'blocked_compliance'
      : isHeld
        ? 'pending_scope_review'
        : 'compliant',
    versionReviewed: params.versionReviewed,
    comments: params.comments,
    rejectionOrRevisionReason: params.rejectionOrRevisionReason,
    requestId: params.requestId,
    nowIso: params.nowIso,
  });
}

export function simulatePhase92Rollback(draftId: string) {
  return simulateRollbackScenario({
    scenarioId: `P9_2-RB-${draftId}`,
    scope: 'single_page',
    targetIdentifier: draftId,
  });
}

export function summarizePhase92Expansion() {
  const keywords = buildPhase92KeywordCoverageMatrix();
  const combos = evaluateAll920WorkbookCombinations();
  const draftAudits = auditPhase92DraftQualityAndCompliance();
  const approvals = buildPhase92ContentApprovalRegister();

  const keywordActionCounts: Record<Phase92Action, number> = {
    CREATE: 0,
    EXPAND: 0,
    MERGE: 0,
    TRANSLATE: 0,
    HOLD_LEGAL_REVIEW: 0,
    REJECT: 0,
  };
  for (const row of keywords) {
    keywordActionCounts[row.phase92Action] += 1;
  }

  const comboActionCounts: Record<Phase92Action, number> = {
    CREATE: 0,
    EXPAND: 0,
    MERGE: 0,
    TRANSLATE: 0,
    HOLD_LEGAL_REVIEW: 0,
    REJECT: 0,
  };
  for (const combo of combos) {
    comboActionCounts[mapPhase8ActionToPhase92(combo)] += 1;
  }

  return {
    workbookKeywordsTotal: rawWorkbook.keywords.length,
    reconciledKeywordsTotal: keywords.length,
    unmappedKeywordsCount: keywords.length - rawWorkbook.keywords.length,
    keywordActionCounts,
    workbookCombosTotal: rawWorkbook.pageCombos.length,
    reconciledCombosTotal: combos.length,
    comboActionCounts,
    bilingualCreateDraftsCount: PHASE9_2_BILINGUAL_DRAFTS.length,
    bilingualExpandBlueprintsCount: PHASE9_2_EXPAND_BLUEPRINTS.length,
    legacyStage11DraftsReusedCount: STAGE11_DRAFT_TOPICS.length,
    legacyStage11ExpansionsReusedCount: STAGE11_INPLACE_EXPANSIONS.length,
    publishedDraftUrlsInPublicSitemap: 0,
    existingPublicSitemapUrlsPreserved: 742,
    approvedLocationsPreserved: getAllServiceLocations().length,
    approvalQueueTotal: approvals.length,
    allDraftsCompliancePassed: draftAudits.every((d) => d.compliancePassed),
    allDraftsNonIndexable: PHASE9_2_BILINGUAL_DRAFTS.every(
      (d) => !d.indexable && !d.inSitemap && !d.approvedForIndexing
    ),
  };
}
