import type { Locale } from './constants';

/**
 * Single authoritative owner-verified office & correspondence configuration for
 * Shirsath & Associates. All UI components, JSON-LD generators, metadata,
 * contact helpers, and AI-discovery manifests must consume from this module
 * instead of hardcoding duplicate address, phone, or hours literals.
 */
export const OFFICE_CONFIG = {
  organizationNameEn: 'Shirsath & Associates',
  organizationNameMr: 'शिरसाठ अँड असोसिएट्स',
  principalAdvocateEn: 'Adv. Chandan D. Shirsath',
  principalAdvocateMr: 'अ‍ॅड. चंदन डी. शिरसाठ',
  addressEn: 'Pimpalner, Tal. Sakri, Dist. Dhule 424306',
  addressMr: 'पिंपळनेर, ता. साक्री, जि. धुळे ४२४३०६',
  localityEn: 'Pimpalner',
  localityMr: 'पिंपळनेर',
  talukaEn: 'Sakri',
  talukaMr: 'साक्री',
  districtEn: 'Dhule',
  districtMr: 'धुळे',
  postalCode: '424306',
  regionEn: 'Maharashtra',
  regionMr: 'महाराष्ट्र',
  country: 'India',
  countryCode: 'IN',
  phoneRaw: '7887512383',
  phoneDisplay: '+91 7887512383',
  phoneE164: '+917887512383',
  whatsappNumber: '917887512383',
  email: 'shirsathassociates@gmail.com',
  availabilityEn: '24/7',
  availabilityMr: '२४/७',
  officeHoursEn: '08:00 AM – 7:00 PM, All days',
  officeHoursMr: 'सकाळी ०८:०० ते सायंकाळी ०७:००, सर्व दिवस',
  openingHoursSchema: {
    opens: '08:00',
    closes: '19:00',
    days: [
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday',
    ] as const,
  },
  languagesEn: 'English, Hindi and Marathi',
  languagesMr: 'इंग्रजी, हिंदी आणि मराठी',
  verifiedMapsUrl: process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL?.trim() || '',
  hasStandaloneBranchOfficesOutsideMainOffice: false,
  consultationModelEn:
    'Consultations and document scrutiny proceed by prior scheduled appointment or written enquiry.',
  consultationModelMr:
    'प्रत्यक्ष भेट व कागदपत्र तपासणी पूर्वनियोजित वेळेनुसार किंवा लेखी चौकशीद्वारे केली जाते.',
  nonBranchDisclosureEn:
    'The official office is located at Pimpalner, Tal. Sakri, Dist. Dhule 424306. Coverage across Dhule, Nandurbar, Khandesh, Nashik, Pune, and the Bombay High Court Bench at Aurangabad reflects advocate representation areas and does not imply standalone local branch street offices.',
  nonBranchDisclosureMr:
    'अधिकृत कार्यालय पिंपळनेर, ता. साक्री, जि. धुळे ४२४३०६ येथे स्थित आहे. धुळे, नंदुरबार, खान्देश, नाशिक, पुणे आणि मुंबई उच्च न्यायालय, औरंगाबाद खंडपीठ हे कामकाजाचे क्षेत्र असून प्रत्येक शहरात स्वतंत्र शाखा कार्यालय असल्याचा दावा केला जात नाही.',
} as const;

export interface LocalizedOfficeSnapshot {
  organizationName: string;
  principalAdvocate: string;
  address: string;
  locality: string;
  taluka: string;
  district: string;
  postalCode: string;
  region: string;
  country: string;
  phoneDisplay: string;
  phoneE164: string;
  whatsappNumber: string;
  email: string;
  availability: string;
  officeHours: string;
  languages: string;
  consultationModel: string;
  nonBranchDisclosure: string;
  verifiedMapsUrl: string;
}

export function getOfficeSnapshot(locale: Locale): LocalizedOfficeSnapshot {
  const isMr = locale === 'mr';
  return {
    organizationName: isMr ? OFFICE_CONFIG.organizationNameMr : OFFICE_CONFIG.organizationNameEn,
    principalAdvocate: isMr ? OFFICE_CONFIG.principalAdvocateMr : OFFICE_CONFIG.principalAdvocateEn,
    address: isMr ? OFFICE_CONFIG.addressMr : OFFICE_CONFIG.addressEn,
    locality: isMr ? OFFICE_CONFIG.localityMr : OFFICE_CONFIG.localityEn,
    taluka: isMr ? OFFICE_CONFIG.talukaMr : OFFICE_CONFIG.talukaEn,
    district: isMr ? OFFICE_CONFIG.districtMr : OFFICE_CONFIG.districtEn,
    postalCode: OFFICE_CONFIG.postalCode,
    region: isMr ? OFFICE_CONFIG.regionMr : OFFICE_CONFIG.regionEn,
    country: OFFICE_CONFIG.country,
    phoneDisplay: OFFICE_CONFIG.phoneDisplay,
    phoneE164: OFFICE_CONFIG.phoneE164,
    whatsappNumber: OFFICE_CONFIG.whatsappNumber,
    email: OFFICE_CONFIG.email,
    availability: isMr ? OFFICE_CONFIG.availabilityMr : OFFICE_CONFIG.availabilityEn,
    officeHours: isMr ? OFFICE_CONFIG.officeHoursMr : OFFICE_CONFIG.officeHoursEn,
    languages: isMr ? OFFICE_CONFIG.languagesMr : OFFICE_CONFIG.languagesEn,
    consultationModel: isMr
      ? OFFICE_CONFIG.consultationModelMr
      : OFFICE_CONFIG.consultationModelEn,
    nonBranchDisclosure: isMr
      ? OFFICE_CONFIG.nonBranchDisclosureMr
      : OFFICE_CONFIG.nonBranchDisclosureEn,
    verifiedMapsUrl: OFFICE_CONFIG.verifiedMapsUrl,
  };
}
