import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import matrix from '@/content/approval-matrix.json';
import { generateStaticParams as generateAdvocateParams } from '@/app/[locale]/advocates/[slug]/page';
import { generateStaticParams as generateDistrictParams } from '@/app/[locale]/areas-served/[district]/page';
import { generateStaticParams as generateLocationParams } from '@/app/[locale]/areas-served/[district]/[location]/page';
import { generateStaticParams as generateTopicParams } from '@/app/[locale]/legal-resources/[topic]/page';
import { generateStaticParams as generateTopicLocationParams } from '@/app/[locale]/legal-resources/[topic]/[location]/page';
import { generateStaticParams as generatePracticeParams } from '@/app/[locale]/practice/[slug]/page';
import { generateStaticParams as generateServiceLocationParams } from '@/app/[locale]/practice/[slug]/[location]/page';
import { generateStaticParams as generatePracticeDistrictParams } from '@/app/[locale]/[seoSlug]/page';
import {
  CURRENT_DEPLOYED_PRODUCTION_ORIGIN,
  LOCALES,
  PRACTICE_SLUGS,
  getSiteUrl,
  type Locale,
} from '@/lib/constants';
import {
  getAllLegalTopics,
  getAllTopicLocationEntries,
  getWithheldTopicCandidates,
} from '@/lib/legal-topics';
import { getAllDistricts, getAllServiceLocations } from '@/lib/location-directory';
import { getPracticeLocationEntry } from '@/lib/practice-directory';
import { getAllServiceLocationMatrixEntries } from '@/lib/service-location-matrix';
import { PHASE9_2_BILINGUAL_DRAFTS } from '@/lib/seo/phase9-2-bilingual-expansion';
import {
  reconcileAppRoutesWithSitemap,
} from '@/lib/seo/app-route-discovery';
import {
  SITEMAP_PROTOCOL_URL_LIMIT,
  buildAuthoritativeSitemapEntries,
  buildCompleteUrlReconciliationInventory,
  getAuthoritativePublishedSitemapRecords,
} from '@/lib/seo/sitemap-inventory';
import { STAGE11_DRAFT_TOPICS } from '@/lib/seo/stage11-expansion';
import { localizedPath } from '@/lib/utils';

describe('Phase 13 Dynamic Sitemap Completeness, App Router Parity & Regression Guard', () => {
  it('derives expected eligible routes dynamically from App Router pages, generateStaticParams, and approved registries with 0 missing URLs', () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);
    const sitemapPathSet = new Set(urls.map((u) => new URL(u).pathname));

    // 4. No duplicate URLs & within sitemap protocol limits
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls.length).toBeGreaterThan(0);
    expect(urls.length).toBeLessThanOrEqual(SITEMAP_PROTOCOL_URL_LIMIT);

    // 1. Independent App Router discovery + every generateStaticParams() route matches sitemap 1:1
    const appRecon = reconcileAppRoutesWithSitemap(entries);
    expect(appRecon.unhandledDynamicTemplates).toEqual([]);
    expect(appRecon.eligibleMissingFromSitemap).toEqual([]);
    expect(appRecon.sitemapPathsWithoutEligibleRoute).toEqual([]);
    expect(sitemapPathSet.size).toBe(appRecon.eligiblePathsSet.size);

    const dynamicGeneratedPaths = new Set<string>();
    for (const subpath of appRecon.structure.staticLocaleSubpaths) {
      for (const locale of LOCALES) {
        dynamicGeneratedPaths.add(localizedPath(locale, subpath));
      }
    }
    for (const p of generateAdvocateParams()) {
      dynamicGeneratedPaths.add(localizedPath(p.locale as Locale, `advocates/${p.slug}`));
    }
    for (const p of generatePracticeParams()) {
      dynamicGeneratedPaths.add(localizedPath(p.locale as Locale, `practice/${p.slug}`));
    }

    const districtIndexable = new Map(getAllDistricts('en').map((d) => [d.slug, d.isIndexable]));
    for (const p of generateDistrictParams()) {
      if (districtIndexable.get(p.district)) {
        dynamicGeneratedPaths.add(localizedPath(p.locale as Locale, `areas-served/${p.district}`));
      }
    }

    const locIndexable = new Map(
      getAllServiceLocations().map((l) => [`${l.districtId}:${l.slug}`, l.isIndexable && l.verified && l.approvedForPublication && l.approvedForIndexing])
    );
    for (const p of generateLocationParams()) {
      if (locIndexable.get(`${p.district}:${p.location}`)) {
        dynamicGeneratedPaths.add(
          localizedPath(p.locale as Locale, `areas-served/${p.district}/${p.location}`)
        );
      }
    }

    const slIndexable = new Set(
      getAllServiceLocationMatrixEntries('en')
        .filter((e) => !e.excluded && e.isIndexable && e.indexationState === 'INDEXABLE')
        .map((e) => `${e.serviceSlug}:${e.locationSlug}`)
    );
    for (const p of generateServiceLocationParams()) {
      if (slIndexable.has(`${p.slug}:${p.location}`)) {
        dynamicGeneratedPaths.add(localizedPath(p.locale as Locale, `practice/${p.slug}/${p.location}`));
      }
    }

    const topicIndexable = new Set(
      getAllLegalTopics('en')
        .filter((t) => t.isIndexable)
        .map((t) => t.slug)
    );
    for (const p of generateTopicParams()) {
      if (topicIndexable.has(p.topic)) {
        dynamicGeneratedPaths.add(localizedPath(p.locale as Locale, `legal-resources/${p.topic}`));
      }
    }

    const tlIndexable = new Set(
      getAllTopicLocationEntries('en')
        .filter((tl) => tl.isIndexable)
        .map((tl) => `${tl.topicSlug}:${tl.locationSlug}`)
    );
    for (const p of generateTopicLocationParams()) {
      if (tlIndexable.has(`${p.topic}:${p.location}`)) {
        dynamicGeneratedPaths.add(
          localizedPath(p.locale as Locale, `legal-resources/${p.topic}/${p.location}`)
        );
      }
    }

    for (const p of generatePracticeDistrictParams()) {
      const pd = getPracticeLocationEntry('en', p.seoSlug);
      if (pd?.isIndexable) {
        dynamicGeneratedPaths.add(localizedPath(p.locale as Locale, p.seoSlug));
      }
    }

    expect(Array.from(dynamicGeneratedPaths).sort()).toEqual(Array.from(sitemapPathSet).sort());

    // Independent approval-matrix check (every approved advocate, district, location, matrix practice, practice-district)
    const approvedAdvocates = matrix.advocates.filter((a) => a.approved && a.editorialStatus === 'published' && a.slug);
    const approvedDistricts = matrix.districts.filter((d) => d.approved && d.editorialStatus === 'published');
    const approvedLocations = matrix.locationCoverageApprovals.filter(
      (l) => l.verified && l.approvedForPublication && l.approvedForIndexing
    );
    const approvedMatrixServices = matrix.serviceLocationGovernance.serviceApprovals.filter(
      (s) => s.verified && s.approvedForPublication && s.approvedForIndexing && s.editorialStatus === 'published'
    );
    const approvedPracticeDistrict = matrix.practiceLocationPages.filter(
      (p) => p.approved && p.editorialStatus === 'published'
    );

    for (const locale of LOCALES) {
      for (const adv of approvedAdvocates) {
        expect(sitemapPathSet.has(localizedPath(locale, `advocates/${adv.slug}`))).toBe(true);
      }
      for (const pSlug of PRACTICE_SLUGS) {
        expect(sitemapPathSet.has(localizedPath(locale, `practice/${pSlug}`))).toBe(true);
      }
      for (const dist of approvedDistricts) {
        expect(sitemapPathSet.has(localizedPath(locale, `areas-served/${dist.slug}`))).toBe(true);
      }
      for (const loc of approvedLocations) {
        expect(sitemapPathSet.has(localizedPath(locale, `areas-served/${loc.district}/${loc.location}`))).toBe(true);
        for (const svc of approvedMatrixServices) {
          expect(sitemapPathSet.has(localizedPath(locale, `practice/${svc.service}/${loc.location}`))).toBe(true);
        }
      }
      for (const pd of approvedPracticeDistrict) {
        expect(sitemapPathSet.has(localizedPath(locale, pd.slug))).toBe(true);
      }
    }
  });

  it('excludes all admin, API, error, redirect, draft, unapproved sub-location, and withheld routes', () => {
    const entries = sitemap();
    const recon = buildCompleteUrlReconciliationInventory({ currentSitemapEntries: entries });
    const appRecon = reconcileAppRoutesWithSitemap(entries);
    const paths = new Set(entries.map((e) => new URL(e.url).pathname));

    expect(recon.missingFromSitemap).toEqual([]);
    expect(recon.summary.totalMissingFromSitemap).toBe(0);
    expect(recon.summary.totalPublicEligibleUrls).toBe(entries.length);
    expect(recon.summary.totalEnEligible).toBe(recon.summary.totalMrEligible);

    // Every excluded route (admin, api, redirects, drafts, unapproved locations, withheld topics, error handlers) is absent
    for (const excl of recon.excludedUrls) {
      expect(paths.has(excl.routePath)).toBe(false);
    }
    for (const adminPath of appRecon.structure.adminRoutes) {
      expect(paths.has(adminPath)).toBe(false);
    }
    for (const apiPath of appRecon.structure.apiRoutes) {
      expect(paths.has(apiPath)).toBe(false);
    }
    for (const withheld of getWithheldTopicCandidates()) {
      expect(paths.has(`/legal-resources/${withheld.slug}`)).toBe(false);
      expect(paths.has(`/mr/legal-resources/${withheld.slug}`)).toBe(false);
    }
    for (const draft of [...STAGE11_DRAFT_TOPICS, ...PHASE9_2_BILINGUAL_DRAFTS]) {
      expect(draft.indexable).toBe(false);
      expect(draft.inSitemap).toBe(false);
      expect(paths.has(draft.en.urlPath)).toBe(false);
      expect(paths.has(draft.mr.urlPath)).toBe(false);
    }
    for (const legacyRedirect of [
      '/en',
      '/en/about',
      '/advocate',
      '/mr/advocate',
      '/advocates/chandan-shirsath',
      '/areas-served',
      '/mr/areas-served',
      '/areas-served/pune/pune-city',
    ]) {
      expect(paths.has(legacyRedirect)).toBe(false);
    }
  });

  it('enforces self-canonicals, trailing-slash rules, reciprocal EN/MR alternates, internal links, and deterministic lastModified', () => {
    const baseUrl = getSiteUrl();
    const run1 = sitemap();
    const run2 = sitemap();

    expect(run1.map((e) => String(e.lastModified))).toEqual(run2.map((e) => String(e.lastModified)));

    const recon = buildCompleteUrlReconciliationInventory({ currentSitemapEntries: run1, baseUrl });
    expect(recon.eligibleUrls.every((r) => r.internalLinkDiscoverable)).toBe(true);
    expect(recon.localeCoverage.every((lc) => lc.pairedCorrectly)).toBe(true);

    const expectedOrigin = new URL(baseUrl).origin;
    const sitemapUrlSet = new Set(run1.map((e) => e.url));
    for (const entry of run1) {
      const parsed = new URL(entry.url);
      expect(parsed.origin).toBe(expectedOrigin);
      if (parsed.pathname !== '/') {
        expect(parsed.pathname.endsWith('/')).toBe(false);
      }
      expect(parsed.pathname.startsWith('/en')).toBe(false);
      expect(
        parsed.origin === CURRENT_DEPLOYED_PRODUCTION_ORIGIN ||
          !parsed.hostname.endsWith('.vercel.app'),
      ).toBe(true);
      expect(entry.url).not.toContain('shirsathadvocates.in');

      const langs = entry.alternates?.languages as Record<string, string>;
      expect(langs['en-IN']).toBeTruthy();
      expect(langs['mr-IN']).toBeTruthy();
      expect(langs['x-default']).toBe(langs['en-IN']);
      expect(sitemapUrlSet.has(langs['en-IN'])).toBe(true);
      expect(sitemapUrlSet.has(langs['mr-IN'])).toBe(true);
    }
  });

  it('dynamically admits newly approved bilingual topics into sitemap without hardcoded baseline assumptions', () => {
    const baseEntries = sitemap();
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
