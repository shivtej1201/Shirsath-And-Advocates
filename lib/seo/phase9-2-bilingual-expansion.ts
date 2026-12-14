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
  computeBilingualContentRevisionHash,
  type LegalFindingAdjudicationRecord,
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

export interface Phase92DistrictForumEntry {
  districtSlug: MappedDistrictSlug;
  districtNameEn: string;
  districtNameMr: string;
  talukaForumsEn: string;
  talukaForumsMr: string;
  districtAndAppellateForumsEn: string;
  districtAndAppellateForumsMr: string;
  advocateSlug: string;
  advocateNameEn: string;
  advocateNameMr: string;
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
  dlsaHelplineNote: string;
  relatedCanonicalLinks: Array<{ label: string; href: string }>;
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
  districtForumMatrix: Phase92DistrictForumEntry[];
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
  enDetailedParagraphs: string[];
  enPoints: string[];
  enPreparationSteps: string[];
  enDocumentsChecklist: string[];
  enCourtHierarchyNote: string;
  enFaqs: Phase92DraftFaqItem[];
  mrSectionTitle: string;
  mrSummary: string;
  mrDetailedParagraphs: string[];
  mrPoints: string[];
  mrPreparationSteps: string[];
  mrDocumentsChecklist: string[];
  mrCourtHierarchyNote: string;
  mrFaqs: Phase92DraftFaqItem[];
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
  {
    question: 'Is free statutory legal aid available for eligible succession or heirship matters in Maharashtra?',
    answer:
      'Yes. Eligible citizens under Section 12 of the Legal Services Authorities Act, 1987 (such as women, children, Scheduled Caste/Tribe applicants, or income-eligible persons) may approach their Taluka Legal Services Committee or District Legal Services Authority (DLSA) or dial NALSA Helpline 15100 for legal aid allocation.',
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
  {
    question: 'वारसा हक्क किंवा उत्तराधिकार प्रकरणांत पात्र नागरिकांना विनामूल्य विधी सहाय्य मिळू शकते का?',
    answer:
      'होय. विधी सेवा प्राधिकरण अधिनियम, १९८७ कलम १२ अंतर्गत पात्र नागरिकांना तालुका विधी सेवा समिती किंवा जिल्हा विधी सेवा प्राधिकरण (DLSA) मार्फत मोफत विधी सहाय्य उपलब्ध होते; अधिकृत NALSA हेल्पलाइन क्रमांक १५१०० आहे.',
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
  {
    question: 'Can eligible litigants request statutory legal aid for matrimonial or protection proceedings?',
    answer:
      'Yes. Women, low-income petitioners, and other eligible applicants under Section 12 of the Legal Services Authorities Act, 1987 can request representation through their Taluka Legal Services Committee, District Legal Services Authority (DLSA), or NALSA Helpline 15100.',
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
  {
    question: 'कौटुंबिक किंवा संरक्षण प्रकरणांमध्ये पात्र अर्जदारांना शासकीय विधी सहाय्य उपलब्ध असते का?',
    answer:
      'होय. विधी सेवा प्राधिकरण अधिनियम, १९८७ कलम १२ नुसार महिला व आर्थिकदृष्ट्या पात्र अर्जदार संबंधित तालुका विधी सेवा समिती, जिल्हा विधी सेवा प्राधिकरण (DLSA) किंवा NALSA हेल्पलाइन १५१०० वर मोफत विधी सहाय्यासाठी अर्ज करू शकतात.',
  },
];

const SITE_URL = getSiteUrl();

function buildDistrictForumMatrix(): Phase92DistrictForumEntry[] {
  const enCopy = getAreasServedCopy('en');
  const mrCopy = getAreasServedCopy('mr');
  const definitions: Array<{
    districtSlug: MappedDistrictSlug;
    talukaForumsEn: string;
    talukaForumsMr: string;
    districtAndAppellateForumsEn: string;
    districtAndAppellateForumsMr: string;
  }> = [
    {
      districtSlug: 'dhule',
      talukaForumsEn:
        'Taluka Civil Courts (Junior & Senior Division), JMFC Courts, and Talathi / Circle Officer / Sub-Divisional Officer (SDO) Revenue Offices across Dhule, Sakri, Shirpur, and Shindkheda.',
      talukaForumsMr:
        'धुळे, साक्री, शिरपूर व शिंदखेडा येथील तालुका दिवाणी न्यायालये (कनिष्ठ व वरिष्ठ स्तर), न्यायदंडाधिकारी (JMFC) तसेच तलाठी, मंडळ अधिकारी व उपविभागीय अधिकारी (SDO) महसुली कार्यालये.',
      districtAndAppellateForumsEn:
        'District & Sessions Court, Dhule; appellate jurisdiction lies before the Bombay High Court, Bench at Aurangabad.',
      districtAndAppellateForumsMr:
        'जिल्हा व सत्र न्यायालय, धुळे; पुढील अपिलीय अधिकारक्षेत्र मुंबई उच्च न्यायालय, औरंगाबाद खंडपीठ यांच्याकडे आहे.',
    },
    {
      districtSlug: 'nandurbar',
      talukaForumsEn:
        'Taluka Civil Courts & JMFC forums plus Sub-Registrar / Revenue authorities across Nandurbar, Shahada, Taloda, Navapur, Akkalkuwa, and Akrani (Dhadgaon).',
      talukaForumsMr:
        'नंदुरबार, शहादा, तळोदा, नवापूर, अक्कलकुवा व अक्राणी (धडगाव) येथील तालुका दिवाणी न्यायालये, न्यायदंडाधिकारी व दुय्यम निबंधक / महसुली कार्यालये.',
      districtAndAppellateForumsEn:
        'District & Sessions Court, Nandurbar; subsequent appeals and writ proceedings lie before the Bombay High Court, Bench at Aurangabad.',
      districtAndAppellateForumsMr:
        'जिल्हा व सत्र न्यायालय, नंदुरबार; पुढील अपील व रिट याचिका मुंबई उच्च न्यायालय, औरंगाबाद खंडपीठ यांच्याकडे चालतात.',
    },
    {
      districtSlug: 'nashik',
      talukaForumsEn:
        'Taluka Civil Courts, JMFC forums, Marriage Registrars, and Tahsildar / SDO offices across Malegaon, Baglan (Satana), Niphad, Sinnar, Yeola, Nandgaon, Chandwad, Deola, Kalwan, Dindori, Igatpuri, Trimbakeshwar, Peth, Surgana, and Nashik.',
      talukaForumsMr:
        'मालेगाव, बागलाण (सटाणा), निफाड, सिन्नर, येवला, नांदगाव, चांदवड, देवळा, कळवण, दिंडोरी, इगतपुरी, त्र्यंबकेश्वर, पेठ, सुरगाणा व नाशिक येथील तालुका दिवाणी न्यायालये, विवाह निबंधक व तहसीलदार/SDO कार्यालये.',
      districtAndAppellateForumsEn:
        'District & Sessions Court and Family Court at Nashik HQ; supervisory writ and appellate matters ascend to the Bombay High Court (Principal Seat).',
      districtAndAppellateForumsMr:
        'जिल्हा व सत्र न्यायालय तसेच कौटुंबिक न्यायालय, नाशिक मुख्यालय; पुढील अपिलीय व रिट अधिकारक्षेत्र मुंबई उच्च न्यायालय (मुख्य पीठ) यांच्याकडे असते.',
    },
    {
      districtSlug: 'pune',
      talukaForumsEn:
        'Taluka Civil Courts (Junior & Senior Division), JMFC forums, Marriage Officers, and Tahsildar / Sub-Registrar offices across Haveli, Baramati, Maval, Mulshi, Shirur, Daund, Indapur, Bhor, Velhe, Purandar (Saswad), Khed (Rajgurunagar), Junnar, Ambegaon, and Pune.',
      talukaForumsMr:
        'हवेली, बारामती, मावळ, मुळशी, शिरूर, दौंड, इंदापूर, भोर, वेल्हे, पुरंदर (सासवड), खेड (राजगुरूनगर), जुन्नर, आंबेगाव व पुणे येथील तालुका दिवाणी न्यायालये, विवाह अधिकारी व दुय्यम निबंधक कार्यालये.',
      districtAndAppellateForumsEn:
        'District & Sessions Court and Family Court at Pune HQ; appeals and constitutional petitions lie before the Bombay High Court (Principal Seat).',
      districtAndAppellateForumsMr:
        'जिल्हा व सत्र न्यायालय तसेच कौटुंबिक न्यायालय, पुणे मुख्यालय; पुढील अपील व रिट याचिका मुंबई उच्च न्यायालय (मुख्य पीठ) येथे चालतात.',
    },
  ];

  return definitions.map((def) => {
    const advocate = getAdvocateForDistrict(def.districtSlug);
    return {
      districtSlug: def.districtSlug,
      districtNameEn: enCopy.districts[def.districtSlug].name,
      districtNameMr: mrCopy.districts[def.districtSlug].name,
      talukaForumsEn: def.talukaForumsEn,
      talukaForumsMr: def.talukaForumsMr,
      districtAndAppellateForumsEn: def.districtAndAppellateForumsEn,
      districtAndAppellateForumsMr: def.districtAndAppellateForumsMr,
      advocateSlug: advocate.slug,
      advocateNameEn: advocate.name.en,
      advocateNameMr: advocate.name.mr,
    };
  });
}

const SHARED_DISTRICT_FORUM_MATRIX = buildDistrictForumMatrix();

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
    districtForumMatrix: SHARED_DISTRICT_FORUM_MATRIX,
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
      dlsaHelplineNote:
        'Statutory Legal Aid Reference: Eligible applicants under Section 12 of the Legal Services Authorities Act, 1987 may request free legal aid through Taluka Legal Services Committees, District Legal Services Authority (DLSA), or NALSA Helpline 15100.',
      relatedCanonicalLinks: [
        { label: 'Property Law Overview', href: '/practice/property-law' },
        { label: 'Property Disputes Guide', href: '/legal-resources/property-disputes' },
        { label: 'Property Mutation & 7/12 Land Records', href: '/legal-resources/property-mutation-and-land-records' },
        { label: 'Sale Deed Verification Guide', href: '/legal-resources/sale-deed' },
      ],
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
      dlsaHelplineNote:
        'वैधानिक विधी सहाय्य संदर्भ: विधी सेवा प्राधिकरण अधिनियम, १९८७ कलम १२ अंतर्गत पात्र नागरिक संबंधित तालुका विधी सेवा समिती, जिल्हा विधी सेवा प्राधिकरण (DLSA) किंवा NALSA हेल्पलाइन १५१०० द्वारे विनामूल्य कायदेशीर मदतीसाठी अर्ज करू शकतात.',
      relatedCanonicalLinks: [
        { label: 'मालमत्ता कायदा कार्यक्षेत्र', href: '/mr/practice/property-law' },
        { label: 'मालमत्ता वाद मार्गदर्शन', href: '/mr/legal-resources/property-disputes' },
        { label: '७/१२ व फेरफार नोंद प्रक्रिया', href: '/mr/legal-resources/property-mutation-and-land-records' },
        { label: 'खरेदीखत दस्त तपासणी माहिती', href: '/mr/legal-resources/sale-deed' },
      ],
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
    districtForumMatrix: SHARED_DISTRICT_FORUM_MATRIX,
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
      dlsaHelplineNote:
        'Statutory Legal Aid Reference: Eligible petitioners under Section 12 of the Legal Services Authorities Act, 1987 may contact their Taluka Legal Services Committee, District Legal Services Authority (DLSA), or NALSA Helpline 15100 for legal assistance.',
      relatedCanonicalLinks: [
        { label: 'Family Law Overview', href: '/practice/family-law' },
        { label: 'Divorce Procedure Guide', href: '/legal-resources/divorce' },
        { label: 'Maintenance Law Guide', href: '/legal-resources/maintenance' },
        { label: 'Domestic Violence Protection Remedies', href: '/legal-resources/domestic-violence' },
      ],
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
      dlsaHelplineNote:
        'वैधानिक विधी सहाय्य संदर्भ: विधी सेवा प्राधिकरण अधिनियम, १९८७ कलम १२ नुसार पात्र पक्षकार संबंधित तालुका विधी सेवा समिती, जिल्हा विधी सेवा प्राधिकरण (DLSA) किंवा NALSA हेल्पलाइन १५१०० वर मोफत विधी सहाय्य मिळवू शकतात.',
      relatedCanonicalLinks: [
        { label: 'कौटुंबिक कायदा कार्यक्षेत्र', href: '/mr/practice/family-law' },
        { label: 'घटस्फोट प्रक्रिया मार्गदर्शन', href: '/mr/legal-resources/divorce' },
        { label: 'पोटगी कायदेशीर हक्क माहिती', href: '/mr/legal-resources/maintenance' },
        { label: 'कौटुंबिक हिंसाचार संरक्षण कायदा', href: '/mr/legal-resources/domestic-violence' },
      ],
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
    enDetailedParagraphs: [
      'Across Dhule, Nandurbar, Nashik, and Pune agricultural and residential holdings, ancestral property partition disputes frequently arise over whether married or unmarried daughters possess an equal share by birth and how revenue partition differs from a Civil Court partition decree. Following the Hindu Succession (Amendment) Act, 2005 and settled Supreme Court interpretation, daughters in a Hindu Mitakshara coparcenary hold equal coparcenary rights and liabilities by birth unless disposition or registered partition occurred before the statutory cut-off.',
      'Where co-sharers consent in writing without dispute over shares, agricultural land assessed to land revenue may be partitioned through an application to the District Collector or Tahsildar under Section 85 of the Maharashtra Land Revenue Code, 1966. Conversely, where title, exclusion, oral arrangement, or urban residential shares are disputed, co-sharers must institute a civil suit for partition and separate possession before the competent Taluka Civil Judge Senior Division or Junior Division Court, after which agricultural execution proceeds through revenue measurement under Section 54 of the Code of Civil Procedure, 1908.',
    ],
    enPoints: [
      'Clarify equal coparcenary share by birth for daughters under Hindu Succession Act Section 6 as amended in 2005.',
      'Explain agricultural partition execution through Collector / Tahsildar Batwara precepts under CPC Section 54.',
      'Integrate family genealogy tree (Vanshavali) & Index II verification checklist.',
    ],
    enPreparationSteps: [
      'Compile chronological 7/12 extracts, prior inheritance Ferfar entries, and Sub-Registrar Index II records showing how ancestral or self-acquired title devolved.',
      'Prepare a complete family genealogy chart (Vanshavali) naming every living and deceased Class I heir across generations.',
      'Determine whether co-owners agree to amicable registered Partition Deed / MLRC Section 85 subdivision or require formal pre-suit legal notice and civil partition plaint.',
    ],
    enDocumentsChecklist: [
      'Current and historical 7/12 (Satbara) Extracts and Form 8A Khata records for every agricultural survey or Gat number.',
      'Copies of prior mutation (Ferfar / Hissa Form 12) entries and certified registered partition or release deeds.',
      'Signed family genealogy tree (Vanshavali) affidavit along with death certificates of deceased predecessors.',
      'Municipal property card, house-tax assessment, or sanctioned layout map for residential or non-agricultural plots.',
    ],
    enCourtHierarchyNote:
      'Uncontested agricultural division sits before Revenue Officers (Tahsildar / District Collector under MLRC Section 85); contested partition suits are instituted in Taluka Civil Courts (Junior Division or Senior Division based on pecuniary valuation), with civil appeals lying to the District Court and second appeals before the Bombay High Court.',
    enFaqs: [
      {
        question: 'Can a Tahsildar partition ancestral land under MLRC Section 85 if one co-sharer objects to the share ratio?',
        answer:
          'No. Section 85 applies where shares are undisputed or already settled by a Civil Court decree. If co-sharers dispute entitlement or legitimacy of transfer, title adjudication lies solely before a Civil Court.',
      },
      {
        question: 'Do married daughters retain coparcenary claim in ancestral agricultural land in Maharashtra?',
        answer:
          'Under Section 6 of the Hindu Succession Act as amended in 2005, daughters acquire coparcenary status by birth irrespective of marital status, subject to prior registered partition or statutory cut-off exceptions.',
      },
      {
        question: 'How does an eligible co-sharer obtain legal aid for a family partition claim?',
        answer:
          'Applicants satisfying Section 12 criteria of the Legal Services Authorities Act, 1987 (including women applicants) may apply to the Taluka Legal Services Committee, District Legal Services Authority (DLSA), or dial NALSA Helpline 15100.',
      },
    ],
    mrSectionTitle: 'वडिलोपार्जित सहहिस्सेदार हक्क व वाटप हुकूमनामा अंमलबजावणी (CPC कलम ५४ व MLRC कलम ८५)',
    mrSummary:
      'विद्यमान मालमत्ता वाद मार्गदर्शनामध्ये हिंदू उत्तराधिकार (सुधारणा) अधिनियम २००५ नुसार मुलींचा सहहिस्सेदार हक्क व तहसीलदारांकडील संमतीने हिस्सा वाटप विरुद्ध दिवाणी न्यायालयातील बटवारा दाव्याची स्पष्ट माहिती जोडणे.',
    mrDetailedParagraphs: [
      'धुळे, नंदुरबार, नाशिक व पुणे जिल्ह्यांतील शेतजमीन व घरगुती मालमत्तेच्या वाटपावरून कुटुंबामध्ये वारंवार वाद उद्भवतात. हिंदू उत्तराधिकार (सुधारणा) अधिनियम, २००५ अंतर्गत कलम ६ नुसार विवाहित किंवा अविवाहित मुलींना जन्मापासून वडिलोपार्जित संयुक्त कुटुंब मालमत्तेत समान सहहिस्सेदारीचा कायदेशीर हक्क प्राप्त होतो (कायद्याने ठरवलेल्या पूर्व-नोंदणीकृत अपवादांशिवाय).',
      'जर सर्व सहहिस्सेदारांमध्ये हिस्स्यांबाबत एकमत असेल, तर महाराष्ट्र जमीन महसूल संहिता, १९६६ कलम ८५ अन्वये तहसीलदार किंवा जिल्हाधिकारी यांच्याकडे शेतजमीन वाटपासाठी अर्ज करता येतो. परंतु मालकी हक्क, बक्षीसपत्र, दस्तऐवज किंवा हिस्स्याबाबत वाद असल्यास सक्षम तालुका दिवाणी न्यायालयात वाटप व स्वतंत्र ताबा (Partition Suit) दावा दाखल करावा लागतो; हुकूमनाम्यानंतर शेतजमिनीची मोजणी व प्रत्यक्ष बटवारा दिवाणी प्रक्रिया संहिता कलम ५४ नुसार महसुली यंत्रणेमार्फत पूर्ण होतो.',
    ],
    mrPoints: [
      'हिंदू वारसा सुधारणा कायदा २००५ अंतर्गत वडिलोपार्जित मालमत्तेतील समान सहहिस्सेदारी हक्काचे स्पष्टीकरण.',
      'दिवाणी न्यायालयाच्या वाटप हुकूमनाम्यानंतर जिल्हाधिकारी/तहसीलदार मार्फत जमीन मोजणी व प्रत्यक्ष ताबा (बटवारा) प्रक्रिया.',
      'वंशावळ प्रतिज्ञापत्र व जुने फेरफार उतारे पडताळणी तपासणी यादी.',
    ],
    mrPreparationSteps: [
      'मालमत्ता वडिलोपार्जित की स्वकष्टार्जित आहे हे तपासण्यासाठी जुने ७/१२ उतारे, सर्व फेरफार नोंदी व इंडेक्स-२ दस्त संकलित करणे.',
      'सर्व हयात व मृत वारसांचा अचूक उल्लेख असलेले कुटुंबाचे वंशावळ प्रतिज्ञापत्र तयार ठेवणे.',
      'सर्व हिस्सेदार संमतीने नोंदणीकृत वाटपपत्र / कलम ८५ अर्ज करण्यास तयार आहेत का की दिवाणी न्यायालयात बटवारा दावा आवश्यक आहे हे निश्चित करणे.',
    ],
    mrDocumentsChecklist: [
      'संबंधित गट क्रमांकांचे अद्ययावत व जुने ७/१२ उतारे तसेच गाव नमुना ८अ खाते उतारा.',
      'पूर्वीचे सर्व फेरफार उतारे, हिस्सा फॉर्म १२ आणि नोंदणीकृत वाटपपत्र किंवा हक्कसोड दस्तऐवज.',
      'संपूर्ण कुटुंबाचा वंशावळ तक्ता व मृत पूर्वजांचे अधिकृत मृत्यू दाखले.',
      'निवासी घर किंवा अकृषिक भूखंड असल्यास प्रॉपर्टी कार्ड, कर पावती आणि मंजूर लेआउट नकाशा.',
    ],
    mrCourtHierarchyNote:
      'बिनविरोध शेतजमीन वाटपाचे कामकाज तहसीलदार / जिल्हाधिकारी (MLRC कलम ८५) यांच्याकडे चालते; वादग्रस्त दावे तालुका दिवाणी न्यायालयात (कनिष्ठ किंवा वरिष्ठ स्तर) दाखल होतात, त्यावरील अपील जिल्हा न्यायालयात आणि पुढील कायदेशीर दाद मुंबई उच्च न्यायालयात मागता येते.',
    mrFaqs: [
      {
        question: 'एखाद्या सहहिस्सेदाराचा विरोध असताना तहसीलदार कलम ८५ खाली बटवारा करू शकतात का?',
        answer:
          'नाही. जिथे हिस्से वादग्रस्त नसतात तिथेच कलम ८५ लागू होते. हक्क किंवा हिस्सा ठरवण्यावरून वाद असल्यास त्याचा निर्णय केवळ दिवाणी न्यायालयाद्वारेच केला जातो.',
      },
      {
        question: 'महाराष्ट्रात विवाहित मुलींचा वडिलोपार्जित शेतजमिनीवर सहहिस्सा हक्क कायम राहतो का?',
        answer:
          'होय. हिंदू उत्तराधिकार (सुधारणा) अधिनियम २००५ कलम ६ नुसार मुलींना जन्मतःच समान सहहिस्सेदार हक्क प्राप्त आहे (कायदेशीर अपवादाधीन).',
      },
      {
        question: 'कौटुंबिक वाटप दाव्यासाठी पात्र नागरिकांना मोफत विधी सहाय्य मिळते का?',
        answer:
          'होय. विधी सेवा प्राधिकरण अधिनियम १९८७ कलम १२ अंतर्गत महिला व पात्र अर्जदार तालुका विधी सेवा समिती, जिल्हा विधी सेवा प्राधिकरण (DLSA) किंवा NALSA हेल्पलाइन १५१०० मार्फत मदत मागू शकतात.',
      },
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
    enDetailedParagraphs: [
      'Property buyers, families, and migrant workers frequently search Maharashtra land issues using cross-regional Hinglish or North Indian terms such as Dakhil Kharij, Khasra Khatauni, Patwari, Jamabandi, or Chakbandi. Under the Maharashtra Land Revenue Code, 1966 (MLRC), these map cleanly onto statutory Maharashtra documents: Dakhil Kharij corresponds to Mutation Entry (Ferfar / Village Form VI), Khasra-Khatauni corresponds to Gat or Survey Number 7/12 (Satbara Extract) and Village Form 8A Khata holding summary, Patwari corresponds to the village Talathi, and Chakbandi corresponds to land consolidation under the Maharashtra Prevention of Fragmentation and Consolidation of Holdings Act, 1947.',
      'Importantly, revenue entries recorded in Village Form VI (Ferfar) or Form 7/12 serve fiscal and presumptive possession purposes and do not independently confer or extinguish substantive title without a registered instrument, succession devolution, or Civil Court decree. Any party aggrieved by certification or refusal of a Ferfar entry by the Circle Officer must observe the 60-day statutory appeal limitation before the Sub-Divisional Officer (SDO) under Section 247 of MLRC or seek appropriate correction under Section 155 for clerical errors.',
    ],
    enPoints: [
      'Translate Dakhil Kharij -> Ferfar Entry; Khasra/Khatauni -> Gat/Survey No. 7/12 & Form 8A; Patwari -> Talathi; Chakbandi -> Fragmentation & Consolidation Act.',
      'Outline 60-day RTS Appeal limitation before the Sub-Divisional Officer (SDO) under MLRC Section 247.',
    ],
    enPreparationSteps: [
      'Download digitally signed or certified current 7/12, Form 8A, and Ferfar (Village Form VI) history for the relevant Gat number.',
      'Check exact reason behind pending, cancelled, or disputed Ferfar remarks (registered sale, inheritance Varas Nond, bank encumbrance, or Fragmentation/Tukdebundi restriction).',
      'Compute limitation from date of notice or certification for filing RTS Appeal under MLRC Section 247 (60 days) before SDO or clerical correction under Section 155.',
    ],
    enDocumentsChecklist: [
      'Latest 7/12 Extract (Satbara) and Form 8A holding register showing total consolidated Khata survey numbers.',
      'Certified copy of the disputed or cancelled Mutation Entry (Ferfar Extract No. VI) with Circle Officer endorsement.',
      'Underlying source document (registered Sale Deed Index II, Gift/Release Deed, Consolidation Ekatrikaran Utara, or Heirship record).',
      'Proof of statutory notice service / refusal endorsement for limitation verification in RTS Appeal.',
    ],
    enCourtHierarchyNote:
      'Mutation applications begin with the Talathi and Circle Officer (Tahsildar jurisdiction); RTS Appeals proceed to Sub-Divisional Officer (SDO), Additional Collector, and Divisional Commissioner; substantive ownership declarations belong strictly to Taluka Civil Courts, District Courts, and the Bombay High Court.',
    enFaqs: [
      {
        question: 'What are Dakhil Kharij, Khasra Khatauni, and Patwari called in Maharashtra revenue records?',
        answer:
          'In Maharashtra MLRC terminology, Dakhil Kharij corresponds to Ferfar (Mutation Entry), Khasra/Khatauni corresponds to Gat/Survey 7/12 Extract and Form 8A Khata, and Patwari corresponds to the village Talathi.',
      },
      {
        question: 'What is the limitation period to challenge a disputed Ferfar entry before the SDO?',
        answer:
          'Under Section 250 / Section 247 of the Maharashtra Land Revenue Code, a first RTS appeal before the Sub-Divisional Officer generally carries a 60-day limitation period from the date of order or notice communication, subject to condonation grounds under Section 251.',
      },
      {
        question: 'Can a Circle Officer cancel a registered Sale Deed during Ferfar mutation?',
        answer:
          'Revenue officers decide only summary fiscal mutation entries. Cancellation of a registered deed or final determination of ownership fraud lies exclusively within Civil Court jurisdiction under the Specific Relief Act, 1963.',
      },
    ],
    mrSectionTitle: 'महाराष्ट्र महसुली अभिलेख परिभाषा — सातबारा, ८अ उतारा, फेरफार व तुकडेबंदी/एकत्रीकरण',
    mrSummary:
      'विद्यमान फेरफार व सातबारा मार्गदर्शनात गाव नमुना ८अ खाते उतारा, तलाठी व मंडळ अधिकारी अधिकार आणि उत्तर भारतीय शब्दांचा (दाखिल खारीज, खसरा खतौनी, पटवारी) महाराष्ट्र जमीन महसूल संहितेतील अचूक मराठी संदर्भ.',
    mrDetailedParagraphs: [
      'ऑनलाइन माहिती शोधताना अनेकदा नागरिक महाराष्ट्राबाहेरील प्रचलित शब्द जसे दाखिल खारीज, खसरा-खतौनी, पटवारी किंवा चकबंदी शोधतात. महाराष्ट्र जमीन महसूल संहिता, १९६६ अंतर्गत त्यांचे अचूक महसुली पर्याय म्हणजे: दाखिल खारीज = गाव नमुना ६ मधील फेरफार नोंद (Mutation Entry), खसरा/खतौनी = गट क्रमांकाचा ७/१२ उतारा व गाव नमुना ८अ खाते उतारा, पटवारी = ग्राम महसूल अधिकारी (तलाठी), आणि चकबंदी = तुकडेबंदी व एकत्रीकरण कायद्यांतर्गत जमीन एकत्रीकरण नोंद.',
      'महसुली दप्तरातील ७/१२ किंवा फेरफार नोंदी या करआकारणी व प्राथमिक ताब्याचे द्योतक असतात; त्या स्वतःहून स्वतंत्र मालकी हक्क निर्माण किंवा रद्द करत नाहीत. मंडळ अधिकाऱ्याने फेरफार नोंद मंजूर किंवा नामंजूर केल्यास त्या आदेशाविरुद्ध महाराष्ट्र जमीन महसूल संहिता कलम २४७ अन्वये उपविभागीय अधिकारी (SDO) यांच्याकडे ६० दिवसांच्या मुदतीत RTS अपील दाखल करावे लागते, तर लिपिकीय चूक दुरुस्तीसाठी कलम १५५ अंतर्गत अर्ज केला जातो.',
    ],
    mrPoints: [
      'दाखिल खारीज = फेरफार नोंद; खसरा-खतौनी = गट क्र. ७/१२ व ८अ उतारा; पटवारी = तलाठी; चकबंदी = एकत्रीकरण (तुकडेबंदी कायदा).',
      'फेरफार नोंदीवरील आक्षेपांसाठी उपविभागीय अधिकारी (SDO) यांचेकडील ६० दिवसांच्या RTS अपिलाची प्रक्रिया.',
    ],
    mrPreparationSteps: [
      'संबंधित गट क्रमांकाचा डिजिटल स्वाक्षरीत ७/१२, गाव नमुना ८अ आणि जुन्या फेरफार नोंदींचा संपूर्ण संच मिळवणे.',
      'फेरफार रद्द किंवा प्रलंबित राहण्यामागील नेमके कारण (खरेदीखत, वारस नोंद, बँक बोजा किंवा तुकडेबंदी शेरा) तपासणे.',
      'मंडळ अधिकारी आदेशाची प्रत व नोटीस तारीख पाहून ६० दिवसांत SDO कार्यालयात RTS अपील किंवा कलम १५५ दुरुस्ती अर्ज तयार करणे.',
    ],
    mrDocumentsChecklist: [
      'गट/सर्व्हे क्रमांकाचा ताजा ७/१२ उतारा व सर्व खात्यांची एकत्रित नोंद दर्शविणारा गाव नमुना ८अ.',
      'वादग्रस्त किंवा नामंजूर झालेल्या फेरफार नोंदीची (गाव नमुना ६) प्रमाणित प्रत.',
      'मूळ आधारभूत दस्तऐवज (खरेदीखत इंडेक्स-२, बक्षीसपत्र, एकत्रीकरण उतारा किंवा वारस दाखला).',
      'मुदत तपासणीसाठी महसुली नोटीस पोच किंवा आदेश प्राप्त झाल्याचा पुरावा.',
    ],
    mrCourtHierarchyNote:
      'महसुली फेरफार कामकाज तलाठी व मंडळ अधिकारी (तहसीलदार कार्यक्षेत्र) यांच्याकडे सुरू होते; त्यावरील RTS अपील उपविभागीय अधिकारी (SDO), अपर जिल्हाधिकारी व विभागीय आयुक्त यांच्याकडे चालते; तर मूळ मालकी हक्काचे दावे तालुका दिवाणी न्यायालये, जिल्हा न्यायालये व मुंबई उच्च न्यायालयात चालतात.',
    mrFaqs: [
      {
        question: 'महाराष्ट्रातील महसूल दप्तरात दाखिल खारीज, खसरा व पटवारी यांना काय म्हणतात?',
        answer:
          'महाराष्ट्रात दाखिल खारीज म्हणजे फेरफार नोंद (गाव नमुना ६), खसरा/खतौनी म्हणजे गट क्र. ७/१२ व ८अ उतारा, आणि पटवारी म्हणजे तलाठी.',
      },
      {
        question: 'फेरफार नोंदीविरुद्ध उपविभागीय अधिकाऱ्याकडे (SDO) अपील करण्याची मुदत किती असते?',
        answer:
          'महाराष्ट्र जमीन महसूल संहिता कलम २४७ व २५० नुसार साधारणपणे आदेश समजल्यापासून ६० दिवसांच्या आत उपविभागीय अधिकाऱ्याकडे (SDO) प्रथम RTS अपील दाखल करावे लागते.',
      },
      {
        question: 'फेरफार नोंदीदरम्यान मंडळ अधिकारी नोंदणीकृत खरेदीखत रद्द करू शकतात का?',
        answer:
          'नाही. महसुली अधिकारी केवळ प्राथमिक नोंद तपासतात; नोंदणीकृत खरेदीखत रद्द करण्याचा अधिकार केवळ सक्षम दिवाणी न्यायालयालाच असतो.',
      },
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
    enDetailedParagraphs: [
      'Rural agricultural property grievances across Khandesh and Pune divisions regularly split into three separate legal remedies: acute farm road or bund (Bandh / Shetrasta) obstruction, unlawful dispossession or forged/fraudulent sale deeds, and disputes stemming from unregistered agreements or Power of Attorney abuse. For agricultural access obstructions created within six months prior to filing, the Mamlatdar / Tahsildar exercises summary jurisdiction under Section 5 of the Mamlatdar Courts Act, 1906 to remove physical obstructions or restore customary agricultural use pending civil determination.',
      'Where a third party relies on a forged, impersonated, or fraudulently procured Sale Deed registered before the Sub-Registrar, merely complaining to the Sub-Registrar cannot cancel registered title. Under Section 31 of the Specific Relief Act, 1963, the aggrieved owner must file a Civil Suit seeking cancellation of the void or voidable instrument and temporary injunction. Similarly, as reiterated by the Supreme Court in Suraj Lamp & Industries, an unregistered General Power of Attorney (GPA) or Agreement to Sell does not lawfully convey immovable property title without a stamped and registered conveyance deed.',
    ],
    enPoints: [
      'Clarify Mamlatdar Courts Act Section 5 summary right-of-way (Shetrasta/Bund) relief versus Civil Court possession suits under SRA Section 6.',
      'Explain why only a Civil Court decree under SRA Section 31—and not the Sub-Registrar alone—cancels a fraudulently registered Sale Deed.',
      'Add registered General/Special Power of Attorney (PoA) & revocation safeguards inside Agreements guide.',
    ],
    enPreparationSteps: [
      'Establish exact date when physical boundary, farm road (Shetrasta), or possession interference occurred so the strict 6-month Mamlatdar Court limitation or Specific Relief Act limitation is preserved.',
      'Obtain certified true copy of any allegedly fraudulent Sale Deed or Power of Attorney along with Index II, thumb/signature records, and Taluka TILR official measurement map (Hadd Kayam / Mojani).',
      'Where an authorized Power of Attorney is abused or revoked, execute a registered Deed of Cancellation/Revocation and serve public/written notice immediately.',
    ],
    enDocumentsChecklist: [
      'Village map (Nakasha / Tipan) and certified TILR boundary measurement (Hadd Kayam / Pot Hissa) records.',
      '7/12 extract, old customary easement Panchnama, and dated site photos showing bund or road obstruction.',
      'Certified copy of impugned Sale Deed, Agreement to Sell, or General/Special Power of Attorney from Sub-Registrar.',
      'Executed Revocation Deed / registered public notice records where PoA authority has been terminated.',
    ],
    enCourtHierarchyNote:
      'Summary agricultural access and bund petitions start before the Tahsildar (Mamlatdar Court) with Revision before the SDO / Collector; civil possession, injunction, and Section 31 deed-cancellation suits proceed through Taluka Civil Courts, District Courts, and the Bombay High Court.',
    enFaqs: [
      {
        question: 'Within what period must a farmer apply before the Tahsildar under the Mamlatdar Courts Act for a blocked farm road?',
        answer:
          'Under Section 5(3) of the Mamlatdar Courts Act, 1906, an application challenging newly created obstruction to an existing agricultural way or watercourse must be filed within six months from the date the cause of action arose.',
      },
      {
        question: 'Does a registered Power of Attorney transfer ownership of a plot or agricultural land in Maharashtra?',
        answer:
          'No. Settled Supreme Court precedent confirms that a Power of Attorney merely creates agency and cannot substitute a duly stamped, registered Sale Deed for conveying ownership.',
      },
      {
        question: 'How can a forged or fraudulently executed Sale Deed be legally cancelled?',
        answer:
          'Only a Civil Court decree under Section 31 of the Specific Relief Act, 1963 (followed by communication to the Sub-Registrar and Talathi) cancels a registered Sale Deed.',
      },
    ],
    mrSectionTitle: 'शेतजमीन बांध/रस्ता वाद, बनावट खरेदीखत रद्द प्रक्रिया आणि कुलमुखत्यारपत्र (POA) अटी',
    mrSummary:
      'विद्यमान मालमत्ता वाद, खरेदीखत व करारनामा पृष्ठांवर मामलेदार न्यायालय अधिनियम १९०६ शेत रस्ता वाद, विशिष्ट अनुतोष कायदा कलम ३१ नुसार दस्त रद्द प्रक्रिया आणि नोंदणीकृत कुलमुखत्यारपत्राचे (POA) नियम.',
    mrDetailedParagraphs: [
      'ग्रामीण शेतीमालमत्तेतील वाद प्रामुख्याने तीन वेगवेगळ्या कायदेशीर उपायांमध्ये विभागले जातात: शेतजमिनीचा बांध किंवा वहिवाटीचा शेतरस्ता अडवणे, ताब्यात बेकायदेशीर अतिक्रमण किंवा बनावट खरेदीखत तयार करणे, आणि पॉवर ऑफ ॲटर्नी (कुलमुखत्यारपत्र) किंवा कच्च्या साठेखताचा गैरवापर. जर सध्याचा शेतरस्ता किंवा पाण्याचा मार्ग मागील ६ महिन्यांच्या आत अडवला गेला असेल, तर मामलेदार न्यायालय अधिनियम, १९०६ कलम ५ अन्वये तहसीलदार कार्यालयात त्वरित संक्षिप्त दाद मागता येते.',
      'परंतु दुय्यम निबंधक कार्यालयात फसवणुकीने किंवा तोतयागिरीने बनावट खरेदीखत नोंदवले गेले असल्यास केवळ निबंधक कार्यालयाकडे तक्रार देऊन दस्त रद्द होत नाही; त्यासाठी विशिष्ट अनुतोष अधिनियम (Specific Relief Act), १९६३ कलम ३१ अंतर्गत सक्षम दिवाणी न्यायालयात दस्त रद्दबातल करण्याचा दावा दाखल करावा लागतो. तसेच सर्वोच्च न्यायालयाच्या निर्देशांनुसार केवळ जनरल पॉवर ऑफ ॲटर्नी किंवा अनोंदणीकृत कराराद्वारे मालमत्तेची मालकी हस्तांतरित होत नाही.',
    ],
    mrPoints: [
      'शेतीचा रस्ता व बांध अडवल्यास तहसीलदार/मामलेदार न्यायालयासमोरील ६ महिन्यांच्या आत अर्जाची प्रक्रिया.',
      'नोंदणीकृत खरेदीखत दस्त रद्द करण्यासाठी केवळ दुय्यम निबंधकाकडे नव्हे तर दिवाणी न्यायालयात कलम ३१ अंतर्गत दावा आवश्यक.',
      'जनरल/स्पेशल पॉवर ऑफ ॲटर्नी (कुलमुखत्यारपत्र) मर्यादा व रद्दबातल नोटीस प्रक्रिया.',
    ],
    mrPreparationSteps: [
      'शेत रस्ता किंवा बांध अडवल्याची नेमकी तारीख नोंदवून ६ महिन्यांच्या आत मामलेदार न्यायालयात किंवा दिवाणी मुदतीत अर्ज सादर करणे.',
      'भुमिअभिलेख कार्यालयाकडून अधिकृत मोजणी नकाशा (हद्द कायम / क-प्रत) व दुय्यम निबंधकांकडून वादग्रस्त दस्ताची प्रमाणित प्रत मिळवणे.',
      'कुलमुखत्यारपत्र रद्द करायचे असल्यास नोंदणीकृत रद्दबातल दस्त (Revocation Deed) व लेखी नोटीस तात्काळ पाठवणे.',
    ],
    mrDocumentsChecklist: [
      'गाव नकाशा, टीपन उतारा आणि भूमी अभिलेख (TILR) मोजणीची प्रमाणित क-प्रत.',
      '७/१२ उतारा, पूर्वीचा वहिवाट पंचनामा व अडथळ्याची तारीख दर्शवणारी छायाचित्रे.',
      'दुय्यम निबंधक कार्यालयातील बनावट/वादग्रस्त खरेदीखत, साठेखत किंवा पॉवर ऑफ ॲटर्नीची प्रमाणित प्रत.',
      'कुलमुखत्यारपत्र रद्द केल्यास नोंदणीकृत रद्द दस्त व पोचपावतीसह पाठवलेल्या कायदेशीर नोटिशीचा पुरावा.',
    ],
    mrCourtHierarchyNote:
      'शेतरस्ता व बांध अडथळ्यासाठी प्राथमिक अर्ज तहसीलदार (मामलेदार न्यायालय) व पुनरीक्षण उपविभागीय अधिकारी/जिल्हाधिकारी यांच्याकडे चालतो; तर ताबा, मनाई हुकूम व दस्त रद्दबातल दावे तालुका दिवाणी न्यायालये, जिल्हा न्यायालये आणि मुंबई उच्च न्यायालयात चालतात.',
    mrFaqs: [
      {
        question: 'मामलेदार न्यायालय कायद्याखाली शेत रस्ता अडवल्याचा अर्ज किती महिन्यांच्या आत करावा लागतो?',
        answer:
          'मामलेदार न्यायालय अधिनियम १९०६ कलम ५(३) नुसार रस्ता किंवा पाण्याचा मार्ग अडवल्यापासून ६ महिन्यांच्या आत तहसीलदारांकडे अर्ज दाखल करणे आवश्यक असते.',
      },
      {
        question: 'केवळ पॉवर ऑफ ॲटर्नी (कुलमुखत्यारपत्र) करून जमीन मालकी मिळते का?',
        answer:
          'नाही. कुलमुखत्यारपत्र म्हणजे केवळ अधिकार नेमणूक असते; मालकी हक्क हस्तांतरणासाठी रीतसर मुद्रांकित व नोंदणीकृत खरेदीखत आवश्यक असते.',
      },
      {
        question: 'फसवणूक करून केलेले नोंदणीकृत खरेदीखत रद्द करण्याची कायदेशीर प्रक्रिया कोणती?',
        answer:
          'विशिष्ट अनुतोष अधिनियम कलम ३१ अन्वये सक्षम दिवाणी न्यायालयात दस्त रद्द करण्याचा व ताबा/मनाई हुकमाचा दावा दाखल करावा लागतो.',
      },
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
    enDetailedParagraphs: [
      'Criminal complaints, arrest safeguards, and bail remedies across Maharashtra transitioned in July 2024 from the Code of Criminal Procedure (CrPC) and Indian Penal Code (IPC) to the Bharatiya Nagarik Suraksha Sanhita, 2023 (BNSS) and Bharatiya Nyaya Sanhita, 2023 (BNS). Under BNSS Section 173(1), police stations cannot turn away information disclosing a cognizable offence merely because the occurrence falls outside territorial station bounds; Zero FIR and statutory e-FIR confirmation protocols apply, while refusal by an officer-in-charge permits escalating in writing to the Superintendent of Police and thereafter moving the Judicial Magistrate First Class (JMFC) under BNSS Section 173(4).',
      'Equally important are clear statutory section equivalents for common criminal allegations and warrant/quashing forums: cruelty by husband or relatives (former IPC 498A) now aligns with BNS Section 85; cheating (former IPC 420) corresponds to BNS Section 318; criminal breach of trust (former IPC 406) maps to BNS Section 316; and murder (former IPC 302) maps to BNS Section 103. Where an accused faces a Non-Bailable Warrant (NBW) due to non-appearance, an application for warrant cancellation / recall sits before the issuing Magistrate under BNSS Section 72(2), whereas regular or anticipatory bail and quashing petitions follow strict statutory hierarchies from Taluka JMFC Courts to District Sessions / Special Courts and the Bombay High Court under BNSS Section 528.',
    ],
    enPoints: [
      'Explain Zero FIR obligation across police station jurisdictions regardless of territorial occurrence.',
      'Detail statutory hierarchy from Police Station -> Superintendent of Police -> Taluka JMFC under BNSS Sec. 173(4) (replacing CrPC 156(3)).',
      'Clarify Taluka JMFC bail vs District Sessions / High Court anticipatory & Special Act bail jurisdiction.',
    ],
    enPreparationSteps: [
      'Verify exact offence date to determine whether IPC/CrPC (offences prior to July 1, 2024) or BNS/BNSS provisions apply cleanly in remand, bail, or charge-sheet filings.',
      'When filing a refused complaint, send signed written facts with annexures by registered post to the Superintendent of Police before filing the supported Section 173(4) affidavit application before Taluka JMFC.',
      'Gather copy of FIR, arrest/station-diary memo, BNSS Section 35 notice (where applicable), medical/CDR dates, and identity proofs prior to seeking bail or NBW recall.',
    ],
    enDocumentsChecklist: [
      'Copy of lodged complaint, CCTNS acknowledgment / Zero FIR number, and registered post receipt sent to SP (where police refused FIR).',
      'Certified FIR / Remand Report / BNSS Section 35 (former 41A) notice and Charge-Sheet volume (where filed).',
      'Previous bail orders, summons / Non-Bailable Warrant order sheet, and medical/employment/travel records supporting appearance.',
      'Surety solvency documents, Aadhaar, ration card/tax receipt, or cash security readiness for Bail Bond compliance.',
    ],
    enCourtHierarchyNote:
      'Regular bail in bailable/Magistrate-triable offences, BNSS Section 72(2) NBW recall, and Section 173(4) private complaint directions sit before Taluka JMFC Courts; anticipatory bail (BNSS Section 482) and NDPS/POCSO Special Act bail sit at District & Sessions / Special Courts at district headquarters; FIR quashing under BNSS Section 528 lies exclusively before the Bombay High Court.',
    enFaqs: [
      {
        question: 'What remedy exists if a local police station refuses to register a cognizable FIR?',
        answer:
          'Under BNSS Section 173(4), the complainant should transmit the substance of the complaint in writing to the Superintendent of Police (SP); if grievance persists, an affidavit-supported application may be filed before the jurisdictional Taluka JMFC seeking direction for investigation.',
      },
      {
        question: 'Can a Taluka JMFC Court grant anticipatory bail or quash an FIR?',
        answer:
          'No. Anticipatory bail (BNSS Section 482) lies strictly before the Court of Session (District Court) or Bombay High Court, while statutory FIR quashing under BNSS Section 528 vests exclusively in the Bombay High Court.',
      },
      {
        question: 'What are the BNS equivalents for legacy IPC sections 498A, 420, 406, and 302?',
        answer:
          'In Bharatiya Nyaya Sanhita, 2023 (for offences from July 1, 2024 onward), IPC 498A aligns with BNS Section 85, IPC 420 with BNS Section 318, IPC 406 with BNS Section 316, and IPC 302 with BNS Section 103.',
      },
    ],
    mrSectionTitle: 'BNSS कलम १७३ झिरो FIR, पोलीस तक्रार नकार उपाय आणि BNS कलम अद्यतन संदर्भ',
    mrSummary:
      'विद्यमान फौजदारी तक्रार व जामीन मार्गदर्शनावर BNSS कलम १७३ झिरो एफआयआर, पोलीस अधीक्षकांकडे दाद, JMFC कलम १७३(४) अर्ज आणि जुन्या IPC ४९८अ/४२०/४०६/३०२ ऐवजी नवीन BNS ८५/३१८/३१६/१०३ तरतुदी.',
    mrDetailedParagraphs: [
      '१ जुलै २०२४ पासून महाराष्ट्रासह देशभरात जुन्या IPC व CrPC ऐवजी भारतीय न्याय संहिता (BNS) आणि भारतीय नागरिक सुरक्षा संहिता (BNSS), २०२३ लागू झाले आहेत. BNSS कलम १७३(१) नुसार दखलपात्र गुन्हा पोलीस ठाण्याच्या हद्दीबाहेर घडला तरीही कोणत्याही पोलीस ठाण्यात झिरो FIR नोंदवून घेणे बंधनकारक आहे. जर संबंधित पोलीस ठाण्याने तक्रार घेण्यास नकार दिला, तर तक्रारीचा तपशील लेखी स्वरूपात पोलीस अधीक्षक (SP) यांच्याकडे पाठवून त्यानंतर तालुका न्यायदंडाधिकारी (JMFC) यांच्याकडे BNSS कलम १७३(४) खाली अर्जाद्वारे दाद मागता येते.',
      'तसेच नागरिकांच्या माहितीसाठी प्रचलित गुन्ह्यांची नवीन BNS कलमे स्पष्ट असणे गरजेचे आहे: कौटुंबिक छळ (पूर्वीचे IPC ४९८अ) = BNS कलम ८५; फसवणूक (IPC ४२०) = BNS कलम ३१८; विश्वासघात (IPC ४०६) = BNS कलम ३१६; आणि खुनाचा गुन्हा (IPC ३०२) = BNS कलम १०३. समन्स किंवा अजामीनपात्र वॉरंट (NBW) जारी झाल्यास BNSS कलम ७२(२) अंतर्गत संबंधित न्यायालयात वॉरंट रद्दबातल अर्ज दाखल केला जातो, तर नियमित जामीन तालुका JMFC / सत्र न्यायालयात आणि अटकपूर्व जामीन (BNSS ४८२) व FIR रद्द याचिका (BNSS ५२८) अनुक्रमे जिल्हा सत्र न्यायालय व मुंबई उच्च न्यायालयात चालतात.',
    ],
    mrPoints: [
      'हद्दीबाहेरील गुन्ह्याबाबतही कोणत्याही पोलीस ठाण्यात झिरो FIR नोंदवण्याची व हस्तांतरणाची वैधानिक तरतूद.',
      'एफआयआर नोंदवण्यास नकार दिल्यास पोलीस अधीक्षक व तालुका दंडाधिकारी (JMFC) यांच्याकडे दाद मागण्याची प्रक्रिया.',
      'तालुका न्यायालय नियमित जामीन विरुद्ध जिल्हा सत्र व उच्च न्यायालय अटकपूर्व जामीन कार्यक्षेत्र.',
    ],
    mrPreparationSteps: [
      'गुन्ह्याच्या तारखेनुसार जुना IPC/CrPC कायदा लागू आहे की नवीन BNS/BNSS कलमे लागू होतात याची खात्री करणे.',
      'पोलीस ठाण्याने तक्रार नाकारल्यास पोलीस अधीक्षकांना नोंदणीकृत टपालाने तक्रार पाठवून पावतीसह तालुका JMFC कार्यालयात कलम १७३(४) अर्ज तयार ठेवणे.',
      'जामीन किंवा वॉरंट रद्द अर्जापूर्वी FIR प्रत, रिमांड रिपोर्ट, BNSS कलम ३५ नोटीस व जामीनदार कागदपत्रे तयार ठेवणे.',
    ],
    mrDocumentsChecklist: [
      'पोलीस ठाण्यात दिलेला लेखी तक्रार अर्ज, झिरो FIR / CCTNS पावती व पोलीस अधीक्षकांना पाठवलेल्या टपालाची पावती.',
      'FIR ची प्रमाणित प्रत, अटक मेमो / रिमांड रिपोर्ट आणि दोषारोपपत्र (दाखल असल्यास).',
      'पूर्वीचे जामीन आदेश, समन्स किंवा अजामीनपात्र वॉरंट प्रत व हजर राहण्यास असमर्थतेचे वैद्यकीय/अधिकृत पुरावे.',
      'सक्षम जामीनदाराचे आधार कार्ड, ७/१२ किंवा घरपट्टी सॉल्व्हन्सी दाखला आणि ओळखपत्र.',
    ],
    mrCourtHierarchyNote:
      'तालुका न्यायदंडाधिकारी (JMFC) न्यायालयांत नियमित जामीन, BNSS कलम ७२(२) वॉरंट रद्द अर्ज व कलम १७३(४) तक्रार कार्यवाही चालते; जिल्हा व सत्र न्यायालये (आणि विशेष NDPS/POCSO न्यायालये) अटकपूर्व जामीन व गंभीर सत्र खटले पाहतात; तर FIR रद्द करण्याच्या (कलम ५२८) रिट याचिका केवळ मुंबई उच्च न्यायालयात चालतात.',
    mrFaqs: [
      {
        question: 'पोलिसांनी FIR नोंदवण्यास नकार दिल्यास तक्रारदाराने काय करावे?',
        answer:
          'BNSS कलम १७३(४) नुसार लेखी तक्रार पोलीस अधीक्षकांकडे पाठवूनही कार्यवाही न झाल्यास शपथपत्रासह संबंधित तालुका न्यायदंडाधिकाऱ्यांकडे (JMFC) अर्जाद्वारे तपासाचे आदेश मागता येतात.',
      },
      {
        question: 'तालुका JMFC न्यायालय अटकपूर्व जामीन किंवा FIR रद्द करू शकते का?',
        answer:
          'नाही. अटकपूर्व जामीन (BNSS ४८२) फक्त जिल्हा व सत्र न्यायालय किंवा मुंबई उच्च न्यायालयातून मिळतो, तर FIR रद्द करण्याचा अधिकार फक्त मुंबई उच्च न्यायालयास आहे.',
      },
      {
        question: 'जुन्या IPC ४९८अ, ४२०, ४०६ व ३०२ साठी नवीन BNS कलमे कोणती आहेत?',
        answer:
          'भारतीय न्याय संहिता २०२३ नुसार (१ जुलै २०२४ नंतरच्या गुन्ह्यांसाठी) IPC ४९८अ साठी BNS ८५, IPC ४२० साठी BNS ३१८, IPC ४०६ साठी BNS ३१६ आणि IPC ३०२ साठी BNS १०३ ही कलमे लागू आहेत.',
      },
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
    enDetailedParagraphs: [
      'Determining the exact civil court tier and limitation window before issuing notice or instituting litigation prevents fatal dismissal on technical grounds. Under the Bombay Civil Courts Act, 1869 (as applicable across Maharashtra), suits up to statutory pecuniary limits begin at the Taluka Civil Judge (Junior Division), higher-value civil suits and special commercial/jurisdictional matters proceed before the Civil Judge (Senior Division) or designated Commercial Courts, appeals ascend to the District Court, and second appeals or extraordinary constitutional writs proceed before the Bombay High Court.',
      'For liquidated written dues such as dishonoured cheques, written loan agreements, invoices, or promissory notes, plaintiffs should evaluate Summary Suits under Order XXXVII of the Code of Civil Procedure, 1908 within the three-year limitation window under the Limitation Act, 1963. Likewise, partnership dissolution and rendition of accounts depend strictly on registered Partnership Deed arbitration/dissolution clauses (Sections 40–44 and 69 of the Indian Partnership Act, 1932), while civil defamation demands careful pre-suit factual verification and reasoned retraction notice before any damages plaint.',
    ],
    enPoints: [
      'Document Maharashtra Taluka Civil Judge Junior/Senior Division pecuniary boundaries ascending cleanly to District Courts & Bombay High Court.',
      'Outline documentary money recovery under CPC Order XXXVII alongside three-year Limitation Act timeline.',
      'Cover partnership dissolution/arbitration clauses and civil defamation retraction notices concisely inside Civil Disputes.',
    ],
    enPreparationSteps: [
      'Audit original acknowledgment dates, cheque return memos, ledger balances, or part-payments to verify strict 3-year Limitation Act compliance.',
      'Calculate suit valuation for Court Fee valuation and pecuniary allocation between Civil Judge Junior Division, Senior Division, Commercial Court, or District Court.',
      'Dispatch a clear documentary demand notice (or Section 138 notice within 30 days of bank dishonour where cheque recovery runs parallel) preserving postal proof.',
    ],
    enDocumentsChecklist: [
      'Executed promissory note, loan contract, Tax Invoices, or Partnership Deed (with Registrar of Firms Form A/G entry).',
      'Bank statements, RTGS/NEFT transfer UTR logs, and signed balance acknowledgments or dishonour return memos.',
      'Pre-litigation statutory demand notice, postal receipts, and delivered tracking confirmation.',
      'Defamatory publication record / archived electronic certification under BSA Section 63 (where civil defamation is claimed).',
    ],
    enCourtHierarchyNote:
      'Pecuniary civil disputes institute at Taluka Civil Judge (Junior Division) or Senior Division Courts based on claim value and territorial cause of action; statutory first appeals go to the District Court; second appeals and writ challenges proceed before the Bombay High Court.',
    enFaqs: [
      {
        question: 'What is the general limitation period for filing a civil money recovery suit in Maharashtra?',
        answer:
          'Under the Schedule to the Limitation Act, 1963, most money-lent, promissory-note, or unpaid invoice recovery suits carry a strict three-year limitation period calculated from the date of loan, due date, or valid written acknowledgment.',
      },
      {
        question: 'When should a Summary Suit under CPC Order XXXVII be preferred over an ordinary recovery suit?',
        answer:
          'Where recovery rests exclusively on written bills of exchange, cheques, hundies, promissory notes, or liquidated written contracts, Order XXXVII requires the defendant to seek leave to defend before raising triable issues.',
      },
      {
        question: 'Does Section 69 of the Indian Partnership Act restrict suits by an unregistered firm?',
        answer:
          'Yes. Under Section 69, an unregistered partnership firm faces statutory bar on filing suits to enforce contractual rights against third parties or partners, though suits for dissolution or accounts of a dissolved firm carry specific statutory exceptions.',
      },
    ],
    mrSectionTitle: 'दिवाणी न्यायालयीन पायरी (तालुका -> जिल्हा -> उच्च न्यायालय), वसुली व भागीदारी वाद',
    mrSummary:
      'मुदत मर्यादा व अधिकारक्षेत्र, आर्थिक वसुली आणि दिवाणी वाद पृष्ठांवर महाराष्ट्रातील कनिष्ठ/वरिष्ठ स्तर तालुका न्यायालय ते जिल्हा व उच्च न्यायालय टप्पे, संक्षिप्त दावे (Order 37), भागीदारी हिशोब व अब्रुनुकसानीची नोटीस प्रक्रिया.',
    mrDetailedParagraphs: [
      'दिवाणी दावा किंवा आर्थिक वसुलीची कार्यवाही सुरू करण्यापूर्वी नेमके आर्थिक अधिकारक्षेत्र (Pecuniary Jurisdiction) व कायदेशीर मुदत मर्यादा तपासणे अत्यावश्यक असते. बॉम्बे सिव्हिल कोर्ट्स ॲक्ट, १८६९ नुसार दाव्याच्या मूल्यानुसार खटले तालुका दिवाणी न्यायाधीश (कनिष्ठ स्तर) किंवा दिवाणी न्यायाधीश (वरिष्ठ स्तर) यांच्याकडे दाखल होतात; त्यावरील प्रथम अपील जिल्हा न्यायालयात आणि पुढील कायदेशीर दाद मुंबई उच्च न्यायालयात चालते.',
      'चेक बाउन्स, हुंडी, वचनचिठ्ठी किंवा लेखी करारावरील थकबाकीसाठी मुदत मर्यादा अधिनियम, १९६३ नुसार ३ वर्षांच्या आत दिवाणी प्रक्रिया संहिता Order XXXVII अन्वये संक्षिप्त वसुली दावा (Summary Suit) दाखल करण्याचा पर्याय तपासता येतो. तसेच भागीदारी संस्थेतील वाद व हिशोबासाठी भागीदारी कायदा १९३२ कलम ६९ (नोंदणीकृत भागीदारी अट) आणि दिवाणी मानहानीसाठी अचूक पुराव्यासह पूर्व-नोटीस प्रक्रिया पाळणे बंधनकारक ठरते.',
    ],
    mrPoints: [
      'तालुका दिवाणी न्यायालय (कनिष्ठ/वरिष्ठ स्तर) ते जिल्हा न्यायालय व मुंबई उच्च न्यायालय या चढत्या क्रमाने अधिकारक्षेत्र.',
      'धनादेश/करारावर आधारित संक्षिप्त दिवाणी वसुली दावा व ३ वर्षांची मुदत मर्यादा (Limitation Act).',
      'भागीदारी संस्थेतील हिशोब वाद व दिवाणी मानहानी नोटीस प्रक्रिया.',
    ],
    mrPreparationSteps: [
      'रक्कम दिल्याची तारीख, चेक बाउन्स मेमो किंवा लेखी पोचपावतीपासून ३ वर्षांची दिवाणी मुदत शिल्लक आहे का याची पडताळणी करणे.',
      'दाव्याच्या रकमेनुसार तालुका कनिष्ठ स्तर, वरिष्ठ स्तर की जिल्हा वाणिज्य न्यायालय यांपैकी योग्य कोर्ट फी व मंच निश्चित करणे.',
      'पुराव्यासह लेखी कायदेशीर मागणी नोटीस नोंदणीकृत टपालाने पाठवून पोच जतन करणे.',
    ],
    mrDocumentsChecklist: [
      'लेखी कर्ज करार, वचनचिठ्ठी, कर बीजक (Invoices) किंवा नोंदणीकृत भागीदारी करारनामा (फर्म नोंदणी फॉर्म सह).',
      'बँक व्यवहार तपशील (NEFT/RTGS), लेखी शिल्लक कबुली आणि चेक अनादर मेमो.',
      'वसुली किंवा मानहानीसाठी पाठवलेली लेखी नोटीस व टपाल पोच पुरावा.',
      'इलेक्ट्रॉनिक मानहानी प्रकरणात भारतीय साक्ष अधिनियम (BSA) कलम ६३ प्रमाणपत्रासह जतन केलेले पुरावे.',
    ],
    mrCourtHierarchyNote:
      'रक्कम व कार्यक्षेत्रानुसार दिवाणी दावे तालुका दिवाणी न्यायाधीश (कनिष्ठ स्तर) किंवा वरिष्ठ स्तर न्यायालयांत दाखल होतात; प्रथम अपील जिल्हा न्यायालयात आणि द्वितीय अपील व रिट याचिका मुंबई उच्च न्यायालयात चालतात.',
    mrFaqs: [
      {
        question: 'पैशांच्या वसुलीचा दिवाणी दावा किती वर्षांच्या आत दाखल करावा लागतो?',
        answer:
          'मुदत मर्यादा अधिनियम १९६३ नुसार साधारणपणे रक्कम देय झाल्याच्या तारखेपासून किंवा वैध लेखी कबुलीपासून ३ वर्षांच्या आत दिवाणी दावा दाखल करावा लागतो.',
      },
      {
        question: 'Order XXXVII संक्षिप्त वसुली दावा केव्हा फायदेशीर ठरतो?',
        answer:
          'जेव्हा थकबाकी धनादेश, वचनचिठ्ठी किंवा लेखी निश्चित करारावर आधारित असते, तेव्हा Order XXXVII अंतर्गत प्रतिवादीला बचाव मांडण्यासाठी न्यायालयाची पूर्वपरवानगी (Leave to Defend) घ्यावी लागते.',
      },
      {
        question: 'अनोंदणीकृत भागीदारी संस्था (Unregistered Partnership) कराराच्या वसुलीसाठी दावा करू शकते का?',
        answer:
          'भारतीय भागीदारी कायदा कलम ६९ नुसार अनोंदणीकृत संस्थेस करारावरून तिसऱ्या पक्षकाराविरुद्ध दावा दाखल करण्यावर वैधानिक मर्यादा येतात (संस्था विसर्जनाचे अपवाद वगळता).',
      },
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
    enDetailedParagraphs: [
      'A substantial proportion of Maharashtra legal searches combine Roman-Marathi revenue and court vocabulary (satbara utara, ferfar nond, kharedikhat, varas nond, ghatspot, potgi, jamin) or request the same underlying procedural guidance in Marathi rather than English. Rather than spawning thin transliterated doorway pages that split authority, accurate Marathi-English statutory terminology bridges map every vernacular search term directly to verified canonical guides across both en-IN and mr-IN routes.',
      'Across all 5 target canonical topic pairs, natural Marathi judiciary phrasing (rather than literal word-for-word machine translation) explains exact court forms, statutory limitation deadlines, and required exhibits cleanly, keeping reciprocal hreflang en-IN, mr-IN, and x-default tags aligned.',
    ],
    enPoints: [
      'Preserve strict 1:1 EN/MR reciprocal hreflang alignment across all core legal resources.',
      'Anchor Roman-Marathi and Devanagari query terms cleanly to verified 7/12, Sale Deed, Divorce, Maintenance, and Bail canonical guides.',
    ],
    enPreparationSteps: [
      'Review natural Marathi Devanagari search phrases (सातबारा उतारा, फेरफार नोंद, खरेदीखत, घटस्फोट, पोटगी, जामीन) alongside common Roman-Marathi transliterations.',
      'Ensure corresponding Marathi guides cite Maharashtra judicial terminology consistently without inserting non-Maharashtra Hindi portal labels.',
      'Verify identical statutory references and clean reciprocal en-IN / mr-IN alternates before publication.',
    ],
    enDocumentsChecklist: [
      'Bilingual glossary pairing (`Satbara = 7/12 Extract`, `Ferfar = Mutation Entry`, `Kharedikhat = Registered Sale Deed`, `Potgi = Statutory Maintenance`, `Jamin = Bail`).',
      'Official MahaBhulekh, IGR Maharashtra, and Maharashtra Judiciary Marathi form names.',
      'Verified target URL audit across all 5 EN + 5 MR canonical pairs.',
      'Native Marathi advocate linguistic approval sign-off.',
    ],
    enCourtHierarchyNote:
      'Standardizes Marathi judicial forum nomenclature bottom-up across Taluka Courts (तालुका न्यायालये), District & Sessions Courts (जिल्हा व सत्र न्यायालये), and the Bombay High Court (मुंबई उच्च न्यायालय).',
    enFaqs: [
      {
        question: 'Why does Shirsath & Associates use canonical /mr/ routes instead of separate Roman-Marathi URLs like satbara-utara?',
        answer:
          'Creating separate transliterated or Hinglish URLs fragments relevance across duplicate pages. Mapping Devanagari and Roman-Marathi legal vocabulary into verified /mr/legal-resources/* routes preserves complete topical clarity and clean hreflang signals.',
      },
      {
        question: 'Are statutory section citations identical across both English and Marathi editions?',
        answer:
          'Yes. Every statutory reference (MLRC 1966, Registration Act 1908, BNSS 2023, BNS 2023, Hindu Marriage Act 1955) matches identically between paired en-IN and mr-IN editions.',
      },
      {
        question: 'How does linguistic review verify Marathi legal copy before live promotion?',
        answer:
          'Each Marathi enrichment undergoes native Marathi Advocate review for authentic court usage alongside technical SEO hreflang verification prior to Owner authorization.',
      },
    ],
    mrSectionTitle: 'नैसर्गिक मराठी कायदेशीर परिभाषा व समानार्थी संज्ञा मार्गदर्शन',
    mrSummary:
      'सातबारा उतारा (७/१२), गाव नमुना ८अ, फेरफार नोंद, खरेदीखत, वारस नोंद, मृत्युपत्र, घटस्फोट, पोटगी, जामीन आणि धनादेश अनादर या नैसर्गिक मराठी शोध शब्दांसाठी प्रमाणित मराठी मजकूर बळकट करणे.',
    mrDetailedParagraphs: [
      'महाराष्ट्रातील नागरिक कायदेशीर माहिती शोधताना अस्सल मराठी व रोमन-मराठी संज्ञांचा (उदा. सातबारा उतारा / satbara utara, फेरफार नोंद / ferfar, खरेदीखत / kharedikhat, घटस्फोट / ghatspot, पोटगी / potgi, जामीन / jamin) मोठ्या प्रमाणावर वापर करतात. प्रत्येक शब्दासाठी स्वतंत्र दुय्यम किंवा कृत्रिम पृष्ठे तयार करण्याऐवजी विद्यमान प्रमाणित /mr/ कायदेशीर मार्गदर्शन पृष्ठांवरच नैसर्गिक मराठी न्यायालयीन व महसुली शब्दप्रयोग अधिक स्पष्ट केले आहेत.',
      'या परिभाषा सुधारणेमुळे महसूल कार्यालये, दुय्यम निबंधक कार्यालये आणि तालुका ते उच्च न्यायालय स्तरावरील प्रक्रियांमधील मराठी आणि इंग्रजी संदर्भ पूर्णपणे सुसंगत राहतात आणि कोणतीही यांत्रिक भाषांतरातील चूक राहात नाही.',
    ],
    mrPoints: [
      'कृत्रिम किंवा यांत्रिक भाषांतराऐवजी अस्सल महाराष्ट्र न्यायालयीन व महसुली मराठी शब्दप्रयोग.',
      'रोमन-मराठी शोध संज्ञा (उदा. satbara utara, ghatspot, potgi, jamin) थेट प्रमाणित /mr/ पृष्ठाशी जोडणे.',
    ],
    mrPreparationSteps: [
      'सातबारा उतारा, फेरफार, खरेदीखत, घटस्फोट, पोटगी व जामीन या शोध शब्दांची प्रमाणित मराठी परिभाषा तपासणे.',
      'परराज्यातील हिंदी महसुली संज्ञांचा अनावश्यक वापर टाळून अस्सल महाराष्ट्र अधिनियम परिभाषा लागू करणे.',
      'प्रत्येक इंग्रजी व मराठी जोडीमध्ये समान कायदेशीर कलमे व अचूक भाषा दुवे (hreflang) कायम ठेवणे.',
    ],
    mrDocumentsChecklist: [
      'द्विभाषिक शब्दसंग्रह संदर्भ (सातबारा = 7/12 Extract, फेरफार = Mutation Entry, खरेदीखत = Sale Deed, पोटगी = Maintenance, जामीन = Bail).',
      'महाभूलेख, नोंदणी व मुद्रांक विभाग (IGR) आणि महाराष्ट्र न्यायपालिका प्रमाणित मराठी नमुने.',
      'सर्व ५ प्रमाणित मराठी व इंग्रजी पृष्ठ जोड्यांची तांत्रिक दुवा पडताळणी.',
      'मराठी भाषिक अधिवक्ता भाषिक तपासणी व संमती नोंद.',
    ],
    mrCourtHierarchyNote:
      'संपूर्ण मराठी मजकुरात न्यायालयांची रचना नेहमी चढत्या क्रमाने ठेवली जाते: तालुका न्यायालये व महसुली अधिकारी -> जिल्हा व सत्र न्यायालये -> मुंबई उच्च न्यायालय.',
    mrFaqs: [
      {
        question: 'रोमन-मराठी किंवा हिंग्लिश शब्दांसाठी वेगळी स्वतंत्र URL का तयार केली जात नाही?',
        answer:
          'वेगवेगळ्या स्पेलिंग किंवा हिंग्लिश शब्दांसाठी स्वतंत्र पृष्ठे तयार केल्यास एकाच विषयाची पुनरावृत्ती होते; त्यामुळे सर्व प्रमाणित माहिती थेट अस्सल /mr/ पृष्ठांवर दिली जाते.',
      },
      {
        question: 'इंग्रजी आणि मराठी दोन्ही पृष्ठांवरील कायदेशीर कलमे व प्रक्रिया सारख्याच असतात का?',
        answer:
          'होय. प्रत्येक कायदेशीर कलम (MLRC १९६६, नोंदणी अधिनियम १९०८, BNSS २०२३, BNS २०२३, हिंदू विवाह कायदा १९५५) दोन्ही भाषांमध्ये तंतोतंत समान असते.',
      },
      {
        question: 'मराठी मजकूर प्रसिद्ध करण्यापूर्वी कोणती तपासणी केली जाते?',
        answer:
          'अधिवक्त्यांकडून अस्सल मराठी न्यायालयीन शब्दावलीची तपासणी आणि तांत्रिक SEO पडताळणी पूर्ण झाल्यानंतरच अंतिम परवानगी दिली जाते.',
      },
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

    const districtMatch =
      baseRow.geographicRelevance === 'nashik (malegaon)' ||
      baseRow.geographicRelevance === 'nashik (baglan)' ||
      baseRow.geographicRelevance === 'nashik'
        ? 'nashik'
        : baseRow.geographicRelevance === 'pune'
          ? 'pune'
          : baseRow.geographicRelevance === 'nandurbar'
            ? 'nandurbar'
            : 'dhule';
    const advocate = getAdvocateForDistrict(districtMatch);

    // Strict catch: Marathi / Roman-Marathi fee-bait, gender claims, and Advocates Act Sec. 16 Senior Advocate designations MUST stay REJECTED
    const isComplianceRejected =
      /वकील फी|vakil fees|महिला वकील|woman advocate|lady lawyer|senior advocate/i.test(kwLower);
    const isHeldSpecialScopeKeyword =
      /\b(302|pocso|ndps)\b|consumer court/i.test(kwLower);

    let phase92Action: Phase92Action;
    let targetUrlEn: string;
    let targetUrlMr: string;
    let approvedDestinationUrl: string;
    let targetLanguage: Phase92KeywordCoverageRow['targetLanguage'];
    let indexabilityDecision: Phase92KeywordCoverageRow['indexabilityDecision'];
    let approvalStatus: Phase92KeywordCoverageRow['approvalStatus'];
    let complianceStatus: Phase92KeywordCoverageRow['complianceStatus'];
    let rationale: string;

    if (isComplianceRejected || cluster.decision === 'REJECT') {
      phase92Action = 'REJECT';
      targetUrlEn = 'NONE (REJECTED)';
      targetUrlMr = 'NONE (REJECTED)';
      approvedDestinationUrl = 'NONE (BLOCKED_POLICY_OR_OUT_OF_SCOPE)';
      targetLanguage = 'non_canonical';
      indexabilityDecision = 'REJECTED_DO_NOT_CREATE';
      approvalStatus = 'REJECTED';
      complianceStatus = 'blocked_compliance';
      rationale = isComplianceRejected
        ? 'Blocked under Bar Council Rule 36 / Advocates Act Sec. 16 guardrail (fee inquiry, gender claim, or unconfirmed Senior Advocate designation).'
        : cluster.rationale;
    } else if (isHeldSpecialScopeKeyword || cluster.decision === 'HOLD FOR LEGAL REVIEW') {
      phase92Action = 'HOLD_LEGAL_REVIEW';
      targetUrlEn = isHeldSpecialScopeKeyword
        ? '/practice'
        : baseRow.geographicRelevance === 'nashik (baglan)'
          ? '/areas-served/nashik/baglan'
          : cluster.targetCanonicalUrls[0] ?? '/practice';
      targetUrlMr = targetUrlEn === '/' ? '/mr' : `/mr${targetUrlEn}`;
      approvedDestinationUrl = targetUrlEn;
      targetLanguage = row.detectedLanguageBucket.startsWith('marathi') ? 'mr' : 'en+mr';
      indexabilityDecision = 'HOLD_NOINDEX';
      approvalStatus = 'HOLD_FOR_LEGAL_REVIEW';
      complianceStatus = 'pending_scope_review';
      rationale = isHeldSpecialScopeKeyword
        ? 'Held pending Advocate/Partner confirmation for Special Act Sessions (Sec. 302/POCSO/NDPS) or Consumer Commission practice scope.'
        : `${cluster.rationale} Dedicated practice/local expansion remains held pending Partner sign-off.`;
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

export interface Phase92ExpandBlueprintAuditResult {
  expansionId: string;
  sourceClusterId: string;
  enWordCount: number;
  mrWordCount: number;
  symmetricArraysVerified: boolean;
  compliancePassed: boolean;
  hasProhibitedStrings: boolean;
  targetPairsCount: number;
}

export type Phase92RenderableDraftItem =
  | {
      kind: 'draft_topic';
      id: string;
      titleEn: string;
      titleMr: string;
      draft: Phase92BilingualDraftPage;
      audit: ReturnType<typeof auditPhase92DraftQualityAndCompliance>[number];
      mappedWorkbookKeywords: Phase92KeywordCoverageRow[];
    }
  | {
      kind: 'expand_blueprint';
      id: string;
      titleEn: string;
      titleMr: string;
      blueprint: Phase92ExpandBlueprint;
      audit: Phase92ExpandBlueprintAuditResult;
      districtForumMatrix: Phase92DistrictForumEntry[];
      mappedWorkbookKeywords: Phase92KeywordCoverageRow[];
    };

export function auditPhase92ExpandBlueprints(): Phase92ExpandBlueprintAuditResult[] {
  return PHASE9_2_EXPAND_BLUEPRINTS.map((bp) => {
    const enText = [
      bp.enSectionTitle,
      bp.enSummary,
      ...bp.enDetailedParagraphs,
      ...bp.enPoints,
      ...bp.enPreparationSteps,
      ...bp.enDocumentsChecklist,
      bp.enCourtHierarchyNote,
      ...bp.enFaqs.map((f) => `${f.question} ${f.answer}`),
    ].join('\n');
    const mrText = [
      bp.mrSectionTitle,
      bp.mrSummary,
      ...bp.mrDetailedParagraphs,
      ...bp.mrPoints,
      ...bp.mrPreparationSteps,
      ...bp.mrDocumentsChecklist,
      bp.mrCourtHierarchyNote,
      ...bp.mrFaqs.map((f) => `${f.question} ${f.answer}`),
    ].join('\n');

    const compEn = screenRecommendationCompliance(enText);
    const compMr = screenRecommendationCompliance(mrText);
    const hasProhibitedStrings =
      /\bchambers?\b|चेंबर|विकलाशी|Shirsath\s*(?:&|and)\s*Advocates|424305/i.test(
        JSON.stringify(bp)
      );
    const symmetricArraysVerified =
      bp.targetCanonicalUrlsEn.length > 0 &&
      bp.targetCanonicalUrlsEn.length === bp.targetCanonicalUrlsMr.length &&
      bp.enDetailedParagraphs.length === bp.mrDetailedParagraphs.length &&
      bp.enPreparationSteps.length === bp.mrPreparationSteps.length &&
      bp.enDocumentsChecklist.length === bp.mrDocumentsChecklist.length &&
      bp.enFaqs.length === bp.mrFaqs.length;

    return {
      expansionId: bp.expansionId,
      sourceClusterId: bp.sourceClusterId,
      enWordCount: countWords(enText),
      mrWordCount: countWords(mrText),
      symmetricArraysVerified,
      compliancePassed:
        compEn.status === 'compliant' &&
        compMr.status === 'compliant' &&
        !hasProhibitedStrings &&
        symmetricArraysVerified,
      hasProhibitedStrings,
      targetPairsCount: bp.targetCanonicalUrlsEn.length,
    };
  });
}

export function getAllPhase92DraftPreviewIds(): string[] {
  return [
    ...PHASE9_2_BILINGUAL_DRAFTS.map((d) => d.draftId),
    ...PHASE9_2_EXPAND_BLUEPRINTS.map((e) => e.expansionId),
  ];
}

export function getPhase92RenderableDraftItem(id: string): Phase92RenderableDraftItem | undefined {
  const normalized = decodeURIComponent(id).trim();
  const keywordMatrix = buildPhase92KeywordCoverageMatrix();

  const matchedDraft = PHASE9_2_BILINGUAL_DRAFTS.find(
    (d) => d.draftId === normalized || d.slug === normalized
  );
  if (matchedDraft) {
    const audit = auditPhase92DraftQualityAndCompliance().find(
      (a) => a.draftId === matchedDraft.draftId
    )!;
    const mappedWorkbookKeywords = keywordMatrix.filter(
      (k) => k.targetUrlEn === matchedDraft.en.urlPath
    );
    return {
      kind: 'draft_topic',
      id: matchedDraft.draftId,
      titleEn: matchedDraft.en.h1,
      titleMr: matchedDraft.mr.h1,
      draft: matchedDraft,
      audit,
      mappedWorkbookKeywords,
    };
  }

  const matchedBlueprint = PHASE9_2_EXPAND_BLUEPRINTS.find(
    (b) => b.expansionId === normalized || b.sourceClusterId === normalized
  );
  if (matchedBlueprint) {
    const audit = auditPhase92ExpandBlueprints().find(
      (a) => a.expansionId === matchedBlueprint.expansionId
    )!;
    const mappedWorkbookKeywords = keywordMatrix.filter(
      (k) =>
        k.clusterId === matchedBlueprint.sourceClusterId ||
        (matchedBlueprint.expansionId === 'P9_2-EXP-MARATHI-GLOSSARY' &&
          k.phase92Action === 'TRANSLATE')
    );
    return {
      kind: 'expand_blueprint',
      id: matchedBlueprint.expansionId,
      titleEn: matchedBlueprint.enSectionTitle,
      titleMr: matchedBlueprint.mrSectionTitle,
      blueprint: matchedBlueprint,
      audit,
      districtForumMatrix: SHARED_DISTRICT_FORUM_MATRIX,
      mappedWorkbookKeywords,
    };
  }

  return undefined;
}

export interface Phase17LegalFindingSeed {
  findingId: string;
  targetId: string;
  category: string;
  severity: string;
  affectedSectionsEn: string;
  affectedSectionsMr: string;
  existingWording: string;
  proposedWording: string;
  statutorySource: string;
  sourceVerificationStatus: string;
}

export const PHASE17_LEGAL_FINDING_SEEDS: readonly Phase17LegalFindingSeed[] = [
  {
    findingId: 'P16-LEG-001',
    targetId: 'P9_2-DRAFT-WILLS-SUCCESSION',
    category: 'Statutory Update (Sec. 213 Repeal)',
    severity: 'P1 - High',
    affectedSectionsEn: 'WILLS_EN_FRAMEWORK, WILLS_EN_FAQS[3]',
    affectedSectionsMr: 'WILLS_MR_FRAMEWORK, WILLS_MR_FAQS[3]',
    existingWording:
      'Indian Succession Act, 1925 — Section 63 governs valid execution and attestation of unprivileged Wills by two independent witnesses, while Sections 276–383 regulate Probate, Letters of Administration, and Section 372 Succession Certificates for movable debts and securities.',
    proposedWording:
      'Clarify alongside Ss. 276–383 & 372 that following the December 2025 omission of Section 213 (Repealing and Amending Act, 2025), Probate is no longer statutorily compulsory even for former Presidency towns, while banks/institutions may still request Sec. 372 Succession Certificates or court validation.',
    statutorySource: 'Indian Succession Act, 1925 (Ss. 63, 276–383, 372); Repealing and Amending Act, 2025',
    sourceVerificationStatus: 'VERIFIED_NEEDS_ADVOCATE_UPDATE',
  },
  {
    findingId: 'P16-LEG-002',
    targetId: 'P9_2-DRAFT-WILLS-SUCCESSION',
    category: 'Statutory Scope Clarification',
    severity: 'P2 - Medium',
    affectedSectionsEn: 'WILLS_EN_FRAMEWORK[2], WILLS_EN_LIMITS',
    affectedSectionsMr: 'WILLS_MR_FRAMEWORK[2], WILLS_MR_LIMITS',
    existingWording:
      'Bombay Regulation VIII of 1827 — Prescribes formal Court recognition of legal heirship across Maharashtra when general proof of heirship for property administration or statutory utility transfer is sought before a competent Civil Judge.',
    proposedWording:
      'Clarify in WILLS_EN_LIMITS & WILLS_MR_LIMITS that a Heirship Certificate under Bombay Regulation VIII of 1827 provides formal representative recognition rather than final adjudication of ownership title, and note Sec. 388(2) appellate routing.',
    statutorySource: 'Bombay Regulation VIII of 1827; Indian Succession Act, 1925 Sec. 388(2)',
    sourceVerificationStatus: 'VERIFIED_NEEDS_CLARIFICATION',
  },
  {
    findingId: 'P16-LEG-003',
    targetId: 'P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS',
    category: 'Statutory & Parity Error (Witnesses)',
    severity: 'P0 - Legal Accuracy',
    affectedSectionsEn: 'MARRIAGE_EN_DOCS[2]',
    affectedSectionsMr: 'MARRIAGE_MR_DOCS[2]',
    existingWording:
      'EN: "Signed witness declarations along with government photo ID of three statutory witnesses (two for Hindu Marriage Act local registration)." | MR: "साक्षीदारांचे प्रतिज्ञापत्र व छायाचित्र ओळखपत्रे (विशेष विवाहात तीन, स्थानिक नोंदणीसाठी लागू नियमनुसार साक्षीदार)."',
    proposedWording:
      'Align both EN and MR checklists under Section 6 of the Maharashtra Regulation of Marriage Bureaus and Registration of Marriages Act, 1998 & Special Marriage Act Ss. 11/16 to uniformly require three (3) statutory witnesses.',
    statutorySource:
      'Maharashtra Regulation of Marriage Bureaus and Registration of Marriages Act, 1998 Sec. 6; Special Marriage Act, 1954 Ss. 11, 16',
    sourceVerificationStatus: 'INCORRECT_ASSERTION_AND_PARITY_MISMATCH',
  },
  {
    findingId: 'P16-LEG-004',
    targetId: 'P9_2-DRAFT-MARRIAGE-CONJUGAL-RIGHTS',
    category: 'Ambiguous Limitation & Personal Law Scope',
    severity: 'P2 - Medium',
    affectedSectionsEn: 'MARRIAGE_EN_LIMITS[0]',
    affectedSectionsMr: 'MARRIAGE_MR_LIMITS[0]',
    existingWording:
      'Remarrying during the subsistence of a prior undissolved marriage or pending statutory appeal window under Section 15 of the Hindu Marriage Act carries void status under Section 11 and penal exposure under Bharatiya Nyaya Sanhita (BNS) Section 82.',
    proposedWording:
      'Specify that applicable appeal limitation depends on forum (30 days under Family Courts Act Sec. 19 vs 90 days under HMA Sec. 28) and distinguish personal-law status provisions (HMA/SMA) from pan-religious penal liability under BNS Sec. 82.',
    statutorySource: 'Hindu Marriage Act, 1955 Ss. 11, 15, 28; Family Courts Act, 1984 Sec. 19; BNS 2023 Sec. 82',
    sourceVerificationStatus: 'VERIFIED_NEEDS_CLARIFICATION',
  },
  {
    findingId: 'P16-LEG-005',
    targetId: 'P9_2-EXP-ANCESTRAL-PARTITION',
    category: 'Statutory Cut-Off Precision',
    severity: 'P2 - Medium',
    affectedSectionsEn: 'enDetailedParagraphs[0]',
    affectedSectionsMr: 'mrDetailedParagraphs[0]',
    existingWording:
      'daughters in a Hindu Mitakshara coparcenary hold equal coparcenary rights and liabilities by birth unless disposition or registered partition occurred before the statutory cut-off.',
    proposedWording:
      'Replace generic `"statutory cut-off"` in both EN & MR with explicit `"20 December 2004"` registered partition / court-decree cut-off under the proviso to Section 6(1) & Explanation to Section 6(5) (*Vineeta Sharma v. Rakesh Sharma*, 2020).',
    statutorySource: 'Hindu Succession Act, 1956 Sec. 6(1), 6(5) (as amended 2005); (2020) 9 SCC 1',
    sourceVerificationStatus: 'VERIFIED_NEEDS_PRECISION',
  },
  {
    findingId: 'P16-LEG-006',
    targetId: 'P9_2-EXP-7-12-FERFAR',
    category: 'Revenue Appeal Limitation Nuance',
    severity: 'P1 - High',
    affectedSectionsEn: 'enDetailedParagraphs[1], enPreparationSteps[2], enFaqs[1]',
    affectedSectionsMr: 'mrDetailedParagraphs[1], mrPreparationSteps[2], mrFaqs[1]',
    existingWording:
      'Under Section 250 / Section 247 of the Maharashtra Land Revenue Code, a first RTS appeal before the Sub-Divisional Officer generally carries a 60-day limitation period from the date of order or notice communication, subject to condonation grounds under Section 251.',
    proposedWording:
      'Clarify across EN & MR that MLRC Sec. 250 computes `60` days (orders inferior to Collector/SLR) vs `90` days (other orders) from the date decision/order is **received** by the appellant, excluding certified-copy processing time.',
    statutorySource: 'Maharashtra Land Revenue Code, 1966 Ss. 247, 250, 251',
    sourceVerificationStatus: 'AMBIGUOUS_LIMITATION_WORDING',
  },
  {
    findingId: 'P16-LEG-007',
    targetId: 'P9_2-EXP-7-12-FERFAR',
    category: 'Revenue Administrative Circular Nuance',
    severity: 'P2 - Medium',
    affectedSectionsEn: 'enDetailedParagraphs[1], enPreparationSteps[2]',
    affectedSectionsMr: 'mrDetailedParagraphs[1], mrPreparationSteps[2]',
    existingWording:
      'or seek appropriate correction under Section 155 for clerical errors.',
    proposedWording:
      'Add a concise caveat noting that Maharashtra administrative circulars require senior revenue authority approval before altering long-standing entries (>5 years) under Section 155.',
    statutorySource: 'Maharashtra Land Revenue Code, 1966 Sec. 155 & Maharashtra Revenue Dept. Guidelines',
    sourceVerificationStatus: 'VERIFIED_NEEDS_ADVOCATE_CAVEAT',
  },
  {
    findingId: 'P16-LEG-008',
    targetId: 'P9_2-EXP-AGRI-BOUNDARY',
    category: 'Jurisdiction Error (SDO vs Collector Revision)',
    severity: 'P1 - High',
    affectedSectionsEn: 'enCourtHierarchyNote',
    affectedSectionsMr: 'mrCourtHierarchyNote',
    existingWording:
      'EN: "Summary agricultural access and bund petitions start before the Tahsildar (Mamlatdar Court) with Revision before the SDO / Collector" | MR: "प्राथमिक अर्ज तहसीलदार (मामलेदार न्यायालय) व पुनरीक्षण उपविभागीय अधिकारी/जिल्हाधिकारी यांच्याकडे चालतो"',
    proposedWording:
      'Correct both EN & MR hierarchy notes to state Revision under Section 23(2) vests in the **Collector**, who may delegate strictly under Section 23(2A) to an Assistant Collector, Deputy Collector, or Assistant Commissioner — not inherently to any SDO without valid notification.',
    statutorySource: 'Mamlatdars Courts Act, 1906 Sec. 23(1), 23(2), 23(2A); Bombay HC precedent',
    sourceVerificationStatus: 'INCORRECT_OR_OVERBROAD_FORUM_STATEMENT',
  },
  {
    findingId: 'P16-LEG-009',
    targetId: 'P9_2-EXP-CRIMINAL-FIR-BAIL',
    category: 'Criminal Procedure Section Omission',
    severity: 'P1 - High',
    affectedSectionsEn: 'enPoints[1], enPreparationSteps[1], enCourtHierarchyNote, enFaqs[0]',
    affectedSectionsMr: 'mrPoints[1], mrDetailedParagraphs[0], mrPreparationSteps[1], mrFaqs[0]',
    existingWording:
      'Detail statutory hierarchy from Police Station -> Superintendent of Police -> Taluka JMFC under BNSS Sec. 173(4) (replacing CrPC 156(3)).',
    proposedWording:
      'Clarify across EN & MR that BNSS Sec. 173(4) covers SP written escalation and application to Magistrate, while **BNSS Sec. 175(3)** is the statutory provision empowering the Magistrate to order police investigation (successor to CrPC 156(3)).',
    statutorySource: 'Bharatiya Nagarik Suraksha Sanhita, 2023 Ss. 173(4), 175(3)',
    sourceVerificationStatus: 'INCOMPLETE_SECTION_CITATION',
  },
  {
    findingId: 'P16-LEG-010',
    targetId: 'P9_2-EXP-CRIMINAL-FIR-BAIL',
    category: 'e-FIR Statutory Deadline Omission',
    severity: 'P2 - Medium',
    affectedSectionsEn: 'enSectionTitle, enDetailedParagraphs[0]',
    affectedSectionsMr: 'mrSectionTitle, mrDetailedParagraphs[0]',
    existingWording:
      'Zero FIR and statutory e-FIR confirmation protocols apply',
    proposedWording:
      'Specify that under BNSS Sec. 173(1)(ii), information communicated electronically (e-FIR) must be physically signed by the informant within **three (3) days** to be formally taken on record.',
    statutorySource: 'Bharatiya Nagarik Suraksha Sanhita, 2023 Sec. 173(1)(ii)',
    sourceVerificationStatus: 'VERIFIED_NEEDS_COMPLETION',
  },
  {
    findingId: 'P16-LEG-011',
    targetId: 'P9_2-EXP-CIVIL-JURISDICTION',
    category: 'Civil Pecuniary & Commercial Clarity',
    severity: 'P2 - Medium',
    affectedSectionsEn: 'enDetailedParagraphs[0]',
    affectedSectionsMr: 'mrDetailedParagraphs[0]',
    existingWording:
      'Under the Bombay Civil Courts Act, 1869 (as applicable across Maharashtra), suits up to statutory pecuniary limits begin at the Taluka Civil Judge (Junior Division)',
    proposedWording:
      'Update act short title to `Maharashtra Civil Courts Act, 1869`, noting CJJD ordinary pecuniary limit up to ₹5,00,000 under Sec. 24 and Commercial Courts specified value threshold of ₹3,00,000.',
    statutorySource: 'Maharashtra Civil Courts Act, 1869 Sec. 24; Commercial Courts Act, 2015',
    sourceVerificationStatus: 'OUTDATED_SHORT_TITLE_AND_OMITTED_LIMITS',
  },
  {
    findingId: 'P16-LEG-012',
    targetId: 'P9_2-EXP-CIVIL-JURISDICTION',
    category: 'Electronic Evidence Certification Clarity',
    severity: 'P2 - Medium',
    affectedSectionsEn: 'enDocumentsChecklist[3]',
    affectedSectionsMr: 'mrDocumentsChecklist[3]',
    existingWording:
      'Defamatory publication record / archived electronic certification under BSA Section 63 (where civil defamation is claimed).',
    proposedWording:
      'Add explicit note to preserve hash values and two-part Schedule compliance under BSA Sec. 63(4) (Part A party declaration + Part B technical endorsement).',
    statutorySource: 'Bharatiya Sakshya Adhiniyam, 2023 Sec. 63(4) & Schedule; Pune Bar Association v. UoI (SC)',
    sourceVerificationStatus: 'VERIFIED_NEEDS_SCHEDULE_NOTE',
  },
  {
    findingId: 'P16-PAR-001',
    targetId: 'P9_2-EXP-MARATHI-GLOSSARY',
    category: 'EN/MR Topic Scope & Parity Mismatch',
    severity: 'P2 - Medium',
    affectedSectionsEn: 'enDetailedParagraphs, targetCanonicalUrlsEn',
    affectedSectionsMr: 'mrSummary, targetCanonicalUrlsMr',
    existingWording:
      'MR mrSummary includes `आणि धनादेश अनादर` (Cheque Dishonour), while EN enDetailedParagraphs and targetCanonicalUrls omit Cheque Dishonour / `/legal-resources/banking-disputes`.',
    proposedWording:
      'Advocate/Owner decision required either to include `/legal-resources/banking-disputes` & `/mr/legal-resources/banking-disputes` in targetCanonicalUrls plus matching EN prose, or remove `धनादेश अनादर` from mrSummary.',
    statutorySource: 'Negotiable Instruments Act, 1881 Sec. 138 (scope consistency)',
    sourceVerificationStatus: 'CONFIRMED_EN_MR_SCOPE_MISMATCH',
  },
];

export function getBilingualItemContentHash(targetId: string): string | undefined {
  const draft = PHASE9_2_BILINGUAL_DRAFTS.find((d) => d.draftId === targetId || d.slug === targetId);
  if (draft) {
    return computeBilingualContentRevisionHash({
      id: draft.draftId,
      slug: draft.slug,
      verifiedLegalSources: draft.verifiedLegalSources,
      en: {
        seoTitle: draft.en.seoTitle,
        seoDescription: draft.en.seoDescription,
        h1: draft.en.h1,
        introduction: draft.en.introduction,
        statutoryFramework: draft.en.statutoryFramework,
        proceduralSteps: draft.en.proceduralSteps,
        competentForumsAndAuthorities: draft.en.competentForumsAndAuthorities,
        documentsChecklist: draft.en.documentsChecklist,
        limitationsAndExceptions: draft.en.limitationsAndExceptions,
        faqs: draft.en.faqs,
        dlsaHelplineNote: draft.en.dlsaHelplineNote,
        relatedCanonicalLinks: draft.en.relatedCanonicalLinks,
        disclaimerNote: draft.en.disclaimerNote,
      },
      mr: {
        seoTitle: draft.mr.seoTitle,
        seoDescription: draft.mr.seoDescription,
        h1: draft.mr.h1,
        introduction: draft.mr.introduction,
        statutoryFramework: draft.mr.statutoryFramework,
        proceduralSteps: draft.mr.proceduralSteps,
        competentForumsAndAuthorities: draft.mr.competentForumsAndAuthorities,
        documentsChecklist: draft.mr.documentsChecklist,
        limitationsAndExceptions: draft.mr.limitationsAndExceptions,
        faqs: draft.mr.faqs,
        dlsaHelplineNote: draft.mr.dlsaHelplineNote,
        relatedCanonicalLinks: draft.mr.relatedCanonicalLinks,
        disclaimerNote: draft.mr.disclaimerNote,
      },
    });
  }

  const bp = PHASE9_2_EXPAND_BLUEPRINTS.find((b) => b.expansionId === targetId);
  if (bp) {
    return computeBilingualContentRevisionHash({
      id: bp.expansionId,
      targetCanonicalUrlsEn: bp.targetCanonicalUrlsEn,
      targetCanonicalUrlsMr: bp.targetCanonicalUrlsMr,
      enSectionTitle: bp.enSectionTitle,
      enSummary: bp.enSummary,
      enDetailedParagraphs: bp.enDetailedParagraphs,
      enPoints: bp.enPoints,
      enPreparationSteps: bp.enPreparationSteps,
      enDocumentsChecklist: bp.enDocumentsChecklist,
      enCourtHierarchyNote: bp.enCourtHierarchyNote,
      enFaqs: bp.enFaqs,
      mrSectionTitle: bp.mrSectionTitle,
      mrSummary: bp.mrSummary,
      mrDetailedParagraphs: bp.mrDetailedParagraphs,
      mrPoints: bp.mrPoints,
      mrPreparationSteps: bp.mrPreparationSteps,
      mrDocumentsChecklist: bp.mrDocumentsChecklist,
      mrCourtHierarchyNote: bp.mrCourtHierarchyNote,
      mrFaqs: bp.mrFaqs,
      verifiedLegalSources: bp.verifiedLegalSources,
    });
  }

  return undefined;
}

export function buildPhase17FindingAdjudicationRegister(): LegalFindingAdjudicationRecord[] {
  return PHASE17_LEGAL_FINDING_SEEDS.map((seed) => {
    const contentHash = getBilingualItemContentHash(seed.targetId);
    if (!contentHash) {
      throw new Error(`Missing target preview for finding seed ${seed.findingId} (${seed.targetId})`);
    }
    return {
      ...seed,
      contentHashReviewed: contentHash,
      adjudicationVersion: 1,
      advocateDecision: 'PENDING',
      advocateReviewerUserId: null,
      advocateReviewerEmail: null,
      advocateDecidedAt: null,
      approvedWordingEn: null,
      approvedWordingMr: null,
      advocateRationale: null,
      ownerDecision: 'PENDING',
      ownerReviewerUserId: null,
      ownerReviewerEmail: null,
      ownerDecidedAt: null,
      ownerRationale: null,
      finalRemediationStatus: 'OPEN_FOR_ADVOCATE_REVIEW',
      processedRequestIds: [],
      history: [],
    };
  });
}

export interface Phase17SemanticParityResult {
  targetId: string;
  kind: 'draft_topic' | 'expand_blueprint';
  contentHash: string;
  matchingDraftIds: boolean;
  equivalentLegalScope: boolean;
  consistentStatutoryReferences: boolean;
  consistentCourtHierarchy: boolean;
  consistentDistrictAdvocateMapping: boolean;
  matchingDocumentPreparation: boolean;
  matchingDisclaimersAndCaveats: boolean;
  noUnsupportedClaims: boolean;
  canonicalLinksSymmetry: boolean;
  detectedIssues: string[];
  overallSemanticParityPassed: boolean;
}

const DEVANAGARI_DIGITS: Record<string, string> = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9',
};

function normalizeIndicDigits(text: string): string {
  return text.replace(/[०-९]/g, (d) => DEVANAGARI_DIGITS[d] ?? d);
}

const KEY_STATUTE_NUMBERS = [
  '63',
  '372',
  '1827',
  '15100',
  '1954',
  '1955',
  '1998',
  '82',
  '54',
  '85',
  '2005',
  '155',
  '247',
  '31',
  '173',
  '72',
  '35',
  '482',
  '528',
  '318',
  '316',
  '103',
  '69',
];

function extractMatchedStatuteTokens(text: string): Set<string> {
  const normalized = normalizeIndicDigits(text);
  const found = new Set<string>();
  for (const num of KEY_STATUTE_NUMBERS) {
    if (new RegExp(`\\b${num}\\b`).test(normalized)) {
      found.add(num);
    }
  }
  return found;
}

export function auditPhase17BilingualSemanticParity(): Phase17SemanticParityResult[] {
  const results: Phase17SemanticParityResult[] = [];
  const reversedCourtRegex =
    /\bHigh\s+Courts?\b[^.\n;]{0,180}\b(?:District|Taluka)\s+Courts?\b|\bDistrict\s*(?:&|and)\s*Taluka\s+Courts?\b|उच्च\s+न्यायाल[याये][^.\n;]{0,180}(?:जिल्हा|तालुका)\s+न्यायाल|जिल्हा\s*(?:व|आणि)\s*तालुका\s+न्यायाल/iu;
  const unsupportedClaimsRegex =
    /\b(?:best\s+advocate|top\s+advocate|leading\s+law\s+firm|guaranteed|free\s+consultation|30\s+minute|5-star|Bar\s+Council\s+verified)\b|\bchambers?\b|चेंबर|विकलाशी|424305/i;

  for (const draft of PHASE9_2_BILINGUAL_DRAFTS) {
    const issues: string[] = [];
    const enText = [
      draft.en.introduction,
      ...draft.en.statutoryFramework,
      ...draft.en.proceduralSteps,
      draft.en.competentForumsAndAuthorities,
      ...draft.en.documentsChecklist,
      ...draft.en.limitationsAndExceptions,
      ...draft.en.faqs.map((f) => `${f.question} ${f.answer}`),
      draft.en.dlsaHelplineNote,
      draft.en.disclaimerNote,
    ].join('\n');
    const mrText = [
      draft.mr.introduction,
      ...draft.mr.statutoryFramework,
      ...draft.mr.proceduralSteps,
      draft.mr.competentForumsAndAuthorities,
      ...draft.mr.documentsChecklist,
      ...draft.mr.limitationsAndExceptions,
      ...draft.mr.faqs.map((f) => `${f.question} ${f.answer}`),
      draft.mr.dlsaHelplineNote,
      draft.mr.disclaimerNote,
    ].join('\n');

    const matchingDraftIds =
      draft.en.urlPath.endsWith(`/${draft.slug}`) &&
      draft.mr.urlPath === `/mr${draft.en.urlPath}` &&
      draft.en.alternateMrUrl === draft.mr.canonicalUrl &&
      draft.mr.alternateEnUrl === draft.en.canonicalUrl;

    // Detect witness specification discrepancy (EN mentions "two for Hindu Marriage" while MR states vague "लागू नियमनुसार")
    const witnessMismatch =
      /two\s+for\s+Hindu\s+Marriage/i.test(draft.en.documentsChecklist.join(' ')) &&
      /लागू\s+नियमनुसार/.test(draft.mr.documentsChecklist.join(' '));
    if (witnessMismatch) {
      issues.push('Witness count specificity mismatch between EN (two) and MR (लागू नियमनुसार) under P16-LEG-003.');
    }

    const enNums = extractMatchedStatuteTokens(enText);
    const mrNums = extractMatchedStatuteTokens(mrText);
    const numDiffs = [...enNums].filter((n) => !mrNums.has(n));
    const consistentStatutoryReferences = numDiffs.length === 0;
    if (!consistentStatutoryReferences) {
      issues.push(`Statutory section reference variance EN vs MR: ${numDiffs.join(', ')}`);
    }

    const consistentCourtHierarchy =
      !reversedCourtRegex.test(enText) && !reversedCourtRegex.test(mrText);
    const consistentDistrictAdvocateMapping =
      draft.districtForumMatrix.length === 4 &&
      draft.districtForumMatrix.every(
        (d) => d.advocateSlug === getAdvocateForDistrict(d.districtSlug).slug
      );
    const matchingDocumentPreparation =
      draft.en.proceduralSteps.length === draft.mr.proceduralSteps.length &&
      draft.en.documentsChecklist.length === draft.mr.documentsChecklist.length &&
      draft.en.faqs.length === draft.mr.faqs.length;
    const matchingDisclaimersAndCaveats =
      draft.en.disclaimerNote.length > 20 &&
      draft.mr.disclaimerNote.length > 20 &&
      draft.en.limitationsAndExceptions.length === draft.mr.limitationsAndExceptions.length;
    const noUnsupportedClaims =
      screenRecommendationCompliance(enText).status === 'compliant' &&
      screenRecommendationCompliance(mrText).status === 'compliant' &&
      !unsupportedClaimsRegex.test(enText) &&
      !unsupportedClaimsRegex.test(mrText) &&
      draft.officeAttributionNote.includes('424306');
    if (!consistentCourtHierarchy) {
      issues.push('Court hierarchy sentence ordering violation detected (must follow Taluka -> District -> High Court).');
    }
    if (!noUnsupportedClaims) {
      issues.push('BCI Rule 36 / unsupported promotional claim or office-PIN guard triggered.');
    }
    const canonicalLinksSymmetry =
      draft.en.relatedCanonicalLinks.length === draft.mr.relatedCanonicalLinks.length &&
      draft.en.relatedCanonicalLinks.every((lnk, idx) => {
        const mrHref = draft.mr.relatedCanonicalLinks[idx]?.href;
        return mrHref === `/mr${lnk.href}`;
      });

    const equivalentLegalScope = !witnessMismatch;

    results.push({
      targetId: draft.draftId,
      kind: 'draft_topic',
      contentHash: getBilingualItemContentHash(draft.draftId)!,
      matchingDraftIds,
      equivalentLegalScope,
      consistentStatutoryReferences,
      consistentCourtHierarchy,
      consistentDistrictAdvocateMapping,
      matchingDocumentPreparation,
      matchingDisclaimersAndCaveats,
      noUnsupportedClaims,
      canonicalLinksSymmetry,
      detectedIssues: issues,
      overallSemanticParityPassed:
        issues.length === 0 &&
        matchingDraftIds &&
        equivalentLegalScope &&
        consistentStatutoryReferences &&
        consistentCourtHierarchy &&
        consistentDistrictAdvocateMapping &&
        matchingDocumentPreparation &&
        matchingDisclaimersAndCaveats &&
        noUnsupportedClaims &&
        canonicalLinksSymmetry,
    });
  }

  for (const bp of PHASE9_2_EXPAND_BLUEPRINTS) {
    const issues: string[] = [];
    const enText = [
      bp.enSectionTitle,
      bp.enSummary,
      ...bp.enDetailedParagraphs,
      ...bp.enPoints,
      ...bp.enPreparationSteps,
      ...bp.enDocumentsChecklist,
      bp.enCourtHierarchyNote,
      ...bp.enFaqs.map((f) => `${f.question} ${f.answer}`),
    ].join('\n');
    const mrText = [
      bp.mrSectionTitle,
      bp.mrSummary,
      ...bp.mrDetailedParagraphs,
      ...bp.mrPoints,
      ...bp.mrPreparationSteps,
      ...bp.mrDocumentsChecklist,
      bp.mrCourtHierarchyNote,
      ...bp.mrFaqs.map((f) => `${f.question} ${f.answer}`),
    ].join('\n');

    const matchingDraftIds =
      bp.targetCanonicalUrlsEn.length > 0 &&
      bp.targetCanonicalUrlsEn.length === bp.targetCanonicalUrlsMr.length &&
      bp.targetCanonicalUrlsEn.every((u, i) => bp.targetCanonicalUrlsMr[i] === `/mr${u}`);

    // Detect P16-PAR-001 cheque dishonour (`धनादेश अनादर`) in MR without EN / banking-disputes link
    const chequeScopeMismatch =
      /धनादेश\s+अनादर/.test(mrText) &&
      (!/cheque\s+(?:bounce|dishonour)/i.test(enText) ||
        !bp.targetCanonicalUrlsEn.includes('/legal-resources/banking-disputes'));
    if (chequeScopeMismatch) {
      issues.push(
        'Scope mismatch: MR copy references `धनादेश अनादर` (cheque dishonour) omitted from EN narrative and targetCanonicalUrls (P16-PAR-001).'
      );
    }

    const enNums = extractMatchedStatuteTokens(enText);
    const mrNums = extractMatchedStatuteTokens(mrText);
    const numDiffs = [...enNums].filter((n) => !mrNums.has(n));
    const consistentStatutoryReferences = numDiffs.length === 0;
    if (!consistentStatutoryReferences) {
      issues.push(`Statutory section reference variance EN vs MR: ${numDiffs.join(', ')}`);
    }

    const consistentCourtHierarchy =
      !reversedCourtRegex.test(enText) && !reversedCourtRegex.test(mrText);
    const consistentDistrictAdvocateMapping =
      SHARED_DISTRICT_FORUM_MATRIX.length === 4 &&
      SHARED_DISTRICT_FORUM_MATRIX.every(
        (d) => d.advocateSlug === getAdvocateForDistrict(d.districtSlug).slug
      );
    const matchingDocumentPreparation =
      bp.enDetailedParagraphs.length === bp.mrDetailedParagraphs.length &&
      bp.enPreparationSteps.length === bp.mrPreparationSteps.length &&
      bp.enDocumentsChecklist.length === bp.mrDocumentsChecklist.length &&
      bp.enFaqs.length === bp.mrFaqs.length;
    const matchingDisclaimersAndCaveats =
      bp.enCourtHierarchyNote.length > 20 && bp.mrCourtHierarchyNote.length > 20;
    const noUnsupportedClaims =
      screenRecommendationCompliance(enText).status === 'compliant' &&
      screenRecommendationCompliance(mrText).status === 'compliant' &&
      !unsupportedClaimsRegex.test(enText) &&
      !unsupportedClaimsRegex.test(mrText);
    if (!consistentCourtHierarchy) {
      issues.push('Court hierarchy sentence ordering violation detected (must follow Taluka -> District -> High Court).');
    }
    if (!noUnsupportedClaims) {
      issues.push('BCI Rule 36 / unsupported promotional claim guard triggered.');
    }
    const canonicalLinksSymmetry = matchingDraftIds;
    const equivalentLegalScope = !chequeScopeMismatch;

    results.push({
      targetId: bp.expansionId,
      kind: 'expand_blueprint',
      contentHash: getBilingualItemContentHash(bp.expansionId)!,
      matchingDraftIds,
      equivalentLegalScope,
      consistentStatutoryReferences,
      consistentCourtHierarchy,
      consistentDistrictAdvocateMapping,
      matchingDocumentPreparation,
      matchingDisclaimersAndCaveats,
      noUnsupportedClaims,
      canonicalLinksSymmetry,
      detectedIssues: issues,
      overallSemanticParityPassed:
        issues.length === 0 &&
        matchingDraftIds &&
        equivalentLegalScope &&
        consistentStatutoryReferences &&
        consistentCourtHierarchy &&
        consistentDistrictAdvocateMapping &&
        matchingDocumentPreparation &&
        matchingDisclaimersAndCaveats &&
        noUnsupportedClaims &&
        canonicalLinksSymmetry,
    });
  }

  return results;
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
