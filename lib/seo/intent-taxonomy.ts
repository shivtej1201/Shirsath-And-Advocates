import type { PracticeSlug } from '@/lib/constants';

export type SearchIntentClass =
  | 'informational'
  | 'service'
  | 'geographic_service'
  | 'high_court'
  | 'navigational';

export interface BilingualIntentMapping {
  id: string;
  intentClass: SearchIntentClass;
  practiceSlug: PracticeSlug;
  topicSlug?: string;
  englishQueryConcepts: readonly string[];
  marathiQueryConcepts: readonly string[];
  recommendedRouteSubpath: string;
}

/**
 * Bilingual EN <-> MR legal search-intent mapping (§8, §19 & §20).
 * Uses natural Marathi judicial and procedural terminology rather than word-for-word machine translation.
 */
export const BILINGUAL_LEGAL_INTENT_MAP: readonly BilingualIntentMapping[] = [
  {
    id: 'anticipatory-bail',
    intentClass: 'informational',
    practiceSlug: 'criminal-law',
    topicSlug: 'anticipatory-bail',
    englishQueryConcepts: ['anticipatory bail procedure', 'pre-arrest bail Sessions Court Maharashtra'],
    marathiQueryConcepts: ['अटकपूर्व जामीन अर्ज प्रक्रिया', 'सेशन्स कोर्ट जामीन माहिती'],
    recommendedRouteSubpath: 'legal-resources/anticipatory-bail',
  },
  {
    id: 'bail-regular',
    intentClass: 'informational',
    practiceSlug: 'criminal-law',
    topicSlug: 'bail',
    englishQueryConcepts: ['regular bail application JMFC Sessions', 'criminal bail hearing process'],
    marathiQueryConcepts: ['नियमित जामीन अर्ज', 'पोलीस कोठडी व न्यायालयीन कोठडी जामीन'],
    recommendedRouteSubpath: 'legal-resources/bail',
  },
  {
    id: 'discharge-and-trial',
    intentClass: 'informational',
    practiceSlug: 'criminal-law',
    topicSlug: 'discharge-and-trial-process',
    englishQueryConcepts: ['criminal discharge application BNSS', 'criminal trial stages Maharashtra'],
    marathiQueryConcepts: ['फौजदारी दोषमुक्ती अर्ज', 'चार्जशीट नंतर खटला प्रक्रिया'],
    recommendedRouteSubpath: 'legal-resources/discharge-and-trial-process',
  },
  {
    id: 'property-mutation-ferfar',
    intentClass: 'informational',
    practiceSlug: 'property-law',
    topicSlug: 'property-mutation-and-land-records',
    englishQueryConcepts: ['property mutation process Maharashtra', '7/12 extract Ferfar objection appeal'],
    marathiQueryConcepts: ['जमीन फेरफार नोंद व सातबारा उतारा', 'तहसीलदार व प्रांतअधिकारी महसूल अपील'],
    recommendedRouteSubpath: 'legal-resources/property-mutation-and-land-records',
  },
  {
    id: 'property-title-disputes',
    intentClass: 'informational',
    practiceSlug: 'property-law',
    topicSlug: 'property-disputes',
    englishQueryConcepts: ['property partition and possession suit', 'ancestral land title dispute'],
    marathiQueryConcepts: ['मालमत्ता वाटप दावा व ताबा हक्क', 'वडिलोपार्जित जमीन हक्क वाद'],
    recommendedRouteSubpath: 'legal-resources/property-disputes',
  },
  {
    id: 'divorce-matrimonial',
    intentClass: 'informational',
    practiceSlug: 'family-law',
    topicSlug: 'divorce',
    englishQueryConcepts: ['divorce procedure mutual consent contested', 'Family Court matrimonial petition'],
    marathiQueryConcepts: ['संमतीने घटस्फोट प्रक्रिया', 'कौटुंबिक न्यायालय वैवाहिक दावा'],
    recommendedRouteSubpath: 'legal-resources/divorce',
  },
  {
    id: 'domestic-violence-pwdva',
    intentClass: 'informational',
    practiceSlug: 'family-law',
    topicSlug: 'domestic-violence-protection',
    englishQueryConcepts: ['domestic violence act protection order', 'shared household residence relief'],
    marathiQueryConcepts: ['कौटुंबिक हिंसाचार कायदा संरक्षण आदेश', 'राहत्या घराचा व पोटगीचा हक्क'],
    recommendedRouteSubpath: 'legal-resources/domestic-violence-protection',
  },
  {
    id: 'cheque-dishonour-138',
    intentClass: 'informational',
    practiceSlug: 'banking-finance',
    topicSlug: 'banking-disputes',
    englishQueryConcepts: ['Section 138 NI Act cheque dishonour process', 'cheque bounce 15 day statutory notice'],
    marathiQueryConcepts: ['चेक बाउन्स कलम १३८ नोटीस व मुदत', 'बँक धनादेश अनादर खटला'],
    recommendedRouteSubpath: 'legal-resources/banking-disputes',
  },
  {
    id: 'civil-injunction-specific-perf',
    intentClass: 'informational',
    practiceSlug: 'civil-law',
    topicSlug: 'injunction',
    englishQueryConcepts: ['temporary permanent injunction stay order', 'civil court urgent stay'],
    marathiQueryConcepts: ['मनाई हुकूम (Stay Order) दावा', 'दिवाणी न्यायालय तात्पुरती स्थगिती'],
    recommendedRouteSubpath: 'legal-resources/injunction',
  },
  {
    id: 'specific-performance-sathekhat',
    intentClass: 'informational',
    practiceSlug: 'civil-law',
    topicSlug: 'specific-performance',
    englishQueryConcepts: ['specific performance of sale agreement', 'Sathe Khat enforcement civil suit'],
    marathiQueryConcepts: ['साठेखत करार पूर्तता दावा', 'जमीन करार अंमलबजावणी न्यायालयीन प्रक्रिया'],
    recommendedRouteSubpath: 'legal-resources/specific-performance',
  },
  {
    id: 'legal-notice-drafting',
    intentClass: 'informational',
    practiceSlug: 'legal-drafting',
    topicSlug: 'legal-notice',
    englishQueryConcepts: ['formal legal notice drafting & reply', 'pre-suit demand notice process'],
    marathiQueryConcepts: ['कायदेशीर नोटीस मसुदा व लेखी उत्तर', 'वकिलामार्फत नोटीस पाठविणे'],
    recommendedRouteSubpath: 'legal-resources/legal-notice',
  },
  {
    id: 'high-court-writ-aurangabad',
    intentClass: 'high_court',
    practiceSlug: 'high-court-matters',
    topicSlug: 'writ-petitions',
    englishQueryConcepts: ['Bombay High Court Aurangabad Bench writ petition', 'Article 226 227 High Court challenge'],
    marathiQueryConcepts: ['मुंबई उच्च न्यायालय औरंगाबाद खंडपीठ रिट याचिका', 'प्रशासकीय व कनिष्ठ न्यायालय आदेशाविरुद्ध रिट'],
    recommendedRouteSubpath: 'legal-resources/writ-petitions',
  },
  {
    id: 'high-court-bail-appeals-aurangabad',
    intentClass: 'high_court',
    practiceSlug: 'high-court-matters',
    topicSlug: 'high-court-appeals-and-bail',
    englishQueryConcepts: ['High Court bail appeal revision Aurangabad Bench', 'FIR quashing BNSS 528 High Court'],
    marathiQueryConcepts: ['उच्च न्यायालय जामीन व फौजदारी अपील औरंगाबाद', 'एफआयआर रद्दबातल याचिका व पुनरीक्षण'],
    recommendedRouteSubpath: 'legal-resources/high-court-appeals-and-bail',
  },
  {
    id: 'legal-opinion-consultation',
    intentClass: 'informational',
    practiceSlug: 'legal-consultation',
    topicSlug: 'legal-opinion-and-case-assessment',
    englishQueryConcepts: ['written legal opinion property civil criminal', 'legal document examination and remedies'],
    marathiQueryConcepts: ['कायदेशीर अभिप्राय व दस्तऐवज तपासणी', 'विधी सल्ला व उपलब्ध कायदेशीर मार्ग'],
    recommendedRouteSubpath: 'legal-resources/legal-opinion-and-case-assessment',
  },
  {
    id: 'limitation-jurisdiction-forum',
    intentClass: 'informational',
    practiceSlug: 'legal-consultation',
    topicSlug: 'limitation-and-jurisdiction-assessment',
    englishQueryConcepts: ['court jurisdiction and limitation period check', 'Taluka District High Court forum determination'],
    marathiQueryConcepts: ['दावा मुदत मर्यादा व न्यायालयीन अधिकारक्षेत्र तपासणी', 'कोणत्या न्यायालयात दावा दाखल करावा'],
    recommendedRouteSubpath: 'legal-resources/limitation-and-jurisdiction-assessment',
  },
];

export function classifyRouteIntent(subpath: string): SearchIntentClass {
  const clean = subpath.replace(/^\/+|\/+$/g, '');
  if (clean === 'practice/high-court-matters' || clean.startsWith('legal-resources/writ-petitions') || clean.startsWith('legal-resources/high-court-')) {
    return 'high_court';
  }
  if (clean.startsWith('legal-resources')) {
    return 'informational';
  }
  if (clean.startsWith('areas') || clean.startsWith('practice/') || clean.includes('-lawyers-in-')) {
    if (clean === 'practice' || clean === 'areas') {
      return 'navigational';
    }
    if (/^practice\/[^/]+$/.test(clean)) {
      return 'service';
    }
    return 'geographic_service';
  }
  return 'navigational';
}
