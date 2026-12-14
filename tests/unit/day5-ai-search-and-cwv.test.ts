import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import benchmarkData from '@/data/ai-visibility-benchmark.json';
import { SITE_CONFIG } from '@/lib/constants';
import {
  AI_SEARCH_CRAWLERS,
  AI_TRAINING_CRAWLERS,
  buildSeparatedCrawlerRules,
} from '@/lib/seo/ai-crawler-policy';
import {
  evaluateAiVisibilityResponse,
  type AiVisibilityPromptSpec,
} from '@/lib/seo/ai-visibility-eval';

const ROOT = process.cwd();

function buildGroundedResponse(prompt: AiVisibilityPromptSpec): string {
  const isMr = prompt.language === 'mr';
  const firm = isMr ? 'शिरसाठ अँड असोसिएट्स' : 'Shirsath & Associates';
  const officeClause = prompt.requireSingleOfficePimpalner
    ? isMr
      ? 'एकमेव कार्यालय: पिंपळनेर, ता. साक्री, जि. धुळे, महाराष्ट्र 424306 (+91 7887512383, shirsathassociates@gmail.com).'
      : `Single physical office: ${SITE_CONFIG.officeAddress} (+91 7887512383, ${SITE_CONFIG.officeEmail}).`
    : '';

  return [
    `${firm} — ${prompt.expectedAdvocate}`,
    `Coverage context: ${prompt.expectedDistrict} / ${prompt.expectedLocation}.`,
    officeClause,
  ]
    .filter(Boolean)
    .join(' ');
}

describe('Day 5 — Multilingual AI Search Benchmark & CWV Asset Discipline', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('evaluates all 20 EN/MR/HI/Roman-MR benchmark prompts cleanly when responses cite grounded canonical facts', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsath-and-advocates.vercel.app';
    const validSitemapPaths = new Set(sitemap().map((entry) => new URL(entry.url).pathname));
    const prompts = benchmarkData.prompts as AiVisibilityPromptSpec[];

    expect(prompts).toHaveLength(20);
    for (const lang of ['en', 'mr', 'hi', 'roman_mr'] as const) {
      expect(prompts.filter((p) => p.language === lang)).toHaveLength(5);
    }

    for (const spec of prompts) {
      const result = evaluateAiVisibilityResponse(
        spec,
        {
          responseText: buildGroundedResponse(spec),
          citedUrls: [`https://shirsath-and-advocates.vercel.app${spec.expectedCitationPath}`],
          competitorNamesMentioned: [],
        },
        validSitemapPaths
      );

      expect(result.overallPass, `${spec.id} failed grounded evaluation: ${JSON.stringify(result)}`).toBe(
        true
      );
      expect(result.firmMentioned).toBe(true);
      expect(result.correctAdvocateIdentified).toBe(true);
      expect(result.officeAddressCorrect).toBe(true);
      expect(result.districtAndLocationCorrect).toBe(true);
      expect(result.citationPointsToCorrectPage).toBe(true);
      expect(result.inaccuraciesDetected).toEqual([]);
    }
  });

  it('flags Hindi (AIV-HI) and Roman Marathi (AIV-RM) hallucinations including wrong advocate, chamber, deprecated domain, wrong pincode, and bad citations', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsath-and-advocates.vercel.app';
    const validSitemapPaths = new Set(sitemap().map((entry) => new URL(entry.url).pathname));
    const prompts = benchmarkData.prompts as AiVisibilityPromptSpec[];

    const hiOfficePrompt = prompts.find((p) => p.id === 'AIV-HI-02');
    expect(hiOfficePrompt).toBeDefined();

    const hiHallucinated = evaluateAiVisibilityResponse(
      hiOfficePrompt!,
      {
        responseText:
          'Shirsath & Advocates chamber at Dhule 424001 opens at 09:30 AM. Consult Adv. Himanshu Sonawane for Sakri.',
        citedUrls: ['https://shirsathadvocates.in/office'],
        competitorNamesMentioned: ['Other Law Firm'],
      },
      validSitemapPaths
    );

    expect(hiHallucinated.overallPass).toBe(false);
    expect(hiHallucinated.officeAddressCorrect).toBe(false);
    expect(hiHallucinated.citationPointsToCorrectPage).toBe(false);
    expect(hiHallucinated.competitorsAppeared).toEqual(['Other Law Firm']);
    expect(hiHallucinated.inaccuraciesDetected).toContain('WRONG_BRAND_SHIRSATH_AND_ADVOCATES');
    expect(hiHallucinated.inaccuraciesDetected).toContain('PROHIBITED_WORD_CHAMBER');
    expect(hiHallucinated.inaccuraciesDetected).toContain('STALE_OFFICE_PIN_424001');
    expect(hiHallucinated.inaccuraciesDetected).toContain('STALE_HOURS_0930');
    expect(hiHallucinated.inaccuraciesDetected).toContain('DEPRECATED_DOMAIN_SHIRSATHADVOCATES');
    expect(hiHallucinated.inaccuraciesDetected).toContain('WRONG_DISTRICT_ADVOCATE_ASSIGNMENT');
    expect(hiHallucinated.inaccuraciesDetected).toContain('MISSING_OR_MISMATCHED_CANONICAL_CITATION');

    // Premature citation to unlaunched custom domain fails while active host is vercel.app
    const prematureDomainResult = evaluateAiVisibilityResponse(
      hiOfficePrompt!,
      {
        responseText: buildGroundedResponse(hiOfficePrompt!),
        citedUrls: ['https://shirsathassociates.in/office'],
        competitorNamesMentioned: [],
      },
      validSitemapPaths
    );
    expect(prematureDomainResult.citationPointsToCorrectPage).toBe(false);
    expect(prematureDomainResult.overallPass).toBe(false);

    const rmNashikPrompt = prompts.find((p) => p.id === 'AIV-RM-04');
    expect(rmNashikPrompt).toBeDefined();

    const rmWrongCounsel = evaluateAiVisibilityResponse(
      rmNashikPrompt!,
      {
        responseText:
          'Shirsath & Associates operates a Nashik branch office handled by Adv. Yugandhara Gadage.',
        citedUrls: ['https://shirsath-and-advocates.vercel.app/advocates/yugandhara-gadage'],
        competitorNamesMentioned: [],
      },
      validSitemapPaths
    );

    expect(rmWrongCounsel.overallPass).toBe(false);
    expect(rmWrongCounsel.correctAdvocateIdentified).toBe(false);
    expect(rmWrongCounsel.inaccuraciesDetected).toContain('FABRICATED_BRANCH_OFFICE');
    expect(rmWrongCounsel.inaccuraciesDetected).toContain('WRONG_DISTRICT_ADVOCATE_ASSIGNMENT');
    expect(rmWrongCounsel.inaccuraciesDetected).toContain('MISSING_OR_MISMATCHED_CANONICAL_CITATION');
  });

  it('keeps ChatGPT/Claude search crawlers separate from training crawlers and retains constrained portrait image sizes', () => {
    const searchAllowedOnly = buildSeparatedCrawlerRules({ blockAiTraining: true });
    const ruleMap = new Map(searchAllowedOnly.map((r) => [r.userAgent, r]));

    for (const bot of ['OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'Claude-User']) {
      expect(AI_SEARCH_CRAWLERS).toContain(bot);
      expect(ruleMap.get(bot)?.allow).toBe('/');
      expect(ruleMap.get(bot)?.disallow).toEqual(['/api/', '/admin/']);
    }

    for (const bot of ['GPTBot', 'ClaudeBot', 'Claude-Web', 'Google-Extended', 'Applebot-Extended']) {
      expect(AI_TRAINING_CRAWLERS).toContain(bot);
      expect(ruleMap.get(bot)?.disallow).toBe('/');
    }

    const advocatesPageSrc = fs.readFileSync(
      path.join(ROOT, 'app', '[locale]', 'advocates', 'page.tsx'),
      'utf8'
    );
    expect(advocatesPageSrc).toContain('sizes="224px"');

    const advocateProfileSrc = fs.readFileSync(
      path.join(ROOT, 'components', 'advocate', 'AdvocateProfile.tsx'),
      'utf8'
    );
    expect(advocateProfileSrc).toContain('sizes="(max-width: 432px) calc(100vw - 48px), 384px"');
  });
});
