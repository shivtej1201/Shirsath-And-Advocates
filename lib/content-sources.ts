import type { Locale, PracticeSlug } from './constants';
import type { DistrictSlug } from './location-directory';

export interface AuthoritativeSource {
  id: string;
  url: string;
  publisherEn: string;
  publisherMr: string;
  titleEn: string;
  titleMr: string;
  descriptionEn: string;
  descriptionMr: string;
  category: 'high-court' | 'district-court' | 'statutes' | 'land-records' | 'regulatory' | 'legal-aid';
}

export const AUTHORITATIVE_SOURCES: Record<string, AuthoritativeSource> = {
  bombayHighCourt: {
    id: 'bombay-high-court',
    url: 'https://bombayhighcourt.nic.in',
    publisherEn: 'High Court of Bombay (NIC)',
    publisherMr: 'मुंबई उच्च न्यायालय (NIC)',
    titleEn: 'High Court of Bombay & Bench at Aurangabad Portal',
    titleMr: 'मुंबई उच्च न्यायालय व औरंगाबाद खंडपीठ अधिकृत पोर्टल',
    descriptionEn:
      'Official case status, cause lists, judgments, and procedural notifications including the Bench at Aurangabad (Chhatrapati Sambhajinagar).',
    descriptionMr:
      'औरंगाबाद खंडपीठासह (छत्रपती संभाजीनगर) अधिकृत खटला स्थिती, कार्यसूची, न्यायनिर्णय व न्यायालयीन परिपत्रके.',
    category: 'high-court',
  },
  ecourtsServices: {
    id: 'ecourts-services',
    url: 'https://services.ecourts.gov.in',
    publisherEn: 'eCourts Services (Government of India)',
    publisherMr: 'ई-कोर्ट्स सेवा (भारत सरकार)',
    titleEn: 'eCourts India Case Status & Cause List Portal',
    titleMr: 'ई-कोर्ट्स इंडिया अधिकृत खटला स्थिती व सुनावणी पोर्टल',
    descriptionEn:
      'Official national judicial portal for Taluka and District Court CNR lookups, daily orders, and court complex schedules across Maharashtra.',
    descriptionMr:
      'महाराष्ट्रातील तालुका व जिल्हा न्यायालयांमधील CNR क्रमांक, दैनंदिन आदेश व सुनावणी वेळापत्रकाचे अधिकृत पोर्टल.',
    category: 'district-court',
  },
  dhuleDistrictCourt: {
    id: 'dhule-dcourts',
    url: 'https://dhule.dcourts.gov.in',
    publisherEn: 'Dhule Judiciary Portal (eCourts NIC)',
    publisherMr: 'धुळे न्यायालयीन पोर्टल (eCourts NIC)',
    titleEn: 'Official Dhule Taluka & District Courts Portal',
    titleMr: 'अधिकृत धुळे तालुका व जिल्हा न्यायालय संकेतस्थळ',
    descriptionEn:
      'Official court directory covering Sakri (including Pimpalner jurisdiction), Shirpur, Shindkheda, and Dhule District & Sessions Court.',
    descriptionMr:
      'साक्री (पिंपळनेरसह), शिरपूर, शिंदखेडा आणि धुळे तालुका व जिल्हा न्यायालयांची अधिकृत माहिती.',
    category: 'district-court',
  },
  nandurbarDistrictCourt: {
    id: 'nandurbar-dcourts',
    url: 'https://nandurbar.dcourts.gov.in',
    publisherEn: 'Nandurbar Judiciary Portal (eCourts NIC)',
    publisherMr: 'नंदुरबार न्यायालयीन पोर्टल (eCourts NIC)',
    titleEn: 'Official Nandurbar Taluka & District Courts Portal',
    titleMr: 'अधिकृत नंदुरबार तालुका व जिल्हा न्यायालय संकेतस्थळ',
    descriptionEn:
      'Official court directory covering Shahada, Taloda, Navapur, Akkalkuwa, Akrani, and Nandurbar District & Sessions Court.',
    descriptionMr:
      'शहादा, तळोदा, नवापूर, अक्कलकुवा, अक्राणी आणि नंदुरबार तालुका व जिल्हा न्यायालयांची अधिकृत माहिती.',
    category: 'district-court',
  },
  nashikDistrictCourt: {
    id: 'nashik-dcourts',
    url: 'https://nashik.dcourts.gov.in',
    publisherEn: 'Nashik Judiciary Portal (eCourts NIC)',
    publisherMr: 'नाशिक न्यायालयीन पोर्टल (eCourts NIC)',
    titleEn: 'Official Nashik Taluka & District Courts Portal',
    titleMr: 'अधिकृत नाशिक तालुका व जिल्हा न्यायालय संकेतस्थळ',
    descriptionEn:
      'Official court information across Malegaon, Sinnar, Niphad, Yeola, Satana, Kalwan, outer taluka courts, and Nashik District & Sessions Court.',
    descriptionMr:
      'मालेगाव, सिन्नर, निफाड, येवला, सटाणा, कळवण व इतर तालुका न्यायालये तसेच नाशिक जिल्हा व सत्र न्यायालयाची अधिकृत माहिती.',
    category: 'district-court',
  },
  puneDistrictCourt: {
    id: 'pune-dcourts',
    url: 'https://pune.dcourts.gov.in',
    publisherEn: 'Pune Judiciary Portal (eCourts NIC)',
    publisherMr: 'पुणे न्यायालयीन पोर्टल (eCourts NIC)',
    titleEn: 'Official Pune Taluka & District Courts Portal',
    titleMr: 'अधिकृत पुणे तालुका व जिल्हा न्यायालय संकेतस्थळ',
    descriptionEn:
      'Official court directory covering taluka courts across Haveli, Baramati, Maval, Mulshi, and Khed alongside Shivajinagar District Court, Pune.',
    descriptionMr:
      'हवेली, बारामती, मावळ, मुळशी, खेडसह पुणे जिल्ह्यातील तालुका न्यायालये व शिवाजीनगर जिल्हा न्यायालयाची अधिकृत माहिती.',
    category: 'district-court',
  },
  indiaCode: {
    id: 'india-code',
    url: 'https://www.indiacode.nic.in',
    publisherEn: 'Legislative Department (Government of India)',
    publisherMr: 'विधि व न्याय विभाग (भारत सरकार)',
    titleEn: 'India Code Digital Repository of Central & State Acts',
    titleMr: 'इंडिया कोड — केंद्रीय व राज्य कायद्यांचा अधिकृत संग्रह',
    descriptionEn:
      'Authentic statutory texts including BNS 2023, BNSS 2023, BSA 2023, CPC, Negotiable Instruments Act, Hindu Marriage Act, and Maharashtra enactments.',
    descriptionMr:
      'भारतीय न्याय संहिता (BNS), BNSS, BSA, दिवाणी प्रक्रिया संहिता (CPC), NI Act कलम १३८ व महाराष्ट्र राज्य अधिनियमांचे अधिकृत संकलन.',
    category: 'statutes',
  },
  mahabhulekh: {
    id: 'mahabhulekh',
    url: 'https://bhulekh.mahabhumi.gov.in',
    publisherEn: 'Revenue Department, Government of Maharashtra',
    publisherMr: 'महसूल विभाग, महाराष्ट्र शासन',
    titleEn: 'MahaBhulekh 7/12 Extract & Property Records Portal',
    titleMr: 'महाभूलेख ७/१२ उतारा व जमीन अभिलेख अधिकृत पोर्टल',
    descriptionEn:
      'Official Maharashtra revenue portal for 7/12 (Satbara), 8A, and property record verification.',
    descriptionMr:
      'महाराष्ट्रातील सातबारा (७/१२), ८अ व मालमत्ता अभिलेख पडताळणीचे अधिकृत शासकीय पोर्टल.',
    category: 'land-records',
  },
  maharashtraLegalServices: {
    id: 'mslsa',
    url: 'https://legalservices.maharashtra.gov.in',
    publisherEn: 'Maharashtra State Legal Services Authority (MSLSA)',
    publisherMr: 'महाराष्ट्र राज्य विधी सेवा प्राधिकरण',
    titleEn: 'Maharashtra State Legal Services & Lok Adalat Information',
    titleMr: 'महाराष्ट्र राज्य विधी सेवा प्राधिकरण व लोकअदालत माहिती',
    descriptionEn:
      'Statutory information on Lok Adalat conciliation, pre-litigation mediation, and legal aid access across Maharashtra districts.',
    descriptionMr:
      'लोकअदालत, मध्यस्थी व विधी सहाय्य सेवांसंबंधी महाराष्ट्रातील अधिकृत प्राधिकरण.',
    category: 'legal-aid',
  },
  barCouncilOfIndia: {
    id: 'bar-council-of-india',
    url: 'https://www.barcouncilofindia.org',
    publisherEn: 'Bar Council of India',
    publisherMr: 'भारतीय विधीज्ञ परिषद (Bar Council of India)',
    titleEn: 'Bar Council of India Professional Conduct & Rule 36 Standards',
    titleMr: 'भारतीय विधीज्ञ परिषद नियम ३६ व व्यावसायिक आचारसंहिता',
    descriptionEn:
      'Statutory framework governing advocate ethics and prohibition on solicitation or advertising.',
    descriptionMr:
      'अधिवक्त्यांचे व्यावसायिक नियम व जाहिरात-प्रतिबंध (Rule 36) मार्गदर्शक तत्त्वे.',
    category: 'regulatory',
  },
  barCouncilMahGoa: {
    id: 'bar-council-mah-goa',
    url: 'https://barcouncilmahgoa.org',
    publisherEn: 'Bar Council of Maharashtra and Goa',
    publisherMr: 'बार कौन्सिल ऑफ महाराष्ट्र अँड गोवा',
    titleEn: 'Bar Council of Maharashtra and Goa Official Portal',
    titleMr: 'बार कौन्सिल ऑफ महाराष्ट्र अँड गोवा अधिकृत संकेतस्थळ',
    descriptionEn:
      'State Bar Council regulating enrolment and advocate conduct across Maharashtra and Goa.',
    descriptionMr:
      'महाराष्ट्र व गोव्यातील अधिवक्ता नोंदणी व व्यावसायिक शिस्तपालनाचे राज्यस्तरीय प्राधिकरण.',
    category: 'regulatory',
  },
  supremeCourt: {
    id: 'supreme-court-of-india',
    url: 'https://www.sci.gov.in',
    publisherEn: 'Supreme Court of India',
    publisherMr: 'सर्वोच्च न्यायालय, भारत',
    titleEn: 'Supreme Court of India Official Portal & Precedents',
    titleMr: 'सर्वोच्च न्यायालय अधिकृत संकेतस्थळ व न्यायनिर्णय',
    descriptionEn:
      'Apex constitutional court of India publishing statutory interpretations, bail guidelines, and binding constitutional precedent.',
    descriptionMr:
      'भारतीय राज्यघटना व कायद्यांवरील सर्वोच्च न्यायालयाचे अधिकृत निकाल, जामीन मार्गदर्शक तत्त्वे व परिपत्रके.',
    category: 'high-court',
  },
  nalsa: {
    id: 'nalsa',
    url: 'https://nalsa.gov.in',
    publisherEn: 'National Legal Services Authority (NALSA)',
    publisherMr: 'राष्ट्रीय विधी सेवा प्राधिकरण (NALSA)',
    titleEn: 'National Legal Services Authority Portal',
    titleMr: 'राष्ट्रीय विधी सेवा प्राधिकरण अधिकृत पोर्टल',
    descriptionEn:
      'Statutory national authority overseeing Legal Services Authorities Act mechanisms, Lok Adalat conciliation, and District Legal Services Authorities (DLSA).',
    descriptionMr:
      'विधी सेवा प्राधिकरण अधिनियम, लोकअदालत आणि जिल्हा विधी सेवा प्राधिकरण (DLSA) मार्गदर्शक तत्त्वे.',
    category: 'legal-aid',
  },
  maharashtraGovt: {
    id: 'maharashtra-govt',
    url: 'https://www.maharashtra.gov.in',
    publisherEn: 'Government of Maharashtra',
    publisherMr: 'महाराष्ट्र शासन',
    titleEn: 'Government of Maharashtra Official Portal & Gazettes',
    titleMr: 'महाराष्ट्र शासन अधिकृत संकेतस्थळ व राजपत्र',
    descriptionEn:
      'Official state administration portal for Maharashtra revenue rules, stamp and registration notifications, and statutory circulars.',
    descriptionMr:
      'महाराष्ट्र राज्यातील महसूल नियम, मुद्रांक व नोंदणी सूचना आणि शासकीय परिपत्रकांचे अधिकृत पोर्टल.',
    category: 'statutes',
  },
};

const DISTRICT_COURT_SOURCE_MAP: Record<DistrictSlug, AuthoritativeSource> = {
  dhule: AUTHORITATIVE_SOURCES.dhuleDistrictCourt,
  nandurbar: AUTHORITATIVE_SOURCES.nandurbarDistrictCourt,
  nashik: AUTHORITATIVE_SOURCES.nashikDistrictCourt,
  pune: AUTHORITATIVE_SOURCES.puneDistrictCourt,
};

export interface LocalizedSourceCitation {
  id: string;
  url: string;
  publisher: string;
  title: string;
  description: string;
}

export function localizeSources(
  sources: AuthoritativeSource[],
  locale: Locale
): LocalizedSourceCitation[] {
  const isMr = locale === 'mr';
  return sources.map((src) => ({
    id: src.id,
    url: src.url,
    publisher: isMr ? src.publisherMr : src.publisherEn,
    title: isMr ? src.titleMr : src.titleEn,
    description: isMr ? src.descriptionMr : src.descriptionEn,
  }));
}

export function getSourcesForDistrict(
  districtSlug: DistrictSlug,
  locale: Locale
): LocalizedSourceCitation[] {
  return localizeSources(
    [
      DISTRICT_COURT_SOURCE_MAP[districtSlug],
      AUTHORITATIVE_SOURCES.ecourtsServices,
      AUTHORITATIVE_SOURCES.bombayHighCourt,
    ],
    locale
  );
}

export function getSourcesForPractice(
  practiceSlug: PracticeSlug,
  locale: Locale
): LocalizedSourceCitation[] {
  const base: AuthoritativeSource[] = [AUTHORITATIVE_SOURCES.indiaCode];
  if (practiceSlug === 'property-law' || practiceSlug === 'legal-drafting') {
    base.push(AUTHORITATIVE_SOURCES.mahabhulekh);
  }
  if (
    practiceSlug === 'family-law' ||
    practiceSlug === 'civil-law' ||
    practiceSlug === 'legal-consultation'
  ) {
    base.push(AUTHORITATIVE_SOURCES.maharashtraLegalServices, AUTHORITATIVE_SOURCES.nalsa);
  }
  if (practiceSlug === 'property-law' || practiceSlug === 'legal-drafting') {
    base.push(AUTHORITATIVE_SOURCES.maharashtraGovt);
  }
  if (practiceSlug === 'high-court-matters') {
    return localizeSources(
      [
        AUTHORITATIVE_SOURCES.bombayHighCourt,
        AUTHORITATIVE_SOURCES.ecourtsServices,
        AUTHORITATIVE_SOURCES.indiaCode,
      ],
      locale
    );
  }
  base.push(AUTHORITATIVE_SOURCES.ecourtsServices, AUTHORITATIVE_SOURCES.bombayHighCourt);
  return localizeSources(base, locale);
}

export function getSourcesForTopicLocation(
  districtSlug: DistrictSlug,
  practiceSlug: PracticeSlug,
  locale: Locale
): LocalizedSourceCitation[] {
  const combined = [
    ...getSourcesForDistrict(districtSlug, locale),
    ...getSourcesForPractice(practiceSlug, locale),
  ];
  const seen = new Set<string>();
  return combined.filter((src) => {
    if (seen.has(src.id)) return false;
    seen.add(src.id);
    return true;
  });
}

export function getSourcesForCoreScope(
  scope: 'about' | 'advocates' | 'areas' | 'legal-resources',
  locale: Locale
): LocalizedSourceCitation[] {
  if (scope === 'advocates') {
    return localizeSources(
      [
        AUTHORITATIVE_SOURCES.barCouncilOfIndia,
        AUTHORITATIVE_SOURCES.barCouncilMahGoa,
        AUTHORITATIVE_SOURCES.bombayHighCourt,
        AUTHORITATIVE_SOURCES.ecourtsServices,
      ],
      locale
    );
  }
  if (scope === 'areas') {
    return localizeSources(
      [
        AUTHORITATIVE_SOURCES.dhuleDistrictCourt,
        AUTHORITATIVE_SOURCES.nandurbarDistrictCourt,
        AUTHORITATIVE_SOURCES.nashikDistrictCourt,
        AUTHORITATIVE_SOURCES.puneDistrictCourt,
        AUTHORITATIVE_SOURCES.bombayHighCourt,
        AUTHORITATIVE_SOURCES.ecourtsServices,
      ],
      locale
    );
  }
  if (scope === 'legal-resources') {
    return localizeSources(
      [
        AUTHORITATIVE_SOURCES.indiaCode,
        AUTHORITATIVE_SOURCES.bombayHighCourt,
        AUTHORITATIVE_SOURCES.ecourtsServices,
        AUTHORITATIVE_SOURCES.mahabhulekh,
        AUTHORITATIVE_SOURCES.maharashtraLegalServices,
      ],
      locale
    );
  }
  return localizeSources(
    [
      AUTHORITATIVE_SOURCES.bombayHighCourt,
      AUTHORITATIVE_SOURCES.ecourtsServices,
      AUTHORITATIVE_SOURCES.indiaCode,
      AUTHORITATIVE_SOURCES.barCouncilOfIndia,
    ],
    locale
  );
}
