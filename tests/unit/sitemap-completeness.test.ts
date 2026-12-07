import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { getSiteUrl } from '@/lib/constants';
import { getWithheldTopicCandidates } from '@/lib/legal-topics';
import { STAGE11_DRAFT_TOPICS } from '@/lib/seo/stage11-expansion';
import {
  buildAuthoritativeSitemapEntries,
  buildCompleteUrlReconciliationInventory,
  getAuthoritativePublishedSitemapRecords,
} from '@/lib/seo/sitemap-inventory';

describe('Phase 9.1 Sitemap Completeness, Determinism & Regression Guard', () => {
  it('includes 100% of eligible published EN/MR pages with zero missing, duplicate, or invalid URLs', () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);
    const paths = urls.map((u) => new URL(u).pathname);

    // 5. No duplicate URLs
    expect(new Set(urls).size).toBe(urls.length);

    const recon = buildCompleteUrlReconciliationInventory({ currentSitemapEntries: entries });

    // 1. Every eligible published page is in sitemap (fails immediately if any eligible URL is omitted)
    expect(recon.missingFromSitemap).toEqual([]);
    expect(recon.summary.totalMissingFromSitemap).toBe(0);
    expect(recon.summary.totalPublicEligibleUrls).toBe(entries.length);
    expect(recon.summary.totalEnEligible).toBe(recon.summary.totalMrEligible);

    // 2 & 6. Every URL in sitemap corresponds strictly to an eligible HTTP 200 route (no excluded/redirect/404)
    const eligiblePathSet = new Set(recon.eligibleUrls.map((r) => r.routePath));
    for (const p of paths) {
      expect(eligiblePathSet.has(p)).toBe(true);
    }
    for (const excl of recon.excludedUrls) {
      expect(new Set(paths).has(excl.routePath)).toBe(false);
    }

    // Withheld topics must never appear
    for (const withheld of getWithheldTopicCandidates()) {
      expect(paths).not.toContain(`/legal-resources/${withheld.slug}`);
      expect(paths).not.toContain(`/mr/legal-resources/${withheld.slug}`);
    }
  });

  it('enforces self-canonicals, trailing-slash rules, reciprocal EN/MR alternates, internal links, and deterministic lastModified', () => {
    const baseUrl = getSiteUrl();
    const run1 = sitemap();
    const run2 = sitemap();

    // Deterministic timestamps (never fabricated runtime new Date())
    expect(run1.map((e) => String(e.lastModified))).toEqual(run2.map((e) => String(e.lastModified)));

    const recon = buildCompleteUrlReconciliationInventory({ currentSitemapEntries: run1, baseUrl });
    expect(recon.eligibleUrls.every((r) => r.internalLinkDiscoverable)).toBe(true);
    expect(recon.localeCoverage.every((lc) => lc.pairedCorrectly)).toBe(true);

    for (const entry of run1) {
      const parsed = new URL(entry.url);
      if (parsed.pathname !== '/') {
        expect(parsed.pathname.endsWith('/')).toBe(false);
      }
      expect(entry.url).not.toContain('vercel.app');
      const langs = entry.alternates?.languages as Record<string, string>;
      expect(langs['en-IN']).toBeTruthy();
      expect(langs['mr-IN']).toBeTruthy();
      expect(langs['x-default']).toBe(langs['en-IN']);
    }
  });

  it('keeps unapproved drafts excluded until authorized and automatically includes newly approved published pages', () => {
    const baseEntries = sitemap();
    const baseUrls = new Set(baseEntries.map((e) => new URL(e.url).pathname));

    // Drafts strictly remain excluded
    for (const draft of STAGE11_DRAFT_TOPICS) {
      expect(draft.indexable).toBe(false);
      expect(draft.inSitemap).toBe(false);
      expect(baseUrls.has(draft.en.urlPath)).toBe(false);
      expect(baseUrls.has(draft.mr.urlPath)).toBe(false);
    }

    // Approved & published topic automatically enters sitemap cleanly (EN + MR)
    const approvedClone = {
      ...STAGE11_DRAFT_TOPICS[0],
      publicationState: 'PUBLISHED',
      indexable: true,
      approvedForIndexing: true,
      inSitemap: true,
    } as unknown as (typeof STAGE11_DRAFT_TOPICS)[number];

    const expanded = buildAuthoritativeSitemapEntries({
      extraApprovedTopics: [approvedClone],
    });
    const expandedPaths = new Set(expanded.map((e) => new URL(e.url).pathname));

    expect(expanded.length).toBe(baseEntries.length + 2);
    expect(expandedPaths.has(STAGE11_DRAFT_TOPICS[0].en.urlPath)).toBe(true);
    expect(expandedPaths.has(STAGE11_DRAFT_TOPICS[0].mr.urlPath)).toBe(true);
    expect(getAuthoritativePublishedSitemapRecords().length * 2).toBe(baseEntries.length);
  });
});
