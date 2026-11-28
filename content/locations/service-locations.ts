import type { Locale } from '@/lib/constants';
import { NANDURBAR_LOCATION_SEEDS } from './nandurbar-locations';
import { NASHIK_LOCATION_SEEDS, type LocationDefinitionSeed } from './nashik-locations';
import { PUNE_LOCATION_SEEDS } from './pune-locations';

export type { LocationDefinitionSeed };

export interface ServiceLocationUiCopy {
  statusBadgePending: string;
  statusBadgeVerified: string;
  bannerHeadingPending: string;
  bannerBodyPending: string;
  introHeading: string;
  districtRelationshipHeading: string;
  planningContextHeading: string;
  practiceAreasHeading: string;
  practiceAreasDescription: string;
  practiceMatrixHeading: string;
  practiceMatrixDescription: string;
  teamFrameworkHeading: string;
  teamFrameworkBodyPending: string;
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
    noindexValue: string;
    sitemapExcludedValue: string;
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
    statusBadgeVerified: 'Active Verified Coverage',
    bannerHeadingPending: 'Planned / Pending Verification Notice',
    bannerBodyPending:
      'This location is included solely within the Shirsath & Associates multi-district service planning framework. Shirsath & Associates does not assert an operational local office, confirmed advocate availability, or active service representation in this location unless verified and formally approved.',
    introHeading: 'Location Framework & Overview',
    districtRelationshipHeading: 'District Relationship & Administrative Placement',
    planningContextHeading: 'Prospective Domain & Planning Considerations',
    practiceAreasHeading: 'Six Core Practice Areas (Informational Reference)',
    practiceAreasDescription:
      'Each domain links to its informational overview page. Practice availability for this specific location remains pending verification.',
    practiceMatrixHeading: 'Location × Practice Area Planning Matrix (Non-Active)',
    practiceMatrixDescription:
      'All location and practice combinations below stay non-indexable and non-active while this location awaits formal owner verification.',
    teamFrameworkHeading: 'Advocates & Team Framework',
    teamFrameworkBodyPending:
      'Shirsath & Associates structures its regional team under Principal Advocate and Associate Advocate positions. Individual advocate assignments for this location have not been verified or activated.',
    coverageStatusHeading: 'Location Coverage Status',
    coverageStatusLabels: {
      district: 'District',
      location: 'Location',
      subregion: 'Subregional Context',
      verificationStatus: 'Verification Status',
      indexationStatus: 'Indexation Status',
      sitemapInclusion: 'XML Sitemap',
      branchOfficeStatus: 'Local Branch Office',
    },
    coverageStatusValues: {
      pendingStatus: 'Planned / Pending Verification',
      noindexValue: 'noindex, nofollow (Non-indexable)',
      sitemapExcludedValue: 'Excluded until approved & published',
      noBranchValue: 'None published for this location',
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
    statusBadgeVerified: 'सक्रिय व प्रमाणित कार्यक्षेत्र',
    bannerHeadingPending: 'नियोजित / पडताळणीच्या अधीन सूचना',
    bannerBodyPending:
      'हे ठिकाण केवळ शिरसाठ अँड असोसिएट्सच्या चार-जिल्हा नियोजन आराखड्यात समाविष्ट आहे. अधिकृत पडताळणी व मंजुरीशिवाय या ठिकाणी शाखा कार्यालय, सक्रिय अधिवक्ता नियुक्ती किंवा प्रत्यक्ष कायदेशीर सेवा उपलब्ध असल्याचा कोणताही दावा केला जात नाही.',
    introHeading: 'ठिकाण आराखडा व माहिती',
    districtRelationshipHeading: 'जिल्हा संबंध व प्रशासकीय स्थान',
    planningContextHeading: 'नियोजित विधी विषय व स्थानिक संदर्भ',
    practiceAreasHeading: 'सहा प्रमुख विधी कार्यक्षेत्रे (माहितीपर संदर्भ)',
    practiceAreasDescription:
      'प्रत्येक दुवा संबंधित विधी विषयाच्या माहिती पृष्ठाकडे नेतो. या ठिकाणासाठी प्रत्यक्ष सेवा उपलब्धता पडताळणी प्रलंबित आहे.',
    practiceMatrixHeading: 'ठिकाण × विधी विषय नियोजन तक्ता (असक्रिय)',
    practiceMatrixDescription:
      'हे ठिकाण पडताळणीच्या अधीन असल्याने खालील सर्व विषय-ठिकाण जोड्या अप्रकाशित व असक्रिय ठेवण्यात आल्या आहेत.',
    teamFrameworkHeading: 'अधिवक्ता व विधी पथक रचना',
    teamFrameworkBodyPending:
      'शिरसाठ अँड असोसिएट्सची कार्यप्रणाली प्रमुख अधिवक्ता व सहयोगी अधिवक्ता पदांवर आधारित आहे. या ठिकाणासाठी अद्याप कोणताही सक्रिय अधिवक्ता नेमलेला किंवा प्रमाणित केलेला नाही.',
    coverageStatusHeading: 'ठिकाण सेवा स्थिती तपशील',
    coverageStatusLabels: {
      district: 'जिल्हा',
      location: 'ठिकाण / तालुका',
      subregion: 'प्रादेशिक संदर्भ',
      verificationStatus: 'पडताळणी स्थिती',
      indexationStatus: 'शोध-निर्देशन स्थिती',
      sitemapInclusion: 'साइटमॅप स्थिती',
      branchOfficeStatus: 'स्थानिक शाखा कार्यालय',
    },
    coverageStatusValues: {
      pendingStatus: 'नियोजित / पडताळणीच्या अधीन',
      noindexValue: 'noindex, nofollow (शोध-निर्देशित नाही)',
      sitemapExcludedValue: 'मंजुरी व प्रकाशनापर्यंत वगळलेले',
      noBranchValue: 'या ठिकाणी कोणतेही शाखा कार्यालय नाही',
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
