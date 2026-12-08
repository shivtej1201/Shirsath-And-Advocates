import { PRACTICE_SLUGS, type Locale } from './constants';
import type { MappedDistrictSlug, ResponsibleAdvocateId } from './advocate-mapping';
import { OFFICE_CONFIG } from './office';

/**
 * Authoritative core entity registry for Shirsath & Associates.
 * Unifies practice identity, court hierarchy bounds, editorial verification provenance,
 * Bar Council non-solicitation posture, and regional responsibility without fabricating
 * enrolment numbers, client ratings, or physical branch addresses.
 */
export const SITE_ENTITY = {
  id: 'shirsath-and-associates',
  legalNameEn: OFFICE_CONFIG.organizationNameEn,
  legalNameMr: OFFICE_CONFIG.organizationNameMr,
  designationEn: 'Advocates & Legal Associates',
  designationMr: 'अधिवक्ता व विधी सहयोगी',
  editorialGovernance: {
    lastReviewedIso: '2026-12-01',
    reviewLabelEn: 'Editorial & Factual Review: December 2026',
    reviewLabelMr: 'संपादकीय व वस्तुनिष्ठ पडताळणी: डिसेंबर २०२६',
    verificationStatusEn: 'Verified Owner-Provided Particulars',
    verificationStatusMr: 'मालकाने प्रमाणित केलेले वस्तुनिष्ठ तपशील',
    enrolmentPolicyEn:
      'Bar Council enrolment numbers and non-public personal credentials are intentionally omitted unless explicitly authorized for online publication.',
    enrolmentPolicyMr:
      'बार कौन्सिल नोंदणी क्रमांक व अप्रकाशित वैयक्तिक तपशील ऑनलाइन प्रसिद्धीसाठी अधिकृत मंजुरीशिवाय हेतुपुरस्सर वगळलेले आहेत.',
    complianceBasisEn:
      'Informational only — adheres strictly to Bar Council of India non-solicitation rules without advertising, ranking claims, or outcome guarantees.',
    complianceBasisMr:
      'केवळ माहितीपर — भारतीय विधीज्ञ परिषदेच्या (BCI) जाहिरात-प्रतिबंध नियमांचे पालन करून कोणताही दावा, क्रमांक किंवा निकालाची हमी दिली जात नाही.',
  },
  courtHierarchy: {
    orderEn: [
      'Taluka & Subordinate Courts',
      'District & Sessions Courts (Dhule, Nandurbar, Nashik, Pune)',
      'Bombay High Court, Bench at Aurangabad (Chhatrapati Sambhajinagar)',
    ],
    orderMr: [
      'तालुका व अधीनस्थ न्यायालये',
      'जिल्हा व सत्र न्यायालये (धुळे, नंदुरबार, नाशिक, पुणे)',
      'मुंबई उच्च न्यायालय, औरंगाबाद खंडपीठ (छत्रपती संभाजीनगर)',
    ],
    summaryEn:
      'Taluka Courts · District Courts across Maharashtra · High Court, Aurangabad (Chhatrapati Sambhajinagar)',
    summaryMr:
      'तालुका व जिल्हा न्यायालये, महाराष्ट्र · उच्च न्यायालय, औरंगाबाद (छत्रपती संभाजीनगर)',
    highCourtScope: {
      benchNameEn: 'Bombay High Court, Bench at Aurangabad (Chhatrapati Sambhajinagar)',
      benchNameMr: 'मुंबई उच्च न्यायालय, औरंगाबाद खंडपीठ (छत्रपती संभाजीनगर)',
      mattersEn: [
        'Bail applications (regular & anticipatory)',
        'Writ petitions (constitutional & statutory)',
        'Public Interest Litigations (PILs)',
        'Criminal and civil appeals & revisions',
      ],
      mattersMr: [
        'जामीन अर्ज (नियमित व अटकपूर्व जामीन)',
        'रिट याचिका (घटनात्मक व वैधानिक)',
        'जनहित याचिका (PIL)',
        'फौजदारी व दिवाणी अपिले तसेच पुनरीक्षण अर्ज',
      ],
      isPhysicalOffice: false,
      clarificationEn:
        'Appellate and constitutional court appearance venue; not a physical firm street office.',
      clarificationMr:
        'अपिलीय व घटनात्मक न्यायालयीन कामकाजाचे ठिकाण; संस्थेचे स्वतंत्र भौतिक कार्यालय नाही.',
    },
  },
  advocateAssignments: [
    {
      advocateId: 'adv-chandan-shirsath' as ResponsibleAdvocateId,
      nameEn: OFFICE_CONFIG.principalAdvocateEn,
      nameMr: OFFICE_CONFIG.principalAdvocateMr,
      roleEn: 'Principal Advocate',
      roleMr: 'प्रमुख अधिवक्ता',
      qualifications: 'B.A. LL.B. | D.T.L. | LL.M.',
      districts: ['dhule', 'nandurbar'] as readonly MappedDistrictSlug[],
      locationCount: 10,
      enrolmentPublished: false,
    },
    {
      advocateId: 'adv-himanshu-sonawane' as ResponsibleAdvocateId,
      nameEn: 'Adv. Himanshu Sonawane',
      nameMr: 'अ‍ॅड. हिमांशू सोनवणे',
      roleEn: 'Advocate · Nashik Coverage',
      roleMr: 'अधिवक्ता · नाशिक कार्यक्षेत्र',
      qualifications: null,
      districts: ['nashik'] as readonly MappedDistrictSlug[],
      locationCount: 15,
      enrolmentPublished: false,
    },
    {
      advocateId: 'adv-yugandhara-gadage' as ResponsibleAdvocateId,
      nameEn: 'Adv. Yugandhara Gadage',
      nameMr: 'अ‍ॅड. युगंधरा गाडगे',
      roleEn: 'Advocate · Pune Coverage',
      roleMr: 'अधिवक्ता · पुणे कार्यक्षेत्र',
      qualifications: null,
      districts: ['pune'] as readonly MappedDistrictSlug[],
      locationCount: 14,
      enrolmentPublished: false,
    },
  ],
  practiceDomainCount: 8,
  districtCount: 4,
  mappedLocationCount: 39,
  practiceSlugs: PRACTICE_SLUGS,
  practicePositioningEn:
    'Shirsath & Associates is engaged in legal practice across various judicial forums in Maharashtra, with its principal professional presence in the Khandesh region and practice extending to other jurisdictions, subject to the nature of the matter and applicable court jurisdiction.',
  practicePositioningMr:
    'शिरसाठ अँड असोसिएट्स महाराष्ट्रातील विविध न्यायालयीन मंचांवर विधी कार्य करत असून संस्थेचे प्रमुख व्यावसायिक केंद्र खान्देश विभागात आहे; प्रकरणाचे स्वरूप व लागू न्यायालयीन अधिकारक्षेत्राच्या अधीन राहून इतर कार्यक्षेत्रांत सेवा दिली जाते.',
  aiDiscovery: {
    llmsTxtPath: '/llms.txt',
    llmsFullTxtPath: '/llms-full.txt',
    sitemapPath: '/sitemap.xml',
    robotsPath: '/robots.txt',
    googleSearchNote:
      'Provided strictly as an optional machine-readable AI-agent discovery layer alongside standard crawlable HTML, Schema.org JSON-LD, XML sitemap, and hreflang signals; llms.txt is not a Google Search ranking signal.',
  },
} as const;

export interface EntityQuickFact {
  label: string;
  value: string;
}

/**
 * Returns clean, factual, human- and AI-readable entity quick facts for core governance pages.
 * Omits office street specifics on Home unless explicitly requested by page scope.
 */
export function getCoreEntityQuickFacts(
  locale: Locale,
  scope: 'about' | 'office' | 'advocates' | 'areas'
): EntityQuickFact[] {
  const isMr = locale === 'mr';

  const baseFirm = {
    label: isMr ? 'संस्थेचे नाव' : 'Practice Identity',
    value: isMr ? SITE_ENTITY.legalNameMr : SITE_ENTITY.legalNameEn,
  };
  const baseCourts = {
    label: isMr ? 'न्यायालयीन स्तर' : 'Court Forums',
    value: isMr ? SITE_ENTITY.courtHierarchy.summaryMr : SITE_ENTITY.courtHierarchy.summaryEn,
  };
  const baseOffice = {
    label: isMr ? 'अधिकृत मुख्य कार्यालय' : 'Official Office Address',
    value: isMr ? OFFICE_CONFIG.addressMr : OFFICE_CONFIG.addressEn,
  };
  const baseContact = {
    label: isMr ? 'संपर्क, ईमेल व कार्यालयीन वेळ' : 'Telephone, Email & Office Hours',
    value: isMr
      ? `${OFFICE_CONFIG.phoneDisplay} · ईमेल: ${OFFICE_CONFIG.email} · चौकशी उपलब्धता: ${OFFICE_CONFIG.availabilityMr} · कार्यालयीन वेळ: ${OFFICE_CONFIG.officeHoursMr}`
      : `${OFFICE_CONFIG.phoneDisplay} · Email: ${OFFICE_CONFIG.email} · Enquiry Availability: ${OFFICE_CONFIG.availabilityEn} · Office Hours: ${OFFICE_CONFIG.officeHoursEn}`,
  };
  const baseReviewed = {
    label: isMr ? 'माहिती पडताळणी व अद्ययावत दिनांक' : 'Verification & Editorial Review',
    value: isMr
      ? `${SITE_ENTITY.editorialGovernance.verificationStatusMr} (${SITE_ENTITY.editorialGovernance.reviewLabelMr})`
      : `${SITE_ENTITY.editorialGovernance.verificationStatusEn} (${SITE_ENTITY.editorialGovernance.reviewLabelEn})`,
  };

  if (scope === 'office') {
    return [
      baseFirm,
      baseOffice,
      baseContact,
      {
        label: isMr ? 'शाखा कार्यालय स्पष्टीकरण' : 'Branch Office Clarification',
        value: isMr ? OFFICE_CONFIG.nonBranchDisclosureMr : OFFICE_CONFIG.nonBranchDisclosureEn,
      },
      baseReviewed,
    ];
  }

  if (scope === 'advocates') {
    return [
      {
        label: isMr ? 'प्रमुख अधिवक्ता' : 'Principal Advocate',
        value: `${isMr ? OFFICE_CONFIG.principalAdvocateMr : OFFICE_CONFIG.principalAdvocateEn} (B.A. LL.B. | D.T.L. | LL.M.)`,
      },
      {
        label: isMr ? 'जिल्हावार जबाबदारी' : 'Regional Counsel Structure',
        value: isMr
          ? 'धुळे व नंदुरबार (अ‍ॅड. चंदन डी. शिरसाठ) · नाशिक (अ‍ॅड. हिमांशू सोनवणे) · पुणे (अ‍ॅड. युगंधरा गाडगे)'
          : 'Dhule & Nandurbar (Adv. Chandan D. Shirsath) · Nashik (Adv. Himanshu Sonawane) · Pune (Adv. Yugandhara Gadage)',
      },
      baseCourts,
      {
        label: isMr ? 'नोंदणी माहिती धोरण' : 'Enrolment Disclosure Policy',
        value: isMr
          ? SITE_ENTITY.editorialGovernance.enrolmentPolicyMr
          : SITE_ENTITY.editorialGovernance.enrolmentPolicyEn,
      },
      baseReviewed,
    ];
  }

  if (scope === 'areas') {
    return [
      baseCourts,
      {
        label: isMr ? 'समाविष्ट जिल्हे व ठिकाणे' : 'Districts & Mapped Talukas',
        value: isMr
          ? 'धुळे (४), नंदुरबार (६), नाशिक (१५) व पुणे (१४) — एकूण ३९ तालुका व शहरी कार्यक्षेत्रे'
          : 'Dhule (4), Nandurbar (6), Nashik (15), and Pune (14) — 39 mapped city and taluka court areas',
      },
      {
        label: isMr ? 'उच्च न्यायालय कार्यव्याप्ती' : 'High Court Coverage Scope',
        value: isMr
          ? `${SITE_ENTITY.courtHierarchy.highCourtScope.benchNameMr}: जामीन अर्ज, रिट याचिका, जनहित याचिका (PIL), दिवाणी व फौजदारी अपिले`
          : `${SITE_ENTITY.courtHierarchy.highCourtScope.benchNameEn}: bail applications, writ petitions, PILs, civil and criminal appeals`,
      },
      baseOffice,
      baseReviewed,
    ];
  }

  return [
    baseFirm,
    {
      label: isMr ? 'प्रमुख अधिवक्ता' : 'Principal Advocate',
      value: `${isMr ? OFFICE_CONFIG.principalAdvocateMr : OFFICE_CONFIG.principalAdvocateEn} (B.A. LL.B. | D.T.L. | LL.M.)`,
    },
    baseCourts,
    baseOffice,
    baseReviewed,
  ];
}
