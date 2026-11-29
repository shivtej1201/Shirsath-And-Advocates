import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import matrix from '@/content/approval-matrix.json';
import { ALL_NON_DHULE_LOCATION_SEEDS } from '@/content/locations/service-locations';
import { buildServiceLocationEntityGraph } from '@/lib/entities/entity-jsonld';
import {
  evaluateServiceLocationIndexability,
  isServiceLocationMateriallyDifferentiated,
  isSubstantiveServiceLocationSeed,
  type LocationCoverageApproval,
} from '@/lib/indexation-validator';
import {
  getAllDistrictRecords,
  getAllServiceLocations,
  getPublishedDistricts,
  getPublishedServiceLocations,
  getServiceDistricts,
} from '@/lib/location-directory';
import { getPageInventorySummary } from '@/lib/page-inventory';
import { getPublishedTeamMembers, getPlaceholderTeamMembers } from '@/lib/advocate-directory';
import { resolveContactContext } from '@/lib/contact-directory';
import { buildPageMetadata } from '@/lib/seo';
import { DEFAULT_SEO_LINT_RULES } from '@/lib/seo-content-linter';
import type { AdvocateCoverage, MatrixAdvocateRecord } from '@/lib/advocate-directory';

describe('US-12 Citywise Indexation Activation Lifecycle & Governance', () => {
  const nashikSeed = ALL_NON_DHULE_LOCATION_SEEDS.find((s) => s.slug === 'nashik')!;
  const nashikDistrict = getAllDistrictRecords().find((d) => d.slug === 'nashik')!;
  const advocatesById = new Map(
    (matrix.advocates as MatrixAdvocateRecord[]).map((a) => [a.id, a])
  );
  const baseCoverages = matrix.coverages as AdvocateCoverage[];

  it('enforces the deterministic 6-stage lifecycle (DRAFT -> PENDING_REVIEW -> APPROVED -> PUBLISHED -> VERIFIED -> INDEXABLE)', () => {
    const draft = evaluateServiceLocationIndexability({
      seed: nashikSeed,
      peerSeeds: ALL_NON_DHULE_LOCATION_SEEDS,
      districtRecord: nashikDistrict,
      locationApproval: {
        district: 'nashik',
        location: 'nashik',
        editorialStatus: 'draft',
        verified: false,
        approvedForPublication: false,
        approvedForIndexing: false,
      },
      coverages: baseCoverages,
      advocatesById,
    });
    expect(draft.indexationState).toBe('DRAFT');
    expect(draft.isIndexable).toBe(false);
    expect(draft.httpBehavior).toBe('200_NOINDEX');

    const pendingReview = evaluateServiceLocationIndexability({
      seed: nashikSeed,
      peerSeeds: ALL_NON_DHULE_LOCATION_SEEDS,
      districtRecord: nashikDistrict,
      locationApproval: {
        district: 'nashik',
        location: 'nashik',
        editorialStatus: 'pending_review',
        verified: false,
        approvedForPublication: false,
        approvedForIndexing: false,
      },
      coverages: baseCoverages,
      advocatesById,
    });
    expect(pendingReview.indexationState).toBe('PENDING_REVIEW');
    expect(pendingReview.isIndexable).toBe(false);

    const approved = evaluateServiceLocationIndexability({
      seed: nashikSeed,
      peerSeeds: ALL_NON_DHULE_LOCATION_SEEDS,
      districtRecord: nashikDistrict,
      locationApproval: {
        district: 'nashik',
        location: 'nashik',
        editorialStatus: 'approved',
        verified: false,
        approvedForPublication: true,
        approvedForIndexing: false,
      },
      coverages: baseCoverages,
      advocatesById,
    });
    expect(approved.indexationState).toBe('APPROVED');
    expect(approved.isIndexable).toBe(false);

    const published = evaluateServiceLocationIndexability({
      seed: nashikSeed,
      peerSeeds: ALL_NON_DHULE_LOCATION_SEEDS,
      districtRecord: nashikDistrict,
      locationApproval: {
        district: 'nashik',
        location: 'nashik',
        editorialStatus: 'published',
        verified: false,
        approvedForPublication: true,
        approvedForIndexing: false,
      },
      coverages: baseCoverages,
      advocatesById,
    });
    expect(published.indexationState).toBe('PUBLISHED');
    expect(published.isIndexable).toBe(false);

    const verifiedOnly = evaluateServiceLocationIndexability({
      seed: nashikSeed,
      peerSeeds: ALL_NON_DHULE_LOCATION_SEEDS,
      districtRecord: nashikDistrict,
      locationApproval: {
        district: 'nashik',
        location: 'nashik',
        editorialStatus: 'published',
        verified: true,
        approvedForPublication: true,
        approvedForIndexing: false,
      },
      coverages: baseCoverages,
      advocatesById,
    });
    expect(verifiedOnly.indexationState).toBe('VERIFIED');
    expect(verifiedOnly.verified).toBe(true);
    expect(verifiedOnly.isIndexable).toBe(false);

    const indexable = evaluateServiceLocationIndexability({
      seed: nashikSeed,
      peerSeeds: ALL_NON_DHULE_LOCATION_SEEDS,
      districtRecord: nashikDistrict,
      locationApproval: {
        district: 'nashik',
        location: 'nashik',
        editorialStatus: 'published',
        verified: true,
        approvedForPublication: true,
        approvedForIndexing: true,
      },
      coverages: baseCoverages,
      advocatesById,
    });
    expect(indexable.indexationState).toBe('INDEXABLE');
    expect(indexable.isIndexable).toBe(true);
    expect(indexable.httpBehavior).toBe('200_INDEXABLE');
  });

  it('rejects unverified, thin, duplicate doorway, raw-English Marathi, or promotional locations even when flags are true', () => {
    const fullApproval: LocationCoverageApproval = {
      district: 'nashik',
      location: 'nashik',
      editorialStatus: 'published',
      verified: true,
      approvedForPublication: true,
      approvedForIndexing: true,
    };

    const unverifiedBypassAttempt = evaluateServiceLocationIndexability({
      seed: nashikSeed,
      peerSeeds: ALL_NON_DHULE_LOCATION_SEEDS,
      districtRecord: nashikDistrict,
      locationApproval: {
        ...fullApproval,
        verified: false,
        approvedForIndexing: true,
      },
      coverages: baseCoverages,
      advocatesById,
    });
    expect(unverifiedBypassAttempt.isIndexable).toBe(false);
    expect(unverifiedBypassAttempt.reasons).toContain('location_pending_verification');

    const thinSeed = { ...nashikSeed, descriptionEn: 'Short.', descriptionMr: 'लहान.' };
    const thinCheck = evaluateServiceLocationIndexability({
      seed: thinSeed,
      peerSeeds: ALL_NON_DHULE_LOCATION_SEEDS,
      districtRecord: nashikDistrict,
      locationApproval: fullApproval,
      coverages: baseCoverages,
      advocatesById,
    });
    expect(thinCheck.isIndexable).toBe(false);
    expect(thinCheck.reasons).toContain('thin_content');

    const rawEnglishInMarathiSeed = {
      ...nashikSeed,
      seoTitleMr: 'English Title Only Without Marathi',
    };
    const mrIntegrityCheck = evaluateServiceLocationIndexability({
      seed: rawEnglishInMarathiSeed,
      peerSeeds: ALL_NON_DHULE_LOCATION_SEEDS,
      districtRecord: nashikDistrict,
      locationApproval: fullApproval,
      coverages: baseCoverages,
      advocatesById,
    });
    expect(mrIntegrityCheck.isIndexable).toBe(false);
    expect(mrIntegrityCheck.reasons).toContain('thin_content_mr');

    const doorwayDuplicate = {
      ...ALL_NON_DHULE_LOCATION_SEEDS.find((s) => s.slug === 'malegaon')!,
      descriptionEn: nashikSeed.descriptionEn,
      districtRelationshipEn: nashikSeed.districtRelationshipEn,
      planningContextEn: nashikSeed.planningContextEn,
    };
    const dupCheck = evaluateServiceLocationIndexability({
      seed: doorwayDuplicate,
      peerSeeds: ALL_NON_DHULE_LOCATION_SEEDS,
      districtRecord: nashikDistrict,
      locationApproval: { ...fullApproval, location: 'malegaon' },
      coverages: baseCoverages,
      advocatesById,
    });
    expect(dupCheck.isIndexable).toBe(false);
    expect(dupCheck.reasons).toContain('duplicate_doorway_content');

    const promotionalSeed = {
      ...nashikSeed,
      seoDescriptionEn: 'Best and leading lawyers in Nashik with guaranteed winning results.',
    };
    const claimCheck = evaluateServiceLocationIndexability({
      seed: promotionalSeed,
      peerSeeds: ALL_NON_DHULE_LOCATION_SEEDS,
      districtRecord: nashikDistrict,
      locationApproval: fullApproval,
      coverages: baseCoverages,
      advocatesById,
    });
    expect(claimCheck.isIndexable).toBe(false);
    expect(claimCheck.reasons).toContain('prohibited_claims');
  });

  it('activates all 39 locations (78 EN/MR URLs) and 468 Service x Location + 74 Legal Resources pages cleanly with 694 sitemap URLs and strict metadata/length bounds', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsathadvocates.in';
    const locations = getAllServiceLocations();
    const publishedLocations = getPublishedServiceLocations();

    expect(locations).toHaveLength(39);
    expect(publishedLocations).toHaveLength(39);

    const sitemapEntries = sitemap();
    const sitemapPaths = sitemapEntries.map((entry) => new URL(entry.url).pathname);
    expect(sitemapPaths).toHaveLength(694);

    const enTitles = new Set<string>();
    const mrTitles = new Set<string>();
    const enDescs = new Set<string>();
    const mrDescs = new Set<string>();

    for (const seed of ALL_NON_DHULE_LOCATION_SEEDS) {
      const sub = isSubstantiveServiceLocationSeed(seed);
      expect(sub.enValid).toBe(true);
      expect(sub.mrValid).toBe(true);
      expect(isServiceLocationMateriallyDifferentiated(seed, ALL_NON_DHULE_LOCATION_SEEDS)).toBe(true);

      expect(seed.seoTitleEn.length).toBeGreaterThanOrEqual(DEFAULT_SEO_LINT_RULES.titleMinLength);
      expect(seed.seoTitleEn.length).toBeLessThanOrEqual(DEFAULT_SEO_LINT_RULES.titleMaxLength);
      expect(seed.seoTitleMr.length).toBeGreaterThanOrEqual(DEFAULT_SEO_LINT_RULES.titleMinLength);
      expect(seed.seoTitleMr.length).toBeLessThanOrEqual(DEFAULT_SEO_LINT_RULES.titleMaxLength);
      expect(seed.seoDescriptionEn.length).toBeGreaterThanOrEqual(
        DEFAULT_SEO_LINT_RULES.descriptionMinLength
      );
      expect(seed.seoDescriptionEn.length).toBeLessThanOrEqual(
        DEFAULT_SEO_LINT_RULES.descriptionMaxLength
      );
      expect(seed.seoDescriptionMr.length).toBeGreaterThanOrEqual(
        DEFAULT_SEO_LINT_RULES.descriptionMinLength
      );
      expect(seed.seoDescriptionMr.length).toBeLessThanOrEqual(
        DEFAULT_SEO_LINT_RULES.descriptionMaxLength
      );
    }

    for (const loc of publishedLocations) {
      expect(loc.isIndexable).toBe(true);
      expect(loc.indexationState).toBe('INDEXABLE');
      expect(loc.httpBehavior).toBe('200_INDEXABLE');
      expect(sitemapPaths).toContain(loc.enHref);
      expect(sitemapPaths).toContain(loc.mrHref);
      expect(loc.faqs.en.length).toBeGreaterThanOrEqual(2);
      expect(loc.faqs.mr.length).toBeGreaterThanOrEqual(2);

      enTitles.add(loc.seoTitle.en);
      mrTitles.add(loc.seoTitle.mr);
      enDescs.add(loc.seoDescription.en);
      mrDescs.add(loc.seoDescription.mr);

      const enMeta = buildPageMetadata({
        locale: 'en',
        subpath: `areas-served/${loc.districtId}/${loc.slug}`,
        title: loc.seoTitle.en,
        description: loc.seoDescription.en,
        noIndex: !loc.isIndexable,
      });
      expect(enMeta.robots).toMatchObject({ index: true, follow: true });
      expect(String(enMeta.alternates?.canonical)).toBe(
        `https://shirsathadvocates.in${loc.enHref}`
      );
      expect(enMeta.alternates?.languages?.['mr-IN']).toBe(
        `https://shirsathadvocates.in${loc.mrHref}`
      );
    }

    expect(enTitles.size).toBe(39);
    expect(mrTitles.size).toBe(39);
    expect(enDescs.size).toBe(39);
    expect(mrDescs.size).toBe(39);
  });

  it('preserves district-level independence and strictly blocks placeholder/dummy advocates from schema, sitemap, and context', () => {
    const publishedDistricts = getPublishedDistricts('en').map((d) => d.slug);
    expect(publishedDistricts).toEqual(['dhule', 'nashik', 'pune', 'nandurbar']);

    const serviceDistricts = getServiceDistricts('en');
    for (const distSlug of ['dhule', 'nashik', 'pune', 'nandurbar'] as const) {
      const dist = serviceDistricts.find((d) => d.slug === distSlug);
      expect(dist?.indexationState).toBe('INDEXABLE');
      expect(dist?.verifiedCoverage).toBe(true);
    }

    const placeholders = getPlaceholderTeamMembers('en');
    expect(placeholders).toEqual([]);
    const publishedTeam = getPublishedTeamMembers('en');
    expect(publishedTeam.map((m) => m.slug)).toEqual([
      'chandan-d-shirsath',
      'himanshu-sonawane',
      'yugandhara-gadage',
    ]);

    const sitemapSet = new Set(sitemap().map((e) => new URL(e.url).pathname));
    for (const dummy of ['john', 'sunny', 'shiva', 'modi', 'chandan-shirsath']) {
      expect(sitemapSet.has(`/advocates/${dummy}/`)).toBe(false);
      expect(sitemapSet.has(`/mr/advocates/${dummy}/`)).toBe(false);
    }

    // Even if a malicious coverage attempts to attach an unapproved placeholder record, validator ignores placeholder
    const maliciousCoverage: AdvocateCoverage[] = [
      ...baseCoverages,
      {
        advocateId: 'adv-associate-1',
        districtSlug: 'nashik',
        citySlugs: ['nashik'],
        practiceAreaSlugs: ['civil-law'],
        availabilityStatus: 'active',
        approved: true,
      },
    ];
    const evalWithPlaceholder = evaluateServiceLocationIndexability({
      seed: nashikSeed,
      peerSeeds: ALL_NON_DHULE_LOCATION_SEEDS,
      districtRecord: nashikDistrict,
      locationApproval: {
        district: 'nashik',
        location: 'nashik',
        verified: true,
        approvedForPublication: true,
        approvedForIndexing: true,
      },
      coverages: maliciousCoverage,
      advocatesById,
    });
    expect(evalWithPlaceholder.assignedAdvocateIds).not.toContain('adv-associate-1');
    expect(evalWithPlaceholder.assignedAdvocateIds).toEqual(['adv-himanshu-sonawane']);

    const nashikLoc = getAllServiceLocations().find((l) => l.slug === 'nashik')!;
    const graph = buildServiceLocationEntityGraph({
      locale: 'en',
      location: nashikLoc,
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Areas Served', path: '/areas-served/' },
        { name: 'Nashik', path: '/areas-served/nashik/' },
        { name: 'Nashik', path: '/areas-served/nashik/nashik/' },
      ],
    });
    const types = graph.map((n) => n['@type']);
    expect(types).toContain('WebPage');
    expect(types).toContain('BreadcrumbList');
    expect(types).toContain('Service');
    expect(types).toContain('AdministrativeArea');
    expect(types).toContain('LegalService');
    expect(types).toContain('Person');
    const serialized = JSON.stringify(graph);
    expect(serialized).toContain('Adv. Himanshu Sonawane');
    expect(serialized).not.toMatch(/John|Sunny|Shiva|Modi/);

    const ctx = resolveContactContext({ locale: 'en', pathname: '/areas-served/nashik/nashik/' });
    expect(ctx.advocates).toHaveLength(1);
    expect(ctx.advocates[0]?.name).toBe('Adv. Himanshu Sonawane');
    expect(ctx.districtName).toContain('Nashik');

    const summary = getPageInventorySummary();
    expect(summary.indexableLocalizedRoutes).toBe(694);
    expect(summary.noindexLocalizedRoutes).toBe(0);
    expect(summary.allLivePublicUrls).toHaveLength(694);
  });
});
