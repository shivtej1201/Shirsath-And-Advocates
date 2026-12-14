import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { GET as getLlmsTxt } from '@/app/llms.txt/route';
import { GET as getLlmsFullTxt } from '@/app/llms-full.txt/route';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import benchmarkData from '@/data/geo-query-benchmark.json';
import { getContent } from '@/content';
import {
  getAllCoverages,
  getPublishedTeamMembers,
} from '@/lib/advocate-directory';
import { getAdvocateForDistrict, getAdvocateForPage } from '@/lib/advocate-mapping';
import { CURRENT_DEPLOYED_PRODUCTION_ORIGIN, SITE_CONFIG } from '@/lib/constants';
import { AUTHORITATIVE_SOURCES, getSourcesForDistrict, getSourcesForPractice } from '@/lib/content-sources';
import { validatePageEntityConsistency } from '@/lib/entities/entity-consistency';
import {
  buildAreasServedDistrictEntityGraph,
  buildBreadcrumbEntity,
  buildHomeEntityGraph,
  buildLegalResourcesHubEntityGraph,
  buildOrganizationEntity,
  buildServiceEntity,
  buildWebPageEntity,
} from '@/lib/entities/entity-jsonld';
import { PROHIBITED_SEO_PATTERNS } from '@/lib/indexation-validator';
import { getLegalTopicBySlug, getLegalResourcesUi } from '@/lib/legal-topics';
import { getAllDistricts, getAllServiceLocations, getDistrictBySlug } from '@/lib/location-directory';
import { OFFICE_CONFIG, getOfficeSnapshot } from '@/lib/office';
import { getIndexablePracticeLocationEntries } from '@/lib/practice-directory';
import { BILINGUAL_LEGAL_INTENT_MAP, classifyRouteIntent } from '@/lib/seo/intent-taxonomy';
import {
  buildPracticeLocationEligibilityMatrix,
  computePagePriorityScore,
} from '@/lib/seo/page-priority';
import { SOURCE_REGISTRY } from '@/lib/seo/source-registry';
import { getCoreEntityQuickFacts, SITE_ENTITY } from '@/lib/site-entity';
import { lintPageSnapshot, lintSiteSnapshots } from '@/lib/seo-content-linter';
import { validateRobotsTxt } from '@/lib/technical-seo-audit';
import { localizedPath } from '@/lib/utils';

const ROOT = process.cwd();

describe('SEO + GEO + AI-Agent Discoverability Quality Gates', () => {
  const originalEnv = {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    VERCEL_ENV: process.env.VERCEL_ENV,
  };

  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_URL = originalEnv.NEXT_PUBLIC_SITE_URL;
    process.env.VERCEL_ENV = originalEnv.VERCEL_ENV;
  });

  it('unifies office.ts, site-entity.ts, SITE_CONFIG, EN/MR content, and editorial provenance without contradictions', () => {
    const en = getContent('en');
    const mr = getContent('mr');
    const officeEn = getOfficeSnapshot('en');
    const officeMr = getOfficeSnapshot('mr');

    expect(officeEn.organizationName).toBe(SITE_ENTITY.legalNameEn);
    expect(officeMr.organizationName).toBe(SITE_ENTITY.legalNameMr);
    expect(officeEn.address).toBe(SITE_CONFIG.officeAddress);
    expect(officeMr.address).toBe(SITE_CONFIG.officeAddressMr);
    expect(en.office.addressValue).toBe(officeEn.address);
    expect(mr.office.addressValue).toBe(officeMr.address);
    expect(en.office.phoneValue).toBe(officeEn.phoneDisplay);
    expect(en.office.timingsValue).toBe(officeEn.officeHours);
    expect(mr.office.timingsValue).toBe(officeMr.officeHours);
    expect(OFFICE_CONFIG.hasStandaloneBranchOfficesOutsideMainOffice).toBe(false);

    // Ensure no unfinished review/pending strings linger in Legal Resources
    const uiEn = getLegalResourcesUi('en');
    const uiMr = getLegalResourcesUi('mr');
    expect(uiEn.statutoryReviewStatus).not.toMatch(/pending advocate sign-off/i);
    expect(uiMr.statutoryReviewStatus).not.toMatch(/परीक्षण प्रलंबित/);

    // Ensure exactly 3 published advocates and 4 districts + 39 mapped locations match SITE_ENTITY
    expect(getPublishedTeamMembers('en')).toHaveLength(SITE_ENTITY.advocateAssignments.length);
    expect(getAllDistricts('en')).toHaveLength(SITE_ENTITY.districtCount);
    expect(getAllServiceLocations()).toHaveLength(39);

    // Quick Facts remain non-empty and free of promotional claims
    for (const locale of ['en', 'mr'] as const) {
      for (const scope of ['about', 'office', 'advocates', 'areas'] as const) {
        const facts = getCoreEntityQuickFacts(locale, scope);
        expect(facts.length).toBeGreaterThanOrEqual(4);
        const text = facts.map((f) => `${f.label} ${f.value}`).join(' ');
        for (const p of PROHIBITED_SEO_PATTERNS) {
          expect(text).not.toMatch(p);
        }
      }
    }
  });

  it('publishes only verified official judicial/statutory URLs in lib/content-sources.ts', () => {
    const sources = Object.values(AUTHORITATIVE_SOURCES);
    expect(sources.length).toBeGreaterThanOrEqual(10);
    for (const src of sources) {
      expect(src.url.startsWith('https://')).toBe(true);
      expect(src.url).not.toMatch(/justdial|sulekha|lawrato|facebook|instagram|example\.com/i);
    }
    for (const dist of ['dhule', 'nandurbar', 'nashik', 'pune'] as const) {
      const distSources = getSourcesForDistrict(dist, 'en');
      expect(distSources[0]?.url).toContain(`${dist}.dcourts.gov.in`);
      expect(distSources.some((s) => s.url.includes('bombayhighcourt.nic.in'))).toBe(true);
    }
    expect(getSourcesForPractice('property-law', 'en').some((s) => s.url.includes('bhulekh.mahabhumi.gov.in'))).toBe(true);
    expect(getSourcesForPractice('civil-law', 'mr').some((s) => s.url.includes('indiacode.nic.in'))).toBe(true);
  });

  it('emits clean robots.txt allowing Googlebot, Bingbot, and AI search crawlers while keeping /api disallowed', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsathassociates.in';
    process.env.VERCEL_ENV = 'production';

    const config = robots();
    expect(Array.isArray(config.rules)).toBe(true);
    const rules = Array.isArray(config.rules) ? config.rules : [config.rules];
    const agents = rules.map((r) => r.userAgent);
    for (const bot of [
      '*',
      'Googlebot',
      'Bingbot',
      'OAI-SearchBot',
      'ChatGPT-User',
      'Claude-SearchBot',
      'Claude-User',
      'PerplexityBot',
      'Perplexity-User',
      'Applebot',
      'GPTBot',
      'Google-Extended',
      'ClaudeBot',
      'Claude-Web',
      'Applebot-Extended',
    ]) {
      expect(agents).toContain(bot);
    }
    for (const rule of rules) {
      expect(rule.allow).toBe('/');
      expect(rule.disallow).toEqual(['/api/', '/admin/']);
    }

    const bodyLines = [
      ...rules.flatMap((r) => [
        `User-agent: ${String(r.userAgent)}`,
        `Allow: ${String(r.allow)}`,
        ...(Array.isArray(r.disallow) ? r.disallow.map((d) => `Disallow: ${d}`) : []),
      ]),
      `Sitemap: ${config.sitemap}`,
    ].join('\n');

    expect(
      validateRobotsTxt(bodyLines, 'https://shirsathassociates.in/sitemap.xml', true).valid
    ).toBe(true);
  });

  it('keeps AI search/retrieval controls separate from training crawler toggles', async () => {
    const { buildSeparatedCrawlerRules, AI_SEARCH_CRAWLERS, AI_TRAINING_CRAWLERS } = await import(
      '@/lib/seo/ai-crawler-policy'
    );
    const rulesWithTrainingBlocked = buildSeparatedCrawlerRules({ blockAiTraining: true });
    const ruleMap = new Map(rulesWithTrainingBlocked.map((r) => [r.userAgent, r]));

    for (const searchBot of AI_SEARCH_CRAWLERS) {
      expect(ruleMap.get(searchBot)?.allow).toBe('/');
    }
    for (const trainingBot of AI_TRAINING_CRAWLERS) {
      expect(ruleMap.get(trainingBot)?.disallow).toBe('/');
    }
  });

  it('publishes compact, compliant /llms.txt and /llms-full.txt routes with 100% valid canonical sitemap URLs for active production host', async () => {
    process.env.NEXT_PUBLIC_SITE_URL = CURRENT_DEPLOYED_PRODUCTION_ORIGIN;
    process.env.VERCEL_ENV = 'production';
    delete process.env.NEXT_PUBLIC_ALLOW_INDEXING;

    const sitemapEntries = sitemap();
    const sitemapPathSet = new Set(sitemapEntries.map((e) => new URL(e.url).pathname));
    const allowedSpecialPaths = new Set(['/sitemap.xml', '/robots.txt', '/llms.txt', '/llms-full.txt']);

    const summaryRes = getLlmsTxt();
    const fullRes = getLlmsFullTxt();
    expect(summaryRes.status).toBe(200);
    expect(fullRes.status).toBe(200);

    const summaryBody = await summaryRes.text();
    const fullBody = await fullRes.text();
    const escapedOrigin = CURRENT_DEPLOYED_PRODUCTION_ORIGIN.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const urlPattern = new RegExp(`${escapedOrigin}[^\\s)\\]>\`]*`, 'g');

    for (const [label, content] of [
      ['/llms.txt', summaryBody],
      ['/llms-full.txt', fullBody],
    ] as const) {
      const size = Buffer.byteLength(content, 'utf8');
      expect(size).toBeGreaterThan(500);
      expect(size).toBeLessThanOrEqual(100 * 1024);

      expect(content).toContain('Shirsath & Associates');
      expect(content).toContain('Pimpalner, Tal. Sakri, Dist. Dhule 424306');
      expect(content).toContain('7887512383');
      expect(content).not.toMatch(/\bchambers?\b|चेंबर|Shirsath\s*(?:&|and)\s*Advocates?/i);
      expect(content).not.toMatch(/localhost|127\.0\.0\.1|shirsathadvocates\.in|shirsathassociates\.in/i);

      for (const p of PROHIBITED_SEO_PATTERNS) {
        expect(content).not.toMatch(p);
      }

      const urlMatches = content.match(urlPattern) ?? [];
      expect(urlMatches.length).toBeGreaterThanOrEqual(15);
      for (const urlStr of urlMatches) {
        const parsed = new URL(urlStr);
        expect(parsed.pathname).not.toMatch(/^\/en(\/|$)/i);
        if (parsed.pathname !== '/' && !/\.(txt|xml)$/i.test(parsed.pathname)) {
          expect(parsed.pathname.endsWith('/')).toBe(false);
        }
        expect(
          sitemapPathSet.has(parsed.pathname) || allowedSpecialPaths.has(parsed.pathname),
          `${label} contains unindexed/unknown URL ${urlStr}`
        ).toBe(true);
      }
    }

    expect(summaryBody.toLowerCase()).toContain('not a google search ranking signal');

    const proxySource = fs.readFileSync(path.join(ROOT, 'proxy.ts'), 'utf8');
    expect(proxySource).toMatch(/llms\\\\\.txt/);
    expect(proxySource).toMatch(/llms-full\\\\\.txt/);
  });

  it('validates zero non-Pimpalner branch claims and unique/clean metadata across core + district + location models', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsathassociates.in';
    const locations = getAllServiceLocations();
    const coverages = getAllCoverages();

    for (const loc of locations) {
      const nonOfficeBranchClaim = /we operate a branch in|standalone branch office in|local branch situated at/i;
      const serialized = JSON.stringify(loc);
      expect(serialized).not.toMatch(nonOfficeBranchClaim);

      if (loc.districtId !== 'dhule' || loc.slug !== 'sakri') {
        expect(loc.description.en).not.toMatch(/our pune office|our nashik office|our nandurbar office/i);
      }

      const expectedAdv = getAdvocateForDistrict(loc.districtId);
      const cov = coverages.find((c) => c.districtSlug === loc.districtId && c.citySlugs.includes(loc.slug));
      expect(cov?.advocateId).toBe(expectedAdv.advocateId);
    }

    // Verify all 130 EN + 130 MR benchmark queries resolve cleanly against canonical sitemap & advocate mapping
    expect(benchmarkData.queries).toHaveLength(260);
    const enQueries = benchmarkData.queries.filter((q) => q.locale === 'en');
    const mrQueries = benchmarkData.queries.filter((q) => q.locale === 'mr');
    expect(enQueries).toHaveLength(130);
    expect(mrQueries).toHaveLength(130);

    const sitemapPaths = new Set(sitemap().map((e) => new URL(e.url).pathname));
    const uniqueQueries = new Set(benchmarkData.queries.map((q) => `${q.locale}:${q.query}`));
    expect(uniqueQueries.size).toBe(260);

    for (const q of benchmarkData.queries) {
      expect(sitemapPaths.has(q.expectedPath), `${q.id} expectedPath "${q.expectedPath}" missing from sitemap`).toBe(true);
      const mapped = getAdvocateForPage({ locale: q.locale as 'en' | 'mr', pathname: q.expectedPath });
      expect(mapped.name).toBe(q.expectedAdvocate);
    }

    // Sanity check JSON-LD consistency on enriched schemas
    const orgEntity = buildOrganizationEntity('en');
    const homeGraph = buildHomeEntityGraph({
      locale: 'en',
      title: getContent('en').seo.pages.home.title,
      description: getContent('en').seo.pages.home.description,
    });
    expect(orgEntity['@id']).toBe('https://shirsathassociates.in/#organization');
    expect(
      validatePageEntityConsistency({
        routePath: '/',
        locale: 'en',
        isIndexable: true,
        expectedOrigin: 'https://shirsathassociates.in',
        canonicalUrl: 'https://shirsathassociates.in/',
        htmlLang: 'en-IN',
        jsonLdNodes: homeGraph,
      })
    ).toEqual([]);

    const webPage = buildWebPageEntity({
      locale: 'en',
      subpath: 'about',
      title: getContent('en').seo.pages.about.title,
      description: getContent('en').seo.pages.about.description,
    });
    expect(webPage.datePublished).toBe(SITE_ENTITY.editorialGovernance.lastReviewedIso);
    expect(JSON.stringify(webPage)).not.toContain('Review');
  });

  it('passes seo-content-linter deduplication on sample enriched EN/MR hubs', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsathassociates.in';
    const dhule = getDistrictBySlug('en', 'dhule')!;
    const pl = getIndexablePracticeLocationEntries('en')[0];
    const bailTopic = getLegalTopicBySlug('en', 'bail')!;
    expect(bailTopic.isIndexable).toBe(true);
    expect(pl.isIndexable).toBe(true);

    const dhuleGraph = buildAreasServedDistrictEntityGraph({
      locale: 'en',
      district: dhule,
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Areas', path: '/areas' },
        { name: dhule.name, path: dhule.hubHref },
      ],
    });
    expect(dhuleGraph.some((n) => n['@type'] === 'LegalService')).toBe(true);
    expect(buildServiceEntity({
      locale: 'en',
      subpath: 'practice/civil-law',
      practiceSlug: 'civil-law',
      serviceName: 'Civil Law',
      description: 'Factual overview of civil suits and injunctions.',
    })['@type']).toBe('Service');

    const en = getContent('en');
    const aboutSnapshot = {
      path: '/about',
      title: en.seo.pages.about.title,
      description: en.seo.pages.about.description,
      canonical: 'https://shirsathassociates.in/about',
      og: {
        title: en.seo.pages.about.title,
        description: en.seo.pages.about.description,
        type: 'website',
        url: 'https://shirsathassociates.in/about',
        image: 'https://shirsathassociates.in/images/og-default.png',
      },
      h1Texts: [en.about.title],
      headingLevels: [1, 2, 2],
      jsonLdPayloads: [
        buildWebPageEntity({
          locale: 'en',
          subpath: 'about',
          title: en.seo.pages.about.title,
          description: en.seo.pages.about.description,
        }),
        buildBreadcrumbEntity([
          { name: en.breadcrumbs.home, path: '/' },
          { name: en.breadcrumbs.about, path: '/about' },
        ]),
      ],
      bodyText: en.about.sections.flatMap((s) => s.paragraphs).join(' '),
      internalLinks: ['/', '/advocates', '/practice', localizedPath('en', 'office')],
      images: [],
    };
    const hub = lintPageSnapshot(aboutSnapshot);
    expect(hub.errors).toEqual([]);
    expect(hub.passed).toBe(true);

    const siteLint = lintSiteSnapshots([aboutSnapshot], {}, ['/', '/advocates', '/practice', '/office']);
    expect(siteLint.errors).toEqual([]);
    expect(siteLint.passed).toBe(true);
    void buildLegalResourcesHubEntityGraph;
  });

  it('validates SOURCE_REGISTRY, bilingual EN<->MR intent map, Page Priority scoring, and 344-cell Eligibility Matrix', () => {
    expect(SOURCE_REGISTRY.length).toBeGreaterThanOrEqual(11);
    for (const src of SOURCE_REGISTRY) {
      expect(src.url).toMatch(/^https:\/\//);
      expect(src.dateChecked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(src.relevantClaim.trim().length).toBeGreaterThan(20);
      expect(src.practiceDomains.length).toBeGreaterThan(0);
    }

    expect(BILINGUAL_LEGAL_INTENT_MAP.length).toBeGreaterThanOrEqual(14);
    for (const item of BILINGUAL_LEGAL_INTENT_MAP) {
      expect(item.englishQueryConcepts.length).toBeGreaterThan(0);
      expect(item.marathiQueryConcepts.length).toBeGreaterThan(0);
    }
    expect(classifyRouteIntent('legal-resources/writ-petitions')).toBe('high_court');
    expect(classifyRouteIntent('legal-resources/bail')).toBe('informational');
    expect(classifyRouteIntent('practice/civil-law/pune')).toBe('geographic_service');

    const highScore = computePagePriorityScore({
      searchIntent: 19,
      geographicRelevance: 15,
      practiceRelevance: 15,
      contentOpportunity: 14,
      authorityOpportunity: 14,
      userValue: 9,
      aiGeoValue: 9,
    });
    expect(highScore.totalScore).toBe(95);
    expect(highScore.recommendedAction).toBe('INDEX');

    const matrix = buildPracticeLocationEligibilityMatrix();
    expect(matrix).toHaveLength(344); // 8*4 District + 8*39 Location
    expect(matrix.filter((r) => r.decision === 'INDEX')).toHaveLength(250);
    expect(matrix.filter((r) => r.decision === 'MERGE')).toHaveLength(51);
    expect(matrix.filter((r) => r.decision === 'NOINDEX')).toHaveLength(43);

    const highCourtCityRows = matrix.filter(
      (r) => r.level === 'City_Taluka' && r.practiceSlug === 'high-court-matters'
    );
    expect(highCourtCityRows).toHaveLength(39);
    expect(highCourtCityRows.every((r) => r.decision === 'NOINDEX')).toBe(true);
  });
});
