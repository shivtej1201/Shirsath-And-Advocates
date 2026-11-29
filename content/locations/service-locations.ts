import type { Locale } from '@/lib/constants';
import { DHULE_LOCATION_SEEDS } from './dhule-locations';
import { NANDURBAR_LOCATION_SEEDS } from './nandurbar-locations';
import { NASHIK_LOCATION_SEEDS, type LocationDefinitionSeed, type LocationFaqItem } from './nashik-locations';
import { PUNE_LOCATION_SEEDS } from './pune-locations';

export type { LocationDefinitionSeed, LocationFaqItem };

export interface ServiceLocationUiCopy {
  statusBadgePending: string;
  statusBadgeVerified: string;
  bannerHeadingPending: string;
  bannerBodyPending: string;
  bannerHeadingVerified: string;
  bannerBodyVerified: string;
  introHeading: string;
  districtRelationshipHeading: string;
  planningContextHeading: string;
  serviceExplanationHeading: string;
  practiceAreasHeading: string;
  practiceAreasHeadingVerified: string;
  practiceAreasDescription: string;
  practiceAreasDescriptionVerified: string;
  practiceMatrixHeading: string;
  practiceMatrixHeadingVerified: string;
  practiceMatrixDescription: string;
  practiceMatrixDescriptionVerified: string;
  faqsHeading: string;
  teamFrameworkHeading: string;
  teamFrameworkBodyPending: string;
  teamFrameworkBodyVerified: string;
  coverageStatusHeading: string;
  coverageStatusLabels: {
    district: string;
    location: string;
    subregion: string;
    verificationStatus: string;
    indexationStatus: string;
    sitemapInclusion: string;
    branchOfficeStatus: string;
  };
  coverageStatusValues: {
    pendingStatus: string;
    verifiedStatus: string;
    noindexValue: string;
    indexableValue: string;
    sitemapExcludedValue: string;
    sitemapIncludedValue: string;
    noBranchValue: string;
  };
  disclaimerHeading: string;
  relatedLocationsHeading: string;
  parentDistrictLinkLabelPrefix: string;
  allAreasServedLabel: string;
  teamDirectoryLinkLabel: string;
  officeInfoLinkLabel: string;
  contactEnquiryLinkLabel: string;
  titlePrefix: string;
}

export const SERVICE_LOCATION_UI: Record<Locale, ServiceLocationUiCopy> = {
  en: {
    statusBadgePending: 'Directory Reference',
    statusBadgeVerified: 'Assigned Advocate Coverage',
    bannerHeadingPending: 'Jurisdiction Information Notice',
    bannerBodyPending:
      'Information on this page reflects geographic planning within Shirsath & Associates without implying a standalone local branch office at this town.',
    bannerHeadingVerified: 'Jurisdiction & Main Office Coordination',
    bannerBodyVerified:
      'Matters connected with this jurisdiction are overseen by the assigned advocate shown on this page through Shirsath & Associates, coordinated with our main office at Pimpalner, Tal. Sakri, Dist. Dhule 424306 (Mobile / WhatsApp: 7887512383). Specific legal advice depends on examination of the relevant facts and documents.',
    introHeading: 'Jurisdiction Profile & Local Legal Context',
    districtRelationshipHeading: 'District Relationship & Administrative Placement',
    planningContextHeading: 'Primary Legal Domains & Procedural Scope',
    serviceExplanationHeading: 'Role of Counsel & Consultation Scope',
    practiceAreasHeading: 'Six Core Practice Areas',
    practiceAreasHeadingVerified: 'Areas of Practice Handled',
    practiceAreasDescription:
      'Each domain links to an overview explaining the legal scope and records typically involved.',
    practiceAreasDescriptionVerified:
      'An advocate may assist with procedural scrutiny, drafting, or court representation depending on the applicable law and documents on record.',
    practiceMatrixHeading: 'Location × Practice Area Matrix',
    practiceMatrixHeadingVerified: 'Legal Practice Overview',
    practiceMatrixDescription:
      'Select any domain below to review informational scope before initiating written contact.',
    practiceMatrixDescriptionVerified:
      'Matters spanning civil, criminal defence, family, property, banking, and drafting domains are evaluated on their individual facts and documents.',
    faqsHeading: 'Location-Specific Questions & Procedural Clarity',
    teamFrameworkHeading: 'Assigned Advocate & Practice Governance',
    teamFrameworkBodyPending:
      'Matters are allocated within the Shirsath & Associates team across verified district assignments.',
    teamFrameworkBodyVerified:
      'Geographic coverage within Shirsath & Associates is allocated by district so visitors can identify the advocate responsible for each area prior to initiating an enquiry.',
    coverageStatusHeading: 'Jurisdiction Summary',
    coverageStatusLabels: {
      district: 'District',
      location: 'Location',
      subregion: 'Subregional Context',
      verificationStatus: 'Availability',
      indexationStatus: 'Enquiry Coordination',
      sitemapInclusion: 'Office Hours',
      branchOfficeStatus: 'Office Disclosure',
    },
    coverageStatusValues: {
      pendingStatus: 'Written Enquiry Only',
      verifiedStatus: '24/7 Enquiry Availability · Appointment via Office',
      noindexValue: 'Main Office',
      indexableValue: '7887512383 (WhatsApp & Telephone)',
      sitemapExcludedValue: '08:00 AM – 7:00 PM, all days',
      sitemapIncludedValue: '08:00 AM – 7:00 PM, all days',
      noBranchValue: 'Office: Pimpalner, Tal. Sakri, Dist. Dhule 424306',
    },
    disclaimerHeading: 'Professional Disclaimer',
    relatedLocationsHeading: 'Related Locations in District',
    parentDistrictLinkLabelPrefix: 'District Overview:',
    allAreasServedLabel: 'All Areas Served (Maharashtra)',
    teamDirectoryLinkLabel: 'View Advocates Directory',
    officeInfoLinkLabel: 'Office Particulars (Pimpalner)',
    contactEnquiryLinkLabel: 'Submit Written Enquiry',
    titlePrefix: 'Legal Services in',
  },
  mr: {
    statusBadgePending: 'कार्यक्षेत्र संदर्भ',
    statusBadgeVerified: 'नियुक्त अधिवक्ता कार्यक्षेत्र',
    bannerHeadingPending: 'कार्यक्षेत्र माहिती सूचना',
    bannerBodyPending:
      'या पृष्ठावरील माहिती केवळ शिरसाठ अँड असोसिएट्सच्या जिल्हा रचनेपुरती मर्यादित असून या ठिकाणी स्वतंत्र शाखा कार्यालय असल्याचा दावा नाही.',
    bannerHeadingVerified: 'कार्यक्षेत्र व मुख्य कार्यालय समन्वय',
    bannerBodyVerified:
      'या कार्यक्षेत्रातील कायदेशीर प्रकरणे या पृष्ठावर दर्शविलेल्या नियुक्त अधिवक्त्यांच्या मार्गदर्शनाखाली आणि पिंपळनेर, ता. साक्री, जि. धुळे ४२४३०६ येथील कार्यालयाशी समन्वय ठेवून हाताळली जातात (संपर्क / व्हॉट्सअ‍ॅप: ७८८७५१२३८३). विशिष्ट सल्ला उपलब्ध कागदपत्रे व वस्तुस्थितीच्या तपासणीनंतरच दिला जातो.',
    introHeading: 'ठिकाण आढावा व स्थानिक कायदेशीर संदर्भ',
    districtRelationshipHeading: 'जिल्हा संबंध व प्रशासकीय स्थान',
    planningContextHeading: 'प्रमुख विधी विषय व कामकाजाची व्याप्ती',
    serviceExplanationHeading: 'अधिवक्ता भूमिका व सल्ला प्रक्रिया',
    practiceAreasHeading: 'सहा प्रमुख विधी कार्यक्षेत्रे',
    practiceAreasHeadingVerified: 'प्रमुख विधी कार्यक्षेत्रे',
    practiceAreasDescription:
      'प्रत्येक दुवा संबंधित कायदेशीर क्षेत्राचे स्वरूप व आवश्यक कागदपत्रांचा परिचय देतो.',
    practiceAreasDescriptionVerified:
      'लागू कायदा आणि उपलब्ध दस्तऐवजांनुसार कागदपत्र तपासणी, मसुदा लेखन किंवा न्यायालयीन प्रतिनिधित्व यासाठी अधिवक्ता मार्गदर्शन करू शकतात.',
    practiceMatrixHeading: 'ठिकाण × विधी विषय तक्ता',
    practiceMatrixHeadingVerified: 'विधी सल्ला कार्यक्षेत्रे',
    practiceMatrixDescription:
      'अधिकृत चौकशी पाठविण्यापूर्वी संबंधित विधी विषयाची सामान्य व्याप्ती खालील दुव्यांवर पाहता येते.',
    practiceMatrixDescriptionVerified:
      'दिवाणी, फौजदारी, कौटुंबिक, मालमत्ता, बँकिंग व मसुदा लेखन यांतील प्रत्येक प्रकरण उपलब्ध पुराव्यानुसार हाताळले जाते.',
    faqsHeading: 'ठिकाणाशी संबंधित नेहमीचे प्रश्न',
    teamFrameworkHeading: 'नियुक्त अधिवक्ता व कार्यप्रणाली',
    teamFrameworkBodyPending:
      'शिरसाठ अँड असोसिएट्सचे कामकाज संबंधित जिल्हा अधिवक्त्यांच्या समन्वयाने चालते.',
    teamFrameworkBodyVerified:
      'शिरसाठ अँड असोसिएट्समध्ये प्रत्येक जिल्ह्यानुसार जबाबदार अधिवक्ता निश्चित करण्यात आले असून संबंधित परिचय पृष्ठावर त्यांचे संपूर्ण कार्यक्षेत्र पाहता येते.',
    coverageStatusHeading: 'ठिकाण सेवा सारांश',
    coverageStatusLabels: {
      district: 'जिल्हा',
      location: 'ठिकाण / तालुका',
      subregion: 'प्रादेशिक संदर्भ',
      verificationStatus: 'संपर्क उपलब्धता',
      indexationStatus: 'कार्यालयीन संपर्क',
      sitemapInclusion: 'कार्यालयीन वेळ',
      branchOfficeStatus: 'कार्यालयीन खुलासा',
    },
    coverageStatusValues: {
      pendingStatus: 'लेखी चौकशी उपलब्ध',
      verifiedStatus: '२४/७ चौकशी उपलब्धता · पूर्वनियोजित भेट',
      noindexValue: 'मुख्य कार्यालय',
      indexableValue: '७८८७५१२३८३ (व्हॉट्सअ‍ॅप व दूरध्वनी)',
      sitemapExcludedValue: 'सकाळी ०८:०० – सायंकाळी ०७:००, सर्व दिवस',
      sitemapIncludedValue: 'सकाळी ०८:०० – सायंकाळी ०७:००, सर्व दिवस',
      noBranchValue: 'कार्यालय: पिंपळनेर, ता. साक्री, जि. धुळे ४२४३०६',
    },
    disclaimerHeading: 'व्यावसायिक अस्वीकरण',
    relatedLocationsHeading: 'जिल्ह्यातील संबंधित ठिकाणे',
    parentDistrictLinkLabelPrefix: 'जिल्हा आढावा:',
    allAreasServedLabel: 'सर्व सेवा क्षेत्रे (महाराष्ट्र)',
    teamDirectoryLinkLabel: 'सर्व अधिवक्ते पहा',
    officeInfoLinkLabel: 'कार्यालय माहिती (पिंपळनेर)',
    contactEnquiryLinkLabel: 'लेखी चौकशी पाठवा',
    titlePrefix: 'विधी सेवा व सल्ला केंद्र —',
  },
};

export const ALL_NON_DHULE_LOCATION_SEEDS: LocationDefinitionSeed[] = [
  ...NASHIK_LOCATION_SEEDS,
  ...PUNE_LOCATION_SEEDS,
  ...NANDURBAR_LOCATION_SEEDS,
];

export const ALL_LOCATION_SEEDS: LocationDefinitionSeed[] = [
  ...DHULE_LOCATION_SEEDS,
  ...ALL_NON_DHULE_LOCATION_SEEDS,
];
