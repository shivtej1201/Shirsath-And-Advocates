import matrix from '@/content/approval-matrix.json';
import { SITE_CONFIG, type Locale, type PracticeSlug } from '@/lib/constants';
import { localizedPath } from '@/lib/utils';

export type ResponsibleAdvocateId =
  | 'adv-chandan-shirsath'
  | 'adv-himanshu-sonawane'
  | 'adv-yugandhara-gadage';

export type MappedDistrictSlug = 'dhule' | 'nashik' | 'pune' | 'nandurbar';

export interface AdvocateCoverageDefinition {
  advocateId: ResponsibleAdvocateId;
  slug: string;
  isPrincipal: boolean;
  name: Record<Locale, string>;
  designation: Record<Locale, string>;
  coveredDistricts: readonly MappedDistrictSlug[];
  coveredRegionLabels: Record<Locale, string>;
  jurisdictionSummary: Record<Locale, string>;
  biographyParagraphs: Record<Locale, string[]>;
  practiceFocusNote: Record<Locale, string>;
  seoTitle: Record<Locale, string>;
  seoDescription: Record<Locale, string>;
}

export const ADVOCATE_COVERAGE_DEFINITIONS: readonly AdvocateCoverageDefinition[] = [
  {
    advocateId: 'adv-chandan-shirsath',
    slug: 'chandan-d-shirsath',
    isPrincipal: true,
    name: {
      en: SITE_CONFIG.principalAdvocate,
      mr: SITE_CONFIG.principalAdvocateMr,
    },
    designation: {
      en: 'Principal Advocate',
      mr: 'प्रमुख अधिवक्ता',
    },
    coveredDistricts: ['dhule', 'nandurbar'],
    coveredRegionLabels: {
      en: 'Dhule, Nandurbar & Khandesh Region',
      mr: 'धुळे, नंदुरबार आणि खान्देश विभाग',
    },
    jurisdictionSummary: {
      en: 'Jurisdiction Coverage: Dhule District, Nandurbar District & Khandesh Region, Maharashtra',
      mr: 'कार्यक्षेत्र व्याप्ती: धुळे जिल्हा, नंदुरबार जिल्हा आणि खान्देश विभाग, महाराष्ट्र',
    },
    biographyParagraphs: {
      en: [
        'Adv. Chandan D. Shirsath serves as Principal Advocate at Shirsath & Associates, overseeing legal representation across Dhule District, Nandurbar District, and the broader Khandesh region.',
        'Coordinating client instructions from the office at Pimpalner, Tal. Sakri, Dist. Dhule 424306, his practice addresses civil litigation, criminal defence and bail, matrimonial and family proceedings, immovable property due diligence and disputes, legal drafting, and banking or negotiable instruments matters.',
        'Matters are approached through careful review of primary records, statutory limitation periods, and procedural posture before District, Sessions, Civil, Magisterial, and revenue forums without outcome assurances.',
      ],
      mr: [
        'अ‍ॅड. चंदन डी. शिरसाठ हे शिरसाठ अँड असोसिएट्सचे प्रमुख अधिवक्ता असून धुळे जिल्हा, नंदुरबार जिल्हा आणि खान्देश विभागातील विधी कामकाजाचे नेतृत्व करतात.',
        'पिंपळनेर, ता. साक्री, जि. धुळे ४२४३०६ येथील कार्यालयातून दिवाणी दावे, फौजदारी व जामीन प्रकरणे, कौटुंबिक वाद, स्थावर मालमत्ता तपासणी व दावे, कायदेशीर मसुदा लेखन आणि बँकिंग व कलम १३८ प्रकरणे हाताळली जातात.',
        'प्रत्येक प्रकरणामध्ये उपलब्ध मूळ दस्तऐवज, वैधानिक कालमर्यादा आणि जिल्हा, दिवाणी, न्यायदंडाधिकारी व महसूल मंचांपुढील प्रक्रियात्मक स्थितीचे वस्तुनिष्ठ परीक्षण केले जाते.',
      ],
    },
    practiceFocusNote: {
      en: 'Responsible advocate for Dhule (Dhule, Sakri, Shirpur, Shindkheda), Nandurbar (Nandurbar, Shahada, Taloda, Navapur, Akkalkuwa, Akrani), and Khandesh.',
      mr: 'धुळे (धुळे, साक्री, शिरपूर, शिंदखेडा), नंदुरबार (नंदुरबार, शहादा, तळोदा, नवापूर, अक्कलकुवा, अक्राणी) व खान्देश परिसरासाठी जबाबदार अधिवक्ता.',
    },
    seoTitle: {
      en: 'Adv. Chandan D. Shirsath | Shirsath & Associates',
      mr: 'अ‍ॅड. चंदन डी. शिरसाठ | शिरसाठ अँड असोसिएट्स',
    },
    seoDescription: {
      en: 'Factual profile of Principal Advocate Adv. Chandan D. Shirsath covering Dhule, Nandurbar, and Khandesh within Shirsath & Associates.',
      mr: 'धुळे, नंदुरबार आणि खान्देश विभागातील शिरसाठ अँड असोसिएट्सचे प्रमुख अधिवक्ता अ‍ॅड. चंदन डी. शिरसाठ यांचा वस्तुनिष्ठ परिचय.',
    },
  },
  {
    advocateId: 'adv-himanshu-sonawane',
    slug: 'himanshu-sonawane',
    isPrincipal: false,
    name: {
      en: 'Adv. Himanshu Sonawane',
      mr: 'अ‍ॅड. हिमांशू सोनवणे',
    },
    designation: {
      en: 'Advocate · Nashik Coverage',
      mr: 'अधिवक्ता · नाशिक कार्यक्षेत्र',
    },
    coveredDistricts: ['nashik'],
    coveredRegionLabels: {
      en: 'Nashik District (15 Cities & Talukas)',
      mr: 'नाशिक जिल्हा (१५ शहरे व तालुके)',
    },
    jurisdictionSummary: {
      en: 'Jurisdiction Coverage: Nashik District (all 15 city and taluka locations), Maharashtra',
      mr: 'कार्यक्षेत्र व्याप्ती: नाशिक जिल्हा (सर्व १५ शहरे व तालुके), महाराष्ट्र',
    },
    biographyParagraphs: {
      en: [
        'Adv. Himanshu Sonawane is the assigned advocate at Shirsath & Associates for matters connected with Nashik District and its fifteen mapped cities and talukas.',
        'His work within the firm spans civil and commercial suits, criminal trial and bail proceedings, family and maintenance matters, urban and agricultural property scrutiny, legal drafting, and negotiable instrument disputes across Nashik courts and revenue subdivisions.',
        'Every enquiry is evaluated on furnished pleadings, deeds, and statutory records before determining an appropriate procedural course, without making outcome promises or claiming an unverified standalone branch street address in Nashik.',
      ],
      mr: [
        'अ‍ॅड. हिमांशू सोनवणे हे शिरसाठ अँड असोसिएट्सतर्फे नाशिक जिल्हा व जिल्ह्यातील पंधरा शहर व तालुका कार्यक्षेत्रांसाठी नियुक्त अधिवक्ता आहेत.',
        'नाशिक शहरासह संपूर्ण जिल्ह्यातील दिवाणी व व्यावसायिक दावे, फौजदारी व जामीन कामकाज, कौटुंबिक प्रकरणे, नागरी व शेतजमीन मालमत्ता तपासणी, मसुदा लेखन आणि कलम १३८ प्रकरणांमध्ये ते कामकाज पाहतात.',
        'प्रत्येक प्रकरणातील उपलब्ध कागदपत्रे, दस्तऐवज आणि वैधानिक नोंदी तपासल्यानंतरच पुढील प्रक्रियात्मक मार्गदर्शन केले जाते; नाशिकसाठी स्वतंत्र शाखा पत्ता न दर्शवता मध्यवर्ती कार्यालयामार्फत समन्वय साधला जातो.',
      ],
    },
    practiceFocusNote: {
      en: 'Responsible advocate for all 15 Nashik locations: Nashik, Malegaon, Sinnar, Niphad, Yeola, Nandgaon, Chandwad, Deola, Baglan, Kalwan, Dindori, Peth, Surgana, Igatpuri, and Trimbakeshwar.',
      mr: 'नाशिक जिल्ह्यातील सर्व १५ ठिकाणांसाठी (नाशिक, मालेगाव, सिन्नर, निफाड, येवला, नांदगाव, चांदवड, देवळा, बागलाण, कळवण, दिंडोरी, पेठ, सुरगाणा, इगतपुरी, त्र्यंबकेश्वर) जबाबदार अधिवक्ता.',
    },
    seoTitle: {
      en: 'Adv. Himanshu Sonawane | Nashik | Shirsath & Associates',
      mr: 'अ‍ॅड. हिमांशू सोनवणे | नाशिक | शिरसाठ अँड असोसिएट्स',
    },
    seoDescription: {
      en: 'Factual profile of Adv. Himanshu Sonawane, responsible advocate for Nashik District and its 15 locations at Shirsath & Associates.',
      mr: 'नाशिक जिल्हा व १५ शहर-तालुका कार्यक्षेत्रांचे जबाबदार अधिवक्ता अ‍ॅड. हिमांशू सोनवणे (शिरसाठ अँड असोसिएट्स) यांचा वस्तुनिष्ठ परिचय.',
    },
  },
  {
    advocateId: 'adv-yugandhara-gadage',
    slug: 'yugandhara-gadage',
    isPrincipal: false,
    name: {
      en: 'Adv. Yugandhara Gadage',
      mr: 'अ‍ॅड. युगंधरा गाडगे',
    },
    designation: {
      en: 'Advocate · Pune Coverage',
      mr: 'अधिवक्ता · पुणे कार्यक्षेत्र',
    },
    coveredDistricts: ['pune'],
    coveredRegionLabels: {
      en: 'Pune District (14 Cities & Talukas)',
      mr: 'पुणे जिल्हा (१४ शहरे व तालुके)',
    },
    jurisdictionSummary: {
      en: 'Jurisdiction Coverage: Pune District (all 14 city and taluka locations), Maharashtra',
      mr: 'कार्यक्षेत्र व्याप्ती: पुणे जिल्हा (सर्व १४ शहरे व तालुके), महाराष्ट्र',
    },
    biographyParagraphs: {
      en: [
        'Adv. Yugandhara Gadage is the assigned advocate at Shirsath & Associates responsible for matters across Pune City and all fourteen mapped locations of Pune District.',
        'Her practice covers civil suits and contractual enforcement, property title review and housing conveyance documentation, matrimonial and custody petitions, criminal defence and bail applications, legal drafting, and Section 138 banking proceedings.',
        'Instructions relating to Pune are assessed strictly on certified title records, agreements, notices, and jurisdictional procedure, coordinated alongside the central Shirsath & Associates office without implying a separate standalone street branch in Pune.',
      ],
      mr: [
        'अ‍ॅड. युगंधरा गाडगे या शिरसाठ अँड असोसिएट्सतर्फे पुणे शहर व पुणे जिल्ह्यातील सर्व चौदा शहरे व तालुक्यांच्या कायदेशीर कामकाजासाठी जबाबदार अधिवक्ता आहेत.',
        'पुणे जिल्ह्यातील दिवाणी दावे व करार अंमलबजावणी, मालमत्ता हक्क व गृहनिर्माण संस्था दस्तऐवज तपासणी, वैवाहिक व ताबा प्रकरणे, फौजदारी व जामीन कामकाज, मसुदा लेखन आणि कलम १३८ प्रकरणे त्यांच्या कार्यक्षेत्रात येतात.',
        'सर्व प्रकरणांची तपासणी प्रमाणित कागदपत्रे, करार व वैधानिक प्रक्रियेनुसार केली जाते; पुण्यासाठी स्वतंत्र स्थानिक शाखा पत्ता न दर्शवता मध्यवर्ती कार्यालयामार्फत संपर्क समन्वय राखला जातो.',
      ],
    },
    practiceFocusNote: {
      en: 'Responsible advocate for all 14 Pune locations: Pune City, Haveli, Maval, Mulshi, Shirur, Baramati, Daund, Indapur, Bhor, Velhe, Purandar, Khed, Junnar, and Ambegaon.',
      mr: 'पुणे जिल्ह्यातील सर्व १४ ठिकाणांसाठी (पुणे शहर, हवेली, मावळ, मुळशी, शिरूर, बारामती, दौंड, इंदापूर, भोर, वेल्हे, पुरंदर, खेड, जुन्नर, आंबेगाव) जबाबदार अधिवक्ता.',
    },
    seoTitle: {
      en: 'Adv. Yugandhara Gadage | Pune | Shirsath & Associates',
      mr: 'अ‍ॅड. युगंधरा गाडगे | पुणे | शिरसाठ अँड असोसिएट्स',
    },
    seoDescription: {
      en: 'Factual profile of Adv. Yugandhara Gadage, responsible advocate for Pune District and its 14 locations at Shirsath & Associates.',
      mr: 'पुणे शहर व जिल्ह्यातील १४ ठिकाणांच्या जबाबदार अधिवक्ता अ‍ॅड. युगंधरा गाडगे (शिरसाठ अँड असोसिएट्स) यांचा वस्तुनिष्ठ परिचय.',
    },
  },
];

const DISTRICT_TO_ADVOCATE_ID: Record<MappedDistrictSlug, ResponsibleAdvocateId> = {
  dhule: 'adv-chandan-shirsath',
  nandurbar: 'adv-chandan-shirsath',
  nashik: 'adv-himanshu-sonawane',
  pune: 'adv-yugandhara-gadage',
};

const LOCATION_SLUG_ALIASES: Record<string, string> = {
  'pune-city': 'pune',
  'dhule-district': 'dhule',
  'nashik-district': 'nashik',
  'pune-district': 'pune',
  'nandurbar-district': 'nandurbar',
};

export function normalizeMappedLocationSlug(rawSlug: string): string {
  const cleaned = rawSlug.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
  return LOCATION_SLUG_ALIASES[cleaned] ?? cleaned;
}

export function getAdvocateDefinitionById(
  advocateId: string
): AdvocateCoverageDefinition | undefined {
  return ADVOCATE_COVERAGE_DEFINITIONS.find((a) => a.advocateId === advocateId);
}

export function getAdvocateDefinitionBySlug(
  slug: string
): AdvocateCoverageDefinition | undefined {
  const normalized = slug.trim().toLowerCase();
  return ADVOCATE_COVERAGE_DEFINITIONS.find((a) => a.slug === normalized);
}

/**
 * Resolves the single authoritative advocate assigned to a district (`dhule`, `nandurbar`, `nashik`, `pune`, or `khandesh`).
 */
export function getAdvocateForDistrict(
  districtOrRegionSlug: string
): AdvocateCoverageDefinition {
  const normalized = districtOrRegionSlug.trim().toLowerCase();
  if (normalized === 'khandesh' || normalized === 'dhule' || normalized === 'nandurbar') {
    return ADVOCATE_COVERAGE_DEFINITIONS[0]; // Adv. Chandan D. Shirsath
  }
  const id =
    DISTRICT_TO_ADVOCATE_ID[normalized as MappedDistrictSlug] ?? 'adv-chandan-shirsath';
  return getAdvocateDefinitionById(id) ?? ADVOCATE_COVERAGE_DEFINITIONS[0];
}

/**
 * Resolves the authoritative advocate responsible for any mapped city/taluka/region slug.
 */
export function getAdvocateForLocation(
  locationSlug: string,
  districtSlug?: string
): AdvocateCoverageDefinition {
  const normalizedLocation = normalizeMappedLocationSlug(locationSlug);
  if (normalizedLocation === 'khandesh') {
    return ADVOCATE_COVERAGE_DEFINITIONS[0];
  }

  for (const cov of matrix.coverages) {
    const cityList = (cov as { citySlugs?: string[] }).citySlugs ?? [];
    const dist = (cov as { districtSlug: string }).districtSlug;
    if (
      (districtSlug ? dist === districtSlug : true) &&
      (cityList.includes(normalizedLocation) || dist === normalizedLocation)
    ) {
      const def = getAdvocateDefinitionById((cov as { advocateId: string }).advocateId);
      if (def) {
        return def;
      }
    }
  }

  if (districtSlug) {
    return getAdvocateForDistrict(districtSlug);
  }
  return ADVOCATE_COVERAGE_DEFINITIONS[0];
}

export interface PageAdvocateContextInput {
  locale: Locale;
  pathname?: string;
  districtSlug?: string;
  locationSlug?: string;
  practiceLocationSlug?: string;
}

export interface ResolvedPageAdvocate {
  definition: AdvocateCoverageDefinition;
  advocateId: ResponsibleAdvocateId;
  slug: string;
  name: string;
  designation: string;
  profileHref: string;
  coveredRegionLabel: string;
  practiceFocusNote: string;
}

function toResolvedPageAdvocate(
  definition: AdvocateCoverageDefinition,
  locale: Locale
): ResolvedPageAdvocate {
  return {
    definition,
    advocateId: definition.advocateId,
    slug: definition.slug,
    name: definition.name[locale],
    designation: definition.designation[locale],
    profileHref: localizedPath(locale, `advocates/${definition.slug}`),
    coveredRegionLabel: definition.coveredRegionLabels[locale],
    practiceFocusNote: definition.practiceFocusNote[locale],
  };
}

/**
 * Resolves the authoritative advocate for any page context across routes, districts, cities, and practice-location URLs.
 */
export function getAdvocateForPage(input: PageAdvocateContextInput): ResolvedPageAdvocate {
  const { locale, pathname, districtSlug, locationSlug, practiceLocationSlug } = input;

  if (locationSlug) {
    return toResolvedPageAdvocate(getAdvocateForLocation(locationSlug, districtSlug), locale);
  }

  if (districtSlug) {
    return toResolvedPageAdvocate(getAdvocateForDistrict(districtSlug), locale);
  }

  if (practiceLocationSlug) {
    const matchedPl = (
      matrix.practiceLocationPages as Array<{ slug: string; districtSlug: string }>
    ).find((p) => p.slug === practiceLocationSlug);
    if (matchedPl) {
      return toResolvedPageAdvocate(getAdvocateForDistrict(matchedPl.districtSlug), locale);
    }
  }

  if (pathname) {
    const cleanSegments = pathname
      .split('#')[0]
      .split('?')[0]
      .split('/')
      .filter(Boolean);
    const withoutLocale =
      cleanSegments[0] === 'mr' || cleanSegments[0] === 'en'
        ? cleanSegments.slice(1)
        : cleanSegments;

    if (withoutLocale[0] === 'advocates' && withoutLocale[1]) {
      const targetSlug =
        withoutLocale[1] === 'chandan-shirsath' ? 'chandan-d-shirsath' : withoutLocale[1];
      const bySlug = getAdvocateDefinitionBySlug(targetSlug);
      if (bySlug) {
        return toResolvedPageAdvocate(bySlug, locale);
      }
    }

    if (withoutLocale[0] === 'areas-served' && withoutLocale[1]) {
      if (withoutLocale[2]) {
        return toResolvedPageAdvocate(
          getAdvocateForLocation(withoutLocale[2], withoutLocale[1]),
          locale
        );
      }
      return toResolvedPageAdvocate(getAdvocateForDistrict(withoutLocale[1]), locale);
    }

    if (withoutLocale[0] === 'practice' && withoutLocale[2]) {
      return toResolvedPageAdvocate(getAdvocateForLocation(withoutLocale[2]), locale);
    }

    if (withoutLocale[0] === 'legal-resources' && withoutLocale[2]) {
      return toResolvedPageAdvocate(getAdvocateForLocation(withoutLocale[2]), locale);
    }

    if (withoutLocale.length === 1) {
      const pl = (
        matrix.practiceLocationPages as Array<{ slug: string; districtSlug: string }>
      ).find((p) => p.slug === withoutLocale[0]);
      if (pl) {
        return toResolvedPageAdvocate(getAdvocateForDistrict(pl.districtSlug), locale);
      }
    }
  }

  return toResolvedPageAdvocate(ADVOCATE_COVERAGE_DEFINITIONS[0], locale);
}

export const ALL_PRACTICE_SLUGS_LIST: readonly PracticeSlug[] = [
  'civil-law',
  'criminal-law',
  'family-law',
  'property-law',
  'legal-drafting',
  'banking-finance',
];
