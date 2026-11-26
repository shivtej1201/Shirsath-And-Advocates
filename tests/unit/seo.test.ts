import { afterEach, describe, expect, it } from 'vitest';
import {
  buildAdvocatePersonJsonLd,
  buildBreadcrumbJsonLd,
  buildOrganizationAndLegalServiceJsonLd,
  buildPageMetadata,
  buildWebsiteJsonLd,
} from '@/lib/seo';
import sitemap from '@/app/sitemap';
import robots from '@/app/robots';

describe('SEO metadata, structured data, sitemap, and robots', () => {
  const originalSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const originalVercelEnv = process.env.VERCEL_ENV;
  const originalVercelUrl = process.env.VERCEL_URL;

  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_URL = originalSiteUrl;
    process.env.VERCEL_ENV = originalVercelEnv;
    process.env.VERCEL_URL = originalVercelUrl;
  });

  it('generates self-referencing canonical and bidirectional hreflang links', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsathadvocates.in';
    process.env.VERCEL_ENV = 'production';

    const meta = buildPageMetadata({
      locale: 'mr',
      subpath: 'advocate',
      title: 'Advocate',
      description: 'Advocate profile',
    });

    expect(meta.alternates?.canonical).toBe(
      'https://shirsathadvocates.in/mr/advocate/'
    );
    expect(meta.alternates?.languages).toEqual({
      'en-IN': 'https://shirsathadvocates.in/en/advocate/',
      'mr-IN': 'https://shirsathadvocates.in/mr/advocate/',
      'x-default': 'https://shirsathadvocates.in/en/advocate/',
    });
  });

  it('marks preview deployments as noindex in metadata and robots.txt and uses VERCEL_URL fallback', () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    process.env.VERCEL_URL = 'preview-shirsath.vercel.app';
    process.env.VERCEL_ENV = 'preview';

    const meta = buildPageMetadata({
      locale: 'en',
      title: 'Home',
      description: 'Preview home',
    });
    expect(meta.robots).toEqual({ index: false, follow: false });
    expect(meta.alternates?.canonical).toBe('https://preview-shirsath.vercel.app/en/');

    const robotsConfig = robots();
    expect(robotsConfig.rules).toEqual({ userAgent: '*', disallow: '/' });
  });

  it('emits strictly factual JSON-LD without fake ratings or awards', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsathadvocates.in';

    const website = buildWebsiteJsonLd('en');
    const orgAndService = buildOrganizationAndLegalServiceJsonLd('en');
    const person = buildAdvocatePersonJsonLd('en');
    const breadcrumbs = buildBreadcrumbJsonLd([
      { name: 'Home', path: '/en/' },
      { name: 'Advocate', path: '/en/advocate/' },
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
    expect(breadcrumbs.itemListElement).toHaveLength(2);
  });

  it('includes all EN and MR indexable routes in sitemap', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsathadvocates.in';
    const entries = sitemap();
    const urls = entries.map((entry) => entry.url);

    // 7 static routes * 2 locales + 6 practice routes * 2 locales = 26 URLs
    expect(urls).toHaveLength(26);
    expect(urls).toContain('https://shirsathadvocates.in/en/');
    expect(urls).toContain('https://shirsathadvocates.in/mr/');
    expect(urls).toContain('https://shirsathadvocates.in/en/practice/civil-law/');
    expect(urls).toContain('https://shirsathadvocates.in/mr/practice/banking-finance/');
    expect(urls).toContain('https://shirsathadvocates.in/en/declaration/');
  });
});
