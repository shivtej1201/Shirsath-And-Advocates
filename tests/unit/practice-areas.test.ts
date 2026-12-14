import { afterEach, describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { getContent, getPracticeArea, getRelatedPracticeAreas } from '@/content';
import {
  CURRENT_DEPLOYED_PRODUCTION_ORIGIN,
  DISTRICT_MATRIX_PRACTICE_SLUGS,
  LOCALES,
  PRACTICE_SLUGS,
  SITE_CONFIG,
  getSiteUrl,
} from '@/lib/constants';
import { getSourcesForPractice } from '@/lib/content-sources';
import { validatePageEntityConsistency } from '@/lib/entities/entity-consistency';
import { buildFaqPageEntity } from '@/lib/entities/entity-jsonld';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildPracticeAreaServiceJsonLd,
  buildWebPageJsonLd,
} from '@/lib/seo';
import { buildLlmsFullTxt, buildLlmsTxt } from '@/lib/seo/llms-manifests';
import { DEFAULT_SEO_LINT_RULES, lintSiteSnapshots, type PageSeoSnapshot } from '@/lib/seo-content-linter';
import { getServiceLocationEntriesForService } from '@/lib/service-location-matrix';
import { SITE_ENTITY } from '@/lib/site-entity';
import { localizedPath } from '@/lib/utils';

const EXPECTED_CANONICAL_SLUGS = [
  'criminal-law',
  'civil-law',
  'property-law',
  'family-law',
  'high-court-matters',
  'banking-finance',
  'legal-drafting',
  'legal-consultation',
] as const;

const FORBIDDEN_PROMO_AND_UNSUPPORTED = [
  /\bbest\b/i,
  /\btop\b/i,
  /\bnumber\s+one\b/i,
  /\bno\.?\s*1\b/i,
  /\bleading\b/i,
  /\bexpert\b/i,
  /\bguaranteed\b/i,
  /\bsuccess\s+rate\b/i,
  /\bwin(?:ning)?\b/i,
  /100%/i,
  /\btrusted\b/i,
  /\baward-?winning\b/i,
  /\bfree\s+(?:legal\s+)?consultation\b/i,
  /\bcheap(?:est)?\b/i,
  /Bombay\s+High\s+Court[, ]+Mumbai/i,
  /Supreme\s+Court/i,
];

describe('8 Approved Practice Areas Integration, SEO, GEO, Schema & Compliance', () => {
  const originalSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const originalVercelEnv = process.env.VERCEL_ENV;

  afterEach(() => {
    if (originalSiteUrl === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = originalSiteUrl;
    if (originalVercelEnv === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = originalVercelEnv;
  });

  it('registers all 8 approved canonical practice slugs and preserves authoritative Maharashtra/Khandesh positioning', () => {
    expect([...PRACTICE_SLUGS]).toEqual([...EXPECTED_CANONICAL_SLUGS]);
    expect(DISTRICT_MATRIX_PRACTICE_SLUGS).toHaveLength(6);
    expect(DISTRICT_MATRIX_PRACTICE_SLUGS).not.toContain('high-court-matters');
    expect(DISTRICT_MATRIX_PRACTICE_SLUGS).not.toContain('legal-consultation');

    expect(SITE_ENTITY.practiceDomainCount).toBe(8);
    expect([...SITE_ENTITY.practiceSlugs]).toEqual([...EXPECTED_CANONICAL_SLUGS]);

    const en = getContent('en');
    const mr = getContent('mr');
    expect(en.practice.areas).toHaveLength(8);
    expect(mr.practice.areas).toHaveLength(8);

    expect(en.practice.lead).toContain('subject to the nature of the matter and applicable court jurisdiction');
    expect(en.home.practiceDescription).toContain(
      'subject to the nature of the matter and applicable court jurisdiction'
    );
    expect(mr.practice.lead).toContain('प्रकरणाचे स्वरूप व लागू न्यायालयीन अधिकारक्षेत्राच्या अधीन');

    // High Court substantive scope specifically names Bombay High Court, Bench at Aurangabad
    const highCourtEn = getPracticeArea('en', 'high-court-matters')!;
    expect(highCourtEn.title).toBe('High Court Matters');
    expect(highCourtEn.shortSummary).toBe(
      'Proceedings before the Bombay High Court, Bench at Aurangabad, including bail applications, writ petitions, Public Interest Litigations (PILs), criminal and civil appeals, revisions and other constitutional remedies.'
    );
    expect(highCourtEn.geoAnswer).toContain('Bombay High Court, Bench at Aurangabad');

    // Consultation area does not claim free consultation or manufacture 39 taluka matrix pages
    const consultEn = getPracticeArea('en', 'legal-consultation')!;
    expect(consultEn.title).toBe('Legal Consultation & Opinions');
    expect(getServiceLocationEntriesForService('en', 'high-court-matters')).toHaveLength(0);
    expect(getServiceLocationEntriesForService('en', 'legal-consultation')).toHaveLength(0);
  });

  it('validates unique EN/MR metadata, GEO Q&A, related links, sitemap parity, and factual schema across all 16 practice pages', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsathadvocates.in';
    process.env.VERCEL_ENV = 'production';

    const origin = getSiteUrl();
    const sitemapEntries = sitemap();
    const sitemapPaths = new Set(sitemapEntries.map((e) => new URL(e.url).pathname));
    expect(sitemapEntries).toHaveLength(742);

    const seenTitles = new Set<string>();
    const seenDescriptions = new Set<string>();
    const snapshots: PageSeoSnapshot[] = [];

    for (const locale of LOCALES) {
      const content = getContent(locale);
      for (const slug of PRACTICE_SLUGS) {
        const area = getPracticeArea(locale, slug)!;
        expect(area).toBeDefined();
        expect(area.seoTitle.length).toBeGreaterThanOrEqual(DEFAULT_SEO_LINT_RULES.titleMinLength);
        expect(area.seoTitle.length).toBeLessThanOrEqual(DEFAULT_SEO_LINT_RULES.titleMaxLength);
        expect(area.seoDescription.length).toBeGreaterThanOrEqual(DEFAULT_SEO_LINT_RULES.descriptionMinLength);
        expect(area.seoDescription.length).toBeLessThanOrEqual(DEFAULT_SEO_LINT_RULES.descriptionMaxLength);

        expect(seenTitles.has(area.seoTitle.toLowerCase())).toBe(false);
        expect(seenDescriptions.has(area.seoDescription.toLowerCase())).toBe(false);
        seenTitles.add(area.seoTitle.toLowerCase());
        seenDescriptions.add(area.seoDescription.toLowerCase());

        expect(area.geoQuestion.trim().length).toBeGreaterThan(10);
        expect(area.geoAnswer.trim().length).toBeGreaterThan(25);
        expect(area.natureOfWork.length).toBeGreaterThanOrEqual(3);
        expect(area.servicesProvided.length).toBeGreaterThanOrEqual(3);
        expect(area.typicalDocuments.length).toBeGreaterThanOrEqual(3);

        const related = getRelatedPracticeAreas(locale, area.relatedSlugs);
        expect(related).toHaveLength(area.relatedSlugs.length);
        for (const r of related) {
          expect(PRACTICE_SLUGS).toContain(r.slug);
          expect(r.slug).not.toBe(area.slug);
        }

        const subpath = `practice/${area.slug}`;
        const pathUrl = localizedPath(locale, subpath);
        expect(sitemapPaths.has(pathUrl), `Missing in sitemap: ${pathUrl}`).toBe(true);

        const meta = buildPageMetadata({
          locale,
          subpath,
          title: area.seoTitle,
          description: area.seoDescription,
        });
        expect(meta.alternates?.canonical).toBe(`${origin}${pathUrl}`);
        expect(meta.alternates?.languages?.['en-IN']).toBe(`${origin}${localizedPath('en', subpath)}`);
        expect(meta.alternates?.languages?.['mr-IN']).toBe(`${origin}${localizedPath('mr', subpath)}`);

        const sources = getSourcesForPractice(area.slug, locale);
        expect(sources.length).toBeGreaterThanOrEqual(2);

        const serviceNode = buildPracticeAreaServiceJsonLd({
          locale,
          subpath,
          practiceSlug: area.slug,
          serviceName: area.title,
          description: area.seoDescription,
        });
        if (area.slug === 'high-court-matters') {
          expect(JSON.stringify(serviceNode.areaServed)).toContain(
            locale === 'mr' ? 'औरंगाबाद' : 'Aurangabad'
          );
          expect(JSON.stringify(serviceNode.areaServed)).not.toContain(
            locale === 'mr' ? 'पुणे' : 'Pune'
          );
        }

        const faqNode = buildFaqPageEntity([
          { question: area.geoQuestion, answer: area.geoAnswer },
        ]);
        expect(faqNode?.['@type']).toBe('FAQPage');

        const graph = [
          buildWebPageJsonLd({
            locale,
            subpath,
            title: area.seoTitle,
            description: area.seoDescription,
            aboutId: serviceNode['@id'],
            mainEntityId: serviceNode['@id'],
            hasBreadcrumb: true,
            citations: sources.map((s) => s.url),
          }),
          serviceNode,
          ...(faqNode ? [faqNode] : []),
          buildBreadcrumbJsonLd([
            { name: content.breadcrumbs.home, path: localizedPath(locale) },
            { name: content.breadcrumbs.practice, path: localizedPath(locale, 'practice') },
            { name: area.title, path: pathUrl },
          ]),
        ];

        const issues = validatePageEntityConsistency({
          routePath: pathUrl,
          locale,
          isIndexable: true,
          expectedOrigin: origin,
          canonicalUrl: `${origin}${pathUrl}`,
          htmlLang: locale === 'mr' ? 'mr-IN' : 'en-IN',
          jsonLdNodes: graph,
        });
        expect(issues, `Entity consistency failed for ${pathUrl}`).toEqual([]);

        snapshots.push({
          path: pathUrl,
          title: area.seoTitle,
          description: area.seoDescription,
          canonical: `${origin}${pathUrl}`,
          og: {
            title: area.seoTitle,
            description: area.seoDescription,
            type: 'website',
            url: `${origin}${pathUrl}`,
            image: `${origin}${SITE_CONFIG.defaultOgImage}`,
          },
          h1Texts: [area.title],
          headingLevels: [1, 2, 2],
          jsonLdPayloads: graph,
          bodyText: [
            area.geoQuestion,
            area.geoAnswer,
            area.overview,
            ...area.natureOfWork,
            ...area.servicesProvided,
            area.proceduralContext,
          ].join(' '),
          internalLinks: [
            localizedPath(locale),
            localizedPath(locale, 'practice'),
            ...related.map((r) => localizedPath(locale, `practice/${r.slug}`)),
          ],
        });
      }
    }

    const report = lintSiteSnapshots(snapshots, {}, ['/', '/mr', '/practice', '/mr/practice']);
    expect(report.errors).toEqual([]);
    expect(report.warnings).toEqual([]);
    expect(report.passed).toBe(true);
  });

  it('maintains strict compliance across all practice areas and AI discovery manifests without doorway slugs', () => {
    const sitemapPaths = Array.from(sitemap()).map((e) => new URL(e.url).pathname);
    for (const bad of [
      '/best-criminal-lawyer-dhule',
      '/top-criminal-lawyer-dhule',
      '/criminal-lawyer-near-me',
      '/criminal-lawyer-dhule-city-best',
    ]) {
      expect(sitemapPaths).not.toContain(bad);
    }

    const baseLlms = buildLlmsTxt(CURRENT_DEPLOYED_PRODUCTION_ORIGIN);
    const fullLlms = buildLlmsFullTxt(baseLlms, CURRENT_DEPLOYED_PRODUCTION_ORIGIN);
    const corpus = [
      JSON.stringify(getContent('en').practice),
      JSON.stringify(getContent('mr').practice),
      baseLlms,
      fullLlms,
    ].join('\n');

    for (const pattern of FORBIDDEN_PROMO_AND_UNSUPPORTED) {
      expect(corpus, `Forbidden pattern matched: ${pattern}`).not.toMatch(pattern);
    }
  });
});
