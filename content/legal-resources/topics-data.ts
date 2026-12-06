import type { Locale, PracticeSlug } from '@/lib/constants';
import type { IndexationState } from '@/lib/indexation-validator';
import type { DistrictSlug } from '@/lib/location-directory';

export interface LegalTopicFaqItem {
  question: string;
  answer: string;
}

export interface LegalTopicLocalizedContent {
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
}

export interface LegalTopicDefinition {
  slug: string;
  practiceSlug: PracticeSlug;
  indexabilityStatus: IndexationState;
  editorialStatus: 'published' | 'approved' | 'pending_review' | 'draft';
  verified: boolean;
  approvedForPublication: boolean;
  approvedForIndexing: boolean;
  featuredLocationSlugs: string[];
  relatedTopicSlugs: string[];
  en: LegalTopicLocalizedContent;
  mr: LegalTopicLocalizedContent;
}

export interface WithheldTopicCandidate {
  slug: string;
  practiceSlug: PracticeSlug;
  indexabilityStatus: 'WITHHELD';
  mergedIntoTopicSlug: string;
  reason: string;
}

export interface TopicLocationSeed {
  topicSlug: string;
  locationSlug: string;
  districtSlug: DistrictSlug;
  indexabilityStatus: IndexationState;
  verified: boolean;
  approvedForPublication: boolean;
  approvedForIndexing: boolean;
  en: {
    seoTitle: string;
    seoDescription: string;
    h1: string;
    subtitle: string;
    localFocusParagraph: string;
    localForumConsiderations: string[];
    documentsLocalNote: string;
    faqQuestion: string;
    faqAnswer: string;
  };
  mr: {
    seoTitle: string;
    seoDescription: string;
    h1: string;
    subtitle: string;
    localFocusParagraph: string;
    localForumConsiderations: string[];
    documentsLocalNote: string;
    faqQuestion: string;
    faqAnswer: string;
  };
}

export const LEGAL_RESOURCES_UI: Record<
  Locale,
  {
    hubEyebrow: string;
    hubTitle: string;
    hubLead: string;
    hubSeoTitle: string;
    hubSeoDescription: string;
    hubComplianceNote: string;
    hubSectionTopicsHeading: string;
    hubSectionSelectiveHeading: string;
    hubSectionSelectiveLead: string;
    hubLinkLabel: string;
    meaningHeading: string;
    situationsHeading: string;
    documentsHeading: string;
    processHeading: string;
    whenAdviceHeading: string;
    faqsHeading: string;
    relatedPracticeHeading: string;
    relatedLocationsHeading: string;
    serviceLocationLinksHeading: string;
    responsibleAdvocatesHeading: string;
    relatedTopicsHeading: string;
    selectiveGuidesHeading: string;
    disclaimerNote: string;
    statutoryReviewLabel: string;
    statutoryReviewStatus: string;
    contactEnquiryLabel: string;
    backToHubLabel: string;
  }
> = {
  en: {
    hubEyebrow: 'Legal Information & Reference',
    hubTitle: 'Legal Resources & Practice Guides',
    hubLead:
      'Structured legal reference notes organized by practice area and Maharashtra location coverage to clarify general statutory procedures, document readiness, and applicable counsel assignment.',
    hubSeoTitle: 'Legal Resources & Guides | Shirsath & Associates',
    hubSeoDescription:
      'Factual legal reference guides across Civil, Criminal, Family, Property, Legal Drafting, and Banking domains in Maharashtra by Shirsath & Associates.',
    hubComplianceNote:
      'Notice: Articles in this reference directory explain general legal procedures and document considerations only. They do not constitute legal advice, advertisement, or solicitation.',
    hubSectionTopicsHeading: 'Reference Guides by Practice Domain',
    hubSectionSelectiveHeading: 'Location-Specific Legal Topic Guides',
    hubSectionSelectiveLead:
      'Selected topic and location guides combining procedural information with verified district and advocate coverage across Dhule, Nandurbar, Nashik, and Pune.',
    hubLinkLabel: 'Explore Legal Resources',
    meaningHeading: 'What This Legal Topic Generally Involves',
    situationsHeading: 'Common Legal Situations Covered',
    documentsHeading: 'Relevant Documents & Record Considerations',
    processHeading: 'General Procedural Flow & Considerations',
    whenAdviceHeading: 'When Formal Legal Examination Is Relevant',
    faqsHeading: 'Frequently Asked Questions',
    relatedPracticeHeading: 'Primary Practice Area',
    relatedLocationsHeading: 'Connected Locations & Courts',
    serviceLocationLinksHeading: 'Service & Location Pages',
    responsibleAdvocatesHeading: 'Assigned District Counsel',
    relatedTopicsHeading: 'Related Legal Topics',
    selectiveGuidesHeading: 'Available City-Specific Guides for This Topic',
    disclaimerNote:
      'Informational note: Reading this page or submitting an initial enquiry via WhatsApp/telephone (+91 7887512383) or written form does not create an advocate-client relationship.',
    statutoryReviewLabel: 'Statutory Currency & Editorial Review',
    statutoryReviewStatus:
      'General Statutory Reference (BNS / BNSS / BSA & Maharashtra Statutes) · Editorial Review: December 2026',
    contactEnquiryLabel: 'Request Procedural Consultation',
    backToHubLabel: 'All Legal Resources',
  },
  mr: {
    hubEyebrow: 'कायदेशीर माहिती व संदर्भ केंद्र',
    hubTitle: 'विधी माहिती व मार्गदर्शन संदर्भ',
    hubLead:
      'महाराष्ट्रातील विविध सेवा क्षेत्रांनुसार दिवाणी, फौजदारी, कौटुंबिक, मालमत्ता, दस्तऐवज लेखन व बँकिंग प्रक्रियांबाबत सामान्य कायदेशीर माहिती व कागदपत्र संदर्भांची सुसंगत मांडणी.',
    hubSeoTitle: 'विधी माहिती व मार्गदर्शन | शिरसाठ अँड असोसिएट्स',
    hubSeoDescription:
      'धुळे, नंदुरबार, नाशिक व पुणे कार्यक्षेत्रांसाठी दिवाणी, फौजदारी, कौटुंबिक, मालमत्ता, दस्तऐवज लेखन व बँकिंग कायद्यावरील वस्तुनिष्ठ माहिती.',
    hubComplianceNote:
      'सूचना: या विभागातील मजकूर केवळ सामान्य कायदेशीर माहिती व प्रक्रियेच्या परिचयासाठी आहे; हा वैयक्तिक कायदेशीर सल्ला किंवा जाहिरात नाही.',
    hubSectionTopicsHeading: 'कार्यक्षेत्रानुसार प्रमुख विधी विषय',
    hubSectionSelectiveHeading: 'शहर व जिल्हा संदर्भित विशेष विधी मार्गदर्शक',
    hubSectionSelectiveLead:
      'धुळे, नंदुरबार, नाशिक आणि पुणे कार्यक्षेत्रातील निवडक विषयांसाठी स्थानिक न्यायालयीन संदर्भ आणि नियुक्त अधिवक्ता समन्वयासह सविस्तर माहिती.',
    hubLinkLabel: 'विधी माहिती केंद्र पहा',
    meaningHeading: 'या कायदेशीर विषयाचा सामान्य अर्थ व स्वरूप',
    situationsHeading: 'प्रामुख्याने उद्भवणारी प्रकरणे',
    documentsHeading: 'तपासणीसाठी उपयुक्त कागदपत्रे व नोंदी',
    processHeading: 'सामान्य न्यायालयीन व वैधानिक प्रक्रिया',
    whenAdviceHeading: 'औपचारिक कायदेशीर सल्ला केव्हा आवश्यक ठरतो',
    faqsHeading: 'नेहमी विचारले जाणारे प्रश्न',
    relatedPracticeHeading: 'संबंधित मुख्य विभाग',
    relatedLocationsHeading: 'संबंधित शहरे व जिल्हे',
    serviceLocationLinksHeading: 'ठिकाणनिहाय सेवा पृष्ठे',
    responsibleAdvocatesHeading: 'नियुक्त जिल्हा अधिवक्ता',
    relatedTopicsHeading: 'संबंधित इतर विधी विषय',
    selectiveGuidesHeading: 'या विषयावरील शहरनिहाय विशेष मार्गदर्शक',
    disclaimerNote:
      'सूचना: येथील माहिती केवळ सामान्य परिचयासाठी आहे; +91 7887512383 किंवा संपर्क अर्जाद्वारे चौकशी केल्याने वकील-पक्षकार संबंध निर्माण होत नाही.',
    statutoryReviewLabel: 'वैधानिक अद्ययावत स्थिती व परीक्षण',
    statutoryReviewStatus:
      'सामान्य वैधानिक संदर्भ (BNS / BNSS / BSA व महाराष्ट्र अधिनियम) · संपादकीय पडताळणी: डिसेंबर २०२६',
    contactEnquiryLabel: 'सल्लामसलत चौकशी करा',
    backToHubLabel: 'सर्व विधी संदर्भ पहा',
  },
};

export const WITHHELD_TOPIC_CANDIDATES: readonly WithheldTopicCandidate[] = [
  {
    slug: 'contract-disputes',
    practiceSlug: 'civil-law',
    indexabilityStatus: 'WITHHELD',
    mergedIntoTopicSlug: 'civil-disputes',
    reason: 'overlapping_scope_consolidated_under_civil_disputes_and_agreements',
  },
  {
    slug: 'declaration-suits',
    practiceSlug: 'civil-law',
    indexabilityStatus: 'WITHHELD',
    mergedIntoTopicSlug: 'civil-disputes',
    reason: 'overlapping_scope_covered_in_civil_disputes_and_property_disputes',
  },
  {
    slug: 'criminal-proceedings',
    practiceSlug: 'criminal-law',
    indexabilityStatus: 'WITHHELD',
    mergedIntoTopicSlug: 'bail',
    reason: 'broad_summary_consolidated_across_bail_anticipatory_bail_and_complaints',
  },
  {
    slug: 'mutual-consent-divorce',
    practiceSlug: 'family-law',
    indexabilityStatus: 'WITHHELD',
    mergedIntoTopicSlug: 'divorce',
    reason: 'consolidated_into_divorce_guide_to_prevent_duplicate_topics',
  },
  {
    slug: 'family-disputes',
    practiceSlug: 'family-law',
    indexabilityStatus: 'WITHHELD',
    mergedIntoTopicSlug: 'maintenance',
    reason: 'overlapping_umbrella_covered_across_divorce_maintenance_and_custody',
  },
  {
    slug: 'title-related-matters',
    practiceSlug: 'property-law',
    indexabilityStatus: 'WITHHELD',
    mergedIntoTopicSlug: 'property-document-review',
    reason: 'consolidated_into_property_document_review_and_title_scrutiny',
  },
  {
    slug: 'inheritance-property',
    practiceSlug: 'property-law',
    indexabilityStatus: 'WITHHELD',
    mergedIntoTopicSlug: 'property-disputes',
    reason: 'consolidated_into_property_disputes_and_partition_matters',
  },
  {
    slug: 'contracts',
    practiceSlug: 'legal-drafting',
    indexabilityStatus: 'WITHHELD',
    mergedIntoTopicSlug: 'agreements',
    reason: 'duplicate_intent_consolidated_into_agreements_drafting',
  },
  {
    slug: 'legal-document-review',
    practiceSlug: 'legal-drafting',
    indexabilityStatus: 'WITHHELD',
    mergedIntoTopicSlug: 'property-document-review',
    reason: 'overlapping_review_scope_covered_under_agreements_and_property_review',
  },
  {
    slug: 'financial-document-review',
    practiceSlug: 'banking-finance',
    indexabilityStatus: 'WITHHELD',
    mergedIntoTopicSlug: 'loan-documentation',
    reason: 'duplicate_intent_consolidated_into_loan_documentation',
  },
];

export const LEGAL_TOPIC_DEFINITIONS: readonly LegalTopicDefinition[] = [
  {
    slug: 'civil-disputes',
    practiceSlug: 'civil-law',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['pune', 'nashik', 'dhule', 'nandurbar'],
    relatedTopicSlugs: ['injunction', 'recovery-of-money', 'legal-notice'],
    en: {
      title: 'Civil Disputes & Original Suits',
      h1: 'Civil Disputes & Original Suits Overview',
      eyebrow: 'Civil Law · Legal Reference',
      seoTitle: 'Civil Disputes & Original Suits | Shirsath & Associates',
      seoDescription:
        'Overview of civil suits, declaratory claims, pleadings, limitation checks, and court jurisdiction under Indian civil procedure.',
      introduction:
        'Civil disputes encompass non-criminal legal controversies between individuals, partnerships, societies, and commercial bodies regarding contractual obligations, property possession, declarations of legal character, and damages before Civil Courts.',
      generalMeaning: [
        'Proceedings are governed substantially by the Code of Civil Procedure, the Specific Relief Act, the Indian Contract Act, and the Limitation Act. A suit begins through presentation of a written plaint stating material facts, cause of action, pecuniary valuation, and specific relief sought.',
        'Matters proceed strictly according to territorial and pecuniary jurisdiction of Civil Judges (Junior Division or Senior Division) or commercial divisions depending on valuation and subject matter.',
      ],
      commonSituations: [
        'Breach of commercial supply agreements, partnership accounting disputes, and civil contractual performance suits.',
        'Suits for declaration of legal status or title alongside consequential restraint orders.',
        'Obstruction of peaceful occupation, easement interference, and co-owner civil partition claims.',
      ],
      relevantDocuments: [
        'Signed agreements, invoices, ledger statements, and dated correspondence confirming transaction timelines.',
        'Pre-suit legal notices exchanged between parties along with registered postal tracking proofs.',
        'Public revenue, municipal, or company records establishing party capacity and territorial links.',
      ],
      generalProcess:
        'After verifying statutory limitation and notice requirements, civil suits progress through filing of the plaint, service of summons, written statement by the defendant, framing of legal issues, evidence examination on affidavit, cross-examination, final arguments, and decree.',
      whenAdviceRelevant:
        'Seeking legal examination early helps assess statutory limitation cut-offs, jurisdiction, court-fee calculations, and whether urgent interim relief is maintainable prior to full trial.',
      faqs: [
        {
          question: 'How is the proper Civil Court decided for filing a suit in Maharashtra?',
          answer:
            'Jurisdiction depends on both where the cause of action arose or property sits and the pecuniary valuation of the claim under the Maharashtra Civil Courts Act and CPC provisions.',
        },
        {
          question: 'Are contracts reviewed before issuing a civil suit plaint?',
          answer:
            'Yes, prior written notice terms, arbitration clauses, and limitation dates are checked from original records before any plaint is prepared.',
        },
      ],
    },
    mr: {
      title: 'दिवाणी वाद व मूळ दावे',
      h1: 'दिवाणी वाद व मूळ दावे — कायदेशीर माहिती',
      eyebrow: 'दिवाणी कायदा · संदर्भ माहिती',
      seoTitle: 'दिवाणी वाद व मूळ दावे | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'दिवाणी दावे, हक्क घोषणा दावे, मुदत कायदा, न्यायालयीन अधिकारक्षेत्र व आवश्यक कागदपत्रांविषयी वस्तुनिष्ठ कायदेशीर माहिती.',
      introduction:
        'दिवाणी वाद हे व्यक्ती, संस्था किंवा व्यावसायिक घटक यांच्यातील करारभंग, मालमत्ता ताबा, कायदेशीर हक्कांची घोषणा व नुकसानभरपाईशी संबंधित अ-फौजदारी विवाद असतात.',
      generalMeaning: [
        'असे दावे दिवाणी प्रक्रिया संहिता, विशिष्ट अनुतोष कायदा व भारतीय मुदत कायद्यानुसार चालतात. वादीने लेखी दाव्याद्वारे मूळ वस्तुस्थिती, वादकारणाची तारीख व न्यायालयाकडे मागितलेला दिलासा स्पष्ट मांडणे आवश्यक असते.',
        'दाव्याच्या रकमेनुसार व विषयानुसार दिवाणी न्यायाधीश (कनिष्ठ किंवा वरिष्ठ स्तर) किंवा जिल्हा न्यायालयाचे अधिकारक्षेत्र ठरते.',
      ],
      commonSituations: [
        'व्यावसायिक करारभंग, भागीदारी हिशोब वाद व कराराच्या विशिष्ट पूर्ततेचे दावे.',
        'कायदेशीर हक्काच्या घोषणेसाठी व मनाई हुकुमासाठी दाखल होणारे मूळ दावे.',
        'ताबा अडथळा, ये-जा मार्ग हक्क (इजमेंट) व कुटुंब अथवा सहमालकांमधील वाटप दावे.',
      ],
      relevantDocuments: [
        'मूळ करारनामे, देयके, खाते नोंदी व व्यवहाराच्या तारखा दर्शविणारा पत्रव्यवहार.',
        'दाव्यापूर्वी पाठविलेल्या कायदेशीर नोटिसा व टपाल पोचपावती पुरावे.',
        'संबंधित सातबारा, मिळकत पत्रिका किंवा कंपनी-संस्था नोंदणी दस्तऐवज.',
      ],
      generalProcess:
        'मुदत व अधिकारक्षेत्र तपासल्यानंतर दावा दाखल करणे, प्रतिवादीस समन्स पाठविणे, लेखी जबाब दाखल होणे, मुद्दे निश्चिती, साक्षी-पुरावे नोंदविणे व अंतिम सुनावणीद्वारे हुकूमनामा होणे असे टप्पे असतात.',
      whenAdviceRelevant:
        'मुदत कालमर्यादा संपण्यापूर्वी कागदपत्रांची पडताळणी व लवाद अटी तपासण्यासाठी औपचारिक कायदेशीर सल्ला उपयुक्त ठरतो.',
      faqs: [
        {
          question: 'महाराष्ट्रात दिवाणी दावा कोणत्या न्यायालयात दाखल होतो?',
          answer:
            'वादकारण कोठे घडले किंवा मालमत्ता कोठे आहे आणि दाव्याचे मूल्यांकन किती आहे, यावरून स्थानिक किंवा वरिष्ठ स्तर दिवाणी न्यायालय ठरते.',
        },
        {
          question: 'दावा दाखल करण्यापूर्वी नोटीस पाठविणे गरजेचे असते का?',
          answer:
            'शासकीय संस्था, काही करार अटी किंवा विशिष्ट कायद्यांनुसार पूर्वनोटीस बंधनकारक असू शकते; कराराचे वाचन करून ते तपासले जाते.',
        },
      ],
    },
  },
  {
    slug: 'injunction',
    practiceSlug: 'civil-law',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['pune', 'shahada', 'nashik', 'dhule'],
    relatedTopicSlugs: ['civil-disputes', 'property-disputes', 'legal-notice'],
    en: {
      title: 'Temporary & Permanent Injunctions',
      h1: 'Temporary & Permanent Injunctions Guide',
      eyebrow: 'Civil Law · Relief Reference',
      seoTitle: 'Injunction Suits & Interim Stay Orders | Shirsath & Associates',
      seoDescription:
        'Understanding Order 39 CPC temporary injunctions, permanent restraint suits, prima facie principles, and status-quo applications.',
      introduction:
        'An injunction is an equitable judicial order directing a party either to refrain from performing a specific wrongful act or to restore a restrained position while substantive civil rights are adjudicated.',
      generalMeaning: [
        'Under the Code of Civil Procedure (Order XXXIX Rules 1 and 2) and Sections 36–42 of the Specific Relief Act, courts consider temporary injunctions pending disposal of a suit and perpetual injunctions upon final decree.',
        'Relief is discretionary and depends strictly upon establishing a prima facie case, balance of convenience, and irreparable civil injury not compensable adequately in money.',
      ],
      commonSituations: [
        'Seeking restraint against threatened dispossession from residential, agricultural, or commercial premises.',
        'Preventing unauthorized alienation or third-party transfer of disputed property pending civil adjudication.',
        'Enforcing negative covenants or preventing interference with lawful access and utility easements.',
      ],
      relevantDocuments: [
        'Title deeds, current possession records (7/12 extracts, tax receipts, electricity bills), and survey maps.',
        'Photographs, police non-cognizable complaints, or correspondence showing imminent interference.',
        'Verified affidavit confirming undisturbed prior possession and absence of parallel pending bars.',
      ],
      generalProcess:
        'An interim injunction application accompanies a substantive civil suit plaint; depending on urgency shown through documentary record, courts issue notice or consider ad-interim status quo prior to hearing both parties.',
      whenAdviceRelevant:
        'Because injunctive relief turns heavily on verifiable possession dates and Section 41 bars under the Specific Relief Act, prompt scrutiny of title and revenue documents before approaching the court is essential.',
      faqs: [
        {
          question: 'What three factors do Civil Courts examine for a temporary injunction?',
          answer:
            'Courts examine prima facie existence of a legal right, balance of convenience between the parties, and likelihood of irreparable harm if relief is refused.',
        },
        {
          question: 'Can a standalone injunction suit work if actual title is disputed?',
          answer:
            'Where title itself faces serious cloud, Indian civil jurisprudence often requires combining declaratory relief alongside possession or injunction pleadings.',
        },
      ],
    },
    mr: {
      title: 'तात्पुरता व कायमस्वरूपी मनाई हुकूम',
      h1: 'तात्पुरता व कायमस्वरूपी मनाई हुकूम माहिती',
      eyebrow: 'दिवाणी कायदा · संदर्भ माहिती',
      seoTitle: 'मनाई हुकूम (Injunction) दावे व माहिती | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'दिवाणी प्रक्रिया संहिता नियम ३९ अंतर्गत तात्पुरता मनाई हुकूम, स्थिती कायम ठेवणे व कायमस्वरूपी मनाई हुकूम यांची कायदेशीर माहिती.',
      introduction:
        'मनाई हुकूम (इंजंक्शन) हा न्यायालयाचा असा आदेश असतो ज्याद्वारे एखाद्या पक्षास बेकायदेशीर कृती करण्यापासून किंवा ताब्यात अडथळा आणण्यापासून रोखले जाते.',
      generalMeaning: [
        'दिवाणी प्रक्रिया संहितेच्या आदेश ३९ व विशिष्ट अनुतोष कायद्यातील कलम ३६ ते ४२ अन्वये दाव्याच्या सुनावणीदरम्यान तात्पुरता मनाई हुकूम आणि अंतिम निकालानंतर कायमस्वरूपी मनाई हुकूम दिला जाऊ शकतो.',
        'असा आदेश न्यायालयाच्या विवेकाधिकारावर असून प्रथमदर्शनी प्रकरण, सोयीचा तोल व पैशांत भरून न येणारे नुकसान या तिन्ही बाबी पुराव्याने दाखवाव्या लागतात.',
      ],
      commonSituations: [
        'शेतजमीन, घर किंवा दुकानाच्या कायदेशीर ताब्याला होणारा अडथळा थांबविण्यासाठी मनाई मागणी.',
        'वादग्रस्त मालमत्तेची परस्पर विक्री किंवा तिसऱ्या व्यक्तीकडे हस्तांतरण थांबविण्यासाठी अर्ज.',
        'करारातील नकारात्मक अटींचे पालन व रस्ता अथवा पाणी वापरातील अडथळा दूर करण्यासाठी कार्यवाही.',
      ],
      relevantDocuments: [
        'खरेदीखत, चालू सातबारा उतारे, घरपट्टी किंवा वीज बिल असे प्रत्यक्ष ताब्याचे कागदोपत्री पुरावे.',
        'हस्तक्षेपाबाबत केलेली लेखी तक्रार, मोजणी नकाशा व पत्रव्यवहार.',
        'पूर्वीच्या वादांचा तपशील व शपथपत्रासह योग्य दाव्याचा मसुदा.',
      ],
      generalProcess:
        'मूळ दिवाणी दाव्यासोबत तात्पुरत्या मनाई हुकुमाचा अर्ज दाखल केला जातो; दोन्ही बाजूंचे लेखी जबाब व कागदपत्रे तपासल्यानंतर न्यायालय योग्य अंतरिम आदेश पारित करते.',
      whenAdviceRelevant:
        'मालकी हक्कावर शंका असल्यास केवळ मनाई मागण्याऐवजी हक्क घोषणेचा दावा एकत्र करणे आवश्यक आहे का, हे कागदपत्र तपासणीनंतर ठरते.',
      faqs: [
        {
          question: 'तात्पुरत्या मनाई हुकुमासाठी न्यायालय कोणते तीन घटक तपासते?',
          answer:
            'प्रथमदर्शनी हक्क, पक्षकारांच्या सोयीचा समतोल आणि भरून न येणारे नुकसान हे तीन निकष तपासले जातात.',
        },
        {
          question: 'तातडीच्या प्रकरणात दोन्ही बाजू न ऐकता आदेश होऊ शकतो का?',
          answer:
            'अत्यंत तातडीची कारणे कागदोपत्री सिद्ध झाल्यास न्यायालय नोटीस बजावून अंतरिम स्थिती कायम ठेवण्याचा आदेश देण्याबाबत विचार करू शकते.',
        },
      ],
    },
  },
  {
    slug: 'recovery-of-money',
    practiceSlug: 'civil-law',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['pune', 'nashik', 'dhule', 'shirpur'],
    relatedTopicSlugs: ['civil-disputes', 'recovery-matters', 'legal-notice'],
    en: {
      title: 'Recovery of Money & Summary Suits',
      h1: 'Recovery of Money & Summary Suits Guide',
      eyebrow: 'Civil Law · Monetary Recovery',
      seoTitle: 'Money Recovery & Order 37 Summary Suits | Shirsath & Associates',
      seoDescription:
        'General overview of civil money recovery suits, Order 37 summary procedure, written contracts, acknowledgements, and limitation.',
      introduction:
        'Money recovery proceedings seek judicial decrees for unpaid commercial invoices, dishonoured negotiable instruments pursued in civil jurisdiction, written loan balances, or refundable contractual deposits.',
      generalMeaning: [
        'Where debt arises out of a written contract, bill of exchange, hundi, or liquidated acknowledgement with no unliquidated damages, Order XXXVII of the CPC provides summary suit procedure restricting defendant delay unless leave to defend discloses a triable defence.',
        'Claims not falling within Order XXXVII proceed as regular civil suits supported by account statements, delivery proofs, and statutory three-year limitation tracking.',
      ],
      commonSituations: [
        'Unpaid business-to-business supply bills supported by tax invoices and e-way/delivery receipts.',
        'Recovery under written loan acknowledgements, promissory notes, or dishonoured cheques alongside civil claims.',
        'Refund claims for forfeited earnest deposits where contractual conditions were not fulfilled.',
      ],
      relevantDocuments: [
        'Written agreements, purchase orders, GST invoices, transport acknowledgements, and signed balance confirmations.',
        'Bank transfer proofs (RTGS/NEFT/cheque copies) proving initial disbursement or part-payment extending limitation.',
        'Prior demand notice and postal tracking confirming opportunity of settlement.',
      ],
      generalProcess:
        'Counsel verifies whether the 3-year limitation period remains intact (or extended by signed written acknowledgement under Section 18 Limitation Act), serves a demand notice, and institutes an Order 37 summary suit or regular recovery suit before the Civil or Commercial Court.',
      whenAdviceRelevant:
        'Early verification prevents limitation expiry and avoids conflating criminal cheque procedures with distinct civil recovery remedies.',
      faqs: [
        {
          question: 'What is the limitation period generally applicable to civil money recovery suits?',
          answer:
            'Under the Limitation Act, the standard period for money lent or goods sold is three years from due date unless lawfully extended by written acknowledgement.',
        },
        {
          question: 'When can Order 37 Summary Suit procedure be invoked?',
          answer:
            'Order 37 applies only to liquidated claims based on negotiable instruments, written contracts, enactments, or written guarantees.',
        },
      ],
    },
    mr: {
      title: 'आर्थिक वसुली व संक्षिप्त दावे',
      h1: 'आर्थिक वसुली व संक्षिप्त दावे (Order 37) माहिती',
      eyebrow: 'दिवाणी कायदा · आर्थिक वसुली',
      seoTitle: 'आर्थिक वसुली व संक्षिप्त दिवाणी दावे | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'करार व पावत्यांच्या आधारे आर्थिक वसुली दावे, आदेश ३७ संक्षिप्त प्रक्रिया व तीन वर्षांची मुदत मर्यादा यांविषयी सामान्य माहिती.',
      introduction:
        'थकीत व्यावसायिक बिले, लेखी कर्ज करार, अनामत रक्कम परत मिळविणे किंवा लेखी कबूल केलेल्या रकमेच्या वसुलीसाठी दिवाणी न्यायालयात आर्थिक वसुली दावे दाखल केले जातात.',
      generalMeaning: [
        'लेखी करार, वचनचिठ्ठी किंवा धनादेशावर आधारित निश्चित रकमेसाठी दिवाणी प्रक्रिया संहितेच्या आदेश ३७ अंतर्गत संक्षिप्त दावा दाखल करता येतो; यामध्ये प्रतिवादीस ठोस कारण दाखविल्याशिवाय बचाव परवानगी दिली जात नाही.',
        'इतर सामान्य थकबाकी दावे पुराव्यांसह नियमित दिवाणी किंवा व्यावसायिक दावे म्हणून चालतात.',
      ],
      commonSituations: [
        'मालाचा पुरवठा व वितरण पावत्या असूनही थकलेले व्यावसायिक देयके.',
        'लेखी कर्ज पावती, प्रॉमिसरी नोट किंवा धनादेशावरील दिवाणी वसुली मागणी.',
        'करार रद्द झाल्यावर अडकलेली इसार अथवा अनामत रक्कम परत मिळविण्याचा दावा.',
      ],
      relevantDocuments: [
        'लेखी करार, जीएसटी बिले, डिलिव्हरी चालान व स्वाक्षरीकृत खाते शिल्लक पुष्टी.',
        'रक्कम अदा केल्याचे बँक पुरावे (एनईएफटी/आरटीजीएस/धनादेश नोंदी).',
        'पाठविलेली मागणी कायदेशीर नोटीस व टपाल पावती.',
      ],
      generalProcess:
        'तीन वर्षांची मुदत शिल्लक असल्याची खात्री करून कायदेशीर नोटीस पाठविली जाते आणि त्यानंतर आदेश ३७ संक्षिप्त दावा किंवा नियमित वसुली दावा दाखल केला जातो.',
      whenAdviceRelevant:
        'मुदत संपण्यापूर्वी आणि धनादेश फौजदारी कार्यवाहीसोबतच दिवाणी वसुली योग्य आहे का हे पाहण्यासाठी कागदपत्रांची तपासणी आवश्यक असते.',
      faqs: [
        {
          question: 'पैशांच्या वसुली दाव्यासाठी सर्वसाधारण मुदत किती असते?',
          answer:
            'भारतीय मुदत कायद्यानुसार देय तारखेपासून सामान्यतः तीन वर्षांची मुदत लागू असते, जोपर्यंत कायदेशीर लेखी कबुलीने ती वाढवली जात नाही.',
        },
        {
          question: 'ऑर्डर ३७ संक्षिप्त दावा प्रत्येक आर्थिक वादात वापरता येतो का?',
          answer:
            'नाही; हा केवळ लेखी करार, वचनचिठ्ठी, हुंडी किंवा धनादेशांवर आधारित निश्चित रकमेच्या दाव्यांसाठीच वापरता येतो.',
        },
      ],
    },
  },
  {
    slug: 'bail',
    practiceSlug: 'criminal-law',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['nashik', 'dhule', 'pune', 'nandurbar'],
    relatedTopicSlugs: ['anticipatory-bail', 'criminal-complaints', 'high-court-appeals-and-bail'],
    en: {
      title: 'Regular Bail Proceedings',
      h1: 'Regular Bail Proceedings Overview',
      eyebrow: 'Criminal Law · Bail Reference',
      seoTitle: 'Regular Bail Considerations & Procedure | Shirsath & Associates',
      seoDescription:
        'General overview of regular bail after arrest before Judicial Magistrate and Sessions Courts, statutory grounds, and record inspection.',
      introduction:
        'Regular bail proceedings address applications seeking conditional judicial release of a person arrested and in custody pending investigation or trial, adjudicated under criminal procedure statutes in force.',
      generalMeaning: [
        'Unlike bailable offences where release upon furnishing proper bail bond is a statutory right, non-bailable offences require formal judicial application evaluating offence gravity, custody duration, stage of investigation, presence of co-accused, and flight or tampering concerns.',
        'Applications ordinarily lie first before the Judicial Magistrate First Class and, where refused or sessions-triable, before the Sessions Court.',
      ],
      commonSituations: [
        'Regular bail motions after expiry of initial police remand into judicial custody.',
        'Default bail applications where investigation exceeds mandatory statutory filing timelines (60 or 90 days as applicable).',
        'Applications seeking modification of onerous bail conditions or furnishing local surety compliance.',
      ],
      relevantDocuments: [
        'Certified copy of First Information Report (FIR), arrest memorandum, and judicial/police remand orders.',
        'Rejection order copy if regular bail was declined by the Magistrate prior to moving Sessions Court.',
        'Charge-sheet copy (if filed), medical/age particulars, and surety solvency/identity records.',
      ],
      generalProcess:
        'Upon scrutinising FIR allegations, custody dates, and investigation progress, counsel prepares the bail application setting out factual grounds, serves notice on the Public Prosecutor, and advances submissions upon production of case papers before the Magistrate or Sessions Court.',
      whenAdviceRelevant:
        'Prompt procedural review of remand grounds and charge-sheet status ensures bail applications rely accurately on recorded materials rather than unverified assumptions.',
      faqs: [
        {
          question: 'What is the difference between police custody and judicial custody in bail matters?',
          answer:
            'Police custody involves interrogation detention authorized for limited initial days, whereas judicial custody places the accused under magisterial custody pending investigation or trial.',
        },
        {
          question: 'When can default bail be claimed under criminal procedure?',
          answer:
            'If investigators fail to file the charge sheet within the prescribed statutory custody limit for that offence category, an indefeasible statutory bail right may arise.',
        },
      ],
    },
    mr: {
      title: 'नियमित जामीन कार्यवाही',
      h1: 'नियमित जामीन कार्यवाही — कायदेशीर माहिती',
      eyebrow: 'फौजदारी कायदा · जामीन संदर्भ',
      seoTitle: 'नियमित जामीन अर्ज व प्रक्रिया माहिती | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'अटक व न्यायालयीन कोठडीनंतर न्यायदंडाधिकारी व सत्र न्यायालयासमोरील नियमित जामीन प्रक्रियेची वस्तुनिष्ठ माहिती.',
      introduction:
        'अटकेनंतर पोलीस किंवा न्यायालयीन कोठडीत असलेल्या व्यक्तीची तपास किंवा खटल्यादरम्यान अटींसह तात्पुरती सुटका मिळविण्यासाठी नियमित जामीन अर्ज केला जातो.',
      generalMeaning: [
        'जामीनपात्र गुन्ह्यांमध्ये योग्य जामीनदार दिल्यास जामीन हा कायदेशीर हक्क असतो; परंतु अजामीनपात्र गुन्ह्यांमध्ये गुन्ह्याचे स्वरूप, तपासाचा टप्पा, कोठडीतील कालावधी व पुराव्याशी छेडछाडीची शक्यता या बाबी न्यायालय तपासते.',
        'प्राथमिक जामीन अर्ज प्रथम वर्ग न्यायदंडाधिकारी न्यायालयात व आवश्यकतेनुसार सत्र न्यायालयासमोर दाखल होतात.',
      ],
      commonSituations: [
        'पोलीस कोठडी संपून न्यायालयीन कोठडी मिळाल्यानंतर दाखल केले जाणारे नियमित जामीन अर्ज.',
        'विहित मुदतीत (६० किंवा ९० दिवस) दोषारोपपत्र दाखल न झाल्यास वैधानिक जामीन (डिफॉल्ट बेल) अर्ज.',
        'जामीन अटींमध्ये शिथिलता आणणे किंवा जामीनदार पूर्ततेची प्रक्रिया.',
      ],
      relevantDocuments: [
        'प्रथम माहिती अहवाल (FIR) प्रत, अटक मेमो आणि रिमांड आदेशांच्या प्रती.',
        'न्यायदंडाधिकारी न्यायालयाने अर्ज नाकारल्यास त्या आदेशाची प्रमाणित प्रत.',
        'दोषारोपपत्र दाखल असल्यास त्याची प्रत व जामीनदाराची ओळख-सॉल्व्हन्सी कागदपत्रे.',
      ],
      generalProcess:
        'एफआयआरमधील आरोप व रिमांड नोंदी तपासून अर्ज दाखल केला जातो, सरकारी वकिलांना नोटीस देऊन तपास अधिकाऱ्याच्या अहवालासह सुनावणी होऊन न्यायालय आदेश देते.',
      whenAdviceRelevant:
        'रिमांडची कारणे व दोषारोपपत्राच्या मुदती तपासूनच योग्य न्यायालयात अचूक अर्ज करणे महत्त्वाचे असते.',
      faqs: [
        {
          question: 'पोलीस कोठडी आणि न्यायालयीन कोठडी यात काय फरक आहे?',
          answer:
            'पोलीस कोठडी तपासासाठी मर्यादित दिवसांची असते, तर न्यायालयीन कोठडीत आरोपी न्यायालयाच्या ताब्यात कारागृहात असतो.',
        },
        {
          question: 'डिफॉल्ट जामीन (Statutory Bail) कधी लागू होऊ शकतो?',
          answer:
            'गुन्ह्यानुसार ६० किंवा ९० दिवसांच्या कायदेशीर मुदतीत तपास पूर्ण होऊन दोषारोपपत्र दाखल न झाल्यास आरोपीला डिफॉल्ट जामिनाचा हक्क प्राप्त होऊ शकतो.',
        },
      ],
    },
  },
  {
    slug: 'anticipatory-bail',
    practiceSlug: 'criminal-law',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['dhule', 'nashik', 'pune', 'sakri'],
    relatedTopicSlugs: ['bail', 'criminal-complaints', 'high-court-appeals-and-bail'],
    en: {
      title: 'Anticipatory Bail Considerations',
      h1: 'Anticipatory Bail Considerations Guide',
      eyebrow: 'Criminal Law · Pre-Arrest Safeguards',
      seoTitle: 'Anticipatory Bail Law & Procedure | Shirsath & Associates',
      seoDescription:
        'Overview of pre-arrest anticipatory bail applications before Sessions Courts and High Courts, non-bailable apprehension, and statutory factors.',
      introduction:
        'Anticipatory bail constitutes pre-arrest judicial protection directed by the Court of Session or High Court requiring that, in the event of arrest on a non-bailable accusation, the applicant be released on specified conditions.',
      generalMeaning: [
        'Grounded historically in Section 438 CrPC and continued under Section 482 BNSS, pre-arrest bail balances personal liberty against investigative necessity without granting blanket immunity across unspecified accusations.',
        'Applicants must establish a concrete, reasonable apprehension of arrest rather than vague speculation, alongside bona fide willingness to cooperate with investigators.',
      ],
      commonSituations: [
        'Reasonable apprehension of arrest arising out of commercial, family, or civil disputes converted into non-bailable criminal complaints.',
        'Co-accused or family members named generally in FIRs seeking pre-arrest scrutiny of custodial necessity.',
        'Transit anticipatory applications where an FIR is registered outside local residence limits (subject to Sessions/High Court norms).',
      ],
      relevantDocuments: [
        'Copy of FIR (if available from police portal/court), police call notices (41A CrPC / 35 BNSS), or civil background complaints.',
        'Documentary proof negating custodial requirement such as bank receipts, civil suit pleadings, or contemporaneous alibi records.',
        'Affidavit detailing cooperation readiness and local residential ties.',
      ],
      generalProcess:
        'Pre-arrest petitions are ordinarily instituted first before the Sessions Court having territorial jurisdiction over the concerned police station; the court calls the Investigating Officer’s report (say), hears the Public Prosecutor, and decides interim protection and final conditions.',
      whenAdviceRelevant:
        'Prior examination verifies whether statutory bars apply under special criminal enactments and whether notice-compliance (such as Section 35 BNSS notices) is triggered first.',
      faqs: [
        {
          question: 'Can a Judicial Magistrate Court grant anticipatory bail?',
          answer:
            'No; under Indian criminal procedure, anticipatory bail jurisdiction vests exclusively in the Sessions Court and the High Court.',
        },
        {
          question: 'Does pre-arrest protection dispense with cooperating in investigation?',
          answer:
            'No; courts routinely attach strict attendance, specimen cooperation, and non-tampering conditions to any anticipatory bail order.',
        },
      ],
    },
    mr: {
      title: 'अटकपूर्व जामीन कार्यवाही',
      h1: 'अटकपूर्व जामीन (Anticipatory Bail) — माहिती',
      eyebrow: 'फौजदारी कायदा · अटकपूर्व संरक्षण',
      seoTitle: 'अटकपूर्व जामीन प्रक्रिया व नियम | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'सत्र न्यायालय व उच्च न्यायालयातील अटकपूर्व जामीन अर्ज, अटकेची रास्त भीती व विशेष कायदेशीर तरतुदींविषयी माहिती.',
      introduction:
        'अजामीनपात्र गुन्ह्यामध्ये अटक होण्याची ठोस व रास्त शक्यता असल्यास अटकेपूर्वीच सत्र न्यायालय किंवा उच्च न्यायालयाकडे अटकपूर्व जामिनासाठी अर्ज करता येतो.',
      generalMeaning: [
        'भारतीय नागरिक सुरक्षा संहिता कलम ४८२ (पूर्वीचे सीआरपीसी कलम ४३८) अन्वये अटकपूर्व जामीन व्यक्तिस्वातंत्र्याचे रक्षण करतो; परंतु तपास प्रक्रियेला अडथळा न येण्याच्या अटी घालूनच तो मंजूर होऊ शकतो.',
        'यासाठी केवळ काल्पनिक शंका न राहता अटकेची ठोस कारणे व तपासात सहकार्य करण्याची तयारी दाखवावी लागते.',
      ],
      commonSituations: [
        'दिवाणी, मालमत्ता किंवा कौटुंबिक वादातून दाखल झालेल्या अजामीनपात्र तक्रारींत अटकेची शक्यता.',
        'गुन्ह्याशी थेट संबंध नसताना केवळ नावाचा समावेश असलेल्या सहआरोपींचे अर्ज.',
        'तपास अधिकाऱ्याकडून मिळालेली चौकशी नोटीस किंवा एफआयआर नोंदणीचे प्रकरण.',
      ],
      relevantDocuments: [
        'एफआयआरची प्रत, पोलिसांकडून मिळालेली चौकशी नोटीस व संबंधित दिवाणी वादांची कागदपत्रे.',
        'प्रकरणात कोठडीची आवश्यकता नसल्याचे दाखविणारे बँक, करार किंवा उपस्थिती पुरावे.',
        'रहिवासी पत्त्याचे व तपासात सहकार्य करण्याचे प्रतिज्ञापत्र.',
      ],
      generalProcess:
        'पोलीस ठाण्याच्या कार्यक्षेत्रानुसार सर्वप्रथम सत्र न्यायालयात अर्ज दाखल केला जातो; तपास अधिकाऱ्याचा अहवाल व सरकारी पक्षाचे म्हणणे ऐकून न्यायालय अंतरिम संरक्षण व अंतिम अटी ठरवते.',
      whenAdviceRelevant:
        'संबंधित गुन्ह्यास विशेष कायद्यांतर्गत अटकपूर्व जामिनावर निर्बंध आहेत का, याची पडताळणी अर्जापूर्वीच करणे अत्यावश्यक असते.',
      faqs: [
        {
          question: 'अटकपूर्व जामीन अर्ज न्यायदंडाधिकारी न्यायालयात दाखल होतो का?',
          answer:
            'नाही; अटकपूर्व जामिनाचे अधिकार केवळ सत्र न्यायालय आणि उच्च न्यायालयाकडे असतात.',
        },
        {
          question: 'अटकपूर्व जामीन मिळाल्यानंतर पोलीस ठाण्यात हजर राहावे लागते का?',
          answer:
            'होय, न्यायालयाने दिलेल्या अटींनुसार तपास अधिकाऱ्यासमोर चौकशीस उपस्थित राहणे बंधनकारक असते.',
        },
      ],
    },
  },
  {
    slug: 'criminal-complaints',
    practiceSlug: 'criminal-law',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['nandurbar', 'nashik', 'dhule', 'pune'],
    relatedTopicSlugs: ['bail', 'banking-disputes', 'legal-notice'],
    en: {
      title: 'Private Criminal Complaints & Magisterial Procedure',
      h1: 'Criminal Complaints & Magisterial Procedure Guide',
      eyebrow: 'Criminal Law · Complaint Procedure',
      seoTitle: 'Private Criminal Complaints Guide | Shirsath & Associates',
      seoDescription:
        'Overview of private complaints before Judicial Magistrates, verification on oath, Section 175(3)/156(3) applications, and process issuance.',
      introduction:
        'Where police decline registration of a non-cognizable complaint or aggrieved complainants approach the Magistrate directly regarding statutory offences, Indian criminal procedure provides structured complaint proceedings before a Judicial Magistrate.',
      generalMeaning: [
        'Initiated by written complaint before a Magistrate having territorial jurisdiction, proceedings follow sworn verification statement of the complainant and witnesses before the Magistrate determines dismissal, inquiry, investigation direction, or issuance of summons/process.',
        'Complainants and respondents alike must account strictly for limitation periods and distinctions between cognizable and non-cognizable accusations.',
      ],
      commonSituations: [
        'Private complaints seeking magisterial cognizance for non-cognizable intimidation, assault, or criminal defamation.',
        'Applications following prior written police and Superintendent-level representations regarding uninvestigated cognizable offences.',
        'Defence against private summons cases seeking discharge or cross-examination challenges.',
      ],
      relevantDocuments: [
        'Written copies of prior complaints filed at the police station and Superintendent of Police with dated acknowledgements.',
        'Contemporaneous injury certificates, electronic records (supported by statutory certificates), or witness statements.',
        'Copies of court summons, complaint copy served, and statutory limitation chronology.',
      ],
      generalProcess:
        'Following submission of a sworn written complaint, the Magistrate records initial complainant statement on oath, evaluates supporting materials or police inquiry, and determines whether sufficient grounds exist to issue summons or warrant against respondents.',
      whenAdviceRelevant:
        'Reviewing documentary admissibility and jurisdictional compliance prevents premature rejection of private complaints or procedural defaults upon receiving court summons.',
      faqs: [
        {
          question: 'Must police complaints precede an application directing FIR investigation?',
          answer:
            'Yes; judicial precedent requires approaching both the Station House Officer and senior Superintendent authorities by written application supported by an affidavit before seeking magisterial investigation directions.',
        },
        {
          question: 'What happens if a respondent ignores a criminal summons regularly?',
          answer:
            'After proof of lawful summons service, the Magistrate may escalate attendance enforcement through bailable or non-bailable warrants.',
        },
      ],
    },
    mr: {
      title: 'खाजगी फौजदारी तक्रारी व प्रक्रिया',
      h1: 'खाजगी फौजदारी तक्रारी व न्यायालयीन प्रक्रिया माहिती',
      eyebrow: 'फौजदारी कायदा · तक्रार प्रक्रिया',
      seoTitle: 'खाजगी फौजदारी तक्रार प्रक्रिया | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'न्यायदंडाधिकारी न्यायालयात खाजगी फौजदारी तक्रार दाखल करणे, शपथपत्र पडताळणी व समन्स प्रक्रियेविषयी माहिती.',
      introduction:
        'पोलीसांनी दखल न घेतलेल्या तक्रारींबाबत किंवा विशिष्ट कायद्यांमधील गुन्ह्यांबाबत थेट प्रथम वर्ग न्यायदंडाधिकारी न्यायालयात खाजगी फौजदारी तक्रार दाखल करता येते.',
      generalMeaning: [
        'अधिकारक्षेत्र असलेल्या न्यायदंडाधिकारी न्यायालयात लेखी तक्रार सादर केल्यानंतर तक्रारदार व साक्षीदारांची शपथेवर पडताळणी नोंदवून न्यायालय तक्रार दखलपात्र आहे का याचा निर्णय घेते.',
        'तक्रार दखलपात्र की अदखलपात्र आहे यावरून पुढील चौकशी किंवा थेट समन्स प्रक्रिया ठरवली जाते.',
      ],
      commonSituations: [
        'अदखलपात्र (NC) तक्रारींनंतर न्यायदंडाधिकाऱ्यांसमोर थेट दाखल होणाऱ्या खाजगी तक्रारी.',
        'पोलीस ठाणे व पोलीस अधीक्षकांना लेखी अर्ज देऊनही कार्यवाही न झाल्यास तपासाच्या आदेशाची मागणी.',
        'खाजगी तक्रारीत समन्स मिळाल्यानंतर प्रतिवादीतर्फे बचाव व उलटतपासणी कार्यवाही.',
      ],
      relevantDocuments: [
        'पोलीस ठाणे व पोलीस अधीक्षकांकडे दिलेल्या पूर्वीच्या तक्रार अर्जांच्या पोचपावतीसह प्रती.',
        'वैद्यकीय प्रमाणपत्रे, इलेक्ट्रॉनिक पुरावे व प्रत्यक्ष साक्षीदारांची माहिती.',
        'न्यायालयाचे समन्स व तक्रार अर्जाची प्रत.',
      ],
      generalProcess:
        'तक्रार सादर केल्यानंतर न्यायालय शपथेवर जबाब नोंदवते, आवश्यक असल्यास पोलीस चौकशी मागवते आणि ठोस आधार आढळल्यास प्रतिवादीविरुद्ध समन्स किंवा प्रक्रिया आदेश काढते.',
      whenAdviceRelevant:
        'तक्रार दाखल करण्यापूर्वी पूर्वीचे अर्ज व पुराव्याची ग्राह्यता तपासल्याने तांत्रिक कारणांमुळे अर्ज फेटाळला जाणे टाळता येते.',
      faqs: [
        {
          question: 'दखलपात्र गुन्ह्याची नोंद न झाल्यास थेट न्यायालयात जाता येते का?',
          answer:
            'प्रथम पोलीस ठाणे व वरिष्ठ पोलीस अधीक्षकांकडे लेखी तक्रार देऊन प्रतिज्ञापत्रासह न्यायदंडाधिकाऱ्यांकडे चौकशी आदेशासाठी अर्ज करता येतो.',
        },
        {
          question: 'न्यायालयाचे समन्स मिळाल्यावर प्रत्यक्ष हजर राहणे आवश्यक असते का?',
          answer:
            'होय, समन्सनंतर नियोजित तारखेस न्यायालयात उपस्थित न राहिल्यास पुढील कायदेशीर प्रक्रिया सुरू होऊ शकते.',
        },
      ],
    },
  },
  {
    slug: 'divorce',
    practiceSlug: 'family-law',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['pune', 'nashik', 'dhule', 'nandurbar'],
    relatedTopicSlugs: ['maintenance', 'child-custody', 'agreements'],
    en: {
      title: 'Matrimonial & Divorce Proceedings',
      h1: 'Matrimonial & Divorce Proceedings Guide',
      eyebrow: 'Family Law · Matrimonial Procedure',
      seoTitle: 'Matrimonial & Mutual Divorce Guide | Shirsath & Associates',
      seoDescription:
        'Overview of contested and mutual consent divorce petitions under personal laws, Family Court jurisdiction, mediation, and consent terms.',
      introduction:
        'Matrimonial dissolution proceedings encompass both mutual consent petitions where spouses agree amicably on separation terms and contested petitions filed on recognized statutory grounds before Family or Civil Courts.',
      generalMeaning: [
        'Proceedings are governed by the respective personal laws applicable to the marriage (such as the Hindu Marriage Act or Special Marriage Act). Territorial jurisdiction ordinarily turns on where the marriage took place, where the spouses last resided together, or where the respondent currently resides.',
        'Family Courts actively encourage court-annexed mediation before contested evidentiary stages proceed.',
      ],
      commonSituations: [
        'Joint mutual consent divorce petitions documenting settled arrangements on alimony, articles, and child access.',
        'Contested matrimonial petitions seeking dissolution or judicial separation on statutory grounds.',
        'Drafting and formal recording of consent terms during court mediation or appellate settlement.',
      ],
      relevantDocuments: [
        'Marriage certificate or solemnization proof, wedding card/photographs, and current residence identity documents.',
        'Signed consent memorandum summarizing financial and custody settlements in mutual petitions.',
        'Prior notices, mediation correspondence, or any parallel domestic proceedings.',
      ],
      generalProcess:
        'After verifying jurisdiction and statutory separation periods, petitions are presented before the Family Court (or Senior Civil Court at taluka/district centres without a dedicated Family Court), passing through verification, mediation, second-motion confirmation (in mutual consent), or evidence trial.',
      whenAdviceRelevant:
        'Structured legal scrutiny prior to filing ensures jurisdictional validity, clear unambiguous consent terms, and avoidance of avoidable procedural challenges.',
      faqs: [
        {
          question: 'Which courts hear divorce petitions across non-metro Maharashtra districts?',
          answer:
            'Where a dedicated Family Court exists (such as district headquarters), it exercises jurisdiction; otherwise designated Civil Judges (Senior Division) hear matrimonial petitions.',
        },
        {
          question: 'Can mutual consent settlement terms cover both maintenance and child visitation?',
          answer:
            'Yes; clear written consent terms typically address permanent alimony, exchange of articles, and parenting schedules subject to judicial scrutiny.',
        },
      ],
    },
    mr: {
      title: 'विवाह विच्छेदन व संमतीने घटस्फोट प्रक्रिया',
      h1: 'विवाह विच्छेदन व संमतीने घटस्फोट — माहिती',
      eyebrow: 'कौटुंबिक कायदा · वैवाहिक प्रकरणे',
      seoTitle: 'संमतीने व विवादित घटस्फोट प्रक्रिया माहिती | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'कौटुंबिक न्यायालय व दिवाणी न्यायालयातील संमतीने घटस्फोट, विवादित दावे, मध्यस्थी व तडजोड अटींबाबत कायदेशीर माहिती.',
      introduction:
        'विवाह विच्छेदन प्रकरणांमध्ये दोन्ही पती-पत्नींच्या सहमतीने दाखल होणारे संमती घटस्फोट अर्ज तसेच वैधानिक कारणांवर आधारित विवादित वैवाहिक दावे यांचा समावेश होतो.',
      generalMeaning: [
        'विवाहाच्या स्वरूपाप्रमाणे लागू वैयक्तिक कायद्यानुसार (उदा. हिंदू विवाह कायदा किंवा विशेष विवाह कायदा) दावे दाखल होतात. विवाह जेथे झाला, पक्षकार शेवटी एकत्र जेथे राहिले किंवा प्रतिवादीच्या राहत्या पत्त्यानुसार अधिकारक्षेत्र ठरते.',
        'कौटुंबिक न्यायालयांमध्ये पुराव्याच्या सुनावणीपूर्वी समुपदेशन व मध्यस्थीस प्राधान्य दिले जाते.',
      ],
      commonSituations: [
        'परस्पर संमतीने पोटगी, स्त्रीधन व बालक भेटीच्या स्पष्ट अटींसह संमती घटस्फोट अर्ज.',
        'कायदेशीर कारणांच्या आधारे एकतर्फी किंवा विवादित घटस्फोट अथवा न्यायालयीन विभक्तता याचिका.',
        'न्यायालयीन मध्यस्थीमध्ये लिखित तडजोड मसुदा तयार करून त्याची नोंद करणे.',
      ],
      relevantDocuments: [
        'विवाह नोंदणी प्रमाणपत्र किंवा विवाहाचे पुरावे व राहत्या पत्त्याचे ओळखपत्र.',
        'संमती घटस्फोट असल्यास सर्व अटींचा लेखी करार मसुदा.',
        'पूर्वीच्या नोटिसा, पत्रव्यवहार किंवा अन्य सुरू असलेल्या कौटुंबिक अर्जांची माहिती.',
      ],
      generalProcess:
        'अधिकारक्षेत्र व कायदेशीर विभक्तता कालावधी तपासल्यानंतर कौटुंबिक किंवा वरिष्ठ स्तर दिवाणी न्यायालयात अर्ज दाखल होतो; त्यानंतर समुपदेशन, संमती असल्यास दुसरा मोशन अथवा विवादित असल्यास पुरावा सुनावणी होते.',
      whenAdviceRelevant:
        'अर्ज दाखल करण्यापूर्वी सर्व आर्थिक व बालसंगोपन अटी स्पष्ट ठेवण्यासाठी कायदेशीर तपासणी महत्त्वाची असते.',
      faqs: [
        {
          question: 'ज्या तालुक्यांमध्ये स्वतंत्र कौटुंबिक न्यायालय नाही तेथे घटस्फोट दावा कोठे चालतो?',
          answer:
            'ज्या ठिकाणी स्वतंत्र कौटुंबिक न्यायालय नाही तेथे वरिष्ठ स्तर दिवाणी न्यायाधीश (Civil Judge Senior Division) वैवाहिक दावे ऐकतात.',
        },
        {
          question: 'संमती घटस्फोटात तडजोड अटी लेखी असणे का आवश्यक असते?',
          answer:
            'स्पष्ट लिखित अटींमुळे भविष्यातील आर्थिक व बालसंगोपनासंबंधी गैरसमज व पुढील वाद टळतात.',
        },
      ],
    },
  },
  {
    slug: 'maintenance',
    practiceSlug: 'family-law',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['nashik', 'pune', 'dhule', 'baramati'],
    relatedTopicSlugs: ['divorce', 'child-custody'],
    en: {
      title: 'Maintenance & Interim Support',
      h1: 'Maintenance & Interim Support Guide',
      eyebrow: 'Family Law · Financial Support',
      seoTitle: 'Maintenance & Income Disclosure Guide | Shirsath & Associates',
      seoDescription:
        'Overview of statutory maintenance under BNSS 144 / CrPC 125, Domestic Violence and personal law provisions, and Rajnesh v. Neha disclosures.',
      introduction:
        'Maintenance proceedings secure reasonable interim and final financial provision for eligible spouses, minor children, or aged parents unable to maintain themselves independently during or independent of matrimonial litigation.',
      generalMeaning: [
        'Maintenance may be sought under general procedural provisions (Section 144 BNSS / former Section 125 CrPC), personal marriage enactments (such as Section 24/25 HMA), or the Protection of Women from Domestic Violence Act.',
        'Under Supreme Court binding directions in Rajnesh v. Neha, both parties must file transparent sworn Affidavits of Assets and Liabilities detailing income, dependents, expenses, and pending awards.',
      ],
      commonSituations: [
        'Applications for interim monthly support while main matrimonial or domestic proceedings remain pending.',
        'Enforcement and recovery of unpaid maintenance arrears through judicial execution warrants.',
        'Modification requests reflecting material change in financial circumstances or employment.',
      ],
      relevantDocuments: [
        'Sworn Affidavit of Assets and Liabilities disclosing salary slips, bank statements, ITRs, and monthly expenses.',
        'Marriage proof, children’s school fee receipts, medical bills, and residential rent details.',
        'Prior court orders granting or modifying support in any parallel proceeding.',
      ],
      generalProcess:
        'Following petition presentation and exchange of asset-liability affidavits, courts determine interim maintenance summarily pending detailed income cross-examination for final fixation.',
      whenAdviceRelevant:
        'Complete documentary accuracy in income-liability disclosures prevents adverse judicial inferences and enables adjustment across overlapping maintenance orders.',
      faqs: [
        {
          question: 'Is an Affidavit of Assets and Liabilities mandatory in all maintenance applications?',
          answer:
            'Yes; per Supreme Court directions, both claimant and respondent are required to file standardised sworn financial disclosures.',
        },
        {
          question: 'Can maintenance already awarded in one case be adjusted in another proceeding?',
          answer:
            'Yes; overlapping awards under different enactments must be disclosed so the court sets off or adjusts duplicate amounts fairly.',
        },
      ],
    },
    mr: {
      title: 'पोटगी व अंतरिम निर्वाह भत्ता कार्यवाही',
      h1: 'पोटगी व अंतरिम निर्वाह भत्ता — माहिती',
      eyebrow: 'कौटुंबिक कायदा · निर्वाह सहाय्य',
      seoTitle: 'पोटगी अर्ज व उत्पन्न विवरणपत्र नियम | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'बीएनएसएस कलम १४४ (पूर्वीचे १२५), वैयक्तिक कायदे व मालमत्ता-दायित्व प्रतिज्ञापत्रानुसार पोटगी प्रक्रियेची माहिती.',
      introduction:
        'स्वतःचा उदरनिर्वाह करण्यास असमर्थ जोडीदार, अल्पवयीन मुले किंवा वृद्ध पालक यांच्या गरजेसाठी अंतरिम आणि अंतिम मासिक पोटगी मिळविण्याकरिता पोटगी अर्ज केले जातात.',
      generalMeaning: [
        'भारतीय नागरिक सुरक्षा संहिता कलम १४४ (पूर्वीचे सीआरपीसी कलम १२५), हिंदू विवाह कायदा कलम २४ व २५ किंवा कौटुंबिक हिंसाचार प्रतिबंध कायद्याखाली पोटगी मागता येते.',
        'सर्वोच्च न्यायालयाच्या (रजनेश विरुद्ध नेहा) निर्देशानुसार दोन्ही पक्षकारांना स्वतःचे उत्पन्न, संपत्ती व खर्चाचे शपथपत्र सादर करणे बंधनकारक आहे.',
      ],
      commonSituations: [
        'मुख्य खटला प्रलंबित असताना तातडीने अंतरिम पोटगी मिळविण्याचे अर्ज.',
        'मंजूर झालेली थकीत पोटगी वसूल करण्यासाठी अंमलबजावणी वसुली कार्यवाही.',
        'उत्पन्नात किंवा जबाबदाऱ्यांत लक्षणीय बदल झाल्यास पोटगीत बदल करण्याचा अर्ज.',
      ],
      relevantDocuments: [
        'पगार पत्रक, आयकर विवरणपत्रे, बँक स्टेटमेंट व मासिक खर्चासह मालमत्ता-दायित्व प्रतिज्ञापत्र.',
        'विवाह पुरावे, मुलांच्या शाळेची शुल्क बिले व घरभाडे किंवा वैद्यकीय खर्चाच्या पावत्या.',
        'अन्य कोणत्याही दाव्यात पोटगीचा आदेश झाला असल्यास त्याची प्रत.',
      ],
      generalProcess:
        'अर्ज दाखल झाल्यावर व प्रतिवादीची मालमत्ता-दायित्व शपथपत्रे सादर झाल्यावर न्यायालय प्रथम अंतरिम पोटगी व नंतर अंतिम पोटगीबाबत आदेश देते.',
      whenAdviceRelevant:
        'उत्पन्न व खर्चाचे सर्व तपशील कायदेशीर नमुन्यात अचूक मांडण्यासाठी व समांतर आदेशांचा ताळमेळ तपासण्यासाठी मार्गदर्शन आवश्यक असते.',
      faqs: [
        {
          question: 'पोटगी अर्जामध्ये उत्पन्न व मालमत्तेचे प्रतिज्ञापत्र अनिवार्य आहे का?',
          answer:
            'होय, सर्वोच्च न्यायालयाच्या निर्देशानुसार दोन्ही पक्षांना प्रमाणित शपथपत्रावर उत्पन्न व खर्च जाहीर करणे बंधनकारक असते.',
        },
        {
          question: 'दोन वेगवेगळ्या कायद्यांनुसार पोटगी मागता येते का?',
          answer:
            'वेगवेगळ्या तरतुदींनुसार अर्ज करता येत असला तरी एका प्रकरणात मिळालेल्या रकमेचा तपशील दुसऱ्या न्यायालयास देणे व ती समायोजित करणे आवश्यक असते.',
        },
      ],
    },
  },
  {
    slug: 'child-custody',
    practiceSlug: 'family-law',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['shirpur', 'pune', 'nashik', 'dhule'],
    relatedTopicSlugs: ['divorce', 'maintenance'],
    en: {
      title: 'Child Custody, Visitation & Guardianship',
      h1: 'Child Custody & Visitation Proceedings Guide',
      eyebrow: 'Family Law · Child Welfare',
      seoTitle: 'Child Custody, Visitation & Guardianship | Shirsath & Associates',
      seoDescription:
        'Overview of Guardians and Wards Act custody petitions, paramount child-welfare test, interim visitation rights, and parenting plans.',
      introduction:
        'Child custody and guardianship proceedings determine physical residence, educational and medical decision-making, and structured non-custodial visitation access concerning minor children where parents live separately.',
      generalMeaning: [
        'Governed by the Guardians and Wards Act, 1890 and relevant personal-law guardianship provisions, Indian courts apply one overarching statutory standard: the paramount welfare, stability, schooling continuity, and emotional well-being of the child.',
        'Non-custodial parents ordinarily retain structured visitation rights—in-person, weekend, vacation, or supervised—unless compelling safety grounds demonstrate otherwise.',
      ],
      commonSituations: [
        'Custody petitions ordinarily instituted in the District or Family Court where the minor child currently resides.',
        'Interim visitation and holiday access applications while principal matrimonial disputes are contested.',
        'Recording structured consent parenting schedules between separating parents.',
      ],
      relevantDocuments: [
        'Minor child’s birth certificate, Aadhaar/school enrollment records establishing ordinary residence jurisdiction.',
        'Medical, academic, and caregiving timelines illustrating existing routine stability.',
        'Copies of pending matrimonial filings or prior mediated parenting arrangements.',
      ],
      generalProcess:
        'Proceedings begin before the Family or District Court where the minor ordinarily resides; courts often hear both parents, interview older minors in-camera before the Judge, review interim access, and structure final guardianship terms.',
      whenAdviceRelevant:
        'Careful verification of the minor’s “ordinary residence” test and child-welfare considerations avoids avoidable jurisdictional dismissal and helps frame workable visitation proposals.',
      faqs: [
        {
          question: 'Where is a Guardians and Wards Act custody petition normally filed?',
          answer:
            'Section 9 stipulates that custody petitions must generally be filed before the District/Family Court where the minor child ordinarily resides.',
        },
        {
          question: 'Does visitation access continue even when permanent custody rests with one parent?',
          answer:
            'Courts generally preserve meaningful parent-child visitation schedules aligned with the child’s academic and developmental routine unless harmful.',
        },
      ],
    },
    mr: {
      title: 'बालक ताबा, भेट अधिकार व पालकत्व',
      h1: 'बालक ताबा, भेट अधिकार व पालकत्व — माहिती',
      eyebrow: 'कौटुंबिक कायदा · बालक हित',
      seoTitle: 'बालक ताबा व भेट अधिकार कायदेशीर माहिती | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'पालक व पाल्य कायदा १८९० अंतर्गत अल्पवयीन बालकांचा ताबा, भेट अधिकार व बालकाचे सर्वोच्च हित यांविषयी माहिती.',
      introduction:
        'पती-पत्नी विभक्त झाल्यानंतर अल्पवयीन मुलांचा प्रत्यक्ष ताबा, शैक्षणिक निर्णय व ताबा नसलेल्या पालकाचे भेट अधिकार निश्चित करण्यासाठी बालक ताबा कार्यवाही चालते.',
      generalMeaning: [
        'पालक व पाल्य कायदा (Guardians and Wards Act, 1890) व संबंधित वैयक्तिक कायद्यांनुसार न्यायालय केवळ एकच सर्वोच्च निकष पाहते — तो म्हणजे अल्पवयीन बालकाचे सर्वांगीण कल्याण, शिक्षण व सुरक्षितता.',
        'ताबा एका पालकाकडे असला तरी अपवादात्मक कारणांशिवाय दुसऱ्या पालकास नियमित भेटण्याचा व सुट्टीतील सहवासाचा अधिकार दिला जातो.',
      ],
      commonSituations: [
        'बालक ज्या जिल्ह्यात राहते तेथील कौटुंबिक किंवा जिल्हा न्यायालयात दाखल होणारे ताबा अर्ज.',
        'विवादित खटल्यादरम्यान मुलांना नियमित भेटण्यासाठी अंतरिम भेट अधिकार (Visitation) अर्ज.',
        'दोन्ही पालकांच्या संमतीने शैक्षणिक व सुट्टीच्या वेळापत्रकाचे लेखी पालन मसुदे.',
      ],
      relevantDocuments: [
        'बालकाचा जन्म दाखला व सध्याच्या शाळेचे अथवा राहत्या ठिकाणाचे पुरावे.',
        'बालकाचे आरोग्य, शिक्षण व दैनंदिन देखभालीचे संबंधित कागदपत्रे.',
        'पूर्वीचे वैवाहिक अर्ज किंवा मध्यस्थीमधील समझोत्याचे कागदपत्र.',
      ],
      generalProcess:
        'बालकाच्या नेहमीच्या निवासस्थानाच्या अधिकारक्षेत्रात अर्ज दाखल केल्यानंतर समुपदेशन, आवश्यक असल्यास न्यायाधीशांद्वारे बालकाशी अनौपचारिक संवाद व अंतरिम भेट वेळापत्रक निश्चित केले जाते.',
      whenAdviceRelevant:
        'बालकाच्या निवासस्थानाचे अचूक अधिकारक्षेत्र आणि शैक्षणिक वेळापत्रकाशी सुसंगत भेट प्रस्ताव मांडण्यासाठी कायदेशीर सल्ला आवश्यक असतो.',
      faqs: [
        {
          question: 'बालक ताबा मिळविण्यासाठी अर्ज कोणत्या न्यायालयात करावा लागतो?',
          answer:
            'कलम ९ अन्वये अल्पवयीन बालक सर्वसाधारणपणे ज्या जिल्ह्यात किंवा शहरात राहते तेथील कौटुंबिक किंवा जिल्हा न्यायालयात अर्ज दाखल होतो.',
        },
        {
          question: 'ताबा मिळाला नाही तर पालकांना मुलाला भेटता येते का?',
          answer:
            'होय, बालकाच्या हितास बाधा नसल्यास न्यायालय आठवड्याचे, सणांचे किंवा सुट्ट्यांचे नियमित भेट अधिकार देऊ शकते.',
        },
      ],
    },
  },
  {
    slug: 'property-disputes',
    practiceSlug: 'property-law',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['pune', 'nashik', 'dhule', 'sakri'],
    relatedTopicSlugs: ['property-document-review', 'sale-deed', 'injunction'],
    en: {
      title: 'Immovable Property, Partition & Possession Disputes',
      h1: 'Property, Partition & Possession Disputes Guide',
      eyebrow: 'Property Law · Title & Possession',
      seoTitle: 'Property Disputes & Partition Law | Shirsath & Associates',
      seoDescription:
        'Overview of immovable property disputes, co-owner partition suits, possession recovery, and revenue mutation appeals in Maharashtra.',
      introduction:
        'Property disputes encompass civil and revenue controversies over land ownership, ancestral partition shares, boundary encroachments, possession recovery, and competing claims entered on Maharashtra 7/12 or Property Card records.',
      generalMeaning: [
        'Substantive ownership questions—declaration of title, setting aside void instruments, co-heir ancestral partition and inheritance/succession shares, and recovery of immovable possession—are adjudicated by Civil Courts (often alongside temporary civil injunctions), while mutation accuracy under the Maharashtra Land Revenue Code proceeds before Tahsildar and Sub-Divisional revenue authorities.',
        'Civil title decrees supersede revenue entries, as 7/12 extracts and mutation entries are fiscal records and do not alone establish conclusive ownership.',
      ],
      commonSituations: [
        'Ancestral land or joint-family house partition claims, family settlements, and inheritance or succession rights among coparceners and legal heirs.',
        'Disputes over boundary demarcation, illegal occupation, possession recovery, civil injunctions against alienation, or competing unregistered sale claims.',
        'Appeals against contested RTS Ferfar (mutation) entries alongside parallel civil title suits.',
      ],
      relevantDocuments: [
        'Continuous 7/12 (Satbara) extracts, PR Cards, historical Ferfar mutation registers, and certified survey maps.',
        'Registered sale deeds, partition deeds, wills, or genealogy family-tree records establishing devolution.',
        'Sub-Registrar Index II copies, public notices, and prior Tahsildar or Civil Court orders.',
      ],
      generalProcess:
        'Dispute assessment traces title history backwards to verify whether Civil suit relief (declaration, partition, injunction) or Revenue RTS appeal is maintainable, followed by plaint filing, temporary status-quo preservation, evidence, and decree.',
      whenAdviceRelevant:
        'Early verification prevents limitation lapse under Article 65 / 58 of the Limitation Act and distinguishes civil title claims from pure revenue-mutation objections.',
      faqs: [
        {
          question: 'Does a 7/12 extract alone confer conclusive ownership of land in Maharashtra?',
          answer:
            'No; 7/12 mutation entries serve revenue and fiscal purposes, whereas conclusive ownership disputes must be adjudicated by a Civil Court based on registered instruments and title.',
        },
        {
          question: 'Can a Tahsildar decide title validity of a challenged registered sale deed?',
          answer:
            'No; revenue officers record or amend mutation entries; setting aside or cancelling a registered sale deed lies exclusively within Civil Court jurisdiction.',
        },
      ],
    },
    mr: {
      title: 'स्थावर मालमत्ता, ताबा व वाटप वाद',
      h1: 'स्थावर मालमत्ता, ताबा व वाटप वाद — माहिती',
      eyebrow: 'मालमत्ता कायदा · हक्क व ताबा',
      seoTitle: 'मालमत्ता वाद, वाटप व फेरफार तक्रारी | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'शेतजमीन व घर मालमत्ता वाद, सह-वारसदार वाटप दावे, ताबा वसुली आणि महाराष्ट्र जमीन महसूल फेरफार अपिलांबाबत माहिती.',
      introduction:
        'मालमत्ता वादांमध्ये जमिनीच्या मालकी हक्कावरील दावे, वडिलोपार्जित वाटप, हद्द अतिक्रमण, प्रत्यक्ष ताबा परत मिळविणे आणि सातबारा किंवा मिळकत पत्रिकेवरील नोंदींवरील आक्षेप यांचा समावेश होतो.',
      generalMeaning: [
        'मालकी हक्काची घोषणा, बेकायदेशीर करार रद्द करणे, वडिलोपार्जित वाटप, वारसा हक्क व उत्तराधिकार तसेच प्रत्यक्ष ताबा व दिवाणी मनाई हुकूम यांसंबंधी मूळ दिवाणी दावे दिवाणी न्यायालयापुढे चालतात; तर महसुली फेरफार व हक्क नोंदीबाबतचे RTS अपील तहसीलदार आणि उपविभागीय अधिकाऱ्यांपुढे चालतात.',
        'फेरफार व सातबारा (७/१२) नोंद ही केवळ महसूल कर आकारणीसाठी असते; अंतिम मालकी हक्काचा निर्णय केवळ दिवाणी न्यायालय देते.',
      ],
      commonSituations: [
        'एकत्र कुटुंब किंवा सह-मालकांमधील वडिलोपार्जित शेतजमीन व घराचे कायदेशीर वाटप, कौटुंबिक तडजोड व वारसा हक्क दावे.',
        'मोजणी हद्द अतिक्रमण, ताब्यातील अडथळा, परस्पर विक्री रोखण्यासाठी दिवाणी मनाई हुकूम (Injunction) किंवा बनावट करारांना आव्हान.',
        'तहसीलदार व प्रांताधिकाऱ्यांपुढील वादग्रस्त फेरफार (RTS) अपिले.',
      ],
      relevantDocuments: [
        'सलग जुने व चालू सातबारा उतारे, मिळकत पत्रिका, सर्व फेरफार नोंदी व सरकारी मोजणी नकाशा.',
        'नोंदणीकृत खरेदीखते, वाटणीपत्र, मृत्युपत्र किंवा वंशावळ दस्तऐवज.',
        'निबंधक कार्यालयातील इंडेक्स २ प्रती व पूर्वीचे महसुली किंवा न्यायालयीन आदेश.',
      ],
      generalProcess:
        'संपूर्ण हक्क साखळी तपासल्यानंतर विषयानुसार दिवाणी दावा (हक्क घोषणा/वाटप/मनाई) किंवा महसुली RTS अपील दाखल केले जाते व कागदपत्र पुराव्यानुसार सुनावणी होते.',
      whenAdviceRelevant:
        'दस्तऐवज रद्द करण्याची किंवा वाटपाची मुदत शिल्लक आहे का आणि कोणता मंच सक्षम आहे, हे ठरविण्यासाठी वेळेत तपासणी आवश्यक असते.',
      faqs: [
        {
          question: 'फक्त सातबारा उताऱ्यावर नाव असणे म्हणजे अंतिम मालकी हक्क ठरतो का?',
          answer:
            'नाही; सातबारा नोंद ही महसुली व कर आकारणी नोंद आहे. मालकी हक्काचा अंतिम निर्णय नोंदणीकृत दस्तऐवज व दिवाणी न्यायालयाच्या हुकूमनाम्यानुसारच ठरतो.',
        },
        {
          question: 'नोंदणीकृत खरेदीखत तहसीलदार रद्द करू शकतात का?',
          answer:
            'नाही; नोंदणीकृत दस्तऐवज रद्द करण्याचा किंवा अवैध ठरविण्याचा अधिकार केवळ दिवाणी न्यायालयासच असतो.',
        },
      ],
    },
  },
  {
    slug: 'property-document-review',
    practiceSlug: 'property-law',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['sakri', 'sinnar', 'pune', 'nashik'],
    relatedTopicSlugs: ['property-disputes', 'sale-deed', 'agreements'],
    en: {
      title: 'Property Title & Document Review (Due Diligence)',
      h1: 'Property Title & Document Review Guide',
      eyebrow: 'Property Law · Due Diligence',
      seoTitle: 'Property Title & Document Review | Shirsath & Associates',
      seoDescription:
        'How title search, 7/12 Ferfar verification, Sub-Registrar Index II scrutiny, NA orders, and encumbrance checks work before buying property.',
      introduction:
        'Property document review (title due diligence) examines public revenue entries, Sub-Registrar encumbrance records, and prior conveyance chains before entering a sale agreement, mortgage, or development commitment.',
      generalMeaning: [
        'Effective scrutiny verifies whether the proposed seller holds clear, marketable, and unencumbered authority to convey—tracing ancestral devolution, family settlement or partition terms, inheritance/succession shares, verified possession, and absence of lis pendens suits or Civil Court injunctions—noting that 7/12 extracts alone do not establish legal ownership.',
        'Scope of examination depends strictly upon records produced and public indices accessible rather than assuming undisclosed historical defects.',
      ],
      commonSituations: [
        'Pre-purchase title verification of agricultural plots, non-agricultural residential layouts, or cooperative flats.',
        'Checking Maharashtra Tenancy & Agricultural Lands restrictions, Fragmentation Act rules, or Collector conversion approvals.',
        'Verifying release of earlier bank mortgages and completion/occupancy documentation.',
      ],
      relevantDocuments: [
        'Prior chain of registered deeds, wills, or partition instruments plus Sub-Registrar Index II search entries.',
        'Updated 7/12 extracts, 8A khatas, Ferfar mutation extracts, City Survey property cards, and demarcation maps.',
        'NA (Non-Agricultural) conversion orders, sanctioned building plans, RERA/society NOCs, and bank release deeds.',
      ],
      generalProcess:
        'Review compares seller names across registered deeds with current revenue records, traces every mutation entry link by link, screens statutory land-tenure restrictions, and flags defects or missing heir consents in writing prior to stamp duty payment.',
      whenAdviceRelevant:
        'Conducting scrutiny before paying token earnest sums or executing agreements prevents committing funds into defective or restricted titles.',
      faqs: [
        {
          question: 'Why are both Sub-Registrar Index II records and 7/12 Ferfar extracts inspected together?',
          answer:
            'Index II records confirm registered conveyances or mortgages, while Ferfar entries show how ownership changes were actually mutated in revenue books.',
        },
        {
          question: 'What special statutory conditions are screened in rural or tribal belt land checks?',
          answer:
            'Transfer conditions under Maharashtra Land Revenue Code Section 36/36A, Fragmentation laws, and Collector permission covenants are examined from the record.',
        },
      ],
    },
    mr: {
      title: 'मालमत्ता हक्क व दस्तऐवज तपासणी',
      h1: 'मालमत्ता हक्क व कागदपत्र तपासणी — माहिती',
      eyebrow: 'मालमत्ता कायदा · दस्तऐवज पडताळणी',
      seoTitle: 'मालमत्ता टायटल सर्च व कागदपत्र तपासणी | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'जमीन किंवा घर खरेदीपूर्वी सातबारा, फेरफार नोंदी, निबंधक इंडेक्स २ शोध, बोजा व अकृषिक (NA) परवानग्या कशा तपासल्या जातात याबाबत माहिती.',
      introduction:
        'मालमत्ता खरेदी व्यवहार, गहाणखत किंवा विकास करार करण्यापूर्वी संबंधित मालमत्तेची मालकी हक्क साखळी, महसुली फेरफार आणि निबंधक कार्यालयातील बोजा यांची सखोल तपासणी करणे म्हणजे दस्तऐवज पडताळणी होय.',
      generalMeaning: [
        'या तपासणीतून विक्रेत्याचा कायदेशीर मालकी अधिकार निर्विवाद आहे का—यामध्ये वडिलोपार्जित हक्क साखळी, वाटणी व वारसा हक्क नोंदी, प्रत्यक्ष ताबा स्थिती, प्रलंबित दिवाणी दावे किंवा मनाई हुकूम (Injunction) तसेच तुकडेबंदी किंवा परवानगी अटी आहेत का—हे स्पष्ट होते; केवळ सातबारा उताऱ्यावरून अंतिम मालकी ठरत नाही.',
        'तपासणीची व्याप्ती ही प्रत्यक्ष सादर केलेली कागदपत्रे व उपलब्ध शासकीय अभिलेखांवर अवलंबून असते.',
      ],
      commonSituations: [
        'शेतजमीन, एनए प्लॉट किंवा गृहनिर्माण संस्थेतील फ्लॅट खरेदीपूर्वी हक्क तपासणी.',
        'तुकडेबंदी कायदा, कुळ कायदा किंवा जिल्हाधिकारी पूर्वपरवानगीच्या अटी तपासणे.',
        'मागील बँक कर्जाचा बोजा पूर्णपणे उतरला आहे का (रिलीज डीड) याची खात्री करणे.',
      ],
      relevantDocuments: [
        'मागील सर्व नोंदणीकृत खरेदीखते व दुय्यम निबंधक कार्यालयातील इंडेक्स २ शोध नोंदी.',
        'ताजे सातबारा उतारे, खाते ८अ, सर्व संबंधित फेरफार नोंदी व नगर भूमापन मिळकत पत्रिका.',
        'अकृषिक (NA) आदेश, मंजूर बांधकाम आराखडा, सोसायटी ना-हरकत व कर्जमुक्ती दस्तऐवज.',
      ],
      generalProcess:
        'नोंदणीकृत दस्तऐवजांमधील नावे व क्षेत्रफळाची तुलना सातबारा व फेरफार नोंदींशी करून प्रत्येक टप्प्याची लिंक तपासली जाते व त्रुटी लेखी स्वरूपात नमूद केल्या जातात.',
      whenAdviceRelevant:
        'इसार रक्कम देण्यापूर्वी व मुद्रांक शुल्क भरण्यापूर्वी ही तपासणी केल्यास अडकलेल्या किंवा वादग्रस्त व्यवहारांचा धोका टळतो.',
      faqs: [
        {
          question: 'सातबारासोबतच निबंधक कार्यालयातील सर्च रिपोर्ट पाहणे का गरजेचे असते?',
          answer:
            'सातबारावर नोंदी येण्यापूर्वी किंवा खाजगी गहाणखत-इसारपावत्या झाल्यास त्यांची माहिती निबंधक कार्यालयातील इंडेक्स २ नोंदींमधून स्पष्ट होते.',
        },
        {
          question: 'शेतजमीन खरेदीत कोणते विशेष कायदेशीर निर्बंध तपासले जातात?',
          answer:
            'भोगवटा वर्ग २ च्या अटी, तुकडेबंदी मर्यादा, कुळ हक्क व महाराष्ट्र जमीन महसूल संहिता कलम ३६/३६अ मधील परवानगी आवश्यक आहे का हे तपासले जाते.',
        },
      ],
    },
  },
  {
    slug: 'sale-deed',
    practiceSlug: 'property-law',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['haveli', 'pune', 'nashik', 'dhule'],
    relatedTopicSlugs: ['property-document-review', 'agreements', 'property-disputes'],
    en: {
      title: 'Sale Deeds, Agreements & Registration Formalities',
      h1: 'Sale Deeds & Property Registration Guide',
      eyebrow: 'Property Law · Conveyance & Registration',
      seoTitle: 'Sale Deed Drafting & Registration Law | Shirsath & Associates',
      seoDescription:
        'Understanding Agreement to Sell vs registered Sale Deed under Transfer of Property Act, Section 17 Registration Act, and Maharashtra Stamp Act.',
      introduction:
        'A Sale Deed (Conveyance) is the registered legal instrument under Section 54 of the Transfer of Property Act that effects final transfer of ownership over immovable property from vendor to purchaser.',
      generalMeaning: [
        'Under Section 17 of the Indian Registration Act and the Transfer of Property Act, transfer of tangible immovable property valued above rupees one hundred does not convey legal title merely through an Agreement to Sell (Sathekhat) or notarised document—compulsory registration with proper stamp duty is mandatory.',
        'Drafting precision covers property schedule measurements, boundaries, encumbrance indemnities, payment receipts, and possession delivery covenants.',
      ],
      commonSituations: [
        'Distinguishing earnest Agreements to Sell with performance timelines from final registered Sale Deeds.',
        'Drafting property schedules matching exact guntha/hectare or built-up carpet square meters and boundaries.',
        'Addressing missing statutory clearances prior to Sub-Registrar execution slots.',
      ],
      relevantDocuments: [
        'Draft or earlier title deeds, latest 7/12 / Property Card, PAN/Aadhaar particulars of parties and witnesses.',
        'Ready Reckoner valuation sheet, stamp duty & registration fee challans (GRAS), and TDS payment receipts where applicable.',
        'Approved layout/society share certificate or Section 63/collector permissions where required by law.',
      ],
      generalProcess:
        'After title clearance and consideration verification, the conveyance draft is prepared with verified property schedule, stamp duty is assessed under the Maharashtra Stamp Act, and parties appear before the Sub-Registrar for biometric execution and document indexing.',
      whenAdviceRelevant:
        'Pre-execution scrutiny ensures all conditions precedent, tax/TDS receipts, and boundary recitals are legally accurate before permanent registration.',
      faqs: [
        {
          question: 'Does a notarised sale agreement or unregistered Sathekhat transfer legal ownership?',
          answer:
            'No; settled law clarifies that immovable property ownership transfers only through a duly stamped and registered Sale Deed before the Sub-Registrar.',
        },
        {
          question: 'Why must boundary descriptions in the Sale Deed strictly match current survey records?',
          answer:
            'Boundary ambiguity leads to demarcation disputes, bank loan objections, and difficulties during subsequent revenue mutation.',
        },
      ],
    },
    mr: {
      title: 'खरेदीखत, करार व दस्त नोंदणी प्रक्रिया',
      h1: 'खरेदीखत व दस्त नोंदणी प्रक्रिया — माहिती',
      eyebrow: 'मालमत्ता कायदा · हस्तांतरण व नोंदणी',
      seoTitle: 'खरेदीखत व नोंदणी प्रक्रिया माहिती | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'साठेखत व नोंदणीकृत खरेदीखत यांतील फरक, मालमत्ता हस्तांतरण कायदा, मुद्रांक शुल्क व दुय्यम निबंधक नोंदणी प्रक्रियेविषयी माहिती.',
      introduction:
        'स्थावर मालमत्तेची अंतिम मालकी एका व्यक्तीकडून दुसऱ्या व्यक्तीकडे कायदेशीररीत्या हस्तांतरित करणारा नोंदणीकृत दस्तऐवज म्हणजे खरेदीखत (Sale Deed) होय.',
      generalMeaning: [
        'मालमत्ता हस्तांतरण कायदा कलम ५४ व भारतीय नोंदणी कायदा कलम १७ अन्वये केवळ साठेखत किंवा नोटरी कराराद्वारे मालकी हक्क प्राप्त होत नाही; योग्य मुद्रांक शुल्क भरून दुय्यम निबंधक कार्यालयात नोंदणीकृत खरेदीखत करणे अनिवार्य असते.',
        'खरेदीखतामध्ये मालमत्तेचे अचूक क्षेत्रफळ, चतुःसीमा, मोबदला व्यवहार, ताबा सुपूर्दगी व हक्काची हमी स्पष्टपणे नोंदवावी लागते.',
      ],
      commonSituations: [
        'मुदतीचे इसार साठेखत आणि अंतिम नोंदणीकृत खरेदीखत यांतील अटी निश्चित करणे.',
        'सातबारा किंवा मिळकत पत्रिकेप्रमाणे अचूक चतुःसीमा व क्षेत्रफळ मसुदा तयार करणे.',
        'दस्त नोंदणीपूर्वी आवश्यक असणाऱ्या पूर्वपरवानग्या व थकबाकी नसल्याची खात्री करणे.',
      ],
      relevantDocuments: [
        'मागील खरेदीखते, चालू सातबारा/मिळकत पत्रिका आणि खरेदीदार-विक्रेता व साक्षीदारांची ओळखपत्रे.',
        'रेडी रेकनर मूल्य तक्ता, मुद्रांक शुल्क व नोंदणी फी चलन (GRAS) तसेच लागू असल्यास TDS पावत्या.',
        'सोसायटी भाग प्रमाणपत्र, मंजूर आराखडा किंवा शासकीय विक्री परवानगी पत्र.',
      ],
      generalProcess:
        'कागदपत्र तपासणीनंतर खरेदीखताचा अंतिम मसुदा तयार होतो, महाराष्ट्र मुद्रांक कायद्यानुसार मुद्रांक शुल्क व नोंदणी शुल्क भरले जाते आणि दुय्यम निबंधक कार्यालयात पक्षकारांच्या सही-बायोमेट्रिकद्वारे दस्त नोंदविला जातो.',
      whenAdviceRelevant:
        'मुद्रांक शुल्क भरण्यापूर्वी व नोंदणीपूर्वी सर्व अटी व वर्णन अचूक असल्याची कायदेशीर तपासणी करून घेणे आवश्यक असते.',
      faqs: [
        {
          question: 'नोटरी केलेले साठेखत किंवा करार म्हणजे मालमत्तेची मालकी मिळते का?',
          answer:
            'नाही; कायद्यानुसार शंभर रुपयांपेक्षा अधिक मूल्याच्या स्थावर मालमत्तेची मालकी केवळ नोंदणीकृत खरेदीखताद्वारेच हस्तांतरित होते.',
        },
        {
          question: 'दस्त नोंदणीनंतर सातबारा किंवा मिळकत पत्रिकेवर नाव लावण्यासाठी काय करावे लागते?',
          answer:
            'खरेदीखताच्या नोंदणीनंतर इंडेक्स २ व नोंदणीकृत दस्ताच्या प्रतीसह महसूल अथवा नगर भूमापन विभागाकडे फेरफार नोंदणी करावी लागते.',
        },
      ],
    },
  },
  {
    slug: 'legal-notice',
    practiceSlug: 'legal-drafting',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['malegaon', 'pune', 'nashik', 'dhule'],
    relatedTopicSlugs: ['civil-disputes', 'banking-disputes', 'recovery-of-money'],
    en: {
      title: 'Statutory & Contractual Legal Notices',
      h1: 'Legal Notices & Statutory Replies Guide',
      eyebrow: 'Legal Drafting · Formal Notice',
      seoTitle: 'Statutory & Contractual Legal Notices | Shirsath & Associates',
      seoDescription:
        'Overview of formal legal demand notices, Section 138 NI Act 30-day notices, Section 80 CPC public notices, and structured notice replies.',
      introduction:
        'A legal notice is a formal written communication setting out verified material facts, contractual or statutory breaches, and specific legal compliance demanded before initiating civil or statutory court proceedings.',
      generalMeaning: [
        'Certain statutes expressly mandate strict pre-action notice periods before filing a case—such as 30 days from bank return memo under Section 138 Negotiable Instruments Act, two months under Section 80 CPC against Government/public officers, or tenancy/contractual cure clauses.',
        'Even where non-mandatory, clear measured notices establish good-faith written record of breach and afford parties an opportunity to resolve disputes prior to litigation.',
      ],
      commonSituations: [
        'Statutory 15-day payment demand notices following dishonour of cheques under Section 138 NI Act.',
        'Pre-suit contractual breach, lease termination, or commercial recovery notices and rejoinder replies.',
        'Responding carefully to adverse legal notices to avoid unintended factual admissions.',
      ],
      relevantDocuments: [
        'Executed agreement/lease/invoice terms specifying notice addresses, cure windows, and dispute clauses.',
        'Original cheque, bank return memo, and proof of presentation date in cheque dishonour notices.',
        'Registered Speed Post / RPAD dispatch receipts and delivery tracking confirmations.',
      ],
      generalProcess:
        'Counsel verifies chronological dates against contractual or statutory windows, drafts factual notice clauses without exaggerated claims, dispatches via verifiable registered postal modes, and tracks delivery confirmation for limitation calculation.',
      whenAdviceRelevant:
        'Issuing or replying to notices carelessly can bind a party to damaging factual admissions or miss fatal statutory notice deadlines.',
      faqs: [
        {
          question: 'Within how many days must a cheque dishonour demand notice be sent?',
          answer:
            'Under Section 138(b) of the Negotiable Instruments Act, the statutory written notice must be dispatched within 30 days of receiving bank intimation of dishonour.',
        },
        {
          question: 'Should a legal notice received by post be ignored if claims seem false?',
          answer:
            'No; failing to issue a timely factual reply to an adverse notice may be argued later in trial as acquiescence to uncontroverted assertions.',
        },
      ],
    },
    mr: {
      title: 'वैधानिक व करारविषयक कायदेशीर नोटिसा',
      h1: 'कायदेशीर नोटिसा व उत्तरांची प्रक्रिया माहिती',
      eyebrow: 'मसुदा लेखन · कायदेशीर नोटीस',
      seoTitle: 'कायदेशीर नोटीस व वैधानिक उत्तर प्रक्रिया | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'कलम १३८ धनादेश अनादर नोटीस, कलम ८० शासकीय नोटीस, भाडेकरार व करारभंग नोटिसा आणि अचूक लेखी उत्तरांबाबत माहिती.',
      introduction:
        'कायदेशीर नोटीस हा असा अधिकृत लेखी पत्रव्यवहार असतो ज्याद्वारे विरुद्ध पक्षास घटनेची वस्तुस्थिती, कराराचा किंवा कायद्याचा भंग आणि अपेक्षित कायदेशीर पूर्ततेची स्पष्ट सूचना दिली जाते.',
      generalMeaning: [
        'काही कायद्यांत दावा दाखल करण्यापूर्वी ठराविक मुदतीची नोटीस पाठविणे अनिवार्य असते — जसे की कलम १३८ धनादेश अनादर प्रकरणांत बँक मेमोपासून ३० दिवसांत नोटीस किंवा शासकीय अधिकाऱ्यांविरुद्ध कलम ८० अंतर्गत दोन महिन्यांची नोटीस.',
        'तसेच मिळालेल्या कायदेशीर नोटिसीस वेळेत व अचूक उत्तर देणे भविष्यातील न्यायालयीन बचावासाठी अत्यंत महत्त्वाचे असते.',
      ],
      commonSituations: [
        'धनादेश अनादर झाल्यानंतर कलम १३८ अन्वये १५ दिवसांच्या मुदतीची मागणी नोटीस पाठविणे.',
        'करारभंग, थकबाकी वसुली, भाडेकरार संपुष्टात आणणे किंवा मालमत्ता हक्काबाबत नोटीस.',
        'विरुद्ध पक्षाकडून आलेल्या नोटिसीस कायदेशीर तथ्यांसह मोजके व अचूक उत्तर देणे.',
      ],
      relevantDocuments: [
        'संबंधित करारनामा, भाडेकरार किंवा बिलांमधील नोटीस पाठविण्याचा अधिकृत पत्ता व मुदत अटी.',
        'धनादेश प्रकरण असल्यास मूळ धनादेश व बँक रिटर्न मेमोची तारीख.',
        'स्पीड पोस्ट / रजिस्टर्ड एडी पावती व पोच मिळाल्याचा ट्रॅकिंग पुरावा.',
      ],
      generalProcess:
        'घटनाक्रमाच्या तारखा व करारातील तरतुदी तपासून संयत व वस्तुनिष्ठ मसुदा तयार केला जातो, रजिस्टर्ड टपालाने पाठवून पोचपावती पुराव्यासाठी जतन केली जाते.',
      whenAdviceRelevant:
        'घाइघाईने किंवा चुकीचे विधान असलेली नोटीस पाठविल्यास वा उत्तर न दिल्यास न्यायालयीन खटल्यात मोठी अडचण निर्माण होऊ शकते.',
      faqs: [
        {
          question: 'धनादेश बाउन्स झाल्यानंतर कायदेशीर नोटीस किती दिवसांत पाठवावी लागते?',
          answer:
            'बँकेकडून धनादेश परत आल्याची माहिती मिळाल्यापासून ३० दिवसांच्या आत लेखी मागणी नोटीस पाठविणे वैधानिकरीत्या अनिवार्य असते.',
        },
        {
          question: 'खोटी नोटीस आली असल्यास तिला उत्तर देणे गरजेचे असते का?',
          answer:
            'होय; वेळेत लेखी उत्तर देऊन आरोप फेटाळून लावणे न्यायालयात आपली बाजू भक्कम ठेवण्यासाठी उपयुक्त ठरते.',
        },
      ],
    },
  },
  {
    slug: 'agreements',
    practiceSlug: 'legal-drafting',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['pune', 'nashik', 'dhule', 'baramati'],
    relatedTopicSlugs: ['sale-deed', 'legal-notice', 'loan-documentation'],
    en: {
      title: 'Agreements, Deeds & Contractual Instruments',
      h1: 'Agreements & Contractual Drafting Guide',
      eyebrow: 'Legal Drafting · Commercial & Civil Contracts',
      seoTitle: 'Agreements & Legal Instrument Drafting | Shirsath & Associates',
      seoDescription:
        'Factual guide to drafting and reviewing partnership deeds, service contracts, leave-and-licence agreements, MOUs, and stamp compliance.',
      introduction:
        'Bespoke legal drafting translates mutually settled party terms into enforceable written agreements aligned with the Indian Contract Act, Maharashtra Stamp Act, and Registration Act formalities.',
      generalMeaning: [
        'Standardized copy-paste templates frequently leave gaps around payment milestones, force majeure, termination notice periods, indemnity limits, jurisdiction, and dispute resolution—creating costly ambiguity during performance disputes.',
        'Where an agreement affects immovable property tenancy or creation of rights (such as long leases or partnership real-estate transfers), applicable stamp duty and compulsory registration rules must be assessed simultaneously.',
      ],
      commonSituations: [
        'Leave-and-licence residential/commercial occupancy agreements (Section 55 Maharashtra Rent Control Act registration).',
        'Partnership deeds, service contracts, vendor MOUs, and family settlement memoranda.',
        'Clause-by-clause vetting of counterpart drafts prior to corporate or individual signature.',
      ],
      relevantDocuments: [
        'Written term sheet detailing commercial consideration, deliverables, lock-in, and termination terms.',
        'Identity/authorization proofs (board resolution, partner authority, property ownership extract for licence deeds).',
        'Prior agreements or addenda if renewing or amending an existing relationship.',
      ],
      generalProcess:
        'Instructions are screened for statutory legality, essential clauses (definitions, scope, consideration, confidentiality, termination, dispute forum) are drafted cleanly, Maharashtra stamp duty is checked, and execution or registration guidance is finalized.',
      whenAdviceRelevant:
        'Professional review prior to signing locks out ambiguous liability clauses and ensures instruments remain admissible in evidence if challenged later.',
      faqs: [
        {
          question: 'Are Maharashtra residential Leave & Licence agreements required to be registered?',
          answer:
            'Yes; Section 55 of the Maharashtra Rent Control Act mandates written registration of leave-and-licence agreements with the Sub-Registrar (including e-registration).',
        },
        {
          question: 'Why does inadequate stamp duty create problems later in court?',
          answer:
            'Under the Maharashtra Stamp Act, insufficiently stamped instruments cannot generally be admitted in evidence until impounded and deficient duty/penalty is paid.',
        },
      ],
    },
    mr: {
      title: 'करारनामे, दस्तऐवज व लेखी अटी मसुदे',
      h1: 'करारनामे व कायदेशीर मसुदा लेखन माहिती',
      eyebrow: 'मसुदा लेखन · व्यावसायिक व नागरी करार',
      seoTitle: 'करारनामे व दस्तऐवज मसुदा लेखन | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'भागीदारी करार, भाडे व लिव्ह अँड लायसन्स करार, सामंजस्य करार (MOU), मुद्रांक शुल्क व दस्त नोंदणीबाबत कायदेशीर माहिती.',
      introduction:
        'भारतीय करार कायदा, महाराष्ट्र मुद्रांक अधिनियम व नोंदणी कायद्यातील तरतुदीनुसार दोन्ही पक्षांच्या सहमत अटी स्पष्ट, कायदेशीर व पुराव्यास ग्राह्य स्वरूपात मांडणे म्हणजे करार मसुदा लेखन होय.',
      generalMeaning: [
        'तयार नमुन्यांमधील करारांत अनेकदा पैसे देण्याच्या अटी, करार संपुष्टात आणण्याची प्रक्रिया, नुकसानभरपाई मर्यादा व वाद निवारण न्यायालय यांबाबत अस्पष्टता राहते.',
        'विशेषतः लिव्ह अँड लायसन्स किंवा भागीदारी करारात योग्य मुद्रांक शुल्क आणि आवश्यक तेथे नोंदणी न झाल्यास न्यायालयीन पुराव्यात अडचण येऊ शकते.',
      ],
      commonSituations: [
        'निवासी व व्यावसायिक लिव्ह अँड लायसन्स (भाडे) करार आणि ई-नोंदणी प्रक्रिया.',
        'भागीदारी करार, सेवा करार, पुरवठा करार आणि कौटुंबिक तडजोड मसुदे.',
        'समोरच्या पक्षाने दिलेल्या कराराच्या मसुद्याची स्वाक्षरीपूर्वी कलमनिहाय तपासणी.',
      ],
      relevantDocuments: [
        'पक्षकारांचा तपशील, व्यवहाराचे स्वरूप, मोबदला, कालावधी व रद्द करण्याच्या अटींची माहिती.',
        'मालमत्तेशी संबंधित करार असल्यास मालकी हक्क कागदपत्रे व ओळख पुरावे.',
        'संस्था किंवा कंपनी असल्यास स्वाक्षरी अधिकाराचे ठराव पत्र.',
      ],
      generalProcess:
        'अटींची कायदेशीर वैधता तपासून स्पष्ट कलमे तयार केली जातात, महाराष्ट्र मुद्रांक कायद्यानुसार मुद्रांक शुल्काची तपासणी करून सही व नोंदणीची प्रक्रिया पूर्ण केली जाते.',
      whenAdviceRelevant:
        'करारावर स्वाक्षरी करण्यापूर्वी मसुदा तपासल्यास एकतर्फी अटी व भविष्यातील वाद टळतात.',
      faqs: [
        {
          question: 'महाराष्ट्रात लिव्ह अँड लायसन्स भाडेकरार नोंदणी करणे बंधनकारक आहे का?',
          answer:
            'होय, महाराष्ट्र भाडे नियंत्रण कायद्याच्या कलम ५५ नुसार प्रत्येक लिव्ह अँड लायसन्स करार लेखी व नोंदणीकृत करणे आवश्यक असते.',
        },
        {
          question: 'कमी स्टॅम्प पेपरवर करार केल्यास काय अडचण येते?',
          answer:
            'अपुऱ्या मुद्रांकाचा दस्तऐवज न्यायालयात पुरावा म्हणून ग्राह्य धरला जात नाही; त्यावर दंड भरल्यानंतरच पुढील प्रक्रिया होते.',
        },
      ],
    },
  },
  {
    slug: 'affidavits',
    practiceSlug: 'legal-drafting',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['dhule', 'pune', 'nashik', 'nandurbar'],
    relatedTopicSlugs: ['agreements', 'legal-notice'],
    en: {
      title: 'Affidavits, Declarations & Indemnity Instruments',
      h1: 'Affidavits & Solemn Declarations Guide',
      eyebrow: 'Legal Drafting · Sworn Statements',
      seoTitle: 'Affidavits, Declarations & Indemnities | Shirsath & Associates',
      seoDescription:
        'Overview of judicial/non-judicial affidavits, verification clauses, notarization vs oath attestation, and indemnity bonds in Maharashtra.',
      introduction:
        'Affidavits and solemn declarations are written statements of verifiable facts confirmed on oath or solemn affirmation before an authorized Notary Public, Executive Magistrate, or Court Oath Officer.',
      generalMeaning: [
        'Court pleadings, interim applications, and evidence affidavits under Order XVIII Rule 4 CPC must distinguish strictly between matters within the deponent’s personal knowledge and information derived from verified records, as false verification attracts penal consequences.',
        'Indemnity bonds and unilateral declarations similarly require precise factual boundaries without overstating authority.',
      ],
      commonSituations: [
        'Court evidence affidavits, service/address verifications, and interim stay affidavits.',
        'Heirship/name-discrepancy/revenue-office declarations required by public authorities.',
        'Loss-of-document indemnity undertakings drafted accurately on Maharashtra stamp paper.',
      ],
      relevantDocuments: [
        'Deponent government identity records matching exact spelling, age, and residential address.',
        'Underlying certificates, receipts, or pleadings referenced inside paragraphs of the statement.',
        'Specific statutory authority or bank format note if requested by an institution.',
      ],
      generalProcess:
        'Material facts are organized in numbered chronological paragraphs separating personal knowledge from documentary belief, verified with proper verification clause, stamped where non-judicial, and attested personally before an authorized Notary or Magistrate.',
      whenAdviceRelevant:
        'Accurate verification clauses prevent procedural rejection by courts or offices and protect the deponent against unintended factual overstatements.',
      faqs: [
        {
          question: 'Can a third person sign an affidavit on someone else’s behalf without authority?',
          answer:
            'An affidavit can only be sworn by the person having personal knowledge of facts or duly authorized signatory reciting the verifiable source of knowledge.',
        },
        {
          question: 'Why must court affidavits avoid legal arguments inside factual paragraphs?',
          answer:
            'Under CPC Order XIX Rule 3, affidavits must state verifiable facts concisely rather than legal conclusions or argumentative submissions.',
        },
      ],
    },
    mr: {
      title: 'प्रतिज्ञापत्रे, घोषणापत्रे व हमीपत्र दस्तऐवज',
      h1: 'प्रतिज्ञापत्रे व घोषणापत्र दस्तऐवज — माहिती',
      eyebrow: 'मसुदा लेखन · शपथपत्रे व घोषणा',
      seoTitle: 'प्रतिज्ञापत्र व घोषणापत्र मसुदा माहिती | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'न्यायालयीन व प्रशासकीय प्रतिज्ञापत्रे (Affidavits), सत्यता पडताळणी, नोटरी प्रमाणीकरण व क्षतिपूर्ती बंधपत्रांची कायदेशीर माहिती.',
      introduction:
        'प्रतिज्ञापत्र (Affidavit) म्हणजे अधिकृत नोटरी, कार्यकारी दंडाधिकारी किंवा न्यायालयीन अधिकाऱ्यासमोर शपथेवर किंवा गांभीर्यपूर्वक कथन केलेल्या वस्तुस्थितीचा लेखी दस्तऐवज होय.',
      generalMeaning: [
        'दिवाणी न्यायालयीन पुराव्याची प्रतिज्ञापत्रे किंवा प्रशासकीय घोषणापत्रांमध्ये स्वतःच्या प्रत्यक्ष माहितीचे मुद्दे व दस्तऐवजांच्या आधारे केलेले कथन स्पष्टपणे वेगळे नमूद करणे आवश्यक असते; चुकीची माहिती देणे दंडनीय ठरू शकते.',
        'नुकसानभरपाई हमीपत्रे (Indemnity Bonds) व वारसा संदर्भातील प्रतिज्ञापत्रांत वस्तुस्थितीची अचूक नोंद असणे गरजेचे असते.',
      ],
      commonSituations: [
        'दिवाणी खटल्यांतील पुरावा प्रतिज्ञापत्रे (Evidence Affidavits) आणि अंतरिम अर्ज शपथपत्रे.',
        'महसूल कार्यालय, नाव बदल, हरवलेल्या कागदपत्रांची नुकसानभरपाई व ओळख पुष्टी प्रतिज्ञापत्रे.',
        'बँक किंवा संस्थेने मागितलेली वैधानिक घोषणापत्रे व हमीपत्रे.',
      ],
      relevantDocuments: [
        'प्रतिज्ञापत्र करणाऱ्या व्यक्तीचे अचूक नाव, वय व पत्ता असलेले शासकीय ओळखपत्र.',
        'शपथपत्रात संदर्भ दिलेली मूळ प्रमाणपत्रे किंवा नोंदींच्या प्रती.',
        'संबंधित न्यायालयीन अर्ज क्रमांक किंवा कार्यालयाची सूचना.',
      ],
      generalProcess:
        'कालक्रमानुसार अनुक्रमांकित परिच्छेदांत अचूक वस्तुस्थिती लिहून शेवटी सत्यता पडताळणी परिच्छेद जोडला जातो आणि लागू मुद्रांकावर प्रत्यक्ष सही करून नोटरी किंवा अधिकाऱ्यासमोर प्रमाणित केले जाते.',
      whenAdviceRelevant:
        'न्यायालयीन तांत्रिक आक्षेप टाळण्यासाठी व चुकीची जबाबदारी अंगावर येऊ नये म्हणून मसुद्याची तपासणी उपयुक्त ठरते.',
      faqs: [
        {
          question: 'न्यायालयीन प्रतिज्ञापत्रात कायद्याचे युक्तिवाद लिहिता येतात का?',
          answer:
            'नाही; दिवाणी संहितेनुसार प्रतिज्ञापत्रात केवळ सत्य व प्रत्यक्ष घटनेचे मुद्दे असावेत, कायदेशीर युक्तिवाद स्वतंत्रपणे मांडले जातात.',
        },
        {
          question: 'नोटरी केलेले प्रतिज्ञापत्र पूर्ण होण्यासाठी स्वतः हजर राहावे लागते का?',
          answer:
            'होय, शपथेवर सही व ओळख पडताळणीसाठी प्रतिज्ञापत्र करणाऱ्या व्यक्तीची प्रत्यक्ष उपस्थिती आवश्यक असते.',
        },
      ],
    },
  },
  {
    slug: 'loan-documentation',
    practiceSlug: 'banking-finance',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['niphad', 'pune', 'nashik', 'dhule'],
    relatedTopicSlugs: ['banking-disputes', 'recovery-matters', 'agreements'],
    en: {
      title: 'Loan Agreements, Mortgages & Security Scrutiny',
      h1: 'Loan & Security Documentation Guide',
      eyebrow: 'Banking & Finance · Credit & Security',
      seoTitle: 'Loan & Mortgage Documentation Review | Shirsath & Associates',
      seoDescription:
        'Overview of loan facility covenants, equitable vs registered mortgages, hypothecation, guarantee deeds, and title clearance review.',
      introduction:
        'Loan documentation encompasses examining facility sanction letters, hypothecation deeds, mortgage creation records, and guarantor undertakings for institutional lenders, cooperative credit bodies, and commercial or individual borrowers.',
      generalMeaning: [
        'Under the Transfer of Property Act and banking regulations, secured credit relies on valid creation and registration of security interests (such as registered simple mortgage vs equitable deposit of title deeds), proper stamp duty under the Maharashtra Stamp Act, and ROC/CERSAI filing compliance where applicable.',
        'Borrowers and guarantors benefit from clear comprehension of default triggers, penal interest covenants, and co-obligant liability prior to signing.',
      ],
      commonSituations: [
        'Scrutiny of property title and security creation before disbursal by cooperative or commercial credit institutions.',
        'Reviewing personal guarantee obligations, indemnity terms, and repayment schedule covenants for borrowers.',
        'Completing post-repayment Release Deeds, No-Dues Confirmations, and 7/12 encumbrance removal.',
      ],
      relevantDocuments: [
        'Sanction letter, principal loan facility agreement, guarantee agreement, and promissory notes.',
        'Original property chain submitted for mortgage creation alongside Index II / 7/12 mutation noting encumbrance.',
        'Statement of account and No-Dues confirmation upon closure.',
      ],
      generalProcess:
        'Counsel checks facility covenants against sanction approvals, confirms title marketability and stamp compliance on security instruments, and verifies release formalities upon repayment discharge.',
      whenAdviceRelevant:
        'Pre-execution scrutiny identifies cross-default or unlimited guarantor clauses early and ensures clean reconveyance once credit liabilities close.',
      faqs: [
        {
          question: 'What difference exists between simple registered mortgage and equitable mortgage?',
          answer:
            'A registered simple mortgage executes a formal deed before the Sub-Registrar, while an equitable mortgage creates security by depositing original title deeds in notified towns subject to applicable stamp and notice rules.',
        },
        {
          question: 'Why must bank encumbrance release be mutated even after obtaining a No-Dues letter?',
          answer:
            'Unless a formal Release/Satisfaction confirmation is recorded with registration or revenue offices, prior charge notations may continue blocking future sale or credit.',
        },
      ],
    },
    mr: {
      title: 'कर्ज करार, गहाण व तारण दस्तऐवज तपासणी',
      h1: 'कर्ज करार, गहाण व तारण दस्तऐवज — माहिती',
      eyebrow: 'बँकिंग व वित्त कायदा · कर्ज दस्तऐवज',
      seoTitle: 'कर्ज करार व गहाण दस्तऐवज तपासणी | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'कर्ज मंजुरी पत्र, गहाणखत (Mortgage), तारण करार, जामीनदार जबाबदारी व कर्ज परतफेडी नंतरची बोजा कमी प्रक्रिया यांविषयी माहिती.',
      introduction:
        'बँका, सहकारी पतसंस्था, व्यावसायिक संस्था किंवा वैयक्तिक कर्जदारांमधील कर्ज व्यवहारांत कर्ज करार, गहाणखत, तारणपत्र व जामीनपत्रातील कायदेशीर अटींची तपासणी अत्यंत महत्त्वाची असते.',
      generalMeaning: [
        'मालमत्ता हस्तांतरण कायदा व बँकिंग नियमांनुसार स्थावर मालमत्तेवर तारण निर्माण करताना नोंदणीकृत गहाणखत किंवा मूळ कागदपत्रे ठेवणे (Equitable Mortgage), योग्य मुद्रांक शुल्क आणि महसुली/निबंधक नोंदींची पूर्तता आवश्यक असते.',
        'जामीनदाराची जबाबदारी, डिफॉल्टच्या अटी आणि परतफेडी नंतर बोजा उतरवण्याची प्रक्रिया यांची स्पष्ट कल्पना कर्जदारास असणे आवश्यक असते.',
      ],
      commonSituations: [
        'कर्ज वितरणपूर्वी मालमत्तेचा मालकी हक्क शोध व गहाण दस्तऐवज तपासणी.',
        'कर्ज करार व जामीनपत्रातील अटी, व्याज व वसुली तरतुदींचे परीक्षण.',
        'संपूर्ण कर्ज परतफेडी नंतर ना-देयक (No Dues) पत्र आणि सातबारा अथवा इंडेक्स २ मधील बोजा कमी करणे.',
      ],
      relevantDocuments: [
        'कर्ज मंजुरी पत्र, मूळ कर्ज करार, गहाणखत किंवा हायपोथिकेशन दस्तऐवज व जामीन करार.',
        'तारण ठेवलेल्या मालमत्तेची मूळ कागदपत्रे व चालू सातबारा अथवा इंडेक्स २ नोंद.',
        'खाते विवरणपत्र व कर्ज पूर्ण झाल्यावर मिळालेले ना-देयक प्रमाणपत्र.',
      ],
      generalProcess:
        'मंजुरी अटी व करारातील तरतुदी ताडून पाहिल्या जातात, मुद्रांक व नोंदणी पूर्तता तपासली जाते आणि कर्ज फेडल्यावर अधिकृत मुक्ती दस्तऐवजाद्वारे बोजा हटविण्याची कार्यवाही होते.',
      whenAdviceRelevant:
        'जामीनदारावर येणारी संयुक्त जबाबदारी आणि कर्ज फेडल्यानंतर बोजा न हटल्यास येणाऱ्या अडचणी टाळण्यासाठी कागदपत्र तपासणी आवश्यक असते.',
      faqs: [
        {
          question: 'कर्ज पूर्ण फेडल्यानंतर केवळ बँकेचे ना-देयक पत्र पुरेसे असते का?',
          answer:
            'नाही; ना-देयक पत्रासोबतच निबंधक कार्यालय किंवा तलाठी कार्यालयात रीतसर बोजा कमी (Release) नोंद करून घेणे गरजेचे असते.',
        },
        {
          question: 'कर्जाला जामीन राहिल्यास जामीनदाराची जबाबदारी काय असते?',
          answer:
            'कर्जदाराने थकबाकी ठेवल्यास कायद्यानुसार जामीनदाराची जबाबदारी सह-कर्जदाराइतकीच लागू होऊ शकते.',
        },
      ],
    },
  },
  {
    slug: 'banking-disputes',
    practiceSlug: 'banking-finance',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['pune', 'nashik', 'dhule', 'sakri'],
    relatedTopicSlugs: ['loan-documentation', 'recovery-matters', 'legal-notice'],
    en: {
      title: 'Banking Disputes & Section 138 Cheque Dishonour',
      h1: 'Section 138 Cheque Dishonour & Banking Disputes Guide',
      eyebrow: 'Banking & Finance · Negotiable Instruments',
      seoTitle: 'Section 138 Cheque Dishonour Guide | Shirsath & Associates',
      seoDescription:
        'Overview of Section 138 NI Act cheque dishonour procedure, statutory 30/15/30-day deadlines, branch jurisdiction, and defence principles.',
      introduction:
        'Section 138 Negotiable Instruments proceedings and banking disputes concern dishonoured cheques issued toward legally enforceable debts, account-statement discrepancies, and unauthorized debit or statutory demand compliance.',
      generalMeaning: [
        'Criminal liability under Section 138 NI Act is governed by rigid non-extendable statutory windows: cheque presentation within validity, demand notice within 30 days of bank return memo, 15 clear days from receipt for drawer payment, and complaint filing before the Magistrate within 30 days thereafter.',
        'Under Section 142(2) NI Act, territorial jurisdiction generally lies at the branch of the bank where the payee maintains their account for collection (for account-payee crossed cheques).',
      ],
      commonSituations: [
        'Issuing statutory Section 138 demand notices and instituting complaints following insufficient-funds or stop-payment returns.',
        'Trial defence challenging absence of legally enforceable debt, security-cheque misuse, or limitation non-compliance.',
        'Compounding settlements during Section 138 pendency and Lok Adalat disposals.',
      ],
      relevantDocuments: [
        'Original dishonoured cheque and bank return memo bearing clear reason and date stamp.',
        'Copy of statutory demand notice, postal receipts, and acknowledgment/tracking confirming service date.',
        'Underlying invoice, agreement, or ledger proving consideration/debt existence on presentation date.',
      ],
      generalProcess:
        'Strict timeline verification confirms jurisdiction and notice compliance prior to presenting a sworn Section 138 complaint before the Judicial Magistrate First Class, followed by verification, process issuance, plea recording, interim deposit consideration (Section 143A), cross-examination, and judgment.',
      whenAdviceRelevant:
        'Missing a single statutory day under Section 138 or sending an ambiguous statutory notice can defeat an otherwise valid dishonour proceeding.',
      faqs: [
        {
          question: 'Which court holds jurisdiction for an account-payee cheque dishonour complaint?',
          answer:
            'Under Section 142(2)(a) of the Negotiable Instruments Act, jurisdiction lies before the Magistrate Court within whose local jurisdiction the payee’s collecting bank branch is situated.',
        },
        {
          question: 'Can a Section 138 matter be settled amicably while pending in court?',
          answer:
            'Yes; Section 147 renders Section 138 offences compoundable upon recorded mutual settlement between the parties.',
        },
      ],
    },
    mr: {
      title: 'बँकिंग वाद व कलम १३८ धनादेश अनादर प्रकरणे',
      h1: 'कलम १३८ धनादेश अनादर व बँकिंग वाद — माहिती',
      eyebrow: 'बँकिंग व वित्त कायदा · धनादेश अनादर',
      seoTitle: 'कलम १३८ धनादेश अनादर व प्रक्रिया नियम | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'निगोशिएबल इन्स्ट्रुमेंट्स कायदा कलम १३८ अंतर्गत धनादेश अनादर, ३० व १५ दिवसांच्या वैधानिक मुदती, बँक अधिकारक्षेत्र व बचावाची माहिती.',
      introduction:
        'कायदेशीर देय रकमेपोटी दिलेला धनादेश बँकेतून न वटता परत आल्यास निगोशिएबल इन्स्ट्रुमेंट्स कायद्याच्या कलम १३८ नुसार फौजदारी तक्रार आणि संबंधित बँकिंग वाद प्रक्रिया चालते.',
      generalMeaning: [
        'कलम १३८ ची कार्यवाही अत्यंत काटेकोर मुदतींवर आधारित असते: वैध कालावधीत धनादेश सादर करणे, बँक मेमो मिळाल्यापासून ३० दिवसांत लेखी नोटीस, नोटीस मिळाल्यापासून १५ दिवसांची परतफेड मुदत आणि त्यानंतर ३० दिवसांत न्यायालयात तक्रार.',
        'कलम १४२(२) अन्वये खातेदार तक्रारदाराने ज्या बँक शाखेत धनादेश जमा केला तेथील प्रथम वर्ग न्यायदंडाधिकारी न्यायालयाचे अधिकारक्षेत्र लागू होते.',
      ],
      commonSituations: [
        'खात्यात अपुरी रक्कम किंवा पेमेंट थांबविल्यामुळे परत आलेल्या धनादेशांवर कलम १३८ तक्रारी.',
        'सिक्युरिटी धनादेशाचा गैरवापर किंवा कायदेशीर देणे नसल्याबाबत प्रतिवादीतर्फे बचाव.',
        'न्यायालयीन प्रलंबित कालावधीत आपसांत समझोता व तक्रार निकाली काढणे (Compounding).',
      ],
      relevantDocuments: [
        'मूळ अनादरीत धनादेश आणि बँकेचा दिनांक व कारणासह रिटर्न मेमो.',
        'कायदेशीर मागणी नोटीस प्रत, रजिस्टर्ड टपाल पावती व पोच मिळाल्याचा तपशील.',
        'देय रक्कम सिद्ध करणारे बिल, करार किंवा खाते विवरणपत्र.',
      ],
      generalProcess:
        'मुदती व बँक शाखेचे अधिकारक्षेत्र तपासून प्रथम वर्ग न्यायदंडाधिकाऱ्यांकडे तक्रार दाखल होते; त्यानंतर जबाब पडताळणी, समन्स, तात्पुरती रक्कम जमा आदेश (कलम १४३अ), साक्ष व उलटतपासणी होते.',
      whenAdviceRelevant:
        'नोटीस पाठविण्यात किंवा तक्रार दाखल करण्यात एक दिवस जरी उशीर झाल्यास कायदेशीर कार्यवाहीवर गंभीर परिणाम होऊ शकतो.',
      faqs: [
        {
          question: 'कलम १३८ ची तक्रार कोणत्या शहरातील न्यायालयात दाखल करावी लागते?',
          answer:
            'कलम १४२(२)(अ) अन्वये तक्रारदाराने ज्या बँकेच्या शाखेत धनादेश वटविण्यासाठी जमा केला त्या शाखेच्या अधिकारक्षेत्रातील न्यायदंडाधिकारी न्यायालयात तक्रार दाखल होते.',
        },
        {
          question: 'धनादेश अनादर खटला न्यायालयाबाहेर तडजोडीने संपविता येतो का?',
          answer:
            'होय; कलम १४७ अन्वये हा तडजोडपात्र गुन्हा असल्याने दोन्ही पक्षकारांच्या सहमतीने व न्यायालयाच्या परवानगीने तक्रार निकाली काढता येते.',
        },
      ],
    },
  },
  {
    slug: 'recovery-matters',
    practiceSlug: 'banking-finance',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['baramati', 'pune', 'nashik', 'dhule'],
    relatedTopicSlugs: ['recovery-of-money', 'loan-documentation', 'banking-disputes'],
    en: {
      title: 'Debt Recovery Claims & Borrower Defences',
      h1: 'Debt Recovery Claims & Repayment Defences Guide',
      eyebrow: 'Banking & Finance · Recovery & Defence',
      seoTitle: 'Debt Recovery Claims & Defences Guide | Shirsath & Associates',
      seoDescription:
        'Overview of bank and cooperative debt recovery suits, SARFAESI/cooperative notice scrutiny, account reconciliation, and lawful borrower defences.',
      introduction:
        'Recovery matters involve legal remedies and structured defences concerning overdue institutional loans, cooperative credit claims, secured asset enforcement notices, and commercial repayment restructurings.',
      generalMeaning: [
        'Depending on the nature of the lender—nationalized/scheduled bank, NBFC, or Maharashtra Cooperative Credit Society—claims proceed across Civil Courts, Cooperative Courts (Section 91 MCS Act), recovery certificates (Section 101 MCS Act), or statutory SARFAESI/DRT tribunals according to statutory thresholds.',
        'Lawful scrutiny protects both recovery claims grounded in certified ledgers and borrowers against accounting errors, uncredited repayments, or procedural notice violations.',
      ],
      commonSituations: [
        'Cooperative bank recovery notices under Maharashtra Cooperative Societies Act Sections 101 or 91.',
        'Examination of SARFAESI Section 13(2) / 13(4) statutory demand and symbolic possession notices.',
        'Written objections to disputed compound penal calculations and negotiated repayment settlements.',
      ],
      relevantDocuments: [
        'Demand notices, loan recall notices, and statutory recovery notices served by bank or recovery officers.',
        'Complete certified loan account ledger from initial disbursement showing all EMI and lump-sum credits.',
        'Valuation records, prior OTS correspondence, and mortgaged property details.',
      ],
      generalProcess:
        'Initial audit verifies statutory notice compliance, lender jurisdiction (Civil vs Cooperative vs statutory forum), accurate ledger accounting, and statutory objection windows (such as 60 days under Section 13(3A) SARFAESI) before filing replies or appeals.',
      whenAdviceRelevant:
        'Prompt action upon receiving recovery or possession notices ensures timely statutory objections and prevents forfeiture of appeal limitation.',
      faqs: [
        {
          question: 'Within how many days can a borrower submit written objections to a SARFAESI 13(2) demand notice?',
          answer:
            'Section 13(2) grants 60 days to discharge or submit written representations/objections, which the secured creditor must consider with recorded reasons under Section 13(3A).',
        },
        {
          question: 'How are cooperative society recovery disputes adjudicated in Maharashtra districts?',
          answer:
            'Depending on claim stage, recovery follows Section 101 arrears verification before the Assistant Registrar or dispute adjudication before the Cooperative Court under Section 91.',
        },
      ],
    },
    mr: {
      title: 'कर्ज वसुली दावे व कायदेशीर बचाव',
      h1: 'कर्ज वसुली दावे व कायदेशीर बचाव — माहिती',
      eyebrow: 'बँकिंग व वित्त कायदा · वसुली व बचाव',
      seoTitle: 'कर्ज वसुली कार्यवाही व कायदेशीर बचाव | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'सहकारी व व्यावसायिक बँक कर्ज वसुली दावे, कलम १०१/९१ प्रमाणपत्रे, सरफैसी (SARFAESI) नोटीस तपासणी व खाते विवरणपत्राबाबत माहिती.',
      introduction:
        'थकीत संस्थात्मक किंवा सहकारी बँक कर्जासंबंधी वसुली दावे, मालमत्ता जप्तीच्या नोटिसा, व्याज आकारणीची पडताळणी व परतफेड तडजोड प्रक्रिया यांचा कर्ज वसुली विषयात समावेश होतो.',
      generalMeaning: [
        'कर्ज देणाऱ्या संस्थेनुसार कार्यवाहीचे स्वरूप ठरते — राष्ट्रीयीकृत बँका व वित्तीय संस्था दिवाणी न्यायालय, DRT किंवा SARFAESI कायद्यानुसार; तर महाराष्ट्रातील सहकारी पतसंस्था व सहकारी बँका सहकार कायदा कलम १०१ किंवा कलम ९१ अंतर्गत सहकार न्यायालयात कार्यवाही करतात.',
        'कायदेशीर तपासणीमुळे अचूक खाते विवरणपत्र, जमा केलेल्या हप्त्यांची नोंद आणि वैधानिक नोटीस मुदतीचे पालन तपासता येते.',
      ],
      commonSituations: [
        'महाराष्ट्र सहकारी संस्था अधिनियम कलम १०१ व कलम ९१ अन्वये कर्ज वसुली नोटिसा व हरकती.',
        'SARFAESI कलम १३(२) व १३(४) अंतर्गत मिळालेल्या जप्ती नोटिसांची कायदेशीर पडताळणी.',
        'चुकलेल्या व्याज व दंड आकारणीवर लेखी आक्षेप व एकरकमी परतफेड (OTS) तडजोड चर्चा.',
      ],
      relevantDocuments: [
        'बँक किंवा वसुली अधिकाऱ्यांकडून आलेली वसुली नोटीस व प्रमाणपत्राची प्रत.',
        'कर्ज घेतलेल्या तारखेपासून अद्ययावत प्रमाणित खाते विवरणपत्र (Ledger Statement) व पावत्या.',
        'पूर्वीचा पत्रव्यवहार, तडजोड प्रस्ताव व तारण मालमत्तेचे कागदपत्र.',
      ],
      generalProcess:
        'मिळालेल्या नोटिसीचा कायदा व वैधानिक मुदत (उदा. सरफैसी कलम १३(२) नंतर ६० दिवसांत लेखी हरकत) तपासून संबंधित निबंधक, सहकार न्यायालय किंवा प्राधिकरणापुढे आक्षेप अथवा अपील दाखल केले जाते.',
      whenAdviceRelevant:
        'वसुली किंवा मालमत्ता जप्ती नोटीस मिळाल्यानंतर मुदतीत आक्षेप नोंदविल्यास कायदेशीर दिलासा व वाटाघाटीची संधी अबाधित राहते.',
      faqs: [
        {
          question: 'SARFAESI कलम १३(२) ची नोटीस मिळाल्यावर हरकत घेण्यासाठी किती मुदत असते?',
          answer:
            'कलम १३(२) नुसार ६० दिवसांची मुदत असते आणि या कालावधीत कर्जदाराने घेतलेल्या लेखी आक्षेपांचा बँकेस कलम १३(३अ) अंतर्गत विचार करणे बंधनकारक असते.',
        },
        {
          question: 'महाराष्ट्रात सहकारी पतसंस्थांची कर्ज वसुली प्रक्रिया कशी चालते?',
          answer:
            'थकीत कर्जाबाबत सहायक निबंधकांकडे कलम १०१ वसुली दाखला प्रक्रिया किंवा वाद असल्यास सहकार न्यायालयात कलम ९१ अंतर्गत दावा चालवला जातो.',
        },
      ],
    },
  },
  {
    slug: 'writ-petitions',
    practiceSlug: 'high-court-matters',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['dhule', 'nandurbar'],
    relatedTopicSlugs: ['high-court-appeals-and-bail', 'property-mutation-and-land-records', 'limitation-and-jurisdiction-assessment'],
    en: {
      title: 'Writ Petitions (Bombay High Court, Aurangabad Bench)',
      h1: 'Writ Petitions Before Bombay High Court, Bench at Aurangabad',
      eyebrow: 'High Court Matters · Articles 226 & 227',
      seoTitle: 'Writ Petitions Aurangabad Bench | Shirsath & Associates',
      seoDescription:
        'Overview of constitutional Article 226 and supervisory Article 227 writ petitions before the Bombay High Court, Bench at Aurangabad.',
      introduction:
        'Writ jurisdiction under Articles 226 and 227 of the Constitution empowers the Bombay High Court, Bench at Aurangabad to examine statutory illegality, jurisdictional errors, or violation of natural justice by public authorities, tribunals, and subordinate civil or criminal courts within its territorial jurisdiction.',
      generalMeaning: [
        'Article 226 addresses administrative, municipal, revenue, and quasi-judicial action where an authority acts beyond statutory power or denies a legally protected hearing, while Article 227 provides supervisory correction over interlocutory or appellate orders passed by Trial, District, or Cooperative Courts.',
        'At Shirsath & Associates, High Court writ representation is handled by Principal Advocate Adv. Chandan D. Shirsath strictly before the Bench at Aurangabad (Chhatrapati Sambhajinagar), subject to territorial jurisdiction and statutory alternate-remedy thresholds.',
      ],
      commonSituations: [
        'Supervisory Article 227 challenges against interim injunction, amendment, or procedural orders from subordinate District Courts.',
        'Constitutional Article 226 scrutiny of final revenue, municipal, service, or licensing orders lacking statutory appeal.',
        'Public Interest Litigation (PIL) and mandamus requests seeking performance of non-discretionary public statutory duties.',
      ],
      relevantDocuments: [
        'Certified copy of the impugned judgment, quasi-judicial order, or administrative notice alongside lower-court roznama.',
        'Complete pleadings, written statements, replies, and statutory appeal records placed before the subordinate authority.',
        'Chronological synopsis demonstrating exhaustion of statutory remedies or justification for direct constitutional intervention.',
      ],
      generalProcess:
        'After record verification confirms territorial jurisdiction of the Aurangabad Bench and absence of an efficacious alternative statutory remedy, the memo of petition, list of dates, annexures, and sworn affidavit are compiled and served prior to admission hearing.',
      whenAdviceRelevant:
        'Delay or incomplete annexation of lower-court exhibits can invite preliminary dismissal; threshold record audit before filing helps assess maintainability.',
      faqs: [
        {
          question: 'Which High Court Bench is covered by Shirsath & Associates for writ matters?',
          answer:
            'High Court matters are pursued strictly before the Bombay High Court, Bench at Aurangabad (Chhatrapati Sambhajinagar), depending on territorial jurisdiction and matter suitability.',
        },
        {
          question: 'When is Article 227 invoked instead of a regular civil appeal?',
          answer:
            'Article 227 addresses jurisdictional defects or patent perversity in subordinate court or tribunal orders where the statute provides no further regular appeal remedy.',
        },
      ],
    },
    mr: {
      title: 'रिट याचिका (मुंबई उच्च न्यायालय, औरंगाबाद खंडपीठ)',
      h1: 'मुंबई उच्च न्यायालय, औरंगाबाद खंडपीठातील रिट याचिका माहिती',
      eyebrow: 'उच्च न्यायालयीन कामकाज · कलम २२६ व २२७',
      seoTitle: 'रिट याचिका — औरंगाबाद खंडपीठ | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'मुंबई उच्च न्यायालय, औरंगाबाद खंडपीठासमोर राज्यघटनेतील कलम २२६ व २२७ अंतर्गत रिट याचिका, देखरेख अधिकार व कायदेशीर प्रक्रियेची माहिती.',
      introduction:
        'शासकीय प्राधिकरणे, महसूल अधिकारी, न्यायाधिकरणे किंवा कनिष्ठ न्यायालयांच्या आदेशांमध्ये अधिकारक्षेत्राचा भंग, नैसर्गिक न्यायाचे उल्लंघन अथवा स्पष्ट कायदेशीर त्रुटी असल्यास राज्यघटनेच्या कलम २२६ व २२७ अंतर्गत मुंबई उच्च न्यायालय, औरंगाबाद खंडपीठात रिट याचिका दाखल होऊ शकते.',
      generalMeaning: [
        'कलम २२६ अन्वये प्रशासकीय व अर्ध-न्यायिक निर्णयांची घटनात्मक तपासणी होते, तर कलम २२७ अन्वये जिल्हा व तालुका स्तरावरील कनिष्ठ न्यायालयांच्या अंतरिम किंवा अंतिम आदेशांवर देखरेख अधिकार वापरले जातात.',
        'शिरसाठ अँड असोसिएट्सतर्फे उच्च न्यायालयीन कामकाज केवळ मुंबई उच्च न्यायालय, औरंगाबाद खंडपीठ (छत्रपती संभाजीनगर) येथील अधिकारक्षेत्रातील प्रकरणांपुरते प्रमुख अधिवक्ता अ‍ॅड. चंदन डी. शिरसाठ यांच्याद्वारे पाहिले जाते.',
      ],
      commonSituations: [
        'तालुका व जिल्हा दिवाणी न्यायालयांच्या अंतरिम आदेशांविरुद्ध कलम २२७ अन्वये देखरेख याचिका.',
        'महसूल, स्थानिक स्वराज्य संस्था किंवा वैधानिक प्राधिकरणांच्या अंतिम आदेशांना कलम २२६ अन्वये आव्हान.',
        'सार्वजनिक कर्तव्य पालनासाठी मँडमस किंवा जनहित याचिकेद्वारे (PIL) घटनात्मक दाद मागणे.',
      ],
      relevantDocuments: [
        'आव्हान द्यावयाच्या आदेशाची प्रमाणित प्रत, कनिष्ठ न्यायालयाचा रोजानामा व पूर्वीचे सर्व अर्ज.',
        'तहसीलदार, प्रांतअधिकारी किंवा सत्र न्यायालयापुढील मूळ जबाब व पुराव्यांच्या जोडण्या.',
        'पर्यायी वैधानिक अपील वापरले असल्याचा किंवा थेट रिट दाखल करण्यामागील कारणमीमांसा तपशील.',
      ],
      generalProcess:
        'औरंगाबाद खंडपीठाचे प्रादेशिक अधिकारक्षेत्र व पर्यायी उपायांची तपासणी पूर्ण करून तारखांच्या अनुक्रमानुसार रिट याचिका, शपथपत्र व जोडपत्रे दाखल केली जातात आणि प्राथमिक सुनावणीसाठी सादर होतात.',
      whenAdviceRelevant:
        'कनिष्ठ न्यायालयाचे आदेश मिळाल्यानंतर तात्काळ कागदपत्रांची पडताळणी केल्यास अवाजवी विलंब टाळता येतो.',
      faqs: [
        {
          question: 'उच्च न्यायालयीन रिट याचिका कोणत्या खंडपीठासमोर चालविल्या जातात?',
          answer:
            'उच्च न्यायालयीन कामकाज प्रादेशिक अधिकारक्षेत्राच्या अधीन राहून केवळ मुंबई उच्च न्यायालय, औरंगाबाद खंडपीठ (छत्रपती संभाजीनगर) येथे पाहिले जाते.',
        },
        {
          question: 'पर्यायी अपील उपलब्ध असताना रिट याचिका दाखल करता येते का?',
          answer:
            'सामान्यतः वैधानिक पर्यायी उपाय उपलब्ध असल्यास आधी तो वापरावा लागतो; मात्र अधिकारक्षेत्राचा अभाव किंवा नैसर्गिक न्यायाचा गंभीर भंग असल्यास अपवादात्मक परिस्थितीत उच्च न्यायालय विचार करू शकते.',
        },
      ],
    },
  },
  {
    slug: 'high-court-appeals-and-bail',
    practiceSlug: 'high-court-matters',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['dhule', 'nandurbar'],
    relatedTopicSlugs: ['writ-petitions', 'bail', 'anticipatory-bail'],
    en: {
      title: 'High Court Bail, Criminal Appeals & Quashing (Aurangabad Bench)',
      h1: 'High Court Bail, Appeals & Revisions — Aurangabad Bench',
      eyebrow: 'High Court Matters · Appellate & Bail Practice',
      seoTitle: 'High Court Bail & Appeals Guide | Shirsath & Associates',
      seoDescription:
        'Legal guide on regular bail, anticipatory bail, criminal appeals, revisions, and quashing petitions before Bombay High Court, Aurangabad Bench.',
      introduction:
        'When Sessions or District Courts decline bail or pass final orders, further remedies—including High Court bail applications, appeals against conviction or sentence, civil first or second appeals, and inherent quashing petitions under Section 528 BNSS (former 482 CrPC)—lie before the Bombay High Court, Bench at Aurangabad.',
      generalMeaning: [
        'High Court bail applications follow a reasoned rejection order from the Sessions Court and focus on charge-sheet parity, custody duration, medical urgency, or absence of prima facie incriminating material.',
        'Appellate and revision remedies address substantial questions of law in Second Appeals under Section 100 CPC, sentence suspension during criminal appeals, and quashing of abusive proceedings lacking statutory ingredients.',
      ],
      commonSituations: [
        'Regular or anticipatory bail petitions instituted before the Aurangabad Bench after Sessions rejection.',
        'Criminal appeals seeking suspension of sentence alongside challenge to Trial or Sessions convictions.',
        'Section 528 BNSS / 482 CrPC quashing petitions grounded in settlement in non-heinous disputes or abuse of process.',
      ],
      relevantDocuments: [
        'Certified copy of the Sessions Court rejection order or Trial Court conviction judgment.',
        'Complete FIR, remand papers, post-investigation chargesheet, and witness depositions.',
        'Medical certificates, parity orders for co-accused, or registered settlement deed where applicable.',
      ],
      generalProcess:
        'Following preparation of certified appellate paper-books and statutory limitation checks, petitions are instituted at Aurangabad Bench, served upon the Public Prosecutor or Caveator, and argued on record.',
      whenAdviceRelevant:
        'Statutory appeal limitation runs strictly from judgment pronouncement or certified-copy receipt, making immediate paper evaluation critical.',
      faqs: [
        {
          question: 'Is a Sessions Court bail order required before approaching the High Court?',
          answer:
            'In practice, High Courts generally expect an applicant to approach the Court of Session first unless exceptional circumstances justify direct filing.',
        },
        {
          question: 'Can criminal proceedings be challenged without waiting for trial conclusion?',
          answer:
            'In narrow legally defined grounds—such as absence of disclosed offence ingredients or mediated matrimonial settlements—High Court inherent jurisdiction under BNSS Section 528 may be examined.',
        },
      ],
    },
    mr: {
      title: 'उच्च न्यायालयीन जामीन, फौजदारी अपिले व रद्दबातल याचिका',
      h1: 'उच्च न्यायालयीन जामीन, अपिले व पुनरीक्षण — औरंगाबाद खंडपीठ',
      eyebrow: 'उच्च न्यायालयीन कामकाज · जामीन व अपील',
      seoTitle: 'उच्च न्यायालय जामीन व अपिले — औरंगाबाद | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'मुंबई उच्च न्यायालय, औरंगाबाद खंडपीठासमोर जामीन अर्ज, फौजदारी व दिवाणी अपिले, पुनरीक्षण आणि कलम ५२८ BNSS रद्दबातल याचिकेची माहिती.',
      introduction:
        'सत्र किंवा जिल्हा न्यायालयाने जामीन नाकारल्यास अथवा अंतिम निर्णय दिल्यास त्याविरुद्ध उच्च न्यायालयीन जामीन अर्ज, शिक्षेविरुद्ध अपिले, दिवाणी द्वितीय अपिले व कलम ५२८ BNSS (पूर्वीचे ४८२ CrPC) रद्दबातल याचिका मुंबई उच्च न्यायालय, औरंगाबाद खंडपीठात दाखल केल्या जातात.',
      generalMeaning: [
        'सत्र न्यायालयाचा नकार आदेश, दोषारोपपत्रातील भूमिका, सह-आरोपींना मिळालेला जामीन व कोठडीचा कालावधी या मुद्द्यांवर उच्च न्यायालयात जामीन सुनावणी होते.',
        'दिवाणी संहिता कलम १०० अन्वये महत्त्वाच्या कायदेशीर मुद्द्यांवरील द्वितीय अपील, फौजदारी शिक्षेस स्थगिती व कायद्याचा गैरवापर थांबविण्यासाठी रद्दबातल याचिका देखील याच मंचासमोर चालतात.',
      ],
      commonSituations: [
        'सत्र न्यायालयाच्या नकारानंतर नियमित किंवा अटकपूर्व जामिनासाठी औरंगाबाद खंडपीठात अर्ज.',
        'दोषसिद्धीविरुद्ध फौजदारी अपील व प्रलंबित कालावधीसाठी शिक्षा स्थगिती अर्ज.',
        'गुन्ह्याचे घटक सिद्ध होत नसल्यास किंवा तडजोडीअंती कलम ५२८ BNSS अंतर्गत एफआयआर रद्द करण्याची याचिका.',
      ],
      relevantDocuments: [
        'सत्र किंवा कनिष्ठ न्यायालयाच्या नकार अथवा निकालाच्या प्रमाणित प्रती.',
        'संपूर्ण एफआयआर, रिमांड अहवाल, आरोपपत्र व संबंधित साक्षीदारांचे जबाब.',
        'सह-आरोपींचे जामीन आदेश, वैद्यकीय नोंदी किंवा पक्षकारांमधील समझोता दस्त.',
      ],
      generalProcess:
        'निकाल किंवा नकार आदेशापासून मुदत मर्यादेची गणना करून प्रमाणित अपील पुस्तिका तयार होते आणि सरकारी वकील किंवा प्रतिवादीस नोटीस देऊन औरंगाबाद खंडपीठापुढे बाजू मांडली जाते.',
      whenAdviceRelevant:
        'अपील किंवा जामीन अर्जातील कायदेशीर मुदती मोजण्यासाठी आदेश मिळताच सर्व प्रमाणित कागदपत्रे तपासून घेणे आवश्यक असते.',
      faqs: [
        {
          question: 'उच्च न्यायालयात जामिनासाठी थेट अर्ज करण्यापूर्वी सत्र न्यायालयात जाणे आवश्यक असते का?',
          answer:
            'साधारण प्रक्रियेनुसार अपवादात्मक परिस्थिती वगळता प्रथम संबंधित जिल्हा सत्र न्यायालयाकडून आदेश घेणे अपेक्षित असते.',
        },
        {
          question: 'तडजोड झालेल्या किंवा तथ्यहीन गुन्ह्यातील एफआयआर रद्द होऊ शकते का?',
          answer:
            'कायदेशीर निकषांनुसार गुन्ह्याचे घटक न दिसल्यास किंवा विशिष्ट प्रकरणांत वैध तडजोड झाल्यास BNSS कलम ५२८ अंतर्गत औरंगाबाद खंडपीठासमोर दाद मागण्याची शक्यता तपासता येते.',
        },
      ],
    },
  },
  {
    slug: 'legal-opinion-and-case-assessment',
    practiceSlug: 'legal-consultation',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['dhule', 'sakri', 'nashik', 'pune'],
    relatedTopicSlugs: ['limitation-and-jurisdiction-assessment', 'property-document-review', 'legal-notice'],
    en: {
      title: 'Written Legal Opinions & Documentary Case Assessment',
      h1: 'Written Legal Opinions, Document Scrutiny & Case Assessment',
      eyebrow: 'Legal Consultation & Opinions · Record Review',
      seoTitle: 'Written Legal Opinions & Review | Shirsath & Associates',
      seoDescription:
        'How pre-litigation documentary scrutiny, written legal opinions, and remedy evaluation assist civil, property, family, and financial decisions.',
      introduction:
        'Legal consultation and written opinions evaluate furnished records, statutory compliance, contractual rights, and procedural exposure across civil, criminal, property, family, and financial disputes prior to executing documents or initiating court proceedings.',
      generalMeaning: [
        'Structured consultation separates confirmed documentary facts from disputed assertions by cross-checking deeds, revenue records, bank statements, notices, and prior court orders.',
        'At Shirsath & Associates, consultations are scheduled by prior appointment through the Pimpalner office (Tal. Sakri, Dist. Dhule) or coordinated written review across covered Maharashtra jurisdictions.',
      ],
      commonSituations: [
        'Pre-transaction written legal opinion on property conveyance chains, mortgages, and encumbrances.',
        'Threshold evaluation before serving a legal notice, replying to court summons, or defending civil/criminal claims.',
        'Objective reassessment of appellate grounds following an adverse trial court or revenue ruling.',
      ],
      relevantDocuments: [
        'Sequential date-wise summary of events signed or prepared by the enquiring party.',
        'Uncropped readable copies of deeds, contracts, notices, FIRs, plaints, or revenue extracts.',
        'Specific legal questions requiring clarity before committing to transaction or litigation steps.',
      ],
      generalProcess:
        'Upon reviewing submitted files and applicable enactments, the advocate identifies legally sustainable remedies, limitation risks, evidentiary gaps, and procedural options without offering outcome assurances.',
      whenAdviceRelevant:
        'Early documentary scrutiny before signing binding deeds or ignoring statutory notices prevents avoidable procedural defects.',
      faqs: [
        {
          question: 'Does requesting a consultation establish an advocate-client relationship automatically?',
          answer:
            'No; submitting an enquiry or scheduling initial review does not establish an advocate-client relationship or provide any assurance regarding case outcome.',
        },
        {
          question: 'How are documents shared for formal consultation and written opinion?',
          answer:
            'Consultations follow prior coordination via the Contact page or +91 7887512383 (Office Hours: 08:00 AM – 7:00 PM) with structured record examination.',
        },
      ],
    },
    mr: {
      title: 'लेखी विधी अभिप्राय व कागदपत्र प्रकरण विश्लेषण',
      h1: 'लेखी विधी अभिप्राय, दस्तऐवज तपासणी व कायदेशीर मार्गदर्शन',
      eyebrow: 'कायदेशीर सल्ला व अभिप्राय · दस्त तपासणी',
      seoTitle: 'लेखी विधी अभिप्राय व दस्त तपासणी | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'दिवाणी, फौजदारी, मालमत्ता, कौटुंबिक व बँकिंग प्रकरणांमध्ये कागदपत्रांची पडताळणी, लेखी विधी अभिप्राय व उपलब्ध कायदेशीर मार्गांची माहिती.',
      introduction:
        'कोणताही करार करण्यापूर्वी अथवा न्यायालयात दावा व अर्ज दाखल करण्यापूर्वी उपलब्ध कागदपत्रे, कायदेशीर तरतुदी, हक्क आणि संभाव्य जोखमींचे वस्तुनिष्ठ मूल्यमापन कायदेशीर सल्ला व लेखी विधी अभिप्रायात केले जाते.',
      generalMeaning: [
        'तपासणीमध्ये खरेदीखते, महसूल अभिलेख, बँक विवरणपत्रे, कायदेशीर नोटिसा व पूर्वीचे न्यायालयीन आदेश कालक्रमानुसार तपासून वैध पुरावे व त्रुटी स्पष्ट केल्या जातात.',
        'शिरसाठ अँड असोसिएट्समध्ये पिंपळनेर (ता. साक्री, जि. धुळे) कार्यालयात पूर्वनियोजित भेटीने अथवा समन्वयित लेखी तपासणीद्वारे सल्ला व अभिप्राय प्रक्रिया चालते.',
      ],
      commonSituations: [
        'जमीन किंवा फ्लॅट खरेदी-तारण व्यवहारापूर्वी मालकी साखळीबाबत लेखी विधी अभिप्राय.',
        'कायदेशीर नोटीस पाठविण्यापूर्वी किंवा मिळालेल्या समन्स-नोटिसीस उत्तर देण्यापूर्वी सल्ला.',
        'दिवाणी, महसूल किंवा सत्र न्यायालयाच्या निर्णयानंतर अपील करण्यायोग्य मुद्द्यांचे विश्लेषण.',
      ],
      relevantDocuments: [
        'घटनेचा तारखेनुसार स्पष्ट व सलग सारांश.',
        'सर्व संबंधित करार, खरेदीखत, सातबारा, नोटीस, एफआयआर किंवा निकालाच्या स्पष्ट प्रती.',
        'सल्ला घेणाऱ्या पक्षकारास स्पष्ट करावयाचे नेमके कायदेशीर प्रश्न.',
      ],
      generalProcess:
        'सादर केलेल्या कागदपत्रांच्या आधारे लागू कायदे, मुदत मर्यादा, न्यायालयीन मंच आणि आवश्यक पुराव्यांचे विश्लेषण करून उपलब्ध पर्याय समजावून सांगितले जातात.',
      whenAdviceRelevant:
        'बंधनकारक करारावर स्वाक्षरी करण्यापूर्वी किंवा वैधानिक नोटीसची मुदत उलटण्यापूर्वी दस्त तपासणी करणे उपयुक्त ठरते.',
      faqs: [
        {
          question: 'प्राथमिक चौकशी किंवा सल्ला घेतल्याने वकील-अशील संबंध तात्काळ प्रस्थापित होतो का?',
          answer:
            'नाही; केवळ चौकशी नोंदविल्याने किंवा कागदपत्रे सादर केल्याने आपोआप वकील-अशील संबंध प्रस्थापित होत नाही आणि निकालाची कोणतीही खात्री दिली जात नाही.',
        },
        {
          question: 'लेखी अभिप्रायासाठी सल्ल्याची वेळ कशी निश्चित करावी?',
          answer:
            'संपर्क पृष्ठावरील लेखी अर्ज किंवा +91 7887512383 (कार्यालय वेळ: सकाळी ०८:०० ते सायंकाळी ०७:००) द्वारे पूर्वनियोजित वेळ निश्चित करता येते.',
        },
      ],
    },
  },
  {
    slug: 'limitation-and-jurisdiction-assessment',
    practiceSlug: 'legal-consultation',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['dhule', 'sakri', 'nashik', 'pune'],
    relatedTopicSlugs: ['legal-opinion-and-case-assessment', 'civil-disputes', 'writ-petitions'],
    en: {
      title: 'Limitation Periods, Territorial Jurisdiction & Forum Assessment',
      h1: 'Limitation Periods, Territorial Jurisdiction & Court Forum Guide',
      eyebrow: 'Legal Consultation & Opinions · Jurisdiction Check',
      seoTitle: 'Jurisdiction & Limitation Assessment | Shirsath & Associates',
      seoDescription:
        'Procedural guide explaining statutory limitation bars, territorial and pecuniary jurisdiction, and choosing between Taluka, District, Special, and High Courts.',
      introduction:
        'Before initiating or defending any civil suit, revenue proceeding, criminal complaint, or High Court writ, statutory limitation under the Limitation Act 1963 and proper territorial, pecuniary, and subject-matter jurisdiction determine whether a court can legally entertain the dispute.',
      generalMeaning: [
        'Territorial jurisdiction typically follows where the immovable property lies, where the defendant resides or carries on business, or where the cause of action wholly or partly arose; pecuniary thresholds separate Civil Judge Junior Division, Senior Division, and District Commercial forums.',
        'Filing before a wrong forum or beyond statutory deadlines (such as 3 years for money recovery, 12 years for certain possession suits, or strict 30/90-day appeal windows) risks dismissal on threshold maintainability.',
      ],
      commonSituations: [
        'Distinguishing Civil Court jurisdiction from Mamlatdar, Revenue (SDO/Collector), Cooperative Court, or Family Court bars.',
        'Calculating exact limitation expiration dates after statutory notices under Section 138 NI Act or SARFAESI.',
        'Evaluating condonation of delay pleas (Section 5 Limitation Act) alongside appeal certification dates.',
      ],
      relevantDocuments: [
        'Certified date stamps on postal tracking, bank memos, contracts, or impugned judicial orders.',
        'Property village/taluka survey particulars fixing territorial revenue and civil court boundaries.',
        'Suit valuation documents, registered stamp duty values, or monetary claim invoices.',
      ],
      generalProcess:
        'Jurisdiction and limitation verification maps accrual of cause of action, exclusions under special statutes, and mandatory pre-litigation mediation where applicable before selecting the right court.',
      whenAdviceRelevant:
        'A claim dismissed solely for limitation expiry or lack of jurisdiction wastes valuable remedies; threshold forum audit safeguards procedural maintainability.',
      faqs: [
        {
          question: 'What happens if a civil suit is filed after the Limitation Act period expires?',
          answer:
            'Under Section 3 of the Limitation Act 1963, courts are bound to dismiss time-barred original suits even if limitation is not pleaded in defence.',
        },
        {
          question: 'Can private parties agree to confer jurisdiction on a court that otherwise has none?',
          answer:
            'Parties can select one among two or more legally competent courts by contract, but cannot confer subject-matter or territorial jurisdiction upon an incompetent court.',
        },
      ],
    },
    mr: {
      title: 'मुदत मर्यादा (Limitation), अधिकारक्षेत्र व न्यायालयीन मंच निवड',
      h1: 'दावा मुदत मर्यादा, प्रादेशिक अधिकारक्षेत्र व योग्य न्यायालय निवड',
      eyebrow: 'कायदेशीर सल्ला व अभिप्राय · अधिकारक्षेत्र',
      seoTitle: 'मुदत मर्यादा व न्यायालयीन अधिकारक्षेत्र | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'मर्यादा कायदा १९६३, प्रादेशिक व आर्थिक अधिकारक्षेत्र आणि तालुका, जिल्हा, विशेष न्यायाधिकरण किंवा उच्च न्यायालयांमधील योग्य मंच निवडीची माहिती.',
      introduction:
        'दिवाणी दावा, महसूल अपील, फौजदारी तक्रार किंवा उच्च न्यायालयीन रिट दाखल करण्यापूर्वी मर्यादा कायदा १९६३ मधील मुदत मर्यादा आणि संबंधित न्यायालयाचे प्रादेशिक, आर्थिक व विषयनिहाय अधिकारक्षेत्र तपासणे कायदेशीरदृष्ट्या बंधनकारक असते.',
      generalMeaning: [
        'स्थावर मालमत्तेचे ठिकाण, प्रतिवादीचे वास्तव्य किंवा वादाचे कारण घडलेले ठिकाण यानुसार प्रादेशिक अधिकारक्षेत्र ठरते; तर दाव्याच्या मूल्यांकनावरून कनिष्ठ स्तर, वरिष्ठ स्तर किंवा व्यावसायिक न्यायालयाचा मंच निश्चित होतो.',
        'चुकीच्या न्यायालयात किंवा वैधानिक मुदत उलटल्यानंतर (उदा. आर्थिक वसुली ३ वर्षे, किंवा ठराविक ३०/९० दिवसांच्या अपील मुदती) दावा दाखल केल्यास गुणवत्तेवर सुनावणीपूर्वीच फेटाळला जाऊ शकतो.',
      ],
      commonSituations: [
        'दिवाणी न्यायालय विरुद्ध तहसीलदार/महसूल मंच, सहकार न्यायालय किंवा कौटुंबिक न्यायालयाच्या मर्यादा ठरविणे.',
        'धनादेश अनादर किंवा सरफैसी प्रक्रियेत वैधानिक दिवसांची अचूक मोजणी करणे.',
        'अपील विलंबास क्षमा अर्ज (कलम ५ मर्यादा कायदा) सादर करण्यासाठी प्रमाणित तारखा तपासणे.',
      ],
      relevantDocuments: [
        'टपाल पोच तारखा, बँक मेमो दिनांक, करार व आव्हान आदेशावरील प्रमाणित तारीख नोंदी.',
        'मालमत्तेचे गाव व तालुका क्षेत्र सिद्ध करणारे सातबारा किंवा मिळकत पत्रिका उतारे.',
        'दाव्याचे आर्थिक मूल्य निश्चित करणारी देयके व मुद्रांक शुल्क मूल्यांकन कागदपत्रे.',
      ],
      generalProcess:
        'वादाचे मूळ कारण उद्भवल्याची तारीख, कायद्यातील अपवाद व विशेष अधिनियमांतील तरतुदी तपासून योग्य तालुका, जिल्हा किंवा औरंगाबाद खंडपीठ मंच निश्चित केला जातो.',
      whenAdviceRelevant:
        'मुदत मर्यादा संपण्यापूर्वी अचूक न्यायालय निवडल्यास दावा फेटाळला जाण्याचा धोका टाळता येतो.',
      faqs: [
        {
          question: 'मर्यादा कालावधी उलटल्यानंतर मूळ दिवाणी दावा दाखल केल्यास काय होते?',
          answer:
            'मर्यादा कायदा कलम ३ अन्वये प्रतिपक्षाने आक्षेप घेतला नसला तरी मुदतबाह्य मूळ दावा न्यायालय फेटाळण्यास बांधील असते.',
        },
        {
          question: 'पक्षकार आपसातील कराराने कोणत्याही न्यायालयाचे अधिकारक्षेत्र ठरवू शकतात का?',
          answer:
            'दोन किंवा अधिक सक्षम न्यायालयांपैकी एकाची निवड कराराने करता येते; परंतु मुळात अधिकारक्षेत्र नसलेल्या न्यायालयास कराराने अधिकार देता येत नाहीत.',
        },
      ],
    },
  },
  {
    slug: 'property-mutation-and-land-records',
    practiceSlug: 'property-law',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['dhule', 'sakri', 'nashik', 'pune'],
    relatedTopicSlugs: ['property-document-review', 'property-disputes', 'sale-deed'],
    en: {
      title: 'Property Mutation (Ferfar), 7/12 Extract & Land Record Appeals',
      h1: 'Property Mutation (Ferfar), 7/12 Extract & Land Record Proceedings',
      eyebrow: 'Property & Land Disputes · Revenue Records',
      seoTitle: 'Property Mutation (Ferfar) & 7/12 Guide | Shirsath & Associates',
      seoDescription:
        'Legal guide on Maharashtra Land Revenue Code Sections 149-155 mutation (Ferfar), 7/12 extract corrections, Circle Officer objections, and SDO appeals.',
      introduction:
        'Following property purchase, partition, gift, release, court decree, or inheritance, fiscal revenue updates under Sections 149 and 150 of the Maharashtra Land Revenue Code 1966 record mutation entries (Ferfar) into the 7/12 extract (Satbara), 8A holding account, or City Survey Property Card.',
      generalMeaning: [
        'While revenue mutation records possession and land-revenue liability rather than establishing standalone civil ownership, erroneous, un-notified, or contested Ferfar entries often trigger RTS objections before Circle Officers, Tahsildars, and Sub-Divisional Officers (SDO).',
        'Disputed ancestral property claims, contested possession, or substantive title questions inside mutation proceedings generally await adjudication by a competent Civil Court (including suits for declaration, partition, or civil injunctions), whereas clerical mistakes, heirship omissions, and boundary/area discrepancies follow structured Section 155 and Section 247 MLRC appellate channels.',
      ],
      commonSituations: [
        'Filing or contesting RTS objections against disputed heirship (Varas) or unregistered transaction Ferfar entries.',
        'Applying for certified clerical or area corrections under Section 155 MLRC alongside government survey measurements.',
        'Instituting RTS appeals under Section 247 MLRC before the Sub-Divisional Officer (Prant Adhikari) and Additional Collector.',
      ],
      relevantDocuments: [
        'Complete chain of old and current Ferfar extracts, Form 7/12 (Satbara), Form 8A, and Property Card.',
        'Registered sale deed, partition deed, heirship/succession certificate, or Civil Court decree under certification.',
        'Circle Officer notice service records, objection receipts, and certified TILR measurement sketch maps.',
      ],
      generalProcess:
        'Record audit inspects how each prior Ferfar moved across historical 7/12 extracts; procedural non-service of notice or breach of statutory waiting periods forms the basis for revenue appeals or accompanying civil title declaration suits.',
      whenAdviceRelevant:
        'Reviewing historical Ferfar chains alongside Civil Court jurisdiction clarifies whether an RTS revenue appeal or a substantive Civil suit is legally proper.',
      faqs: [
        {
          question: 'Does a 7/12 mutation (Ferfar) entry alone confer permanent civil ownership title?',
          answer:
            'No; under settled law, revenue records reflect fiscal/possessory entries and cannot defeat registered title deeds or competent Civil Court title decrees.',
        },
        {
          question: 'Where does an appeal lie against a Circle Officer or Tahsildar Ferfar decision in Maharashtra?',
          answer:
            'First revenue appeals (RTS Appeals) generally lie before the Sub-Divisional Officer (SDO / Prant Adhikari) under Section 247 of the Maharashtra Land Revenue Code within prescribed limitation.',
        },
      ],
    },
    mr: {
      title: 'मालमत्ता फेरफार (Ferfar), सातबारा उतारा व जमीन अभिलेख अपिले',
      h1: 'फेरफार नोंद, सातबारा उतारा व महसूल अभिलेख कार्यवाही — माहिती',
      eyebrow: 'मालमत्ता व जमीन वाद · महसूल अभिलेख',
      seoTitle: 'फेरफार नोंद व सातबारा उतारा मार्गदर्शन | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'महाराष्ट्र जमीन महसूल संहिता कलम १४९-१५५ व २४७ अंतर्गत फेरफार नोंद, सातबारा (७/१२) दुरुस्ती, मंडळ अधिकारी हरकत व प्रांतअधिकारी RTS अपिलांची माहिती.',
      introduction:
        'खरेदीखत, वाटप, बक्षीसपत्र, न्यायालयाचा हुकूमनामा किंवा वारसा हक्काने मालमत्तेत बदल झाल्यास महाराष्ट्र जमीन महसूल संहिता १९६६ च्या कलम १४९ व १५० अन्वये सातबारा (७/१२), ८अ किंवा मिळकत पत्रिकेवर फेरफार (Ferfar) नोंद करण्यात येते.',
      generalMeaning: [
        'महसुली फेरफार व सातबारा (७/१२) नोंदी केवळ जमीन महसूल भरणा व ताबा दर्शवितात आणि त्या स्वतःहून दिवाणी मालकी हक्क निर्माण करत नाहीत; मात्र चुकीच्या किंवा नोटीस न देता केलेल्या फेरफारामुळे वाद निर्माण होऊन मंडळ अधिकारी, तहसीलदार व प्रांतअधिकाऱ्यांकडे हरकती व RTS अपिले चालतात.',
        'जर वडिलोपार्जित मालमत्तेचे वाटप, प्रत्यक्ष ताबा किंवा मूलभूत मालकी हक्काचा दिवाणी वाद असेल तर त्यावर दिवाणी न्यायालयात दावा व मनाई हुकूम (Injunction) कार्यवाही चालते, तर कारकुनी चुका व हद्द दुरुस्तीसाठी कलम १५५ व कलम २४७ अंतर्गत महसूल अपिल प्रक्रिया उपलब्ध असते.',
      ],
      commonSituations: [
        'वारसा हक्क (Varas Nond), मृत्युपत्र किंवा चुकीच्या फेरफार नोंदीवर मंडळ अधिकाऱ्यांकडे हरकत घेणे.',
        'कलम १५५ अंतर्गत सातबारावरील क्षेत्रफळ व लेखनदुरुस्ती तसेच मोजणी नकाशा सुधारणा अर्ज.',
        'तहसीलदार आदेशाविरुद्ध उपविभागीय अधिकारी (प्रांतअधिकारी) व अपर जिल्हाधिकाऱ्यांकडे कलम २४७ RTS अपील.',
      ],
      relevantDocuments: [
        'संपूर्ण जुने-नवे फेरफार उतारे, सातबारा (७/१२), ८अ खाते व मिळकत पत्रिका नोंदी.',
        'नोंदणीकृत खरेदीखत, वाटणीपत्र, वारसा दाखला किंवा दिवाणी न्यायालयाच्या निकालाची प्रत.',
        'नोटीस बजावणी तपशील, हरकत अर्जाची पोच व भूमि अभिलेख मोजणी नकाशा.',
      ],
      generalProcess:
        'मागील अनेक वर्षांची फेरफार साखळी तपासली जाते; कायदेशीर नोटीस प्रक्रियेचा भंग आढळल्यास महसूल अपील अथवा आवश्यकतेनुसार मालकी हक्काचा दिवाणी दावा विचारात घेतला जातो.',
      whenAdviceRelevant:
        'महसुली अपिलात जायचे की दिवाणी न्यायालयात मूळ दावा दाखल करायचा हे वेळेवर ठरविल्यास अनावश्यक दुहेरी कार्यवाही टाळता येते.',
      faqs: [
        {
          question: 'फक्त सातबारा उताऱ्यावर नाव किंवा फेरफार नोंद असल्यास कायदेशीर मालकी सिद्ध होते का?',
          answer:
            'नाही; सातबारा व फेरफार हे महसुली अभिलेख आहेत, ते नोंदणीकृत खरेदीखत किंवा दिवाणी न्यायालयाच्या हुकूमनाम्यापेक्षा श्रेष्ठ मालकी हक्क देत नाहीत.',
        },
        {
          question: 'फेरफार निर्णयाविरुद्ध महसूल अपील कोठे दाखल केले जाते?',
          answer:
            'मंडळ अधिकारी किंवा तहसीलदारांच्या फेरफार निर्णयाविरुद्ध महाराष्ट्र जमीन महसूल संहिता कलम २४७ अंतर्गत उपविभागीय अधिकारी (SDO / प्रांतअधिकारी) यांच्याकडे अपील दाखल करता येते.',
        },
      ],
    },
  },
  {
    slug: 'specific-performance',
    practiceSlug: 'civil-law',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['pune', 'nashik', 'dhule', 'sakri'],
    relatedTopicSlugs: ['civil-disputes', 'injunction', 'sale-deed'],
    en: {
      title: 'Specific Performance of Contracts & Agreements to Sell',
      h1: 'Specific Performance Suits & Agreement Enforcement Guide',
      eyebrow: 'Civil Law & Litigation · Specific Relief',
      seoTitle: 'Specific Performance Suits Guide | Shirsath & Associates',
      seoDescription:
        'Guide to Specific Relief Act suits for enforcement of Agreements to Sell (Sathe-Khat), continuous readiness, and injunction reliefs in Maharashtra Civil Courts.',
      introduction:
        'When a seller or contracting party refuses to execute a promised conveyance or contractual obligation despite an Agreement to Sell (Sathe-Khat / Banakhat), the aggrieved party may sue for Specific Performance alongside alternative refund or injunction relief under the Specific Relief Act 1963.',
      generalMeaning: [
        'Following the 2018 amendment to the Specific Relief Act, specific enforcement is treated as the principal statutory remedy subject to contract validity, clear payment evidence, and continuous proof of the plaintiff’s readiness and willingness.',
        'Under Article 54 of the Limitation Act 1963, limitation typically runs 3 years from the fixed execution date or from notice of refusal when no fixed date was prescribed.',
      ],
      commonSituations: [
        'Suits requiring execution of registered Sale Deeds after receipt of earnest money (Bayana) under Sathe-Khat.',
        'Obtaining temporary injunctions preventing third-party transfers during specific-performance trial pendency.',
        'Defending specific-performance claims citing sham security transactions, non-payment, or expiry of limitation.',
      ],
      relevantDocuments: [
        'Executed Agreement to Sell (Sathe-Khat / Banakhat), stamp verification, and notary/registration particulars.',
        'Bank RTGS, NEFT, cheque encashment records, or stamped receipts proving earnest and part-consideration payments.',
        'Pre-suit notice calling upon performance, proof of Sub-Registrar attendance, and readiness to pay balance price.',
      ],
      generalProcess:
        'Examination checks registration requirements (Registration Act Section 17), limitation dates, and payment readiness before issuing performance notice and instituting civil suit in the District Civil Court.',
      whenAdviceRelevant:
        'Allowing property alienation after seller refusal or letting the 3-year window lapse severely narrows contractual recovery remedies.',
      faqs: [
        {
          question: 'Can an unregistered Agreement to Sell still support a specific performance suit?',
          answer:
            'Under the proviso to Section 49 of the Registration Act, an unregistered agreement affecting immovable property may be received as evidence of a contract in a suit for specific performance subject to stamp duty sufficiency.',
        },
        {
          question: 'What is "readiness and willingness" in a Specific Relief suit?',
          answer:
            'Section 16(c) requires the claimant to prove continuous financial capacity (readiness) and genuine intention/conduct (willingness) to fulfil remaining contractual terms.',
        },
      ],
    },
    mr: {
      title: 'करार पूर्तता (Specific Performance) व साठेखत अंमलबजावणी दावे',
      h1: 'करार पूर्तता दावे (Specific Performance) व साठेखत अंमलबजावणी',
      eyebrow: 'दिवाणी कायदा · विशिष्ट अनुतोष अधिनियम',
      seoTitle: 'करार पूर्तता व साठेखत दावे माहिती | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'साठेखत (Banakhat) नंतर खरेदीखत करून न दिल्यास विशिष्ट अनुतोष अधिनियमांतर्गत करार पूर्तता दावा, तयारी व मनाई हुकुमाची माहिती.',
      introduction:
        'स्थावर मालमत्तेचे साठेखत किंवा लेखी करार करून व इसार (Bayana) रक्कम स्वीकारल्यानंतर विक्रेत्याने ठरल्याप्रमाणे अंतिम खरेदीखत नोंदणी करून देण्यास नकार दिल्यास विशिष्ट अनुतोष अधिनियम १९६३ अन्वये करार पूर्ततेचा (Specific Performance) दिवाणी दावा दाखल केला जातो.',
      generalMeaning: [
        '२०१८ च्या कायदा दुरुस्तीनंतर वैध करार, रक्कम भरल्याचे पुरावे आणि दावा करणाऱ्याची उर्वरित रक्कम देण्याची सततची तयारी व इच्छा (Readiness and Willingness) सिद्ध असल्यास करार पूर्तता हा प्रमुख उपाय मानला जातो.',
        'मर्यादा कायद्याच्या कलम ५४ नुसार करारात ठरलेल्या तारखेपासून किंवा नकार कळाल्याच्या तारखेपासून ३ वर्षांची दावा मुदत लागू होते.',
      ],
      commonSituations: [
        'साठेखत व इसार रकमेनंतर अंतिम खरेदीखतासाठी दिवाणी न्यायालयात करार पूर्तता दावा व तृतीय पक्ष विक्री रोखण्याचा मनाई हुकूम.',
        'व्यवहार केवळ कर्ज तारण असल्याचे दाखवून अथवा मुदतबाह्य दाव्याविरुद्ध प्रतिवादीतर्फे कायदेशीर बचाव.',
        'करार अंमलबजावणी शक्य नसल्यास पर्यायी म्हणून दिलेली रक्कम व्याजासह परत मागणे.',
      ],
      relevantDocuments: [
        'मूळ साठेखत, मुद्रांक शुल्क भरल्याची नोंद व साक्षीदारांचा तपशील.',
        'बँक आरटीजीएस, धनादेश किंवा पावतीद्वारे इसार व पुढील रक्कम भरल्याचे पुरावे.',
        'करार पूर्ततेसाठी पाठविलेली लेखी नोटीस, दुय्यम निबंधक कार्यालयातील उपस्थितीची नोंद व शिल्लक रकमेची क्षमता.',
      ],
      generalProcess:
        'कराराची वैधता, मुद्रांक व नोंदणी कायद्यातील कलम ४९ च्या अटी आणि ३ वर्षांची मुदत तपासून नोटीस पाठविली जाते आणि संबंधित दिवाणी न्यायालयात दावा व तात्पुरता मनाई हुकूम अर्ज दाखल केला जातो.',
      whenAdviceRelevant:
        'विक्रेत्याने नकार दिल्यानंतर मालमत्तेचे परस्पर हस्तांतरण होण्यापूर्वी किंवा मुदत उलटण्यापूर्वी कायदेशीर तपासणी करणे आवश्यक असते.',
      faqs: [
        {
          question: 'नोंदणीकृत नसलेल्या साठेखतावर करार पूर्तता दावा चालतो का?',
          answer:
            'नोंदणी अधिनियम कलम ४९ च्या परंतुकाअन्वये अपूर्ण नोंदणी असलेले साठेखत योग्य मुद्रांक शुल्क असल्यास करार पूर्तता दाव्यात पुरावा म्हणून ग्राह्य धरले जाऊ शकते.',
        },
        {
          question: 'दाव्यात "तयारी व इच्छा" (Readiness and Willingness) म्हणजे काय?',
          answer:
            'कलम १६(क) अन्वये दावा करणाऱ्याकडे उर्वरित रक्कम देण्याची आर्थिक क्षमता (Readiness) व करार पूर्ण करण्याची सातत्यपूर्ण तयारी (Willingness) असावी लागते.',
        },
      ],
    },
  },
  {
    slug: 'discharge-and-trial-process',
    practiceSlug: 'criminal-law',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['dhule', 'sakri', 'nashik', 'pune'],
    relatedTopicSlugs: ['bail', 'criminal-complaints', 'high-court-appeals-and-bail'],
    en: {
      title: 'Criminal Discharge Applications, Chargesheet Scrutiny & Trial Stages',
      h1: 'Criminal Discharge Applications & Trial Process Guide',
      eyebrow: 'Criminal Law & Litigation · Trial & Discharge',
      seoTitle: 'Criminal Discharge & Trial Stages | Shirsath & Associates',
      seoDescription:
        'Overview of chargesheet scrutiny, BNSS/CrPC discharge petitions prior to framing of charge, witness examination, and trial stages.',
      introduction:
        'Following filing of a police chargesheet or Magisterial process, an accused person can scrutinize whether collected evidence raises grave suspicion for framing formal charges through a Discharge Application, or defend the prosecution through structured cross-examination during trial.',
      generalMeaning: [
        'Discharge provisions (Sections 250 and 262 BNSS / former 227 and 239 CrPC) permit dismissal before evidence begins if the uncontroverted chargesheet materials do not disclose essential ingredients of any offence.',
        'Where formal charges are framed, criminal trials move sequentially through prosecution witness testimony, defence cross-examination, Section 351 BNSS (former 313 CrPC) accused explanation, defence evidence if elected, final arguments, and reasoned judgment.',
      ],
      commonSituations: [
        'Filing Sessions or JMFC discharge applications pointing to lack of admissible material or statutory sanction gaps.',
        'Conducting technical cross-examination of investigating officers, panchas, and medical/forensic witnesses.',
        'Preparing Section 351 BNSS explanatory statements and written arguments prior to trial verdict.',
      ],
      relevantDocuments: [
        'Complete police report (chargesheet) comprising FIR, spot panchnama, seizure memos, and Section 180 BNSS statements.',
        'Medical injury reports, FSL/chemical analysis certificates, CDR/electronic preservation certificates.',
        'Prior bail orders, court roznama, and any valid statutory sanction or compromise records.',
      ],
      generalProcess:
        'Careful comparison between FIR allegations, witness contradictions, and documentary exhibits identifies whether threshold discharge grounds apply prior to framing of charge or defence points should be preserved for cross-examination.',
      whenAdviceRelevant:
        'Inspecting full chargesheet papers upon receipt helps utilize narrow statutory windows—such as 60 days in Sessions cases under BNSS—before charge framing.',
      faqs: [
        {
          question: 'When can an accused apply for discharge in a criminal case?',
          answer:
            'After police supply of the complete chargesheet and before the Court frames formal charges, an application may be moved showing absence of prima facie grounds to proceed.',
        },
        {
          question: 'What happens at the stage of accused statement (Section 351 BNSS / 313 CrPC)?',
          answer:
            'Once prosecution witnesses conclude testimony, the Court puts every incriminating circumstance appearing in evidence directly to the accused to elicit personal explanation without oath.',
        },
      ],
    },
    mr: {
      title: 'फौजदारी दोषमुक्ती अर्ज, आरोपपत्र पडताळणी व खटला प्रक्रिया',
      h1: 'फौजदारी दोषमुक्ती अर्ज (Discharge) व खटला प्रक्रिया माहिती',
      eyebrow: 'फौजदारी कायदा · खटला व दोषमुक्ती',
      seoTitle: 'फौजदारी दोषमुक्ती व खटला प्रक्रिया | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'पोलीस आरोपपत्र (Chargesheet) तपासणी, आरोप निश्चितीपूर्वी दोषमुक्ती (Discharge) अर्ज, साक्षीदारांची उलटतपासणी व फौजदारी खटला टप्प्यांची माहिती.',
      introduction:
        'पोलीसांनी न्यायालयात आरोपपत्र (Chargesheet) दाखल केल्यानंतर किंवा दंडाधिकाऱ्यांनी समन्स काढल्यानंतर उपलब्ध कागदपत्रांमध्ये गुन्ह्याचे प्राथमिक घटक दिसत नसल्यास दोषमुक्ती अर्ज (Discharge) सादर केला जातो; अन्यथा साक्ष व उलटतपासणीद्वारे रीतसर खटला चालतो.',
      generalMeaning: [
        'BNSS कलम २५० व २६२ (पूर्वीचे CrPC कलम २२७ व २३९) अन्वये आरोप निश्चितीपूर्वी (Framing of Charge) आरोपपत्रातील संपूर्ण साहित्य पाहता खटला चालविण्याजोगे सबळ कारण नसल्यास आरोपीस दोषमुक्त करण्याची तरतूद आहे.',
        'आरोप निश्चित झाल्यास सरकारपक्षाचे साक्षीदार तपासणे, बचाव पक्षाची उलटतपासणी, कलम ३५१ BNSS (पूर्वीचे ३१३ CrPC) अंतर्गत आरोपीचे निवेदन, अंतिम युक्तिवाद आणि निकाल अशा टप्प्यांत खटला पूर्ण होतो.',
      ],
      commonSituations: [
        'सत्र न्यायालय किंवा प्रथम वर्ग न्यायदंडाधिकाऱ्यांकडे दोषमुक्ती (Discharge) अर्ज सादर करणे.',
        'पंच, तपास अधिकारी व वैद्यकीय साक्षीदारांची तांत्रिक उलटतपासणी घेणे.',
        'खटल्याच्या अंतिम टप्प्यात कलम ३५१ BNSS निवेदन व लेखी युक्तिवाद तयार करणे.',
      ],
      relevantDocuments: [
        'संपूर्ण पोलीस आरोपपत्र, एफआयआर, घटनास्थळ व जप्ती पंचनामा आणि साक्षीदारांचे जबाब.',
        'वैद्यकीय अहवाल, न्यायवैद्यक प्रयोगशाळा (FSL) अहवाल व इलेक्ट्रॉनिक पुराव्यांचे प्रमाणपत्र.',
        'पूर्वीचे जामीन आदेश, न्यायालयाचा रोजानामा व वैधानिक परवानगी कागदपत्रे.',
      ],
      generalProcess:
        'आरोपपत्रातील साक्षीदारांचे जबाब व कागदपत्रांमधील विसंगती तपासून आरोप निश्चितीपूर्वी दोषमुक्ती अर्ज योग्य ठरेल की उलटतपासणीसाठी मुद्दे राखीव ठेवावेत हे ठरविले जाते.',
      whenAdviceRelevant:
        'न्यायालयाकडून आरोपपत्राची प्रत मिळताच मुदतीत संपूर्ण कागदपत्रांची पडताळणी केल्यास दोषमुक्ती अर्जाच्या वैधानिक कालावधीचा योग्य वापर होतो.',
      faqs: [
        {
          question: 'फौजदारी खटल्यात दोषमुक्ती (Discharge) अर्ज केव्हा करता येतो?',
          answer:
            'पोलीस आरोपपत्र दाखल झाल्यानंतर व न्यायालयाने रीतसर आरोप निश्चित (Charge Frame) करण्यापूर्वी उपलब्ध पुराव्यात प्राथमिक गुन्हा दिसत नसल्यास दोषमुक्ती अर्ज दाखल करता येतो.',
        },
        {
          question: 'खटल्यातील कलम ३५१ BNSS (पूर्वीचे ३१३ CrPC) टप्पा म्हणजे काय?',
          answer:
            'सरकारपक्षाचे सर्व साक्षीदार तपासल्यानंतर पुराव्यात आलेल्या प्रतिकूल परिस्थितीबाबत न्यायालय आरोपीस थेट स्पष्टीकरण देण्याची संधी देते.',
        },
      ],
    },
  },
  {
    slug: 'domestic-violence-protection',
    practiceSlug: 'family-law',
    indexabilityStatus: 'INDEXABLE',
    editorialStatus: 'published',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    featuredLocationSlugs: ['pune', 'nashik', 'dhule', 'sakri'],
    relatedTopicSlugs: ['maintenance', 'divorce', 'child-custody'],
    en: {
      title: 'Domestic Violence Act Protection & Residence Proceedings',
      h1: 'Domestic Violence Act (PWDVA) Protection & Relief Guide',
      eyebrow: 'Family & Matrimonial Matters · Protection & Residence',
      seoTitle: 'Domestic Violence Act Relief Guide | Shirsath & Associates',
      seoDescription:
        'Guide on Domestic Violence Act 2005 (PWDVA) protection orders, shared-household residence rights, interim maintenance, and appeals.',
      introduction:
        'Proceedings under the Protection of Women from Domestic Violence Act 2005 (PWDVA) enable aggrieved women in domestic relationships to seek protective civil-style remedies before the Judicial Magistrate First Class—spanning protection orders, shared-household residence protection, monetary maintenance, and temporary custody.',
      generalMeaning: [
        'Unlike punitive criminal prosecutions under BNS Section 85, PWDVA proceedings prioritize immediate non-harassment protection (Section 18), protection against dispossession from a shared household (Section 19), economic support (Section 20), and temporary child custody (Section 21).',
        'Equally, named respondents are entitled to contest jurisdiction, file sworn financial income-expenditure affidavits, clarify true shared-household rights, and oppose generalized or time-barred allegations.',
      ],
      commonSituations: [
        'Seeking urgent interim ex parte or bipartite protection and residence relief before JMFC Courts.',
        'Coordinating maintenance and sworn asset disclosures alongside parallel Hindu Marriage Act or BNSS 144 proceedings.',
        'Contesting misjoinder of distant relatives or seeking modification/setting aside in Sessions appeals under Section 29.',
      ],
      relevantDocuments: [
        'Marriage or domestic relationship records, address proof confirming shared residence, and identity particulars.',
        'Written Domestic Incident Report (DIR) if filed, medical/police NC complaints, and correspondence records.',
        'Sworn Affidavit of Assets and Liabilities with bank statements, salary slips, and tax returns for both parties.',
      ],
      generalProcess:
        'An application under Section 12 PWDVA is presented to the competent JMFC within territorial residence or cause limits; following notice and sworn financial affidavits, the Court evaluates interim orders pending evidence.',
      whenAdviceRelevant:
        'Filing complete financial disclosures and clarifying overlapping Family/JMFC reliefs prevents conflicting interim orders across forums.',
      faqs: [
        {
          question: 'Can both husband and wife obtain relief or defend under Section 29 PWDVA appeal?',
          answer:
            'Section 29 of the Domestic Violence Act allows any aggrieved person or respondent to appeal a Magistrate’s final or interim order before the Court of Session within 30 days from service.',
        },
        {
          question: 'Does a shared-household residence order depend solely on ownership title?',
          answer:
            'Under settled judicial precedent, Section 17 protects residence in a shared household irrespective of whether the aggrieved person holds ownership title, subject to lawful eviction procedures.',
        },
      ],
    },
    mr: {
      title: 'कौटुंबिक हिंसाचार संरक्षण कायदा (PWDVA) व निवास आदेश कार्यवाही',
      h1: 'कौटुंबिक हिंसाचार संरक्षण कायदा (PWDVA) व हक्क माहिती',
      eyebrow: 'कौटुंबिक व वैवाहिक प्रकरणे · संरक्षण व निवास',
      seoTitle: 'कौटुंबिक हिंसाचार कायदा संरक्षण माहिती | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'घरगुती हिंसाचारापासून महिलांचे संरक्षण अधिनियम २००५ अंतर्गत संरक्षण आदेश, राहत्या घराचा हक्क (Shared Household), पोटगी व कलम २९ अपिलांची माहिती.',
      introduction:
        'घरगुती हिंसाचारापासून महिलांचे संरक्षण अधिनियम २००५ (PWDVA) अन्वये पीडित महिलेस प्रथम वर्ग न्यायदंडाधिकाऱ्यांसमोर संरक्षण आदेश, एकत्र राहत्या घराचा (Shared Household) हक्क, आर्थिक मदत व तात्पुरता ताबा मिळविण्यासाठी अर्ज करता येतो.',
      generalMeaning: [
        'कलम १८ अन्वये हिंसाचारास प्रतिबंध, कलम १९ अन्वये राहत्या घरातून बाहेर न काढण्याचे आदेश, कलम २० अन्वये आर्थिक मदत व कलम २१ अन्वये तात्पुरता बालसंगोपन ताबा या नागरी स्वरूपाच्या संरक्षणाचा यात समावेश होतो.',
        'त्याचप्रमाणे प्रतिवादी पक्षकारासही अधिकारक्षेत्रावर आक्षेप नोंदविण्याचा, उत्पन्न-खर्चाचे शपथपत्र सादर करण्याचा आणि चुकीच्या आरोपांविरुद्ध बचाव मांडण्याचा कायदेशीर अधिकार असतो.',
      ],
      commonSituations: [
        'न्यायदंडाधिकारी न्यायालयात कलम १२ अन्वये तातडीचे अंतरिम संरक्षण व निवास आदेश अर्ज.',
        'कौटुंबिक न्यायालय घटस्फोट किंवा BNSS कलम १४४ पोटगी अर्जासोबत समांतर उत्पन्न शपथपत्र समन्वय.',
        'दंडाधिकाऱ्यांच्या आदेशाविरुद्ध कलम २९ अंतर्गत ३० दिवसांत सत्र न्यायालयात अपील.',
      ],
      relevantDocuments: [
        'विवाह किंवा कौटुंबिक संबंध व एकत्र वास्तव्याचे पुरावे दर्शविणारी कागदपत्रे.',
        'नोंदविलेले पोलीस एनसी अर्ज, वैद्यकीय नोंदी किंवा घरगुती घटना अहवाल (DIR).',
        'दोन्ही पक्षकारांचे उत्पन्न, बँक खाती, पगार स्लिप व खर्चाचे प्रमाणित शपथपत्र.',
      ],
      generalProcess:
        'कलम १२ अर्जानंतर प्रतिवादीस नोटीस बजावली जाते आणि दोन्ही बाजूंची उत्पन्न-संपत्ती शपथपत्रे तपासून अंतरिम आदेश व पुढील साक्ष नोंदणी केली जाते.',
      whenAdviceRelevant:
        'एकाच वेळी वेगवेगळ्या न्यायालयांमध्ये पोटगी व निवासाचे अर्ज प्रलंबित असल्यास सुसंगत मांडणीसाठी अचूक कायदेशीर सल्ला आवश्यक असतो.',
      faqs: [
        {
          question: 'कौटुंबिक हिंसाचार कायद्यातील आदेशाविरुद्ध अपील कोठे व किती दिवसांत करता येते?',
          answer:
            'कलम २९ अन्वये न्यायदंडाधिकाऱ्यांचा अंतिम किंवा अंतरिम आदेश मिळाल्यापासून ३० दिवसांच्या आत सत्र न्यायालयात अपील करता येते.',
        },
        {
          question: 'राहत्या घराचा हक्क (Shared Household) मागण्यासाठी मालकी हक्क आवश्यक असतो का?',
          answer:
            'कायदेशीर तरतुदीनुसार एकत्र राहत्या घरात मालकी हक्क नसला तरी कायद्याने ठरविलेल्या प्रक्रियेशिवाय महिलेस त्या घरातून काढता येत नाही.',
        },
      ],
    },
  },
];

