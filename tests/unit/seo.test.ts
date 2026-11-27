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

  it('generates unprefixed root canonical for English and /mr/ canonical for Marathi with reciprocal hreflang', () => {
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
      'en-IN': 'https://shirsathadvocates.in/advocate/',
      'mr-IN': 'https://shirsathadvocates.in/mr/advocate/',
      'x-default': 'https://shirsathadvocates.in/advocate/',
    });

    const seoLocationMeta = buildPageMetadata({
      locale: 'en',
      subpath: 'criminal-lawyers-in-dhule',
      title: 'Criminal Lawyers in Dhule',
      description: 'Dhule criminal law overview',
    });
    expect(seoLocationMeta.alternates?.canonical).toBe(
      'https://shirsathadvocates.in/criminal-lawyers-in-dhule/'
    );
    expect(seoLocationMeta.alternates?.languages).toEqual({
      'en-IN': 'https://shirsathadvocates.in/criminal-lawyers-in-dhule/',
      'mr-IN': 'https://shirsathadvocates.in/mr/criminal-lawyers-in-dhule/',
      'x-default': 'https://shirsathadvocates.in/criminal-lawyers-in-dhule/',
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
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsathadvocates.in';

    const website = buildWebsiteJsonLd('en');
    const orgAndService = buildOrganizationAndLegalServiceJsonLd('en');
    const person = buildAdvocatePersonJsonLd('en');
    const breadcrumbs = buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Advocate', path: '/advocate/' },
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

  it('includes only approved+published routes in sitemap without /en/ prefixes or pending pages', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsathadvocates.in';
    const entries = sitemap();
    const urls = entries.map((entry) => entry.url);

    // 7 static*2 + 6 practice*2 + 1 areas-served*2 + 1 dhule-hub*2 + 4 dhule-seo*2 = 38 URLs
    expect(urls).toHaveLength(38);
    expect(new Set(urls).size).toBe(38);
    expect(urls.some((u) => u.includes('/en/'))).toBe(false);
    expect(urls).toContain('https://shirsathadvocates.in/');
    expect(urls).toContain('https://shirsathadvocates.in/mr/');
    expect(urls).toContain('https://shirsathadvocates.in/areas-served/');
    expect(urls).toContain('https://shirsathadvocates.in/mr/areas-served/dhule/');
    expect(urls).toContain('https://shirsathadvocates.in/criminal-lawyers-in-dhule/');
    expect(urls).toContain('https://shirsathadvocates.in/mr/property-lawyers-in-dhule/');

    // Unapproved pending districts and pages must NOT appear in sitemap
    expect(urls).not.toContain('https://shirsathadvocates.in/areas-served/pune/');
    expect(urls).not.toContain('https://shirsathadvocates.in/criminal-lawyers-in-pune/');
    expect(urls).not.toContain('https://shirsathadvocates.in/criminal-lawyers-in-nashik/');
    expect(urls).not.toContain('https://shirsathadvocates.in/criminal-lawyers-in-nandurbar/');
  });
});
