import { getAdvocateForDistrict } from '@/lib/advocate-mapping';
import {
  DISTRICT_MATRIX_PRACTICE_SLUGS,
  SITE_CONFIG,
  getSiteUrl,
  type Locale,
  type PracticeSlug,
} from '@/lib/constants';
import {
  getAllServiceLocations,
  type DistrictSlug,
  type ServiceLocation,
} from '@/lib/location-directory';
import {
  getDistrictAuthorityTier,
  type LocalAuthorityTier,
} from '@/lib/seo/entity-registry';
import { canonical, localizedPath } from '@/lib/utils';

export type LocalIntentQueryClass =
  | 'advocate_location'
  | 'lawyer_location'
  | 'criminal_lawyer_location'
  | 'civil_lawyer_location'
  | 'property_lawyer_location'
  | 'family_lawyer_location'
  | 'banking_lawyer_location'
  | 'legal_drafting_location'
  | 'legal_consultation_location'
  | 'high_court_aurangabad'
  | 'conversational_local';

export type IntentMappingDecision =
  | 'IMPROVE_EXISTING'
  | 'CONSOLIDATE_TO_CANONICAL'
  | 'DO_NOT_CREATE_KEYWORD_SWAP';

export type SerpTargetType =
  | 'Local_Service_SERP'
  | 'Local_Geographic_Hub'
  | 'AI_Overview_Answer'
  | 'High_Court_Practice_SERP'
  | 'Practice_Consultation_SERP';

export interface LocalIntentMatrixRow {
  id: string;
  locale: Locale;
  tier: LocalAuthorityTier;
  priorityRank: number;
  districtSlug: DistrictSlug;
  locationSlug: string;
  locationName: string;
  practiceSlug: PracticeSlug | 'general';
  queryClass: LocalIntentQueryClass;
  searchIntent: string;
  aiQueryEquivalent: string;
  existingUrl: string;
  targetUrl: string;
  decision: IntentMappingDecision;
  serpType: SerpTargetType;
  assignedAdvocate: string;
}

const PRACTICE_TO_QUERY_CLASS: Record<
  PracticeSlug,
  {
    queryClass: LocalIntentQueryClass;
    enKeyword: string;
    mrKeyword: string;
    aiTemplateEn: (loc: string) => string;
    aiTemplateMr: (loc: string) => string;
  }
> = {
  'criminal-law': {
    queryClass: 'criminal_lawyer_location',
    enKeyword: 'criminal lawyer',
    mrKeyword: 'फौजदारी वकील',
    aiTemplateEn: (loc) => `Who handles criminal matters, bail, and defence in ${loc}?`,
    aiTemplateMr: (loc) => `${loc} येथे फौजदारी खटले आणि जामीन अर्ज कोणते वकील पाहतात?`,
  },
  'civil-law': {
    queryClass: 'civil_lawyer_location',
    enKeyword: 'civil lawyer',
    mrKeyword: 'दिवाणी वकील',
    aiTemplateEn: (loc) =>
      `Where can I seek legal assistance for a civil dispute or injunction in ${loc}?`,
    aiTemplateMr: (loc) => `${loc} मध्ये दिवाणी दावा व मनाई हुकूम प्रकरणांसाठी विधी मदत कुठे मिळते?`,
  },
  'property-law': {
    queryClass: 'property_lawyer_location',
    enKeyword: 'property lawyer',
    mrKeyword: 'मालमत्ता व जमीन वकील',
    aiTemplateEn: (loc) =>
      `What legal help is available for a property dispute or 7/12 mutation in ${loc}?`,
    aiTemplateMr: (loc) => `${loc} मध्ये जमीन वाद, वाटप व फेरफार प्रकरणासाठी कायदेशीर मदत कशी मिळते?`,
  },
  'family-law': {
    queryClass: 'family_lawyer_location',
    enKeyword: 'family lawyer',
    mrKeyword: 'कौटुंबिक वकील',
    aiTemplateEn: (loc) =>
      `How does Shirsath & Associates handle family and matrimonial matters in ${loc}?`,
    aiTemplateMr: (loc) => `${loc} येथील घटस्फोट, पोटगी व कौटुंबिक प्रकरणांसाठी कोण मार्गदर्शन करते?`,
  },
  'banking-finance': {
    queryClass: 'banking_lawyer_location',
    enKeyword: 'banking lawyer',
    mrKeyword: 'बँकिंग व चेक बाउन्स वकील',
    aiTemplateEn: (loc) =>
      `Who handles Section 138 cheque dishonour and bank loan recovery matters in ${loc}?`,
    aiTemplateMr: (loc) => `${loc} मध्ये कलम १३८ चेक अनादर व कर्ज वसुली प्रकरणे कोण पाहतात?`,
  },
  'legal-drafting': {
    queryClass: 'legal_drafting_location',
    enKeyword: 'legal drafting advocate',
    mrKeyword: 'कायदेशीर मसुदा व दस्तऐवज वकील',
    aiTemplateEn: (loc) =>
      `Where can agreements, legal notices, and deeds be drafted and vetted in ${loc}?`,
    aiTemplateMr: (loc) => `${loc} साठी कायदेशीर नोटीस, साठेखत व करार मसुदा तपासणी कशी करावी?`,
  },
  'legal-consultation': {
    queryClass: 'legal_consultation_location',
    enKeyword: 'legal consultation',
    mrKeyword: 'कायदेशीर सल्ला व अभिप्राय',
    aiTemplateEn: (loc) =>
      `How can a legal consultation or document opinion be arranged for matters in ${loc}?`,
    aiTemplateMr: (loc) => `${loc} मधील प्रकरणासाठी पूर्वनियोजित कायदेशीर सल्ला कसा घ्यावा?`,
  },
  'high-court-matters': {
    queryClass: 'high_court_aurangabad',
    enKeyword: 'Bombay High Court Aurangabad Bench lawyer',
    mrKeyword: 'मुंबई उच्च न्यायालय औरंगाबाद खंडपीठ वकील',
    aiTemplateEn: () =>
      'Does Shirsath & Associates handle appeals, bail, and writ petitions at Bombay High Court, Bench at Aurangabad?',
    aiTemplateMr: () =>
      'शिरसाठ अँड असोसिएट्स मुंबई उच्च न्यायालय, औरंगाबाद खंडपीठात रिट याचिका व अपिल कामे पाहतात का?',
  },
};

function priorityScoreForTier(tier: LocalAuthorityTier): number {
  if (tier === 'tier_1_core_khandesh') return 1;
  if (tier === 'tier_2_nashik') return 2;
  return 3;
}

function buildRowsForLocation(
  loc: ServiceLocation,
  locale: Locale,
  baseOrigin: string
): LocalIntentMatrixRow[] {
  const rows: LocalIntentMatrixRow[] = [];
  const tier = getDistrictAuthorityTier(loc.districtId);
  const priorityRank = priorityScoreForTier(tier);
  const adv = getAdvocateForDistrict(loc.districtId);
  const advName = adv.name[locale];
  const locName = locale === 'mr' ? loc.nameMr : loc.name;
  const locUrl = canonical(locale === 'mr' ? loc.mrHref : loc.enHref, baseOrigin);

  // 1. advocate + location & lawyer + location converge cleanly onto canonical Location_Taluka_Page
  rows.push({
    id: `${locale}-${loc.districtId}-${loc.slug}-advocate`,
    locale,
    tier,
    priorityRank,
    districtSlug: loc.districtId,
    locationSlug: loc.slug,
    locationName: locName,
    practiceSlug: 'general',
    queryClass: 'advocate_location',
    searchIntent: locale === 'mr' ? `${locName} वकील` : `advocate in ${locName}`,
    aiQueryEquivalent:
      locale === 'mr'
        ? `${locName} मध्ये शिरसाठ अँड असोसिएट्समार्फत कोणते वकील कामकाज पाहतात?`
        : `Who is an advocate handling court matters in ${locName}, Maharashtra?`,
    existingUrl: locUrl,
    targetUrl: locUrl,
    decision: 'IMPROVE_EXISTING',
    serpType: 'Local_Geographic_Hub',
    assignedAdvocate: advName,
  });

  rows.push({
    id: `${locale}-${loc.districtId}-${loc.slug}-lawyer`,
    locale,
    tier,
    priorityRank,
    districtSlug: loc.districtId,
    locationSlug: loc.slug,
    locationName: locName,
    practiceSlug: 'general',
    queryClass: 'lawyer_location',
    searchIntent: locale === 'mr' ? `${locName} न्यायालय विधी सेवा` : `lawyer in ${locName}`,
    aiQueryEquivalent:
      locale === 'mr'
        ? `${locName} येथील तालुका व जिल्हा न्यायालयांसाठी विधी मार्गदर्शन कुठे मिळते?`
        : `Where can I find legal representation for Taluka and District Court matters in ${locName}?`,
    existingUrl: locUrl,
    targetUrl: locUrl,
    decision: 'CONSOLIDATE_TO_CANONICAL',
    serpType: 'Local_Geographic_Hub',
    assignedAdvocate: advName,
  });

  // 2. 6 District-Matrix Practice x Location canonical pages
  for (const practiceSlug of DISTRICT_MATRIX_PRACTICE_SLUGS) {
    const cfg = PRACTICE_TO_QUERY_CLASS[practiceSlug];
    const targetUrl = canonical(
      localizedPath(locale, `practice/${practiceSlug}/${loc.slug}`),
      baseOrigin
    );
    rows.push({
      id: `${locale}-${loc.districtId}-${loc.slug}-${practiceSlug}`,
      locale,
      tier,
      priorityRank,
      districtSlug: loc.districtId,
      locationSlug: loc.slug,
      locationName: locName,
      practiceSlug,
      queryClass: cfg.queryClass,
      searchIntent:
        locale === 'mr' ? `${locName} ${cfg.mrKeyword}` : `${cfg.enKeyword} in ${locName}`,
      aiQueryEquivalent:
        locale === 'mr' ? cfg.aiTemplateMr(locName) : cfg.aiTemplateEn(locName),
      existingUrl: targetUrl,
      targetUrl,
      decision: 'IMPROVE_EXISTING',
      serpType: 'Local_Service_SERP',
      assignedAdvocate: advName,
    });
  }

  // 3. Legal consultation + location consolidated deliberately to canonical /practice/legal-consultation
  //    or /areas-served/<district>/<location> rather than generating 39 doorway consultation pages
  const consultTarget = canonical(
    localizedPath(locale, 'practice/legal-consultation'),
    baseOrigin
  );
  rows.push({
    id: `${locale}-${loc.districtId}-${loc.slug}-consultation`,
    locale,
    tier,
    priorityRank,
    districtSlug: loc.districtId,
    locationSlug: loc.slug,
    locationName: locName,
    practiceSlug: 'legal-consultation',
    queryClass: 'legal_consultation_location',
    searchIntent:
      locale === 'mr'
        ? `${locName} कायदेशीर सल्ला`
        : `legal consultation in ${locName}`,
    aiQueryEquivalent:
      locale === 'mr'
        ? PRACTICE_TO_QUERY_CLASS['legal-consultation'].aiTemplateMr(locName)
        : PRACTICE_TO_QUERY_CLASS['legal-consultation'].aiTemplateEn(locName),
    existingUrl: locUrl,
    targetUrl: consultTarget,
    decision: 'DO_NOT_CREATE_KEYWORD_SWAP',
    serpType: 'Practice_Consultation_SERP',
    assignedAdvocate: advName,
  });

  return rows;
}

/**
 * Generates the full verified Local Search Intent Matrix across all 39 mapped locations (EN + MR)
 * plus canonical High Court Aurangabad Bench intent mappings without spawning doorway pages.
 */
export function buildLocalSearchIntentMatrix(baseOrigin = getSiteUrl()): LocalIntentMatrixRow[] {
  const origin = baseOrigin.replace(/\/+$/, '');
  const locations = getAllServiceLocations();
  const rows: LocalIntentMatrixRow[] = [];

  for (const locale of ['en', 'mr'] as const) {
    for (const loc of locations) {
      rows.push(...buildRowsForLocation(loc, locale, origin));
    }

    const hcUrl = canonical(localizedPath(locale, 'practice/high-court-matters'), origin);
    const hcCfg = PRACTICE_TO_QUERY_CLASS['high-court-matters'];
    rows.push({
      id: `${locale}-high-court-aurangabad-bench`,
      locale,
      tier: 'tier_1_core_khandesh',
      priorityRank: 1,
      districtSlug: 'dhule',
      locationSlug: 'aurangabad-bench',
      locationName:
        locale === 'mr'
          ? 'औरंगाबाद खंडपीठ (छत्रपती संभाजीनगर)'
          : 'Aurangabad Bench (Chhatrapati Sambhajinagar)',
      practiceSlug: 'high-court-matters',
      queryClass: 'high_court_aurangabad',
      searchIntent: locale === 'mr' ? hcCfg.mrKeyword : hcCfg.enKeyword,
      aiQueryEquivalent:
        locale === 'mr' ? hcCfg.aiTemplateMr('') : hcCfg.aiTemplateEn(''),
      existingUrl: hcUrl,
      targetUrl: hcUrl,
      decision: 'IMPROVE_EXISTING',
      serpType: 'High_Court_Practice_SERP',
      assignedAdvocate:
        locale === 'mr' ? SITE_CONFIG.principalAdvocateMr : SITE_CONFIG.principalAdvocate,
    });
  }

  return rows.sort((a, b) => a.priorityRank - b.priorityRank || a.id.localeCompare(b.id));
}
