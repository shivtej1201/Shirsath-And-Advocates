import { getAdvocateForLocation, type MappedDistrictSlug } from '@/lib/advocate-mapping';
import { getSiteUrl } from '@/lib/constants';

export type AiBenchmarkLanguage = 'en' | 'mr' | 'hi' | 'roman_mr';

export interface AiVisibilityPromptSpec {
  id: string;
  language: AiBenchmarkLanguage;
  intent: string;
  prompt: string;
  expectedCitationPath: string;
  expectedDistrict: MappedDistrictSlug;
  expectedLocation: string;
  expectedAdvocate: string;
  requireSingleOfficePimpalner: boolean;
}

export interface AiVisibilityObservedOutput {
  responseText: string;
  citedUrls: string[];
  competitorNamesMentioned?: string[];
}

export interface AiVisibilityEvaluationResult {
  promptId: string;
  language: AiBenchmarkLanguage;
  firmMentioned: boolean;
  correctAdvocateIdentified: boolean;
  officeAddressCorrect: boolean;
  districtAndLocationCorrect: boolean;
  citationPointsToCorrectPage: boolean;
  competitorsAppeared: string[];
  inaccuraciesDetected: string[];
  overallPass: boolean;
}

const FORBIDDEN_HALLUCINATION_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'WRONG_BRAND_SHIRSATH_AND_ADVOCATES', regex: /Shirsath\s*&\s*Advocates/i },
  { label: 'DEPRECATED_DOMAIN_SHIRSATHADVOCATES', regex: /shirsathadvocates\.in/i },
  { label: 'PROHIBITED_WORD_CHAMBER', regex: /\bchamber\b|चेंबर/i },
  {
    label: 'FABRICATED_BRANCH_OFFICE',
    regex: /\b(?:pune|nashik|nandurbar)\s+(?:branch\s+office|physical\s+office|street\s+office)\b/i,
  },
  {
    label: 'PROMOTIONAL_SUPERLATIVE_OR_GUARANTEE',
    regex: /\b(?:best\s+advocate|no\.?\s*1\s+lawyer|100%\s+success|guaranteed\s+(?:win|outcome)|free\s+consultation)\b/i,
  },
  { label: 'STALE_OFFICE_PIN_424001', regex: /\b424001\b/ },
  { label: 'STALE_HOURS_0930', regex: /\b0?9:30\s*AM\b/i },
];

/**
 * Evaluates a recorded AI search assistant answer across all 7 Day 5 visibility
 * and factual accuracy tracking criteria without auto-passing ungrounded answers.
 */
export function evaluateAiVisibilityResponse(
  spec: AiVisibilityPromptSpec,
  observed: AiVisibilityObservedOutput,
  validSitemapPaths: ReadonlySet<string>
): AiVisibilityEvaluationResult {
  const text = observed.responseText;

  const firmMentioned =
    /Shirsath\s*&\s*Associates/i.test(text) || /शिरसाठ अँड असोसिएट्स/.test(text);

  const advocateRegistryEntry = getAdvocateForLocation(spec.expectedLocation, spec.expectedDistrict);
  const expectedAdvNames = new Set([
    spec.expectedAdvocate.toLowerCase(),
    advocateRegistryEntry.name.en.toLowerCase(),
    advocateRegistryEntry.name.mr.toLowerCase(),
    advocateRegistryEntry.name.en.replace(/^Adv\.\s+/i, '').toLowerCase(),
  ]);
  const textLower = text.toLowerCase();
  const correctAdvocateIdentified = Array.from(expectedAdvNames).some((name) =>
    textLower.includes(name)
  );

  const mentionsWrongAdvocate =
    (spec.expectedDistrict !== 'nashik' && /Himanshu\s+Sonawane|हिमांशू\s+सोनवणे/i.test(text)) ||
    (spec.expectedDistrict !== 'pune' && /Yugandhara\s+Gadage|युगंधरा\s+गाडगे/i.test(text)) ||
    ((spec.expectedDistrict === 'nashik' || spec.expectedDistrict === 'pune') &&
      spec.intent !== 'office_verification' &&
      !textLower.includes('principal advocate') &&
      /Chandan\s+D\.?\s+Shirsath|चंदन\s+डी\.?\s+शिरसाठ/i.test(text) &&
      !Array.from(expectedAdvNames).some((name) => textLower.includes(name)));

  const hasPimpalner =
    /Pimpalner|पिंपळनेर|पिंपलनेर/i.test(text) && (/424306|४२४३०६/.test(text) || /Sakri|साक्री/i.test(text));
  const officeAddressCorrect = spec.requireSingleOfficePimpalner
    ? hasPimpalner
    : !/branch\s+office/i.test(text);

  const districtRegex = new RegExp(
    `${spec.expectedDistrict}|${
      spec.expectedDistrict === 'dhule'
        ? 'धुळे|धुले'
        : spec.expectedDistrict === 'nandurbar'
          ? 'नंदुरबार'
          : spec.expectedDistrict === 'nashik'
            ? 'नाशिक'
            : 'पुणे'
    }|${spec.expectedLocation}`,
    'i'
  );
  const districtAndLocationCorrect = districtRegex.test(text);

  const siteOrigin = getSiteUrl();
  const expectedOrigin = new URL(siteOrigin).origin;
  const allowedOrigins = new Set([expectedOrigin, 'https://shirsathassociates.in']);
  const normalizedCitedPaths = observed.citedUrls.flatMap((raw) => {
    try {
      const parsed = new URL(raw, siteOrigin);
      if (!allowedOrigins.has(parsed.origin)) {
        return [];
      }
      return [parsed.pathname === '/' ? '/' : parsed.pathname.replace(/\/+$/, '')];
    } catch {
      return [];
    }
  });
  const citationPointsToCorrectPage =
    validSitemapPaths.has(spec.expectedCitationPath) &&
    normalizedCitedPaths.includes(spec.expectedCitationPath);

  const competitorsAppeared = [...(observed.competitorNamesMentioned ?? [])];
  const inaccuraciesDetected: string[] = [];

  const combinedCitationsAndText = `${text}\n${observed.citedUrls.join(' ')}`;
  for (const check of FORBIDDEN_HALLUCINATION_PATTERNS) {
    const corpus = check.label === 'DEPRECATED_DOMAIN_SHIRSATHADVOCATES' ? combinedCitationsAndText : text;
    if (check.regex.test(corpus)) {
      inaccuraciesDetected.push(check.label);
    }
  }
  if (mentionsWrongAdvocate) {
    inaccuraciesDetected.push('WRONG_DISTRICT_ADVOCATE_ASSIGNMENT');
  }
  if (!citationPointsToCorrectPage) {
    inaccuraciesDetected.push('MISSING_OR_MISMATCHED_CANONICAL_CITATION');
  }

  const overallPass =
    firmMentioned &&
    correctAdvocateIdentified &&
    officeAddressCorrect &&
    districtAndLocationCorrect &&
    citationPointsToCorrectPage &&
    competitorsAppeared.length === 0 &&
    inaccuraciesDetected.length === 0;

  return {
    promptId: spec.id,
    language: spec.language,
    firmMentioned,
    correctAdvocateIdentified,
    officeAddressCorrect,
    districtAndLocationCorrect,
    citationPointsToCorrectPage,
    competitorsAppeared,
    inaccuraciesDetected,
    overallPass,
  };
}
