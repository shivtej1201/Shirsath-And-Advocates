import { afterEach, describe, expect, it } from 'vitest';
import {
  buildAdvocatePersonJsonLd,
  buildBreadcrumbJsonLd,
  buildOrganizationAndLegalServiceJsonLd,
  buildPageMetadata,
  buildWebsiteJsonLd,
  canonical,
} from '@/lib/seo';
import sitemap from '@/app/sitemap';
import robots from '@/app/robots';

describe('SEO metadata, structured data, sitemap, and robots', () => {
  const originalSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const originalVercelEnv = process.env.VERCEL_ENV;
  const originalVercelUrl = process.env.VERCEL_URL;

  afterEach(() => {
    if (originalSiteUrl === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = originalSiteUrl;
    if (originalVercelEnv === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = originalVercelEnv;
    if (originalVercelUrl === undefined) delete process.env.VERCEL_URL;
    else process.env.VERCEL_URL = originalVercelUrl;
  });

  it('generates unprefixed root canonical for English and /mr/ canonical for Marathi with reciprocal hreflang', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsathassociates.in';
    process.env.VERCEL_ENV = 'production';

    const meta = buildPageMetadata({
      locale: 'mr',
      subpath: 'advocates',
      title: 'Advocates',
      description: 'Advocates directory',
    });

    expect(meta.alternates?.canonical).toBe(
      'https://shirsathassociates.in/mr/advocates'
    );
    expect(meta.alternates?.languages).toEqual({
      'en-IN': 'https://shirsathassociates.in/advocates',
      'mr-IN': 'https://shirsathassociates.in/mr/advocates',
      'x-default': 'https://shirsathassociates.in/advocates',
    });

    const seoLocationMeta = buildPageMetadata({
      locale: 'en',
      subpath: 'criminal-lawyers-in-dhule',
      title: 'Criminal Lawyers in Dhule',
      description: 'Dhule criminal law overview',
    });
    expect(seoLocationMeta.alternates?.canonical).toBe(
      'https://shirsathassociates.in/criminal-lawyers-in-dhule'
    );
    expect(seoLocationMeta.alternates?.languages).toEqual({
      'en-IN': 'https://shirsathassociates.in/criminal-lawyers-in-dhule',
      'mr-IN': 'https://shirsathassociates.in/mr/criminal-lawyers-in-dhule',
      'x-default': 'https://shirsathassociates.in/criminal-lawyers-in-dhule',
    });
  });

  it('marks preview deployments or draft/pending pages as noindex', () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    process.env.VERCEL_URL = 'preview-shirsath.vercel.app';
    process.env.VERCEL_ENV = 'preview';

    const meta = buildPageMetadata({
      locale: 'en',
      title: 'Home',
      description: 'Preview home',
    });
    expect(meta.robots).toEqual({ index: false, follow: false });
    expect(meta.alternates?.canonical).toBe('https://preview-shirsath.vercel.app/');

    process.env.VERCEL_ENV = 'production';
    const pendingMeta = buildPageMetadata({
      locale: 'en',
      subpath: 'criminal-lawyers-in-pune',
      title: 'Pending',
      description: 'Pending verification',
      noIndex: true,
    });
    expect(pendingMeta.robots).toEqual({ index: false, follow: false });

    process.env.VERCEL_ENV = 'preview';
    const robotsConfig = robots();
    expect(robotsConfig.rules).toEqual({ userAgent: '*', disallow: '/' });
  });

  it('emits strictly factual JSON-LD without fake ratings or awards', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsathassociates.in';

    const website = buildWebsiteJsonLd('en');
    const orgAndService = buildOrganizationAndLegalServiceJsonLd('en');
    const person = buildAdvocatePersonJsonLd('en');
    const breadcrumbs = buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Advocates', path: '/advocates/' },
      { name: 'Adv. Chandan D. Shirsath', path: '/advocates/chandan-shirsath/' },
    ]);

    const serialized = JSON.stringify([
      website,
      ...orgAndService,
      person,
      breadcrumbs,
    ]);

    expect(serialized).not.toContain('AggregateRating');
    expect(serialized).not.toContain('Review');
    expect(serialized).not.toContain('award');
    expect(person['@type']).toBe('Person');
    expect(breadcrumbs.itemListElement).toHaveLength(3);
  });

  it('includes only approved+published routes in sitemap without /en/ prefixes or dummy profiles', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsathassociates.in';
    const entries = sitemap();
    const urls = entries.map((entry) => entry.url);

    // 7 static*2 (14) + 3 advocates*2 (6) + 8 practice*2 (16) + 1 areas*2 (2)
    // + 4 districts*2 (8) + 39 citywise*2 (78) + 16 practice-district*2 (32)
    // + 234 Service x Location*2 (468) + 1 Legal Resources Hub*2 (2)
    // + 26 Legal Topics*2 (52) + 32 Topic x Location*2 (64) = 742 URLs
    expect(urls).toHaveLength(742);
    expect(new Set(urls).size).toBe(742);
    expect(urls.every((u) => new URL(u).pathname === '/' || !new URL(u).pathname.endsWith('/'))).toBe(true);
    expect(urls).toContain('https://shirsathassociates.in/legal-resources');
    expect(urls).toContain('https://shirsathassociates.in/mr/legal-resources');
    expect(urls).toContain('https://shirsathassociates.in/legal-resources/property-disputes/pune');
    expect(urls).toContain('https://shirsathassociates.in/mr/legal-resources/bail');
    expect(urls).toContain('https://shirsathassociates.in/practice/civil-law/pune');
    expect(urls).toContain('https://shirsathassociates.in/mr/practice/criminal-law/nashik');
    expect(urls).toContain('https://shirsathassociates.in/practice/family-law/sakri');
    expect(urls.some((u) => u.includes('/en/'))).toBe(false);
    expect(urls).toContain('https://shirsathassociates.in/');
    expect(urls).toContain('https://shirsathassociates.in/mr');
    expect(urls).toContain('https://shirsathassociates.in/advocates');
    expect(urls).toContain('https://shirsathassociates.in/advocates/chandan-d-shirsath');
    expect(urls).toContain('https://shirsathassociates.in/mr/advocates/chandan-d-shirsath');
    expect(urls).toContain('https://shirsathassociates.in/advocates/himanshu-sonawane');
    expect(urls).toContain('https://shirsathassociates.in/advocates/yugandhara-gadage');
    expect(urls).toContain('https://shirsathassociates.in/areas');
    expect(urls).toContain('https://shirsathassociates.in/mr/areas');
    expect(urls).not.toContain('https://shirsathassociates.in/areas-served');
    expect(urls).not.toContain('https://shirsathassociates.in/areas-served/');
    expect(urls).not.toContain('https://shirsathassociates.in/mr/areas-served');
    expect(urls).not.toContain('https://shirsathassociates.in/mr/areas-served/');
    expect(urls).toContain('https://shirsathassociates.in/mr/areas-served/dhule');
    expect(urls).toContain('https://shirsathassociates.in/areas-served/dhule/sakri');
    expect(urls).toContain('https://shirsathassociates.in/areas-served/nashik/nashik');
    expect(urls).toContain('https://shirsathassociates.in/mr/areas-served/pune/baramati');
    expect(urls).toContain('https://shirsathassociates.in/areas-served/nandurbar/shahada');
    expect(urls).toContain('https://shirsathassociates.in/criminal-lawyers-in-dhule');
    expect(urls).toContain('https://shirsathassociates.in/criminal-lawyers-in-pune');
    expect(urls).toContain('https://shirsathassociates.in/criminal-lawyers-in-nashik');
    expect(urls).toContain('https://shirsathassociates.in/criminal-lawyers-in-nandurbar');
    expect(urls).toContain('https://shirsathassociates.in/mr/property-lawyers-in-dhule');

    // Dummy advocate profiles & alias slugs must NEVER appear in sitemap
    expect(urls).not.toContain('https://shirsathassociates.in/advocates/chandan-shirsath');
    expect(urls).not.toContain('https://shirsathassociates.in/areas-served/pune/pune-city');
    expect(urls).not.toContain('https://shirsathassociates.in/advocates/john');
    expect(urls).not.toContain('https://shirsathassociates.in/advocates/sunny');
    expect(urls).not.toContain('https://shirsathassociates.in/advocates/shiva');
    expect(urls).not.toContain('https://shirsathassociates.in/advocates/modi');
  });
});

describe('US-03 WebPage and Service JSON-LD schemas', () => {
  it('buildWebPageJsonLd outputs WebPage linked to #website without /en/ prefix', async () => {
    const { buildWebPageJsonLd } = await import('@/lib/seo');
    const enWebPage = buildWebPageJsonLd({
      locale: 'en',
      subpath: 'about',
      title: 'About | Shirsath & Associates',
      description: 'Overview of Shirsath & Associates across Maharashtra districts.',
      aboutId: '#organization',
    });

    expect(enWebPage['@type']).toBe('WebPage');
    expect(enWebPage.inLanguage).toBe('en-IN');
    expect(JSON.stringify(enWebPage.isPartOf)).toContain('#website');
    expect(JSON.stringify(enWebPage.about)).toContain('#organization');
    expect(String(enWebPage.url)).not.toContain('/en/');
    expect(String(enWebPage.url)).toMatch(/\/about$/);
  });

  it('normalizes canonical URLs cleanly without trailing slashes (except root /), queries, or fragments', () => {
    expect(canonical('/', 'https://shirsathassociates.in')).toBe('https://shirsathassociates.in/');
    expect(canonical('/about/', 'https://shirsathassociates.in')).toBe(
      'https://shirsathassociates.in/about'
    );
    expect(canonical('/practice/civil-law/', 'https://shirsathassociates.in')).toBe(
      'https://shirsathassociates.in/practice/civil-law'
    );
    expect(canonical('/mr/', 'https://shirsathassociates.in')).toBe(
      'https://shirsathassociates.in/mr'
    );
    expect(canonical('/en/about/?utm_source=x#top', 'https://shirsathassociates.in')).toBe(
      'https://shirsathassociates.in/about'
    );
    expect(
      canonical('https://shirsathassociates.in/mr/areas/?ref=footer#top', 'https://shirsathassociates.in')
    ).toBe('https://shirsathassociates.in/mr/areas');
  });

  it('buildPracticeAreaServiceJsonLd outputs factual Service across verified districts without fake review schema', async () => {
    const { buildPracticeAreaServiceJsonLd } = await import('@/lib/seo');
    const mrService = buildPracticeAreaServiceJsonLd({
      locale: 'mr',
      subpath: 'practice/criminal-law',
      serviceName: 'फौजदारी कायदा',
      description: 'धुळे येथील फौजदारी कायदा कामकाज माहिती.',
    });

    expect(mrService['@type']).toBe('Service');
    expect(mrService.name).toBe('फौजदारी कायदा');
    const serialized = JSON.stringify(mrService);
    expect(serialized).toMatch(/dhule|धुळे/i);
    expect(serialized).not.toContain('AggregateRating');
    expect(serialized).not.toContain('Award');
    expect(serialized).not.toContain('Review');
  });
});
