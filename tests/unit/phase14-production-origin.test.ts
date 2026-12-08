import { afterEach, describe, expect, it, vi } from 'vitest';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import { getSiteUrl } from '@/lib/constants';
import {
  buildBreadcrumbJsonLd,
  buildLegalGuideArticleJsonLd,
  buildOrganizationAndLegalServiceJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
  buildWebsiteJsonLd,
} from '@/lib/seo';
import { getAuthoritativePublishedSitemapRecords } from '@/lib/seo/sitemap-inventory';
import { PHASE9_2_BILINGUAL_DRAFTS } from '@/lib/seo/phase9-2-bilingual-expansion';
import { STAGE11_DRAFT_TOPICS } from '@/lib/seo/stage11-expansion';
import { getGscOAuthConfig } from '@/lib/seo-intelligence/providers/gsc';

const PROD_ORIGIN = 'https://shirsathassociates.in';

describe('Phase 14 — Production Origin, Sitemap Integrity & Security Header Gates', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.resetModules();
  });

  it('derives https://shirsathassociates.in cleanly across sitemap, alternates, x-default, and robots with zero localhost leakage', () => {
    process.env.NEXT_PUBLIC_SITE_URL = `${PROD_ORIGIN}/`;
    process.env.VERCEL_ENV = 'production';
    delete process.env.NEXT_PUBLIC_ALLOW_INDEXING;

    expect(getSiteUrl()).toBe(PROD_ORIGIN);

    const expectedTotal = getAuthoritativePublishedSitemapRecords().length * 2;
    const entries = sitemap();
    expect(entries).toHaveLength(expectedTotal);

    const seenUrls = new Set<string>();
    let enCount = 0;
    let mrCount = 0;

    const draftSlugs = [
      ...STAGE11_DRAFT_TOPICS.map((d) => d.slug),
      ...PHASE9_2_BILINGUAL_DRAFTS.map((d) => d.slug),
    ];

    for (const entry of entries) {
      expect(seenUrls.has(entry.url)).toBe(false);
      seenUrls.add(entry.url);

      expect(entry.url.startsWith(PROD_ORIGIN)).toBe(true);
      expect(entry.url).not.toMatch(/localhost|127\.0\.0\.1|vercel\.app/i);

      const parsed = new URL(entry.url);
      expect(parsed.origin).toBe(PROD_ORIGIN);
      expect(parsed.pathname).not.toMatch(/^\/en(\/|$)/i);
      if (parsed.pathname !== '/') {
        expect(parsed.pathname.endsWith('/')).toBe(false);
      }
      expect(parsed.pathname).not.toMatch(/^\/(admin|api)\b/);
      for (const draftSlug of draftSlugs) {
        expect(parsed.pathname).not.toContain(draftSlug);
      }

      if (parsed.pathname === '/mr' || parsed.pathname.startsWith('/mr/')) {
        mrCount += 1;
      } else {
        enCount += 1;
      }

      const langs = entry.alternates?.languages as Record<string, string> | undefined;
      expect(langs).toBeDefined();
      expect(langs?.['en-IN']?.startsWith(PROD_ORIGIN)).toBe(true);
      expect(langs?.['mr-IN']?.startsWith(PROD_ORIGIN)).toBe(true);
      expect(langs?.['x-default']).toBe(langs?.['en-IN']);
      expect(JSON.stringify(langs)).not.toMatch(/localhost|127\.0\.0\.1|vercel\.app/i);
    }

    expect(enCount).toBe(mrCount);
    expect(enCount + mrCount).toBe(expectedTotal);

    const prodRobots = robots();
    expect(prodRobots.sitemap).toBe(`${PROD_ORIGIN}/sitemap.xml`);
    expect(Array.isArray(prodRobots.rules)).toBe(true);

    process.env.VERCEL_ENV = 'preview';
    const previewRobots = robots();
    expect(previewRobots.rules).toEqual({ userAgent: '*', disallow: '/' });
    expect(previewRobots.sitemap).toBeUndefined();
  });

  it('emits production-origin canonicals, hreflang, x-default, Open Graph, JSON-LD, and GSC OAuth callback URLs without localhost', () => {
    process.env.NEXT_PUBLIC_SITE_URL = PROD_ORIGIN;
    process.env.VERCEL_ENV = 'production';
    process.env.GOOGLE_CLIENT_ID = 'test-client-id';
    process.env.GOOGLE_CLIENT_SECRET = 'test-client-secret';
    delete process.env.GOOGLE_OAUTH_REDIRECT_URI;

    const enHomeMeta = buildPageMetadata({
      locale: 'en',
      subpath: '',
      title: 'Shirsath & Associates',
      description: 'Advocates & Legal Associates',
    });
    expect(enHomeMeta.alternates?.canonical).toBe(`${PROD_ORIGIN}/`);
    expect(enHomeMeta.alternates?.languages).toEqual({
      'en-IN': `${PROD_ORIGIN}/`,
      'mr-IN': `${PROD_ORIGIN}/mr`,
      'x-default': `${PROD_ORIGIN}/`,
    });
    expect(enHomeMeta.openGraph?.url).toBe(`${PROD_ORIGIN}/`);

    const mrPracticeMeta = buildPageMetadata({
      locale: 'mr',
      subpath: 'practice/criminal-law/dhule',
      title: 'Criminal Law Dhule',
      description: 'Dhule District and Taluka criminal litigation overview.',
    });
    expect(mrPracticeMeta.alternates?.canonical).toBe(`${PROD_ORIGIN}/mr/practice/criminal-law/dhule`);
    expect(mrPracticeMeta.alternates?.languages?.['x-default']).toBe(
      `${PROD_ORIGIN}/practice/criminal-law/dhule`
    );

    const jsonLdBundle = [
      buildWebsiteJsonLd('en'),
      ...buildOrganizationAndLegalServiceJsonLd('en'),
      buildWebPageJsonLd({
        locale: 'en',
        subpath: 'practice/criminal-law/dhule',
        title: 'Criminal Law Dhule',
        description: 'Dhule overview.',
        hasBreadcrumb: true,
      }),
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Practice', path: '/practice' },
      ]),
      buildLegalGuideArticleJsonLd({
        locale: 'en',
        subpath: 'legal-resources/civil-disputes',
        topicSlug: 'civil-disputes',
        practiceSlug: 'civil-law',
        practiceTitle: 'Civil Law',
        headline: 'Civil Disputes Guide',
        description: 'Procedural guide.',
      }),
    ];

    const serialized = JSON.stringify(jsonLdBundle);
    expect(serialized).toContain(PROD_ORIGIN);
    expect(serialized).not.toMatch(/localhost|127\.0\.0\.1|vercel\.app/i);

    const gscConfig = getGscOAuthConfig();
    expect(gscConfig.redirectUri).toBe(`${PROD_ORIGIN}/api/seo/providers/gsc/callback`);
  });

  it('activates HSTS and CSP upgrade-insecure-requests in next.config.ts under HTTPS production configuration', async () => {
    vi.resetModules();
    process.env.NEXT_PUBLIC_SITE_URL = PROD_ORIGIN;
    process.env.VERCEL_ENV = 'production';
    (process.env as Record<string, string | undefined>).NODE_ENV = 'production';

    const { default: prodNextConfig } = await import('@/next.config');
    const rules = await prodNextConfig.headers?.();
    const globalRule = rules?.find((r) => r.source === '/(.*)');
    const apiRule = rules?.find((r) => r.source === '/api/:path*');

    const globalMap = new Map(
      (globalRule?.headers ?? []).map((h) => [h.key.toLowerCase(), h.value])
    );
    expect(globalMap.get('strict-transport-security')).toBe(
      'max-age=63072000; includeSubDomains; preload'
    );
    expect(globalMap.get('content-security-policy')).toContain('upgrade-insecure-requests');
    expect(globalMap.get('x-frame-options')).toBe('DENY');
    expect(globalMap.get('x-content-type-options')).toBe('nosniff');
    expect(globalMap.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
    expect(globalMap.get('permissions-policy')).toBe('camera=(), microphone=(), geolocation=()');

    const apiCacheControl = apiRule?.headers.find(
      (h) => h.key.toLowerCase() === 'cache-control'
    )?.value;
    expect(apiCacheControl).toBe('no-store, max-age=0');
  });
});
