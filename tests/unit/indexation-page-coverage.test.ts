import { afterEach, describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { getMasterPageInventory, getPageInventorySummary } from '@/lib/page-inventory';

describe('US-10A & US-11 Indexation Governance & Sitemap 1-to-1 Parity', () => {
  const originalSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_URL = originalSiteUrl;
  });

  it('matches sitemap.xml URLs 1-to-1 with ONLY approved indexable routes (40 total)', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsathadvocates.in';
    const sitemapEntries = sitemap();
    const sitemapPathnames = sitemapEntries
      .map((entry) => new URL(entry.url).pathname)
      .sort();

    const summary = getPageInventorySummary();
    const expectedSorted = [...summary.expectedSitemapUrls].sort();

    expect(sitemapEntries).toHaveLength(40);
    expect(sitemapPathnames).toEqual(expectedSorted);
    expect(sitemapPathnames.filter((p) => !p.startsWith('/mr/'))).toHaveLength(20);
    expect(sitemapPathnames.filter((p) => p.startsWith('/mr/'))).toHaveLength(20);

    expect(sitemapPathnames).not.toContain('/advocate/');
    expect(sitemapPathnames).not.toContain('/mr/advocate/');
    for (const dummy of ['john', 'sunny', 'shiva', 'modi']) {
      expect(sitemapPathnames).not.toContain(`/advocates/${dummy}/`);
      expect(sitemapPathnames).not.toContain(`/mr/advocates/${dummy}/`);
    }
    expect(sitemapPathnames.some((p) => p.startsWith('/en/'))).toBe(false);
  });

  it('keeps all 108 pending noindex routes (including 70 citywise locations and 8 dummy advocates) strictly out of sitemap', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsathadvocates.in';
    const sitemapPathnames = new Set(sitemap().map((entry) => new URL(entry.url).pathname));
    const summary = getPageInventorySummary();
    const inventory = getMasterPageInventory();

    expect(summary.expectedNoindexUrls).toHaveLength(108);
    for (const noindexUrl of summary.expectedNoindexUrls) {
      expect(sitemapPathnames.has(noindexUrl)).toBe(false);
    }

    const pendingRows = inventory.filter(
      (row) => row.exists && !row.indexable && row.type !== 'Legacy Redirect' && row.type !== 'System / API'
    );
    expect(pendingRows).toHaveLength(54);
    for (const row of pendingRows) {
      expect(row.inSitemap).toBe(false);
      expect(row.httpStatusExpected).toBe(200);
      expect(sitemapPathnames.has(row.enRoute)).toBe(false);
      expect(sitemapPathnames.has(row.mrRoute)).toBe(false);
    }
  });
});
