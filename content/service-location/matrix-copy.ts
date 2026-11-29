import type { Locale, PracticeSlug } from '@/lib/constants';
import type { DistrictSlug } from '@/lib/location-directory';

export interface ServiceMatrixUiCopy {
  overviewHeading: string;
  scopeHeading: string;
  forumContextHeading: string;
  recordsHeading: string;
  practicalConsiderationsHeading: string;
  advocateRoleHeading: string;
  faqsHeading: string;
  officeCoordinationHeading: string;
  otherServicesInLocationHeading: string;
  otherLocationsForServiceHeading: string;
  relatedDistrictGuideHeading: string;
  locationPageLinkLabelPrefix: string;
  serviceOverviewLinkLabelPrefix: string;
  districtHubLinkLabelPrefix: string;
  allAreasServedLabel: string;
  officialCorrespondenceHeading: string;
  officialCorrespondenceBody: string;
  writtenEnquiryLabel: string;
  officeParticularsLabel: string;
  disclaimerNote: string;
}

export type LocationClusterKind = 'hq' | 'corridor' | 'agrarian' | 'highland';

const LOCATION_CLUSTER_MAP: Record<string, LocationClusterKind> = {
  dhule: 'hq',
  nandurbar: 'hq',
  nashik: 'hq',
  pune: 'hq',
  haveli: 'corridor',
  maval: 'corridor',
  shirur: 'corridor',
  khed: 'corridor',
  malegaon: 'corridor',
  sinnar: 'corridor',
  niphad: 'corridor',
  shirpur: 'corridor',
  shahada: 'corridor',
  sakri: 'agrarian',
  shindkheda: 'agrarian',
  yeola: 'agrarian',
  nandgaon: 'agrarian',
  chandwad: 'agrarian',
  deola: 'agrarian',
  baramati: 'agrarian',
  daund: 'agrarian',
  indapur: 'agrarian',
  purandar: 'agrarian',
  junnar: 'agrarian',
  ambegaon: 'agrarian',
  taloda: 'agrarian',
  navapur: 'agrarian',
  mulshi: 'highland',
  bhor: 'highland',
  velhe: 'highland',
  baglan: 'highland',
  kalwan: 'highland',
  dindori: 'highland',
  peth: 'highland',
  surgana: 'highland',
  igatpuri: 'highland',
  trimbakeshwar: 'highland',
  akkalkuwa: 'highland',
  akrani: 'highland',
};

const CLUSTER_CONSIDERATION_NOTE: Record<
  LocationClusterKind,
  Record<Locale, (locDisplay: string, districtName: string, subregionLabel: string) => string>
> = {
  hq: {
    en: (locDisplay, districtName, subregionLabel) =>
      `As a district-seat urban jurisdiction (${subregionLabel}), filings in ${locDisplay} distinguish between municipal tribunals, commercial divisions, and ${districtName} civil or sessions courts.`,
    mr: (locDisplay, districtName, subregionLabel) =>
      `${locDisplay} हे ${subregionLabel} केंद्र असल्याने महानगर, व्यावसायिक व ${districtName} जिल्हा-सत्र न्यायालयीन अधिकारक्षेत्रानुसार अर्ज सादर केले जातात.`,
  },
  corridor: {
    en: (locDisplay, districtName, subregionLabel) =>
      `Across industrial and urbanising transit belts (${subregionLabel}), documentation scrutiny in ${locDisplay} prioritises commercial contracts, compliance approvals, and timely coordination with ${districtName} courts.`,
    mr: (locDisplay, districtName, subregionLabel) =>
      `${locDisplay} (${subregionLabel}) या औद्योगिक व शहरी परिघ पट्ट्यात व्यावसायिक करार, मंजुरी नोंदी व ${districtName} न्यायालयांशी वेळेत समन्वय आवश्यक ठरतो.`,
  },
  agrarian: {
    en: (locDisplay, districtName, subregionLabel) =>
      `Within agrarian and market-town circles (${subregionLabel}), evaluation for ${locDisplay} aligns revenue, irrigation, and taluka registry records with proceedings at local and ${districtName} courts.`,
    mr: (locDisplay, districtName, subregionLabel) =>
      `${locDisplay} (${subregionLabel}) परिसरातील कृषी व बाजारपेठ व्यवहारांत सातबारा, महसुली उतारे व स्थानिक तसेच ${districtName} न्यायालयीन टप्प्यांचा मेळ घातला जातो.`,
  },
  highland: {
    en: (locDisplay, districtName, subregionLabel) =>
      `In foothill and revenue-subdivision jurisdictions (${subregionLabel}), matters linked with ${locDisplay} closely verify statutory land-tenure restrictions, survey boundaries, and jurisdictional distance from ${districtName}.`,
    mr: (locDisplay, districtName, subregionLabel) =>
      `${locDisplay} (${subregionLabel}) या डोंगराळ व उपविभागीय भागांत वैधानिक जमीन हक्क मर्यादा, मोजणी नोंदी व ${districtName} मुख्यालय अंतराचा विचार केला जातो.`,
  },
};

export interface ServiceDomainTemplate {
  en: {
    statuteScopeNote: string;
    courtForumHq: (locDisplay: string, districtName: string) => string;
    courtForumTaluka: (locDisplay: string, districtName: string) => string;
    tailoredScopePoint: (locDisplay: string, districtName: string, subregionLabel: string) => string;
    documentsReviewNote: (locDisplay: string, districtName: string) => string;
    practicalConsiderations: (
      locDisplay: string,
      districtName: string,
      subregionLabel: string,
      locSlug: string
    ) => string[];
  };
  mr: {
    statuteScopeNote: string;
    courtForumHq: (locDisplay: string, districtName: string) => string;
    courtForumTaluka: (locDisplay: string, districtName: string) => string;
    tailoredScopePoint: (locDisplay: string, districtName: string, subregionLabel: string) => string;
    documentsReviewNote: (locDisplay: string, districtName: string) => string;
    practicalConsiderations: (
      locDisplay: string,
      districtName: string,
      subregionLabel: string,
      locSlug: string
    ) => string[];
  };
}

function getClusterNote(
  locSlug: string,
  locale: Locale,
  locDisplay: string,
  districtName: string,
  subregionLabel: string
): string {
  const cluster = LOCATION_CLUSTER_MAP[locSlug] ?? 'agrarian';
  return CLUSTER_CONSIDERATION_NOTE[cluster][locale](locDisplay, districtName, subregionLabel);
}

export const SERVICE_MATRIX_UI: Record<Locale, ServiceMatrixUiCopy> = {
  en: {
    overviewHeading: 'Scope of Service & Jurisdiction Overview',
    scopeHeading: 'How Counsel Assists in This Practice Domain',
    forumContextHeading: 'Local Court, Revenue & Procedural Context',
    recordsHeading: 'Records & Documents Commonly Examined',
    practicalConsiderationsHeading: 'Practical Procedural Considerations',
    advocateRoleHeading: 'Assigned Advocate & Office Coordination',
    faqsHeading: 'Frequently Asked Questions',
    officeCoordinationHeading: 'Central Office Coordination & Professional Notice',
    otherServicesInLocationHeading: 'Other Practice Areas in',
    otherLocationsForServiceHeading: 'Other Locations in',
    relatedDistrictGuideHeading: 'District Practice Guide',
    locationPageLinkLabelPrefix: 'Location Overview:',
    serviceOverviewLinkLabelPrefix: 'Practice Domain Overview:',
    districtHubLinkLabelPrefix: 'District Jurisdiction:',
    allAreasServedLabel: 'All Areas Served (Maharashtra)',
    officialCorrespondenceHeading: 'Enquiry & Document Review',
    officialCorrespondenceBody:
      'Enquiries are coordinated via 7887512383 (WhatsApp and telephone) or the written Contact form alongside our main office at Pimpalner, Tal. Sakri, Dist. Dhule 424306 (Office Hours: 08:00 AM – 7:00 PM, all days; enquiry availability: 24/7). Please avoid sending confidential records prior to formal engagement.',
    writtenEnquiryLabel: 'Send Written Enquiry',
    officeParticularsLabel: 'View Office Particulars',
    disclaimerNote:
      'This page presents factual practice and jurisdiction information only. It does not constitute legal advice, advertisement, solicitation, or any assurance of case outcome.',
  },
  mr: {
    overviewHeading: 'विधी सेवा व्याप्ती व कार्यक्षेत्र परिचय',
    scopeHeading: 'या कार्यक्षेत्रातील विधी सहाय्याचे स्वरूप',
    forumContextHeading: 'स्थानिक न्यायालय, महसूल व प्रक्रियात्मक संदर्भ',
    recordsHeading: 'प्राथमिक तपासणीसाठी आवश्यक कागदपत्रे',
    practicalConsiderationsHeading: 'प्रक्रियात्मक व व्यावहारिक बाबी',
    advocateRoleHeading: 'नियुक्त अधिवक्ता व कार्यालय समन्वय',
    faqsHeading: 'नेहमीचे प्रश्न',
    officeCoordinationHeading: 'मुख्य कार्यालय समन्वय व व्यावसायिक सूचना',
    otherServicesInLocationHeading: 'येथील इतर विधी कार्यक्षेत्रे —',
    otherLocationsForServiceHeading: 'जिल्ह्यातील इतर ठिकाणे —',
    relatedDistrictGuideHeading: 'जिल्हास्तरीय सविस्तर मार्गदर्शक',
    locationPageLinkLabelPrefix: 'ठिकाण आढावा:',
    serviceOverviewLinkLabelPrefix: 'विधी विषय सविस्तर माहिती:',
    districtHubLinkLabelPrefix: 'जिल्हा कार्यक्षेत्र:',
    allAreasServedLabel: 'सर्व कार्यक्षेत्रे (महाराष्ट्र)',
    officialCorrespondenceHeading: 'संपर्क व कागदपत्र तपासणी',
    officialCorrespondenceBody:
      'चौकशीसाठी ७८८७५१२३८३ (व्हॉट्सअ‍ॅप व दूरध्वनी) किंवा संपर्क पृष्ठावरील लेखी नमुना वापरता येतो. मुख्य कार्यालय: पिंपळनेर, ता. साक्री, जि. धुळे ४२४३०६ (कार्यालयीन वेळ: सकाळी ०८:०० ते सायंकाळी ०७:००, सर्व दिवस; चौकशी उपलब्धता: २४/७). औपचारिक नेमणुकीपूर्वी गोपनीय कागदपत्रे पाठवू नयेत.',
    writtenEnquiryLabel: 'लेखी चौकशी पाठवा',
    officeParticularsLabel: 'कार्यालय तपशील पहा',
    disclaimerNote:
      'हे पृष्ठ केवळ वस्तुनिष्ठ माहितीसाठी असून कायदेशीर सल्ला, जाहिरात किंवा निकालाची कोणतीही हमी देत नाही.',
  },
};

export const HQ_CITY_SLUGS = new Set<DistrictSlug>(['dhule', 'nashik', 'pune', 'nandurbar']);

export const SERVICE_DOMAIN_TEMPLATES: Record<PracticeSlug, ServiceDomainTemplate> = {
  'civil-law': {
    en: {
      statuteScopeNote:
        'Civil proceedings require careful verification of cause of action, limitation under the Limitation Act, valuation, court-fee compliance, and documentary admissibility under the Code of Civil Procedure.',
      courtForumHq: (locDisplay, districtName) =>
        `For matters connected with ${locDisplay}, original civil claims, commercial disputes, injunctions, and appellate challenges generally come before the Civil Judge (Senior Division / Junior Division) and the District Court at ${districtName}, depending on pecuniary limits and statutory jurisdiction.`,
      courtForumTaluka: (locDisplay, districtName) =>
        `In ${locDisplay} (${districtName} District), civil disputes within pecuniary and territorial limits are generally instituted before the Civil Court at the taluka headquarters, while higher-valuation suits and civil appeals proceed before the District Court in ${districtName}.`,
      tailoredScopePoint: (locDisplay, districtName, subregionLabel) =>
        `Assessing limitation, territorial jurisdiction, and plaint/written-statement structure for contractual, injunction, and recovery disputes connected with ${locDisplay} (${subregionLabel}, ${districtName} District).`,
      documentsReviewNote: (locDisplay, districtName) =>
        `Before advising on civil remedies in ${locDisplay} (${districtName} District), counsel reviews executed contracts, correspondence timelines, prior legal notices, and revenue or municipal records relevant to possession or monetary claims.`,
      practicalConsiderations: (locDisplay, districtName, subregionLabel, locSlug) => [
        `Limitation periods, valuation, and contract correspondence timelines establish civil maintainability for ${locDisplay} (${subregionLabel}).`,
        getClusterNote(locSlug, 'en', locDisplay, districtName, subregionLabel),
      ],
    },
    mr: {
      statuteScopeNote:
        'दिवाणी दाव्यांमध्ये वादकारणाची तारीख, मुदत कायद्यातील कालमर्यादा, दाव्याचे मूल्यांकन, न्यायालय शुल्क आणि दिवाणी प्रक्रिया संहितेनुसार कागदपत्रांची ग्राह्यता या बाबी महत्त्वाच्या असतात.',
      courtForumHq: (locDisplay, districtName) =>
        `${locDisplay} येथील दिवाणी वाद, मनाई हुकूम, आर्थिक वसुली दावे आणि दिवाणी अपिले ही आर्थिक मर्यादा व अधिकारक्षेत्रानुसार ${districtName} येथील दिवाणी न्यायाधीश (वरिष्ठ व कनिष्ठ स्तर) तसेच जिल्हा न्यायालयापुढे चालवली जातात.`,
      courtForumTaluka: (locDisplay, districtName) =>
        `${locDisplay} (${districtName} जिल्हा) मधील दिवाणी दावे अधिकारक्षेत्रानुसार तालुका दिवाणी न्यायालयात दाखल होतात, तर उच्च मूल्याचे दावे व अपिले ${districtName} जिल्हा न्यायालयात चालतात.`,
      tailoredScopePoint: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}, ${districtName} जिल्हा) परिसरातील करार, ताबा, मनाई हुकूम व वसुली वादांसाठी अधिकारक्षेत्र, मुदत व लेखी जबाबाची तपासणी.`,
      documentsReviewNote: (locDisplay, districtName) =>
        `${locDisplay} (${districtName}) येथील दिवाणी प्रकरणात मूळ करार, कायदेशीर नोटिसा, पत्रव्यवहार आणि संबंधित मालमत्ता किंवा व्यवहार नोंदी तपासल्यानंतरच पुढील प्रक्रिया निश्चित केली जाते.`,
      practicalConsiderations: (locDisplay, districtName, subregionLabel, locSlug) => [
        `${locDisplay} (${subregionLabel}) संदर्भातील दिवाणी दाव्यांत करार व पावत्यांच्या तारखांवरून मुदत कायदा तपासला जातो.`,
        getClusterNote(locSlug, 'mr', locDisplay, districtName, subregionLabel),
      ],
    },
  },
  'criminal-law': {
    en: {
      statuteScopeNote:
        'Criminal representation demands strict attention to statutory safeguards, custody and bail timelines, remand papers, charge-sheet materials, and evidentiary scrutiny at trial or appellate stages.',
      courtForumHq: (locDisplay, districtName) =>
        `Criminal complaints, bail applications, sessions trials, and statutory revisions arising from ${locDisplay} are heard before the Judicial Magistrate First Class Courts and the Sessions Court in ${districtName} according to offence classification.`,
      courtForumTaluka: (locDisplay, districtName) =>
        `In ${locDisplay} (${districtName} District), regular bail, remand opposition, and magisterial trials typically proceed before the Judicial Magistrate First Class Court locally, whereas anticipatory bail, sessions-triable offences, and revisions come before the Sessions Court at ${districtName}.`,
      tailoredScopePoint: (locDisplay, districtName, subregionLabel) =>
        `Evaluating FIR recitals, remand grounds, bail eligibility, or private complaint maintainability for matters connected with ${locDisplay} (${subregionLabel}, ${districtName} District).`,
      documentsReviewNote: (locDisplay, districtName) =>
        `Prior to appearing or advising on criminal proceedings connected with ${locDisplay} (${districtName} District), counsel reviews certified copies of the FIR, arrest/remand papers, prior bail orders, and charge-sheet enclosures.`,
      practicalConsiderations: (locDisplay, districtName, subregionLabel, locSlug) => [
        `FIR registration details, remand chronology, and prior bail orders anchor criminal procedural scrutiny in ${locDisplay} (${subregionLabel}).`,
        getClusterNote(locSlug, 'en', locDisplay, districtName, subregionLabel),
      ],
    },
    mr: {
      statuteScopeNote:
        'फौजदारी कामकाजात वैधानिक संरक्षण, अटक व जामीन मुदती, रिमांड नोंदी, दोषारोपपत्र आणि पुराव्यांची काटेकोर तपासणी अत्यावश्यक असते.',
      courtForumHq: (locDisplay, districtName) =>
        `${locDisplay} येथील फौजदारी तक्रारी, जामीन अर्ज, सत्र खटले आणि पुनरीक्षण अर्ज हे गुन्ह्याच्या स्वरूपानुसार प्रथम वर्ग न्यायदंडाधिकारी न्यायालये व ${districtName} सत्र न्यायालयापुढे चालतात.`,
      courtForumTaluka: (locDisplay, districtName) =>
        `${locDisplay} (${districtName} जिल्हा) मधील रिमांड सुनावणी व प्रथम वर्ग खटले स्थानिक न्यायदंडाधिकारी न्यायालयात, तर अटकपूर्व जामीन, सत्र खटले व अपिले ${districtName} सत्र न्यायालयासमोर सुनावली जातात.`,
      tailoredScopePoint: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}, ${districtName} जिल्हा) संदर्भातील प्रथम माहिती अहवाल, रिमांड नोंदी, जामीन अर्ज किंवा फौजदारी तक्रारींचे कायदेशीर परीक्षण.`,
      documentsReviewNote: (locDisplay, districtName) =>
        `${locDisplay} (${districtName}) मधील फौजदारी प्रकरणात प्रथम माहिती अहवालाची प्रत, रिमांड आदेश, पूर्वीचे जामीन आदेश व दोषारोपपत्रातील कागदपत्रे तपासून मार्गदर्शन केले जाते.`,
      practicalConsiderations: (locDisplay, districtName, subregionLabel, locSlug) => [
        `${locDisplay} (${subregionLabel}) फौजदारी प्रकरणांत एफआयआर तपशील व रिमांड नोंदी गोपनीयता राखून तपासल्या जातात.`,
        getClusterNote(locSlug, 'mr', locDisplay, districtName, subregionLabel),
      ],
    },
  },
  'family-law': {
    en: {
      statuteScopeNote:
        'Matrimonial, maintenance, child custody, and succession matters require measured procedural handling aligned with statutory jurisdiction, personal law provisions, and sensitivity to family records.',
      courtForumHq: (locDisplay, districtName) =>
        `Matrimonial petitions, mutual-consent proceedings, maintenance claims, domestic violence applications, and custody disputes linked with ${locDisplay} come before the Family Court, Civil Courts, or Magisterial Courts in ${districtName}.`,
      courtForumTaluka: (locDisplay, districtName) =>
        `In ${locDisplay} (${districtName} District), maintenance and domestic-protection applications proceed before the local Magisterial or Civil Court, while Family Court petitions or district appeals are filed before the designated forum in ${districtName}.`,
      tailoredScopePoint: (locDisplay, districtName, subregionLabel) =>
        `Preparing matrimonial petitions, maintenance statements of assets/liabilities, or family settlement terms for clients connected with ${locDisplay} (${subregionLabel}, ${districtName} District).`,
      documentsReviewNote: (locDisplay, districtName) =>
        `Initial review in family matters connected with ${locDisplay} (${districtName} District) examines marriage proof, residence particulars establishing jurisdiction, prior notices or orders, and succession records where inheritance is involved.`,
      practicalConsiderations: (locDisplay, districtName, subregionLabel, locSlug) => [
        `Marriage proofs, residence history, and confidential asset disclosures determine forum eligibility for ${locDisplay} (${subregionLabel}) family proceedings.`,
        getClusterNote(locSlug, 'en', locDisplay, districtName, subregionLabel),
      ],
    },
    mr: {
      statuteScopeNote:
        'वैवाहिक विवाद, पोटगी, बालक ताबा आणि कौटुंबिक वारसा प्रकरणांमध्ये संबंधित वैयक्तिक कायदे, राहत्या ठिकाणाचे अधिकारक्षेत्र व संवेदनशील कागदपत्र तपासणी आवश्यक असते.',
      courtForumHq: (locDisplay, districtName) =>
        `${locDisplay} येथील विवाह विच्छेदन, संमतीने घटस्फोट, पोटगी, कौटुंबिक हिंसाचार प्रतिबंध व बालक ताबा अर्ज हे कौटुंबिक न्यायालय, दिवाणी न्यायालय व न्यायदंडाधिकारी न्यायालयासमोर ${districtName} येथे चालतात.`,
      courtForumTaluka: (locDisplay, districtName) =>
        `${locDisplay} (${districtName} जिल्हा) मधील पोटगी व संरक्षण अर्ज स्थानिक न्यायदंडाधिकारी किंवा दिवाणी न्यायालयात, तर कौटुंबिक न्यायालयातील दावे व अपिले ${districtName} येथील सक्षम मंचावर चालवली जातात.`,
      tailoredScopePoint: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}, ${districtName} जिल्हा) संदर्भातील वैवाहिक दावे, पोटगी तपशील, बालक ताबा अर्ज व कौटुंबिक तडजोड मसुद्यांचे संकलन.`,
      documentsReviewNote: (locDisplay, districtName) =>
        `${locDisplay} (${districtName}) मधील कौटुंबिक प्रकरणांत विवाह नोंदणी पुरावे, अधिकारक्षेत्राचा राहता पत्ता, पूर्वीचे न्यायालयीन आदेश व वारसा नोंदी तपासून मार्गदर्शन केले जाते.`,
      practicalConsiderations: (locDisplay, districtName, subregionLabel, locSlug) => [
        `${locDisplay} (${subregionLabel}) परिसरातील कौटुंबिक दाव्यांत विवाह व राहत्या पत्त्याचे पुरावे आणि गोपनीयता जपली जाते.`,
        getClusterNote(locSlug, 'mr', locDisplay, districtName, subregionLabel),
      ],
    },
  },
  'property-law': {
    en: {
      statuteScopeNote:
        'Property work hinges on verifying uninterrupted title chain, revenue mutations, encumbrances, statutory land permissions, and registered conveyance instruments before transactions or litigation.',
      courtForumHq: (locDisplay, districtName) =>
        `Title declarations, partition suits, housing society disputes, and revenue appeals arising in ${locDisplay} proceed before Civil Courts, the Sub-Registrar, Municipal/Survey offices, and Revenue Appellate authorities in ${districtName}.`,
      courtForumTaluka: (locDisplay, districtName) =>
        `In ${locDisplay} (${districtName} District), mutation and 7/12 (Ferfar) disputes come before the Tahsildar and Sub-Divisional Officer, while partition, specific performance, and possession suits proceed before Civil Courts in ${locDisplay} or ${districtName}.`,
      tailoredScopePoint: (locDisplay, districtName, subregionLabel) =>
        `Scrutinizing 30-year Sub-Registrar index entries, 7/12 extracts, city-survey records, and statutory permissions for immovable assets in ${locDisplay} (${subregionLabel}, ${districtName} District).`,
      documentsReviewNote: (locDisplay, districtName) =>
        `Title verification or boundary dispute assessment for land or buildings in ${locDisplay} (${districtName} District) begins with current 7/12 or PR Card extracts, mutation entries (Ferfar), prior sale/gift deeds, and sanctioned layout papers.`,
      practicalConsiderations: (locDisplay, districtName, subregionLabel, locSlug) => [
        `Current 7/12 or PR Card extracts, mutation entries, and Sub-Registrar searches frame property due diligence in ${locDisplay} (${subregionLabel}).`,
        getClusterNote(locSlug, 'en', locDisplay, districtName, subregionLabel),
      ],
    },
    mr: {
      statuteScopeNote:
        'मालमत्ता व्यवहारांत अखंड मालकी हक्क साखळी, फेरफार व महसुली नोंदी, बोजा तपासणी आणि नोंदणीकृत दस्तऐवजांची काटेकोर पडताळणी अत्यंत महत्त्वाची असते.',
      courtForumHq: (locDisplay, districtName) =>
        `${locDisplay} येथील मालमत्ता हक्क दावे, वाटप, सहकारी गृहनिर्माण संस्था वाद व महसूल अपिले ही ${districtName} मधील दिवाणी न्यायालये, दुय्यम निबंधक कार्यालये व महसूल अपिलीय अधिकाऱ्यांसमोर चालतात.`,
      courtForumTaluka: (locDisplay, districtName) =>
        `${locDisplay} (${districtName} जिल्हा) मधील सातबारा व फेरफार तक्रारी तहसीलदार व उपविभागीय अधिकाऱ्यांपुढे, तर वाटप, करार अंमलबजावणी व ताबा दावे तालुका किंवा जिल्हा दिवाणी न्यायालयापुढे चालवले जातात.`,
      tailoredScopePoint: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}, ${districtName} जिल्हा) येथील सातबारा, मिळकत पत्रिका, फेरफार नोंदी, निबंधक शोध अहवाल आणि कायदेशीर परवानग्यांची तपासणी.`,
      documentsReviewNote: (locDisplay, districtName) =>
        `${locDisplay} (${districtName}) मधील जमीन किंवा बांधकाम विषयक प्रकरणांत ताजे सातबारा/नगर भूमापन उतारे, मागील खरेदीखते, फेरफार उतारे व मोजणी कागदपत्रे तपासली जातात.`,
      practicalConsiderations: (locDisplay, districtName, subregionLabel, locSlug) => [
        `${locDisplay} (${subregionLabel}) मालमत्तेकरिता ताजे सातबारा, फेरफार व निबंधक शोध नोंदी तपासल्या जातात.`,
        getClusterNote(locSlug, 'mr', locDisplay, districtName, subregionLabel),
      ],
    },
  },
  'legal-drafting': {
    en: {
      statuteScopeNote:
        'Effective legal instruments require unambiguous expression of party intent, accurate property or obligation descriptions, proper Maharashtra Stamp Act assessment, and statutory execution formalities.',
      courtForumHq: (locDisplay, districtName) =>
        `Written contracts, conveyance deeds, statutory notices, affidavits, and pleadings prepared for parties in ${locDisplay} must satisfy Indian Contract Act, Registration Act, and Maharashtra Stamp Act requirements applicable across ${districtName} offices and courts.`,
      courtForumTaluka: (locDisplay, districtName) =>
        `Instruments executed in ${locDisplay} (${districtName} District) — including sale, gift, partition, release deeds, leave-and-licence agreements, and revenue affidavits — require exact schedule descriptions aligned with local Taluka Sub-Registrar and revenue records.`,
      tailoredScopePoint: (locDisplay, districtName, subregionLabel) =>
        `Drafting or vetting agreements, release/partition deeds, wills, powers of attorney, and statutory legal notices tailored to transactions in ${locDisplay} (${subregionLabel}, ${districtName} District).`,
      documentsReviewNote: (locDisplay, districtName) =>
        `Before drafting or vetting any deed or contract for ${locDisplay} (${districtName} District), counsel verifies identity particulars, prior title or corporate authorization documents, agreed consideration terms, and prior correspondence.`,
      practicalConsiderations: (locDisplay, districtName, subregionLabel, locSlug) => [
        `Verified schedules, stamp-duty valuation, and registration particulars govern instrument drafting in ${locDisplay} (${subregionLabel}).`,
        getClusterNote(locSlug, 'en', locDisplay, districtName, subregionLabel),
      ],
    },
    mr: {
      statuteScopeNote:
        'कायदेशीर मसुद्यामध्ये दोन्ही पक्षांच्या अटींची स्पष्ट नोंद, मालमत्तेचे किंवा व्यवहाराचे अचूक वर्णन, महाराष्ट्र मुद्रांक अधिनियम पूर्तता व नोंदणी प्रक्रिया यांचा समावेश आवश्यक असतो.',
      courtForumHq: (locDisplay, districtName) =>
        `${locDisplay} मधील व्यवहार, करार, नोटिसा, प्रतिज्ञापत्रे आणि न्यायालयीन अर्ज हे भारतीय करार कायदा, नोंदणी कायदा व महाराष्ट्र मुद्रांक कायद्यानुसार ${districtName} मधील कार्यालये व न्यायालयांसाठी तयार केले जातात.`,
      courtForumTaluka: (locDisplay, districtName) =>
        `${locDisplay} (${districtName} जिल्हा) येथे नोंदविल्या जाणाऱ्या खरेदीखत, वाटणीपत्र, हक्कसोड पत्र, भाडेकरार व महसुली अर्जांचे मसुदे स्थानिक दुय्यम निबंधक व सातबारा नोंदींशी अचूक जुळणारे असणे आवश्यक असते.`,
      tailoredScopePoint: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}, ${districtName} जिल्हा) मधील मालमत्ता व व्यावसायिक व्यवहारांसाठी करार, हक्कसोड/वाटणीपत्र, मृत्युपत्र व कायदेशीर नोटिसांचा मसुदा तयार करणे.`,
      documentsReviewNote: (locDisplay, districtName) =>
        `${locDisplay} (${districtName}) मधील दस्तऐवज मसुदा लेखनापूर्वी पक्षांची ओळख, मालमत्ता उतारे, पूर्वीचे करार व व्यवहार अटी यांची पडताळणी केली जाते.`,
      practicalConsiderations: (locDisplay, districtName, subregionLabel, locSlug) => [
        `${locDisplay} (${subregionLabel}) मधील दस्तऐवज लेखनासाठी चतुःसीमा, गट नोंदी व मुद्रांक शुल्क अचूक असणे महत्त्वाचे आहे.`,
        getClusterNote(locSlug, 'mr', locDisplay, districtName, subregionLabel),
      ],
    },
  },
  'banking-finance': {
    en: {
      statuteScopeNote:
        'Negotiable instrument complaints, loan recovery suits, and security enforcement defences follow non-extendable statutory notice deadlines and strict documentary accounting under Indian banking laws.',
      courtForumHq: (locDisplay, districtName) =>
        `Section 138 Negotiable Instruments complaints, commercial recovery suits, mortgage enforcement defences, and settlement filings connected with ${locDisplay} are typically heard before Judicial Magistrate First Class and Civil / Commercial Courts in ${districtName}.`,
      courtForumTaluka: (locDisplay, districtName) =>
        `In ${locDisplay} (${districtName} District), cheque dishonour trials under Section 138 NI Act proceed before the local Judicial Magistrate First Class Court where branch jurisdiction lies, alongside Civil recovery suits and cooperative security scrutiny in ${districtName}.`,
      tailoredScopePoint: (locDisplay, districtName, subregionLabel) =>
        `Reviewing dishonoured cheques, statutory demand-notice timelines (15/30 days), and loan/mortgage security covenants for businesses, borrowers, or institutions in ${locDisplay} (${subregionLabel}, ${districtName} District).`,
      documentsReviewNote: (locDisplay, districtName) =>
        `Initial review in banking or Section 138 matters from ${locDisplay} (${districtName} District) depends on the original cheque, bank return memo, statutory demand notice, postal tracking receipt, and executed loan/sanction papers.`,
      practicalConsiderations: (locDisplay, districtName, subregionLabel, locSlug) => [
        `Original dishonoured cheques, postal tracking proofs, and statutory 30-day timelines guide banking claims in ${locDisplay} (${subregionLabel}).`,
        getClusterNote(locSlug, 'en', locDisplay, districtName, subregionLabel),
      ],
    },
    mr: {
      statuteScopeNote:
        'कलम १३८ धनादेश अनादर प्रकरणे, कर्ज वसुली दावे आणि गहाण किंवा तारण दस्तऐवज तपासणी यांमध्ये वैधानिक नोटीस मुदती व खाते विवरणपत्रांचे अचूक पालन आवश्यक असते.',
      courtForumHq: (locDisplay, districtName) =>
        `${locDisplay} येथील कलम १३८ धनादेश अनादर खटले, व्यावसायिक कर्ज वसुली दावे आणि गहाण मालमत्ता विवाद हे प्रथम वर्ग न्यायदंडाधिकारी तसेच ${districtName} मधील दिवाणी व व्यावसायिक न्यायालयांमध्ये चालवले जातात.`,
      courtForumTaluka: (locDisplay, districtName) =>
        `${locDisplay} (${districtName} जिल्हा) मधील बँक शाखेशी संबंधित धनादेश अनादर प्रकरणे स्थानिक प्रथम वर्ग न्यायदंडाधिकारी न्यायालयात, तर सहकारी व इतर कर्ज वसुली किंवा तारण वाद ${districtName} मधील सक्षम न्यायालयांमध्ये चालतात.`,
      tailoredScopePoint: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}, ${districtName} जिल्हा) मधील धनादेश अनादर नोटिसा, १५/३० दिवसांच्या वैधानिक मुदती व कर्ज/तारण करार अटींचे कायदेशीर परीक्षण.`,
      documentsReviewNote: (locDisplay, districtName) =>
        `${locDisplay} (${districtName}) मधील बँकिंग व धनादेश प्रकरणांमध्ये मूळ धनादेश, बँक रिटर्न मेमो, वैधानिक मागणी नोटीस, टपाल पावती आणि कर्ज मंजुरी कागदपत्रे तपासली जातात.`,
      practicalConsiderations: (locDisplay, districtName, subregionLabel, locSlug) => [
        `${locDisplay} (${subregionLabel}) बँकिंग प्रकरणांत मूळ धनादेश, रिटर्न मेमो व ३० दिवसांच्या नोटीस मुदतीचे पालन तपासले जाते.`,
        getClusterNote(locSlug, 'mr', locDisplay, districtName, subregionLabel),
      ],
    },
  },
};
