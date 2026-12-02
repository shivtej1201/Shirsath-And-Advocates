import { afterEach, describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { getMasterPageInventory, getPageInventorySummary } from '@/lib/page-inventory';

describe('Indexation Governance & Sitemap 1-to-1 Parity', () => {
  const originalSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  afterEach(() => {
    if (originalSiteUrl === undefined) {
      delete process.env.NEXT_PUBLIC_SITE_URL;
    } else {
      process.env.NEXT_PUBLIC_SITE_URL = originalSiteUrl;
    }
  });

  it('matches sitemap.xml URLs 1-to-1 with ALL 742 approved indexable routes across EN and MR', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsathadvocates.in';
    const sitemapEntries = sitemap();
    const sitemapPathnames = sitemapEntries
      .map((entry) => new URL(entry.url).pathname)
      .sort();

    const summary = getPageInventorySummary();
    const expectedSorted = [...summary.expectedSitemapUrls].sort();

    expect(sitemapEntries).toHaveLength(742);
    expect(sitemapPathnames).toEqual(expectedSorted);
    expect(sitemapPathnames.every((p) => p === '/' || !p.endsWith('/'))).toBe(true);
    expect(sitemapPathnames.filter((p) => !/^\/mr(\/|$)/.test(p))).toHaveLength(371);
    expect(sitemapPathnames.filter((p) => /^\/mr(\/|$)/.test(p))).toHaveLength(371);

    expect(sitemapPathnames).toContain('/advocates/chandan-d-shirsath');
    expect(sitemapPathnames).toContain('/advocates/himanshu-sonawane');
    expect(sitemapPathnames).toContain('/advocates/yugandhara-gadage');
    expect(sitemapPathnames).toContain('/areas-served/dhule/sakri');
    expect(sitemapPathnames).not.toContain('/advocate');
    expect(sitemapPathnames).not.toContain('/mr/advocate');
    expect(sitemapPathnames).not.toContain('/advocates/chandan-shirsath');
    expect(sitemapPathnames).not.toContain('/areas-served/pune/pune-city');
    for (const dummy of ['john', 'sunny', 'shiva', 'modi']) {
      expect(sitemapPathnames).not.toContain(`/advocates/${dummy}`);
      expect(sitemapPathnames).not.toContain(`/mr/advocates/${dummy}`);
    }
    expect(sitemapPathnames.some((p) => p.startsWith('/en/'))).toBe(false);
  });

  it('keeps zero unapproved or non-indexable bilingual live pages remaining', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsathadvocates.in';
    const summary = getPageInventorySummary();
    const inventory = getMasterPageInventory();

    expect(summary.expectedNoindexUrls).toHaveLength(0);
    const pendingRows = inventory.filter(
      (row) =>
        row.exists &&
        !row.indexable &&
        row.type !== 'Legacy Redirect' &&
        row.type !== 'System / API'
    );
    expect(pendingRows).toHaveLength(0);
  });
});
