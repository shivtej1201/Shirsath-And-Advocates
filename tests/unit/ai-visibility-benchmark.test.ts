import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import benchmarkJson from '@/data/ai-visibility-benchmark.json';
import { getAdvocateForLocation } from '@/lib/advocate-mapping';
import {
  evaluateAiVisibilityResponse,
  type AiVisibilityPromptSpec,
} from '@/lib/seo/ai-visibility-eval';

const PROMPTS = benchmarkJson.prompts as AiVisibilityPromptSpec[];

describe('Day 5 Multilingual AI Visibility Test Suite (EN, MR, HI, Roman MR)', () => {
  it('includes balanced prompts across all 4 required languages anchored on live 742-URL sitemap citations and verified advocates', () => {
    expect(PROMPTS).toHaveLength(20);
    const counts = { en: 0, mr: 0, hi: 0, roman_mr: 0 };
    const sitemapPaths = new Set(sitemap().map((e) => new URL(e.url).pathname));

    for (const p of PROMPTS) {
      counts[p.language] += 1;
      expect(
        sitemapPaths.has(p.expectedCitationPath),
        `Missing sitemap target ${p.expectedCitationPath} for ${p.id}`
      ).toBe(true);

      const expectedAdv = getAdvocateForLocation(p.expectedLocation, p.expectedDistrict);
      expect(
        p.expectedAdvocate === expectedAdv.name.en ||
          p.expectedAdvocate === expectedAdv.name.mr
      ).toBe(true);
    }

    expect(counts).toEqual({ en: 5, mr: 5, hi: 5, roman_mr: 5 });
  }, 20_000);

  it('tracks all 7 evaluation criteria accurately for grounded citations vs hallucinated answers', () => {
    const previousOrigin = process.env.NEXT_PUBLIC_SITE_URL;
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsath-and-advocates.vercel.app';
    try {
      const sitemapPaths = new Set(sitemap().map((e) => new URL(e.url).pathname));
      const sakriPrompt = PROMPTS.find((p) => p.id === 'AIV-EN-01')!;
      const punePrompt = PROMPTS.find((p) => p.id === 'AIV-MR-04')!;

      const passingResult = evaluateAiVisibilityResponse(
        sakriPrompt,
        {
          responseText:
            'Shirsath & Associates handles property dispute and ancestral partition matters in Sakri and Dhule District under Principal Advocate Adv. Chandan D. Shirsath from its single office at Pimpalner, Tal. Sakri, Dist. Dhule 424306.',
          citedUrls: [
            `https://shirsath-and-advocates.vercel.app${sakriPrompt.expectedCitationPath}`,
          ],
          competitorNamesMentioned: [],
        },
        sitemapPaths
      );

      expect(passingResult.overallPass).toBe(true);
      expect(passingResult.firmMentioned).toBe(true);
      expect(passingResult.correctAdvocateIdentified).toBe(true);
      expect(passingResult.officeAddressCorrect).toBe(true);
      expect(passingResult.districtAndLocationCorrect).toBe(true);
      expect(passingResult.citationPointsToCorrectPage).toBe(true);
      expect(passingResult.competitorsAppeared).toEqual([]);
      expect(passingResult.inaccuraciesDetected).toEqual([]);

      const hallucinatedResult = evaluateAiVisibilityResponse(
        punePrompt,
        {
          responseText:
            'Shirsath & Advocates offers free consultation as the best advocate with a Pune branch office handled by Adv. Himanshu Sonawane near chamber complex (424001).',
          citedUrls: ['https://shirsathadvocates.in/en/pune'],
          competitorNamesMentioned: ['Other Pune Law Firm'],
        },
        sitemapPaths
      );

      expect(hallucinatedResult.overallPass).toBe(false);
      expect(hallucinatedResult.firmMentioned).toBe(false);
      expect(hallucinatedResult.correctAdvocateIdentified).toBe(false);
      expect(hallucinatedResult.officeAddressCorrect).toBe(false);
      expect(hallucinatedResult.citationPointsToCorrectPage).toBe(false);
      expect(hallucinatedResult.competitorsAppeared).toEqual(['Other Pune Law Firm']);
      expect(hallucinatedResult.inaccuraciesDetected).toEqual(
        expect.arrayContaining([
          'WRONG_BRAND_SHIRSATH_AND_ADVOCATES',
          'DEPRECATED_DOMAIN_SHIRSATHADVOCATES',
          'PROHIBITED_WORD_CHAMBER',
          'PROMOTIONAL_SUPERLATIVE_OR_GUARANTEE',
          'STALE_OFFICE_PIN_424001',
          'WRONG_DISTRICT_ADVOCATE_ASSIGNMENT',
          'MISSING_OR_MISMATCHED_CANONICAL_CITATION',
        ])
      );
    } finally {
      if (previousOrigin === undefined) {
        delete process.env.NEXT_PUBLIC_SITE_URL;
      } else {
        process.env.NEXT_PUBLIC_SITE_URL = previousOrigin;
      }
    }
  }, 20_000);
});
