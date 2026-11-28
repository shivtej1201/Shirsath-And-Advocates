import type { Locale } from '@/lib/constants';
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
    statusBadgePending: 'Planned / Pending Verification',
    statusBadgeVerified: 'Approved Location Coverage',
    bannerHeadingPending: 'Planned / Pending Verification Notice',
    bannerBodyPending:
      'This location is included solely within the Shirsath & Associates multi-district service planning framework. Shirsath & Associates does not assert an operational local office, confirmed advocate availability, or active service representation in this location unless verified and formally approved.',
    bannerHeadingVerified: 'Factual Jurisdictional & Consultation Disclosure',
    bannerBodyVerified:
      'Legal consultations and representation for matters arising in this jurisdiction are coordinated by Shirsath & Associates strictly upon written instruction, procedural review, and compliance with Bar Council of India standards. No independent branch street office is published at this locality; official office particulars appear exclusively on the Office page.',
    introHeading: 'Jurisdiction Profile & Local Legal Context',
    districtRelationshipHeading: 'District Relationship & Administrative Placement',
    planningContextHeading: 'Primary Legal Domains & Procedural Scope',
    serviceExplanationHeading: 'Local Legal Consultation & Documentation Approach',
    practiceAreasHeading: 'Six Core Practice Areas (Informational Reference)',
    practiceAreasHeadingVerified: 'Core Legal Practice Areas',
    practiceAreasDescription:
      'Each domain links to its informational overview page. Practice availability for this specific location remains pending verification.',
    practiceAreasDescriptionVerified:
      'Explore each domain for procedural context, statutory categories, and required client documentation prior to submitting a consultation enquiry.',
    practiceMatrixHeading: 'Location × Practice Area Planning Matrix (Non-Active)',
    practiceMatrixHeadingVerified: 'Location × Practice Area Consultation Matrix',
    practiceMatrixDescription:
      'All location and practice combinations below stay non-indexable and non-active while this location awaits formal owner verification.',
    practiceMatrixDescriptionVerified:
      'Matters spanning civil, criminal defence, family, property, banking, and legal drafting domains are reviewed case-by-case upon written instruction.',
    faqsHeading: 'Location-Specific Questions & Procedural Clarity',
    teamFrameworkHeading: 'Advocates & Team Framework',
    teamFrameworkBodyPending:
      'Shirsath & Associates structures its regional team under Principal Advocate and Associate Advocate positions. Individual advocate assignments for this location have not been verified or activated.',
    teamFrameworkBodyVerified:
      'Practice governance and client matters are overseen under the Principal Advocate structure at Shirsath & Associates. Official office particulars and individual advocate profiles remain published centrally without displaying unverified local branch addresses.',
    coverageStatusHeading: 'Location Coverage Status',
    coverageStatusLabels: {
      district: 'District',
      location: 'Location',
      subregion: 'Subregional Context',
      verificationStatus: 'Verification Status',
      indexationStatus: 'Indexation Status',
      sitemapInclusion: 'XML Sitemap',
      branchOfficeStatus: 'Official Office Disclosure',
    },
    coverageStatusValues: {
      pendingStatus: 'Planned / Pending Verification',
      verifiedStatus: 'Verified & Approved for Consultation Scope',
      noindexValue: 'noindex, nofollow (Non-indexable)',
      indexableValue: 'index, follow (Indexable)',
      sitemapExcludedValue: 'Excluded until approved & published',
      sitemapIncludedValue: 'Included in sitemap.xml',
      noBranchValue: 'See central disclosures on /office/',
    },
    disclaimerHeading: 'Professional Disclaimer',
    relatedLocationsHeading: 'Related Locations in District',
    parentDistrictLinkLabelPrefix: 'District Overview:',
    allAreasServedLabel: 'All Areas Served (4 Districts)',
    teamDirectoryLinkLabel: 'View Advocates & Team Framework',
    officeInfoLinkLabel: 'Official Office & Particulars',
    contactEnquiryLinkLabel: 'Submit Written Enquiry',
    titlePrefix: 'Legal Services in',
  },
  mr: {
    statusBadgePending: 'नियोजित / पडताळणीच्या अधीन',
    statusBadgeVerified: 'मान्यताप्राप्त कार्यक्षेत्र नोंद',
    bannerHeadingPending: 'नियोजित / पडताळणीच्या अधीन सूचना',
    bannerBodyPending:
      'हे ठिकाण केवळ शिरसाठ अँड असोसिएट्सच्या चार-जिल्हा नियोजन आराखड्यात समाविष्ट आहे. अधिकृत पडताळणी व मंजुरीशिवाय या ठिकाणी शाखा कार्यालय, सक्रिय अधिवक्ता नियुक्ती किंवा प्रत्यक्ष कायदेशीर सेवा उपलब्ध असल्याचा कोणताही दावा केला जात नाही.',
    bannerHeadingVerified: 'अधिकृत कार्यक्षेत्र व कार्यालयीन खुलासा',
    bannerBodyVerified:
      'या परिसराशी संबंधित दिवाणी, फौजदारी, कौटुंबिक आणि मालमत्ता विषयांचा कायदेशीर आढावा भारतीय विधी परिषदेच्या नियमांनुसार केवळ लेखी विनंती व कागदपत्र तपासणीनंतरच केला जातो. या ठिकाणी कोणतेही स्वतंत्र स्थानिक शाखा कार्यालय घोषित केलेले नाही; अधिकृत कार्यालयीन तपशील कार्यालय पृष्ठावर उपलब्ध आहेत.',
    introHeading: 'ठिकाण आढावा व स्थानिक कायदेशीर संदर्भ',
    districtRelationshipHeading: 'जिल्हा संबंध व प्रशासकीय स्थान',
    planningContextHeading: 'प्रमुख विधी विषय व कामकाजाची व्याप्ती',
    serviceExplanationHeading: 'स्थानिक विधी सल्ला व दस्तऐवज प्रक्रिया',
    practiceAreasHeading: 'सहा प्रमुख विधी कार्यक्षेत्रे (माहितीपर संदर्भ)',
    practiceAreasHeadingVerified: 'प्रमुख विधी कार्यक्षेत्रे',
    practiceAreasDescription:
      'प्रत्येक दुवा संबंधित विधी विषयाच्या माहिती पृष्ठाकडे नेतो. या ठिकाणासाठी प्रत्यक्ष सेवा उपलब्धता पडताळणी प्रलंबित आहे.',
    practiceAreasDescriptionVerified:
      'प्रत्येक विधी विषयाचा स्वतंत्र माहिती दुवा खाली दिला असून संबंधित दस्तऐवज व प्रक्रिया समजून घेण्यासाठी त्याचा वापर करता येतो.',
    practiceMatrixHeading: 'ठिकाण × विधी विषय नियोजन तक्ता (असक्रिय)',
    practiceMatrixHeadingVerified: 'ठिकाण × विधी विषय कार्यक्षेत्र संदर्भ',
    practiceMatrixDescription:
      'हे ठिकाण पडताळणीच्या अधीन असल्याने खालील सर्व विषय-ठिकाण जोड्या अप्रकाशित व असक्रिय ठेवण्यात आल्या आहेत.',
    practiceMatrixDescriptionVerified:
      'दिवाणी, फौजदारी बचाव, कौटुंबिक, मालमत्ता, बँकिंग व मसुदा लेखन विषयांतील कामकाज प्रत्येक प्रकरणाच्या गुणवत्तेनुसार हाताळले जाते.',
    faqsHeading: 'ठिकाणाशी संबंधित नेहमीचे प्रश्न',
    teamFrameworkHeading: 'अधिवक्ता व विधी पथक रचना',
    teamFrameworkBodyPending:
      'शिरसाठ अँड असोसिएट्सची कार्यप्रणाली प्रमुख अधिवक्ता व सहयोगी अधिवक्ता पदांवर आधारित आहे. या ठिकाणासाठी अद्याप कोणताही सक्रिय अधिवक्ता नेमलेला किंवा प्रमाणित केलेला नाही.',
    teamFrameworkBodyVerified:
      'शिरसाठ अँड असोसिएट्सचे कायदेशीर कामकाज प्रमुख अधिवक्ता मार्गदर्शनाखाली चालते. प्रमाणित अधिवक्ता तपशील आणि अधिकृत कार्यालयीन माहिती संबंधित केंद्रीय पृष्ठांवर प्रसिद्ध केली आहे.',
    coverageStatusHeading: 'ठिकाण सेवा स्थिती तपशील',
    coverageStatusLabels: {
      district: 'जिल्हा',
      location: 'ठिकाण / तालुका',
      subregion: 'प्रादेशिक संदर्भ',
      verificationStatus: 'पडताळणी स्थिती',
      indexationStatus: 'शोध-निर्देशन स्थिती',
      sitemapInclusion: 'साइटमॅप स्थिती',
      branchOfficeStatus: 'कार्यालयीन खुलासा',
    },
    coverageStatusValues: {
      pendingStatus: 'नियोजित / पडताळणीच्या अधीन',
      verifiedStatus: 'प्रमाणित व मंजूर कार्यक्षेत्र',
      noindexValue: 'noindex, nofollow (शोध-निर्देशित नाही)',
      indexableValue: 'index, follow (शोध-निर्देशित)',
      sitemapExcludedValue: 'मंजुरी व प्रकाशनापर्यंत वगळलेले',
      sitemapIncludedValue: 'साइटमॅप (sitemap.xml) मध्ये समाविष्ट',
      noBranchValue: 'अधिकृत माहिती /office/ पृष्ठावर',
    },
    disclaimerHeading: 'व्यावसायिक अस्वीकरण',
    relatedLocationsHeading: 'जिल्ह्यातील संबंधित ठिकाणे',
    parentDistrictLinkLabelPrefix: 'जिल्हा आढावा:',
    allAreasServedLabel: 'सर्व सेवा क्षेत्रे (४ जिल्हे)',
    teamDirectoryLinkLabel: 'अधिवक्ते व विधी पथक पहा',
    officeInfoLinkLabel: 'अधिकृत कार्यालय माहिती',
    contactEnquiryLinkLabel: 'लेखी चौकशी पाठवा',
    titlePrefix: 'नियोजित विधी सेवा आराखडा —',
  },
};

export const ALL_NON_DHULE_LOCATION_SEEDS: LocationDefinitionSeed[] = [
  ...NASHIK_LOCATION_SEEDS,
  ...PUNE_LOCATION_SEEDS,
  ...NANDURBAR_LOCATION_SEEDS,
];
