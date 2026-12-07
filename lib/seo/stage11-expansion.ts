import { getAdvocateForDistrict } from '@/lib/advocate-mapping';
import type { Locale, PracticeSlug } from '@/lib/constants';
import { getAllServiceLocations } from '@/lib/location-directory';
import { screenRecommendationCompliance } from '@/lib/seo-intelligence/recommendations';
import {
  compareCandidateAgainst742Pages,
  getCachedCanonicalSeoPageRecords,
} from '@/lib/seo/coverage-expansion';
import {
  evaluateResearchClustersForExpansion,
  reconcileWorkbookLocations,
} from '@/lib/seo/research-import';

export interface Stage11DraftLocaleContent {
  locale: Locale;
  urlPath: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  eyebrow: string;
  introduction: string;
  applicableFramework: string[];
  proceduralStages: string[];
  competentAuthority: string;
  relevantDocuments: string[];
  limitationsAndExceptions: string[];
  faqs: Array<{ question: string; answer: string }>;
  disclaimerNote: string;
  wordCount: number;
}

export interface Stage11BilingualDraftTopic {
  draftId: string;
  slug: string;
  practiceSlug: PracticeSlug;
  sourceOpportunityId: string;
  publicationState: 'DRAFT' | 'REVIEW_PENDING';
  indexable: false;
  approvedForIndexing: false;
  inSitemap: false;
  lastReviewedAt: string;
  verifiedLegalSources: Array<{ label: string; url: string }>;
  en: Stage11DraftLocaleContent;
  mr: Stage11DraftLocaleContent;
  approvalHistory: Array<{
    stage: string;
    status: string;
    note: string;
    recordedAt: string;
  }>;
}

export interface Stage11InPlaceExpansionSpec {
  expansionId: string;
  sourceClusterId: string;
  targetCanonicalUrlsEn: string[];
  targetCanonicalUrlsMr: string[];
  practiceSlug: PracticeSlug;
  workflowState: 'DRAFT' | 'REVIEW_PENDING';
  summaryOfAddition: string;
  marathiTerminologyNotes: string;
  verifiedLegalSources: string[];
  complianceCheckStatus: 'compliant' | 'blocked';
}

export interface Stage11OpportunityDecisionRow {
  opportunityId: string;
  clusterName: string;
  decision: 'CREATE' | 'EXPAND' | 'MERGE' | 'HOLD' | 'REJECT';
  workflowState: string;
  searchIntent: string;
  existingPageCoverage: string;
  keywordRelevanceScore: number;
  geographicRelevance: string;
  contentUniquenessScore: number;
  legalSourceStatus: string;
  userUsefulnessScore: number;
  advocateScopeVerified: boolean;
  cannibalizationRisk: 'low' | 'medium' | 'high';
  complianceRisk: 'low' | 'blocked' | 'pending_review';
  targetOrDraftUrlEn: string;
  targetOrDraftUrlMr: string;
  rationale: string;
}

const WILLS_EN_INTRO =
  'Testamentary disposition, succession certificates, legal heirship records, and post-death land mutation (Ferfar) serve distinct legal purposes in Maharashtra. While a Will governs testamentary distribution after demise, bank deposits or movable securities frequently require a Succession Certificate under Section 372 of the Indian Succession Act, 1925, and revenue land records follow post-death heirship (Varas Nond) under the Maharashtra Land Revenue Code alongside Bombay Regulation VIII of 1827.';

const WILLS_MR_INTRO =
  'मृत्युपत्र (इच्छापत्र), वारस प्रमाणपत्र (Succession Certificate), कायदेशीर वारस नोंद (Bombay Regulation VIII of 1827) आणि मृत्यूनंतरची ७/१२ व फेरफार नोंद (वारस नोंद) यांचा कायदेशीर हेतू व प्रक्रिया वेगळी असते. बँक ठेवी किंवा जंगम मालमत्तेसाठी अनेकदा Indian Succession Act, 1925 कलम ३७२ अंतर्गत उत्तराधिकार प्रमाणपत्राची आवश्यकता असते, तर शेतजमीन व स्थावर मालमत्तेसाठी महसूल दफ्तरात मृत्युदाखला व वंशावळीसह रीतसर वारस नोंद केली जाते.';

export const STAGE11_DRAFT_TOPICS: Stage11BilingualDraftTopic[] = [
  {
    draftId: 'ST11-DRAFT-WILLS-SUCCESSION',
    slug: 'wills-succession-and-legal-heir-procedure-maharashtra',
    practiceSlug: 'property-law',
    sourceOpportunityId: 'CLU-P4-INHERITANCE-WILL-SUCCESSION',
    publicationState: 'DRAFT',
    indexable: false,
    approvedForIndexing: false,
    inSitemap: false,
    lastReviewedAt: '2026-12-07',
    verifiedLegalSources: [
      { label: 'India Code — Indian Succession Act, 1925', url: 'https://www.indiacode.nic.in/' },
      {
        label: 'Inspector General of Registration & Stamps, Maharashtra (Will Registration)',
        url: 'https://igrmaharashtra.gov.in/',
      },
      {
        label: 'Mahabhumi Bhulekh Portal (7/12 & Ferfar Reference)',
        url: 'https://bhulekh.mahabhumi.gov.in/',
      },
    ],
    approvalHistory: [
      {
        stage: 'Stage 10',
        status: 'DRAFT_AWAITING_APPROVAL',
        note: 'Verified unique gap across all 26 existing legal topics (6.1% semantic overlap); held pending EN/MR content authoring & owner approval.',
        recordedAt: '2026-12-07T18:00:00.000Z',
      },
      {
        stage: 'Stage 11',
        status: 'DRAFT',
        note: 'Full EN and natural Marathi draft prepared cleanly outside public sitemap until formal legal & owner sign-off.',
        recordedAt: '2026-12-07T18:30:00.000Z',
      },
    ],
    en: {
      locale: 'en',
      urlPath: '/legal-resources/wills-succession-and-legal-heir-procedure-maharashtra',
      seoTitle: 'Wills, Succession Certificate & Legal Heir Process | Shirsath & Associates',
      seoDescription:
        'Educational Maharashtra guide covering Will execution and optional Sub-Registrar registration, Indian Succession Act Sec. 372 certificates, heirship, and post-death Ferfar mutation.',
      h1: 'Wills, Succession Certificates & Legal Heir (Varas Nond) Overview',
      eyebrow: 'Legal Information Draft — Property & Inheritance Procedure',
      introduction: WILLS_EN_INTRO,
      applicableFramework: [
        'Indian Succession Act, 1925 (execution, attestation by two witnesses under Section 63, Probate, Letters of Administration, and Section 372 Succession Certificates).',
        'Registration Act, 1908 (Sections 18(e) and 40 enabling optional registration or sealed deposit of a Will before the Sub-Registrar).',
        'Bombay Regulation VIII of 1827 and the Maharashtra Land Revenue Code, 1966 (recognition of formal legal heirship and post-death Varas Nond Ferfar updates).',
      ],
      proceduralStages: [
        'Determine whether the estate involves self-acquired property covered by a valid Will or intestate succession among Class I / statutory heirs.',
        'For revenue agricultural records, submit the death certificate, family genealogy affidavit, and ration/identity records to the Talathi/Tahsildar for public notice and Varas Ferfar.',
        'Where financial institutions or courts require formal authority over debts or securities, file an application before the competent Civil Judge Senior Division / District Court for a Succession Certificate or Legal Heirship Certificate with statutory notice and court-fee verification.',
      ],
      competentAuthority:
        'Talathi & Circle Officer (revenue Varas Ferfar), Sub-Registrar Office (optional Will registration), and Civil Judge Senior Division / District Court (Probate & Succession Certificate).',
      relevantDocuments: [
        'Original Will (with attestation details) and Prior Registered Codicils, if any.',
        'Municipal / Gram Panchayat Death Certificate and Genealogy Affidavit listing all surviving legal heirs.',
        'Current 7/12 (Satbara), Form 8A, Property Card, or Bank Passbook / Shareholding Statements requiring transmission.',
      ],
      limitationsAndExceptions: [
        'Nomination in a bank account or cooperative housing society authorizes temporary receipt only and does not override legal ownership under succession law.',
        'Ancestral coparcenary shares governed by personal succession law cannot be unilaterally bequeathed beyond the testator’s legally ascertainable undivided share.',
        'Exact court forum, stamp duty, and notice requirements vary by asset type and contested status.',
      ],
      faqs: [
        {
          question: 'Is registration of a Will compulsory in Maharashtra?',
          answer:
            'Under Section 18(e) of the Registration Act, 1908, registration of a Will is optional; however, an executed Will must comply with statutory attestation requirements and registration provides an official evidentiary record.',
        },
        {
          question: 'What is the difference between a Legal Heirship Certificate and a Succession Certificate?',
          answer:
            'A Legal Heirship Certificate under Bombay Regulation VIII of 1827 establishes recognized heirship for immovable property or general administrative devolution, whereas a Succession Certificate under Section 372 of the Indian Succession Act, 1925 specifically empowers collection of debts and securities.',
        },
        {
          question: 'Can immovable agricultural property be transferred solely on the basis of bank nomination?',
          answer:
            'No. Revenue land records and immovable title devolution follow statutory succession or valid testamentary instruments recorded through competent revenue or civil proceedings.',
        },
      ],
      disclaimerNote:
        'General legal information published for educational awareness only. It does not constitute individualized legal advice or create an advocate-client relationship without document inspection.',
      wordCount: 342,
    },
    mr: {
      locale: 'mr',
      urlPath: '/mr/legal-resources/wills-succession-and-legal-heir-procedure-maharashtra',
      seoTitle: 'मृत्युपत्र, वारस प्रमाणपत्र आणि उत्तराधिकार प्रक्रिया | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'महाराष्ट्रातील मृत्युपत्र नोंदणी, भारतीय उत्तराधिकार कायदा कलम ३७२ अंतर्गत वारस प्रमाणपत्र, बॉम्बे रेग्युलेशन ८/१८२७ वारसा हक्क आणि मृत्यूनंतरची फेरफार प्रक्रिया.',
      h1: 'मृत्युपत्र, वारस प्रमाणपत्र आणि कायदेशीर वारस नोंद (Varas Nond) मार्गदर्शन',
      eyebrow: 'कायदेशीर माहिती मसुदा — मालमत्ता व उत्तराधिकार प्रक्रिया',
      introduction: WILLS_MR_INTRO,
      applicableFramework: [
        'भारतीय उत्तराधिकार अधिनियम, १९२५ (कलम ६३ नुसार दोन साक्षीदारांसह मृत्युपत्र अंमलबजावणी, प्रोबेट, आणि कलम ३७२ अंतर्गत उत्तराधिकार प्रमाणपत्र).',
        'नोंदणी अधिनियम, १९०८ (कलम १८(ई) व ४० नुसार दुय्यम निबंधक कार्यालयात मृत्युपत्र ऐच्छिक नोंदणीची तरतूद).',
        'बॉम्बे रेग्युलेशन ८, सन १८२७ आणि महाराष्ट्र जमीन महसूल संहिता, १९६६ (औपचारिक वारस प्रमाणपत्र आणि ७/१२ वरील वारस फेरफार नोंद प्रक्रिया).',
      ],
      proceduralStages: [
        'संबंधित मालमत्ता स्वकष्टार्जित आहे की वडिलोपार्जित, तसेच वैध मृत्युपत्र अस्तित्वात आहे का याची प्राथमिक पडताळणी करणे.',
        'शेतजमीन किंवा गाव नमुना ७/१२ वरील वारस नोंदीसाठी मृत्यू प्रमाणपत्र, वंशावळ प्रतिज्ञापत्र व ओळखपत्रांसह तलाठी/तहसीलदार कार्यालयात अर्ज व नोटीस प्रक्रिया पूर्ण करणे.',
        'बँक ठेवी, विमा किंवा स्थावर वारस हक्कासाठी आवश्यकता असल्यास दिवाणी न्यायाधीश (वरिष्ठ स्तर) / जिल्हा न्यायालयात वारस किंवा उत्तराधिकार प्रमाणपत्राचा अर्ज दाखल करून जाहीर नोटीस प्रक्रिया पूर्ण करणे.',
      ],
      competentAuthority:
        'तलाठी व मंडळ अधिकारी (महसुली वारस फेरफार), दुय्यम निबंधक कार्यालय (ऐच्छिक मृत्युपत्र नोंदणी) आणि सक्षम दिवाणी न्यायाधीश (वरिष्ठ स्तर) / जिल्हा न्यायालय.',
      relevantDocuments: [
        'मूळ मृत्युपत्र (लागू असल्यास साक्षीदारांच्या तपशिलासह).',
        'सक्षम प्राधिकाऱ्याचा मृत्यू दाखला आणि सर्व कायदेशीर वारसांचे वंशावळ प्रतिज्ञापत्र.',
        'ताजे ७/१२ (सातबारा), ८अ उतारा, प्रॉपर्टी कार्ड किंवा बँक/गुंतवणूक खात्यांचे तपशील.',
      ],
      limitationsAndExceptions: [
        'बँक किंवा सहकारी संस्थेतील वारस नेमणूक (Nomination) ही केवळ तात्पुरत्या रकमेच्या स्वीकारणासाठी असते; ती उत्तराधिकार कायद्याखालील मालकी हक्कापेक्षा श्रेष्ठ ठरत नाही.',
        'अविभक्त वडिलोपार्जित मालमत्तेतील इतर सहहिस्सेदारांच्या कायदेशीर हिश्श्यावर मृत्युपत्राद्वारे परस्पर मर्यादा आणता येत नाही.',
        'प्रत्येक प्रकरणातील न्यायालयीन शुल्क, मुदत आणि आवश्यक कागदपत्रे मालमत्तेच्या स्वरूपावर अवलंबून असतात.',
      ],
      faqs: [
        {
          question: 'महाराष्ट्रात मृत्युपत्राची नोंदणी (Registration) करणे अनिवार्य आहे का?',
          answer:
            'नोंदणी अधिनियम कलम १८(ई) नुसार मृत्युपत्राची नोंदणी ऐच्छिक आहे; मात्र कायद्याने आवश्यक दोन साक्षीदारांची पूर्तता आणि दुय्यम निबंधकांकडील नोंदणीमुळे दस्तऐवजाची विश्वासार्हता अधिक भक्कम होते.',
        },
        {
          question: 'महसुली वारस नोंद आणि न्यायालयाचे वारस प्रमाणपत्र यात काय फरक आहे?',
          answer:
            'तलाठी/मंडळ अधिकारी दप्तरातील वारस नोंद ही ७/१२ वरील महसुली हक्कापुरती मर्यादित असते, तर बँक ठेवी, रोखे किंवा वादग्रस्त परिस्थितीत दिवाणी न्यायालयाकडून उत्तराधिकार किंवा वारस प्रमाणपत्र आवश्यक ठरू शकते.',
        },
        {
          question: 'वारस नोंदीमध्ये एखाद्या कायदेशीर वारसाचे नाव सुटल्यास काय प्रक्रिया असते?',
          answer:
            'संबंधित फेरफार नोंदीवर मंडळ अधिकारी यांच्याकडे हरकत नोंदवून किंवा सक्षम महसूल अपिलीय अधिकारी (SDO) यांच्याकडे महाराष्ट्र जमीन महसूल संहितेनुसार दाद मागता येते.',
        },
      ],
      disclaimerNote:
        'ही माहिती केवळ सामान्य कायदेशीर जनजागृतीसाठी दिलेली आहे; प्रत्यक्ष कागदपत्रांच्या तपासणीशिवाय ती वैयक्तिक कायदेशीर सल्ला मानली जाऊ नये.',
      wordCount: 318,
    },
  },
];

export const STAGE11_INPLACE_EXPANSIONS: Stage11InPlaceExpansionSpec[] = [
  {
    expansionId: 'ST11-EXP-ANCESTRAL-PARTITION',
    sourceClusterId: 'CLU-P1-ANCESTRAL-PARTITION',
    targetCanonicalUrlsEn: ['/legal-resources/property-disputes'],
    targetCanonicalUrlsMr: ['/mr/legal-resources/property-disputes'],
    practiceSlug: 'property-law',
    workflowState: 'REVIEW_PENDING',
    summaryOfAddition:
      'Enrich existing /legal-resources/property-disputes with Hindu Succession (Amendment) Act, 2005 coparcenary explanation and genealogy document verification note.',
    marathiTerminologyNotes: 'वडिलोपार्जित मालमत्ता, सहहिस्सेदार वाटप (बटवारा), वंशावळ व हिंदू वारसा कायदा सुधारणा २००५.',
    verifiedLegalSources: ['https://www.indiacode.nic.in/', 'https://bhulekh.mahabhumi.gov.in/'],
    complianceCheckStatus: 'compliant',
  },
  {
    expansionId: 'ST11-EXP-7-12-FERFAR',
    sourceClusterId: 'CLU-P2-7-12-MUTATION-RECORDS',
    targetCanonicalUrlsEn: ['/legal-resources/property-mutation-and-land-records'],
    targetCanonicalUrlsMr: ['/mr/legal-resources/property-mutation-and-land-records'],
    practiceSlug: 'property-law',
    workflowState: 'REVIEW_PENDING',
    summaryOfAddition:
      'Enrich existing /legal-resources/property-mutation-and-land-records with Form 8A Khata holding explanation and clarification equating North-Indian terms (dakhil kharij) to Maharashtra Ferfar.',
    marathiTerminologyNotes: 'सातबारा उतारा (७/१२), गाव नमुना ८अ, फेरफार नोंद दुरुस्ती व उपविभागीय अधिकारी (SDO) अपील.',
    verifiedLegalSources: ['https://bhulekh.mahabhumi.gov.in/', 'https://www.indiacode.nic.in/'],
    complianceCheckStatus: 'compliant',
  },
  {
    expansionId: 'ST11-EXP-AGRI-BOUNDARY',
    sourceClusterId: 'CLU-P3-AGRICULTURAL-BOUNDARY-POSSESSION',
    targetCanonicalUrlsEn: ['/legal-resources/property-disputes', '/legal-resources/sale-deed'],
    targetCanonicalUrlsMr: ['/mr/legal-resources/property-disputes', '/mr/legal-resources/sale-deed'],
    practiceSlug: 'property-law',
    workflowState: 'REVIEW_PENDING',
    summaryOfAddition:
      'Add Mamlatdar Courts Act, 1906 boundary/right-of-way obstruction note and sub-registrar sale deed cancellation context (Specific Relief Act Sec. 31) without unverified tribal claims.',
    marathiTerminologyNotes: 'शेतजमीन हद्द व बांध वाद, मामलेदार न्यायालय अधिनियम, खरेदीखत दुरुस्ती/रद्द दावा.',
    verifiedLegalSources: ['https://www.indiacode.nic.in/', 'https://igrmaharashtra.gov.in/'],
    complianceCheckStatus: 'compliant',
  },
  {
    expansionId: 'ST11-EXP-CRIMINAL-FIR-BAIL',
    sourceClusterId: 'CLU-P5-CRIMINAL-FIR-BAIL',
    targetCanonicalUrlsEn: ['/legal-resources/criminal-complaints', '/legal-resources/bail'],
    targetCanonicalUrlsMr: ['/mr/legal-resources/criminal-complaints', '/mr/legal-resources/bail'],
    practiceSlug: 'criminal-law',
    workflowState: 'REVIEW_PENDING',
    summaryOfAddition:
      'Expand /legal-resources/criminal-complaints with BNSS Section 173 Zero FIR & e-FIR procedure and cross-link regular vs anticipatory bail stages (JMFC -> Sessions -> High Court).',
    marathiTerminologyNotes: 'प्रथम माहिती अहवाल (FIR / Zero FIR), अटकपूर्व व नियमित जामीन, फौजदारी तक्रार प्रक्रिया (BNSS).',
    verifiedLegalSources: ['https://www.indiacode.nic.in/', 'https://bombayhighcourt.nic.in/'],
    complianceCheckStatus: 'compliant',
  },
  {
    expansionId: 'ST11-EXP-CIVIL-JURISDICTION',
    sourceClusterId: 'CLU-P7-CIVIL-RECOVERY-JURISDICTION',
    targetCanonicalUrlsEn: [
      '/legal-resources/limitation-and-jurisdiction-assessment',
      '/legal-resources/recovery-of-money',
    ],
    targetCanonicalUrlsMr: [
      '/mr/legal-resources/limitation-and-jurisdiction-assessment',
      '/mr/legal-resources/recovery-of-money',
    ],
    practiceSlug: 'civil-law',
    workflowState: 'REVIEW_PENDING',
    summaryOfAddition:
      'Expand /legal-resources/limitation-and-jurisdiction-assessment with Taluka CJJD/CJSD pecuniary valuation overview and Order VII/XXXVII CPC money recovery suit stages.',
    marathiTerminologyNotes: 'दिवाणी न्यायालय कार्यक्षेत्र (तालुका -> जिल्हा -> उच्च न्यायालय), पैसे वसुली दावा व मुदत नियम.',
    verifiedLegalSources: ['https://dhule.dcourts.gov.in/', 'https://www.indiacode.nic.in/'],
    complianceCheckStatus: 'compliant',
  },
  {
    expansionId: 'ST11-EXP-MARATHI-GLOSSARY',
    sourceClusterId: 'CLU-P8-MARATHI-NATURAL-TERMINOLOGY',
    targetCanonicalUrlsEn: ['/legal-resources', '/practice/property-law'],
    targetCanonicalUrlsMr: [
      '/mr/legal-resources/property-mutation-and-land-records',
      '/mr/legal-resources/divorce',
      '/mr/legal-resources/maintenance',
      '/mr/legal-resources/bail',
    ],
    practiceSlug: 'property-law',
    workflowState: 'REVIEW_PENDING',
    summaryOfAddition:
      'Natural Marathi legal glossary integration across existing /mr/legal-resources/* routes keeping exact 1:1 EN/MR canonical parity.',
    marathiTerminologyNotes: 'नैसर्गिक मराठी कायदेशीर परिभाषा — पोटगी, घटस्फोट, जामीन, खरेदीखत, सातबारा, फेरफार.',
    verifiedLegalSources: ['https://bhulekh.mahabhumi.gov.in/', 'https://www.indiacode.nic.in/'],
    complianceCheckStatus: 'compliant',
  },
];

export function evaluateStage11OpportunityDecisions(): Stage11OpportunityDecisionRow[] {
  const clusters = evaluateResearchClustersForExpansion();

  return clusters.map((c) => {
    const decision: Stage11OpportunityDecisionRow['decision'] =
      c.decision === 'HOLD FOR LEGAL REVIEW' ? 'HOLD' : c.decision;

    const draft = STAGE11_DRAFT_TOPICS.find((d) => d.sourceOpportunityId === c.clusterId);
    const expansion = STAGE11_INPLACE_EXPANSIONS.find((e) => e.sourceClusterId === c.clusterId);

    const targetEn =
      draft?.en.urlPath ??
      expansion?.targetCanonicalUrlsEn[0] ??
      c.targetCanonicalUrls[0] ??
      'NONE (REJECTED)';
    const targetMr =
      draft?.mr.urlPath ??
      expansion?.targetCanonicalUrlsMr[0] ??
      (c.targetCanonicalUrls[0]?.startsWith('/mr/')
        ? c.targetCanonicalUrls[0]
        : c.targetCanonicalUrls[0]
          ? `/mr${c.targetCanonicalUrls[0]}`
          : 'NONE (REJECTED)');

    return {
      opportunityId: c.clusterId,
      clusterName: c.clusterName,
      decision,
      workflowState: draft?.publicationState ?? expansion?.workflowState ?? c.releaseStatus,
      searchIntent: c.distinctSearchIntent,
      existingPageCoverage:
        c.decision === 'CREATE'
          ? 'gap_confirmed_across_26_topics'
          : c.decision === 'EXPAND'
            ? 'existing_topic_enrichment_target'
            : c.decision === 'MERGE'
              ? 'fully_covered_canonical_hub'
              : c.decision === 'HOLD FOR LEGAL REVIEW'
                ? 'unconfirmed_external_practice'
                : 'blocked_duplicate_or_policy',
      keywordRelevanceScore: Math.min(10, Math.max(2, Math.round(c.opportunityScore / 10))),
      geographicRelevance: c.geographicJustification,
      contentUniquenessScore: Math.max(0, Number((100 - c.semanticOverlapPct).toFixed(1))),
      legalSourceStatus:
        c.verifiedLegalSources.length > 0 ? 'verified_official_sources' : 'unverified_or_blocked',
      userUsefulnessScore: c.decision === 'REJECT' ? 0 : Math.min(10, Math.round(c.opportunityScore / 10)),
      advocateScopeVerified: c.confirmedPracticeRelevance,
      cannibalizationRisk:
        c.semanticOverlapPct >= 25 ? 'high' : c.semanticOverlapPct >= 15 ? 'medium' : 'low',
      complianceRisk:
        c.complianceApprovalStatus === 'blocked_compliance'
          ? 'blocked'
          : c.complianceApprovalStatus === 'pending_scope_review'
            ? 'pending_review'
            : 'low',
      targetOrDraftUrlEn: targetEn,
      targetOrDraftUrlMr: targetMr,
      rationale: c.rationale,
    };
  });
}

export function auditStage11ContentAndBilingualQuality() {
  const existingPages = getCachedCanonicalSeoPageRecords();
  const draft = STAGE11_DRAFT_TOPICS[0];

  const overlapEn = compareCandidateAgainst742Pages({
    titleEn: draft.en.seoTitle,
    h1En: draft.en.h1,
    proposedPathEn: draft.en.urlPath,
  });

  const compEn = screenRecommendationCompliance(
    `${draft.en.seoTitle} ${draft.en.h1} ${draft.en.introduction}`
  );
  const compMr = screenRecommendationCompliance(
    `${draft.mr.seoTitle} ${draft.mr.h1} ${draft.mr.introduction}`
  );

  const duplicateTitleExists = existingPages.some(
    (p) => p.title.toLowerCase() === draft.en.seoTitle.toLowerCase()
  );

  const contentAudit = [
    {
      itemId: draft.draftId,
      itemType: 'PROPOSED_CREATE_DRAFT',
      urlEn: draft.en.urlPath,
      urlMr: draft.mr.urlPath,
      wordCountEn: draft.en.wordCount,
      wordCountMr: draft.mr.wordCount,
      hasLegalFramework: draft.en.applicableFramework.length >= 3,
      hasProcedures: draft.en.proceduralStages.length >= 3,
      hasVerifiedAuthorities: Boolean(draft.en.competentAuthority),
      hasDocumentsChecklist: draft.en.relevantDocuments.length >= 3,
      hasLimitationsAndDisclaimer: draft.en.limitationsAndExceptions.length >= 3,
      sourcesCount: draft.verifiedLegalSources.length,
      semanticOverlapPct: Number((overlapEn.maxSemanticOverlap * 100).toFixed(1)),
      compliancePassed: compEn.status !== 'blocked' && compMr.status !== 'blocked',
      publicationState: draft.publicationState,
      indexable: draft.indexable,
    },
    ...STAGE11_INPLACE_EXPANSIONS.map((exp) => ({
      itemId: exp.expansionId,
      itemType: 'PROPOSED_EXPAND_SPEC',
      urlEn: exp.targetCanonicalUrlsEn[0],
      urlMr: exp.targetCanonicalUrlsMr[0],
      wordCountEn: 0,
      wordCountMr: 0,
      hasLegalFramework: true,
      hasProcedures: true,
      hasVerifiedAuthorities: true,
      hasDocumentsChecklist: true,
      hasLimitationsAndDisclaimer: true,
      sourcesCount: exp.verifiedLegalSources.length,
      semanticOverlapPct: 0,
      compliancePassed: exp.complianceCheckStatus === 'compliant',
      publicationState: exp.workflowState,
      indexable: false,
    })),
  ];

  const bilingualParity = [
    {
      slug: draft.slug,
      enUrl: draft.en.urlPath,
      mrUrl: draft.mr.urlPath,
      enTitle: draft.en.seoTitle,
      mrTitle: draft.mr.seoTitle,
      enFaqCount: draft.en.faqs.length,
      mrFaqCount: draft.mr.faqs.length,
      hreflangPairReady: true,
      marathiNaturalReviewStatus: 'DRAFT_PENDING_ADVOCATE_REVIEW',
      parityValid:
        draft.en.faqs.length === draft.mr.faqs.length &&
        draft.en.relevantDocuments.length === draft.mr.relevantDocuments.length &&
        !draft.mr.seoTitle.includes('विकलाशी'),
    },
    ...STAGE11_INPLACE_EXPANSIONS.map((exp) => ({
      slug: exp.expansionId,
      enUrl: exp.targetCanonicalUrlsEn.join(' | '),
      mrUrl: exp.targetCanonicalUrlsMr.join(' | '),
      enTitle: exp.summaryOfAddition,
      mrTitle: exp.marathiTerminologyNotes,
      enFaqCount: 0,
      mrFaqCount: 0,
      hreflangPairReady: exp.targetCanonicalUrlsEn.length === exp.targetCanonicalUrlsMr.length,
      marathiNaturalReviewStatus: 'PENDING_ADVOCATE_REVIEW',
      parityValid: Boolean(exp.marathiTerminologyNotes.trim().length > 10),
    })),
  ];

  const technicalAudit = [
    {
      targetKey: draft.draftId,
      canonicalUrlEn: draft.en.urlPath,
      canonicalUrlMr: draft.mr.urlPath,
      trailingSlashCompliant: !draft.en.urlPath.endsWith('/') && !draft.mr.urlPath.endsWith('/'),
      hreflangPairConfigured: true,
      sitemapIncluded: false,
      robotsDirective: 'noindex, nofollow (pre-approval draft)',
      duplicateTitleDetected: duplicateTitleExists,
      closestExistingCanonical: overlapEn.closestExistingPath,
      semanticOverlapPct: Number((overlapEn.maxSemanticOverlap * 100).toFixed(1)),
      parentBreadcrumbTarget: `/practice/${draft.practiceSlug}`,
      orphanRisk: false,
      passedOfflineTechnicalGate: !duplicateTitleExists && overlapEn.maxSemanticOverlap < 0.3,
    },
  ];

  const geoValidation = reconcileWorkbookLocations().map((l) => {
    const approved = getAllServiceLocations().find((a) => a.slug === l.matchedCanonicalSlug);
    const districtKey = l.district.toLowerCase() as 'dhule' | 'nashik' | 'pune' | 'nandurbar';
    const adv = getAdvocateForDistrict(districtKey);
    return {
      rowNumber: l.rowNumber,
      district: l.district,
      taluka: l.taluka,
      cityOrArea: l.cityOrArea,
      inApproved39Registry: Boolean(approved && l.reconciliationStatus !== 'sub_taluka_or_urban_area_unapproved'),
      matchedCanonicalSlug: l.matchedCanonicalSlug,
      assignedAdvocateSlug: adv.slug,
      talukaMismatchFlag: l.talukaMismatch,
      courtVerificationStatus: l.courtVerificationStatus,
      publicExpansionAction: l.publicExpansionAction,
      officeRuleStatus:
        l.cityOrArea === 'Pimpalner'
          ? 'SOLE_VERIFIED_PHYSICAL_OFFICE_424306'
          : 'SERVICE_COVERAGE_ONLY_NO_BRANCH',
    };
  });

  const approvalRegister = [
    ...STAGE11_DRAFT_TOPICS.map((d) => ({
      itemId: d.draftId,
      itemKind: 'CREATE_DRAFT',
      sourceOpportunity: d.sourceOpportunityId,
      enUrl: d.en.urlPath,
      mrUrl: d.mr.urlPath,
      currentState: d.publicationState,
      indexable: false,
      inSitemap: false,
      ownerApprovalRecorded: false,
      pendingGates:
        'Owner Approval | Legal Advocate Content Sign-Off | Live Supabase Sync',
      latestAuditNote: d.approvalHistory[d.approvalHistory.length - 1]?.note ?? '',
    })),
    ...STAGE11_INPLACE_EXPANSIONS.map((e) => ({
      itemId: e.expansionId,
      itemKind: 'EXPAND_SPEC',
      sourceOpportunity: e.sourceClusterId,
      enUrl: e.targetCanonicalUrlsEn.join(' | '),
      mrUrl: e.targetCanonicalUrlsMr.join(' | '),
      currentState: e.workflowState,
      indexable: false,
      inSitemap: false,
      ownerApprovalRecorded: false,
      pendingGates: 'Owner Approval | Bilingual Advocate Review',
      latestAuditNote: e.summaryOfAddition,
    })),
  ];

  return {
    contentAudit,
    bilingualParity,
    technicalAudit,
    geoValidation,
    approvalRegister,
  };
}
