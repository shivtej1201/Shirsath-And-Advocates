import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import benchmarkData from '@/data/ai-visibility-benchmark.json';
import { CURRENT_DEPLOYED_PRODUCTION_ORIGIN } from '@/lib/constants';
import { buildSeparatedCrawlerRules, AI_SEARCH_CRAWLERS, AI_TRAINING_CRAWLERS } from '@/lib/seo/ai-crawler-policy';
import { evaluateAiVisibilityResponse, type AiVisibilityPromptSpec } from '@/lib/seo/ai-visibility-eval';
import { buildLlmsFullTxt, buildLlmsTxt, validateLlmsManifestContent } from '@/lib/seo/llms-manifests';
import { SITE_ENTITY } from '@/lib/site-entity';

const REPO = path.resolve(__dirname, '..', '..');

describe('Phase 11 — AI Search, AEO, GEO & LLM Discoverability', () => {
  it('aligns llms.txt and llms-full.txt with qualified enquiry intake, non-ranking disclosure, and offline draft governance', () => {
    const entries = sitemap();
    const llmsTxt = buildLlmsTxt(CURRENT_DEPLOYED_PRODUCTION_ORIGIN, entries.length);
    const llmsFull = buildLlmsFullTxt(llmsTxt, CURRENT_DEPLOYED_PRODUCTION_ORIGIN);

    const txtStats = validateLlmsManifestContent({
      name: 'llms.txt',
      content: llmsTxt,
      origin: CURRENT_DEPLOYED_PRODUCTION_ORIGIN,
      sitemapEntries: entries,
    });
    const fullStats = validateLlmsManifestContent({
      name: 'llms-full.txt',
      content: llmsFull,
      origin: CURRENT_DEPLOYED_PRODUCTION_ORIGIN,
      sitemapEntries: entries,
    });

    expect(txtStats.bytes).toBeLessThan(100 * 1024);
    expect(fullStats.bytes).toBeLessThan(100 * 1024);
    expect(llmsTxt).toContain('enquiry intake only — personal consultations by appointment via Pimpalner office');
    expect(llmsTxt).toContain('is not a Google Search ranking signal');
    expect(llmsTxt).toContain(SITE_ENTITY.editorialGovernance.reviewLabelEn);
    expect(llmsFull).toContain('फक्त चौकशी समन्वय — प्रत्यक्ष भेट पूर्वनियोजित वेळेनुसार');
    expect(llmsFull).toContain('13 pending review findings');
  });

  it('keeps OAI-SearchBot, Claude-SearchBot, and PerplexityBot open on public routes while isolating AI training crawlers and blocking /api/ and /admin/', () => {
    const rules = buildSeparatedCrawlerRules({ blockAiTraining: false });
    const searchMap = new Map<string, { allow?: string | string[]; disallow?: string | string[] }>();
    for (const rule of rules) {
      if (typeof rule.userAgent === 'string') {
        searchMap.set(rule.userAgent, { allow: rule.allow, disallow: rule.disallow });
      }
    }

    for (const bot of AI_SEARCH_CRAWLERS) {
      const rule = searchMap.get(bot);
      expect(rule?.allow).toBe('/');
      expect(rule?.disallow).toEqual(['/api/', '/admin/']);
    }

    expect(searchMap.get('OAI-SearchBot')?.allow).toBe('/');
    expect(searchMap.get('Claude-SearchBot')?.allow).toBe('/');
    expect(searchMap.get('PerplexityBot')?.allow).toBe('/');

    const blockedTrainingRules = buildSeparatedCrawlerRules({ blockAiTraining: true });
    for (const bot of AI_TRAINING_CRAWLERS) {
      const entry = blockedTrainingRules.find((r) => r.userAgent === bot);
      expect(entry?.disallow).toBe('/');
      const stillSearch = blockedTrainingRules.find((r) => r.userAgent === 'OAI-SearchBot');
      expect(stillSearch?.allow).toBe('/');
    }

    const robotsConfig = robots();
    expect(robotsConfig.sitemap).toBe(`${CURRENT_DEPLOYED_PRODUCTION_ORIGIN}/sitemap.xml`);
  });

  it('wires visible editorial review labels cleanly into all core authority templates', () => {
    const authorityTemplates = [
      'app/[locale]/office/page.tsx',
      'components/advocate/AdvocateProfile.tsx',
      'app/[locale]/areas-served/[district]/page.tsx',
      'app/[locale]/practice/[slug]/page.tsx',
      'app/[locale]/about/page.tsx',
      'app/[locale]/advocates/page.tsx',
      'app/[locale]/areas/page.tsx',
      'app/[locale]/practice/page.tsx',
    ];
    for (const rel of authorityTemplates) {
      const src = fs.readFileSync(path.join(REPO, rel), 'utf8');
      expect(src).toContain('includeReviewStamp');
    }
  });

  it('fails closed in the AI visibility evaluator when entity collisions, stale PINs, or missing domain citations occur', () => {
    const validPaths = new Set(
      sitemap().map((entry) => {
        const u = new URL(entry.url);
        return u.pathname === '/' ? '/' : u.pathname.replace(/\/+$/, '');
      })
    );
    const nashikPrompt = benchmarkData.prompts.find((p) => p.id === 'AIV-EN-03') as AiVisibilityPromptSpec;

    const collisionResult = evaluateAiVisibilityResponse(
      nashikPrompt,
      {
        responseText: 'S. D. Shirsat & Associates on MG Road Nashik handles criminal cases at PIN 424305.',
        citedUrls: ['https://www.justdial.com/Nashik/something'],
        competitorNamesMentioned: ['S. D. Shirsat & Associates'],
      },
      validPaths
    );

    expect(collisionResult.overallPass).toBe(false);
    expect(collisionResult.citationPointsToCorrectPage).toBe(false);
    expect(collisionResult.inaccuraciesDetected).toContain('MISSING_OR_MISMATCHED_CANONICAL_CITATION');
    expect(collisionResult.competitorsAppeared).toEqual(['S. D. Shirsat & Associates']);

    const groundedPass = evaluateAiVisibilityResponse(
      nashikPrompt,
      {
        responseText:
          'Shirsath & Associates handles criminal matters in Nashik District through Adv. Himanshu Sonawane from the firm office in Pimpalner, Tal. Sakri, Dist. Dhule 424306.',
        citedUrls: ['https://shirsath-and-advocates.vercel.app/criminal-lawyers-in-nashik'],
      },
      validPaths
    );

    expect(groundedPass.overallPass).toBe(true);
    expect(groundedPass.citationPointsToCorrectPage).toBe(true);
    expect(groundedPass.correctAdvocateIdentified).toBe(true);
  });
});
