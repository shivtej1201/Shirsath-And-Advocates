import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import matrix from '@/content/approval-matrix.json';
import { ALL_NON_DHULE_LOCATION_SEEDS } from '@/content/locations/service-locations';
import { resolveContactContext } from '@/lib/contact-directory';
import { buildServiceLocationEntityGraph } from '@/lib/entities/entity-jsonld';
import {
  PROHIBITED_SEO_PATTERNS,
  evaluateServiceLocationIndexability,
} from '@/lib/indexation-validator';
import {
  getAllDistrictRecords,
  getAllPlannedLocationParams,
  getAllServiceLocations,
  getPublishedServiceLocations,
  getServiceLocationsByDistrict,
  getTotalPlannedLocationsCount,
} from '@/lib/location-directory';
import type { AdvocateCoverage, MatrixAdvocateRecord } from '@/lib/advocate-directory';

describe('Complete City/Taluka-Wise Location Architecture Governance', () => {
  it('defines all 39 locations across Dhule (4), Nashik (15), Pune (14), and Nandurbar (6)', () => {
    const locations = getAllServiceLocations();
    expect(locations).toHaveLength(39);
    expect(getAllPlannedLocationParams()).toHaveLength(39);
    expect(getTotalPlannedLocationsCount()).toBe(39);

    expect(getServiceLocationsByDistrict('dhule')).toHaveLength(4);
    expect(getServiceLocationsByDistrict('nashik')).toHaveLength(15);
    expect(getServiceLocationsByDistrict('pune')).toHaveLength(14);
    expect(getServiceLocationsByDistrict('nandurbar')).toHaveLength(6);

    expect(getServiceLocationsByDistrict('dhule').map((l) => l.name)).toEqual([
      'Dhule',
      'Sakri',
      'Shirpur',
      'Shindkheda',
    ]);

    const nashikNames = getServiceLocationsByDistrict('nashik').map((l) => l.name);
    expect(nashikNames).toEqual([
      'Nashik',
      'Malegaon',
      'Sinnar',
      'Niphad',
      'Yeola',
      'Nandgaon',
      'Chandwad',
      'Deola',
      'Baglan',
      'Kalwan',
      'Dindori',
      'Peth',
      'Surgana',
      'Igatpuri',
      'Trimbakeshwar',
    ]);

    const puneNames = getServiceLocationsByDistrict('pune').map((l) => l.name);
    expect(puneNames).toEqual([
      'Pune',
      'Haveli',
      'Maval',
      'Mulshi',
      'Shirur',
      'Baramati',
      'Daund',
      'Indapur',
      'Bhor',
      'Velhe',
      'Purandar',
      'Khed',
      'Junnar',
      'Ambegaon',
    ]);

    const nandurbarNames = getServiceLocationsByDistrict('nandurbar').map((l) => l.name);
    expect(nandurbarNames).toEqual([
      'Nandurbar',
      'Shahada',
      'Taloda',
      'Navapur',
      'Akkalkuwa',
      'Akrani',
    ]);
  });

  it('enforces valid lowercase hyphenated unique slugs, bilingual coverage, and unique differentiated copy across all 35 locations', () => {
    const locations = getAllServiceLocations();
    const enTitles = new Set<string>();
    const mrTitles = new Set<string>();
    const enDescs = new Set<string>();
    const mrDescs = new Set<string>();
    const enBodies = new Set<string>();
    const mrBodies = new Set<string>();
    const slugs = new Set<string>();
    const enRoutes = new Set<string>();
    const mrRoutes = new Set<string>();

    for (const loc of locations) {
      expect(loc.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(loc.availableLocales).toEqual(['en', 'mr']);
      expect(loc.enHref).toBe(`/areas-served/${loc.districtId}/${loc.slug}/`);
      expect(loc.mrHref).toBe(`/mr/areas-served/${loc.districtId}/${loc.slug}/`);
      expect(loc.practiceAreas).toHaveLength(6);
      expect(loc.faqs.en.length).toBeGreaterThanOrEqual(2);
      expect(loc.faqs.mr.length).toBeGreaterThanOrEqual(2);

      const serializedLoc = JSON.stringify(loc);
      const seoClaimMatches = PROHIBITED_SEO_PATTERNS.filter((p) => p.test(serializedLoc));
      expect(seoClaimMatches).toEqual([]);

      slugs.add(loc.slug);
      enRoutes.add(loc.enHref);
      mrRoutes.add(loc.mrHref);
      enTitles.add(loc.seoTitle.en.trim().toLowerCase());
      mrTitles.add(loc.seoTitle.mr.trim().toLowerCase());
      enDescs.add(loc.seoDescription.en.trim().toLowerCase());
      mrDescs.add(loc.seoDescription.mr.trim().toLowerCase());
      enBodies.add(loc.description.en.trim().toLowerCase());
      mrBodies.add(loc.description.mr.trim().toLowerCase());
    }

    expect(slugs.size).toBe(39);
    expect(enRoutes.size).toBe(39);
    expect(mrRoutes.size).toBe(39);
    expect(enTitles.size).toBe(39);
    expect(mrTitles.size).toBe(39);
    expect(enDescs.size).toBe(39);
    expect(mrDescs.size).toBe(39);
    expect(enBodies.size).toBe(39);
    expect(mrBodies.size).toBe(39);
  });

  it('activates all 39 locations into sitemap and Service/LegalService JSON-LD with the exact responsible advocate', () => {
    const locations = getAllServiceLocations();
    const publishedLocations = getPublishedServiceLocations();
    expect(publishedLocations).toHaveLength(39);

    const sitemapUrls = new Set(sitemap().map((entry) => new URL(entry.url).pathname));
    const expectedAdvocateByDistrict = {
      dhule: 'Adv. Chandan D. Shirsath',
      nandurbar: 'Adv. Chandan D. Shirsath',
      nashik: 'Adv. Himanshu Sonawane',
      pune: 'Adv. Yugandhara Gadage',
    };

    for (const loc of locations) {
      expect(loc.status).toBe('VERIFIED');
      expect(loc.approved).toBe(true);
      expect(loc.indexable).toBe(true);
      expect(loc.isIndexable).toBe(true);
      expect(loc.activeServiceClaim).toBe(true);
      expect(loc.httpBehavior).toBe('200_INDEXABLE');

      expect(sitemapUrls.has(loc.enHref)).toBe(true);
      expect(sitemapUrls.has(loc.mrHref)).toBe(true);

      const graph = buildServiceLocationEntityGraph({
        locale: 'en',
        location: loc,
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Areas Served', path: '/areas-served/' },
          { name: loc.districtName.en, path: `/areas-served/${loc.districtId}/` },
          { name: loc.name, path: loc.enHref },
        ],
      });

      const types = graph.map((n) => n['@type']);
      expect(types).toContain('WebPage');
      expect(types).toContain('BreadcrumbList');
      expect(types).toContain('Service');
      expect(types).toContain('AdministrativeArea');
      expect(types).toContain('LegalService');
      expect(types).toContain('Person');
      expect(JSON.stringify(graph)).not.toMatch(/\b(John|Sunny|Shiva|Modi)\b/);

      const context = resolveContactContext({ locale: 'en', pathname: loc.enHref });
      expect(context.advocates).toHaveLength(1);
      expect(context.advocates[0]?.name).toBe(expectedAdvocateByDistrict[loc.districtId]);
      expect(context.districtName).toContain(loc.name);
    }
  });

  it('controls indexability strictly via validator so missing coverage blocks activation', () => {
    const nashikSeed = ALL_NON_DHULE_LOCATION_SEEDS.find((s) => s.slug === 'nashik')!;
    const advocatesById = new Map(
      (matrix.advocates as MatrixAdvocateRecord[]).map((a) => [a.id, a])
    );

    const mockApprovedDistrict = {
      ...getAllDistrictRecords().find((d) => d.slug === 'nashik')!,
      approved: true,
      editorialStatus: 'published' as const,
      activeTalukas: ['nashik'],
    };

    // Missing coverage (empty coverages) -> STILL non-indexable even if district approved!
    const withoutCoverage = evaluateServiceLocationIndexability({
      seed: nashikSeed,
      districtRecord: mockApprovedDistrict,
      coverages: [],
      advocatesById,
    });
    expect(withoutCoverage.indexable).toBe(false);
    expect(withoutCoverage.status).toBe('PENDING_VERIFICATION');

    // Verified published advocate + district + activeTaluka + coverage -> promotes cleanly
    const mockCoverages: AdvocateCoverage[] = [
      ...(matrix.coverages as AdvocateCoverage[]),
      {
        advocateId: 'adv-chandan-shirsath',
        districtSlug: 'nashik',
        citySlugs: ['nashik'],
        practiceAreaSlugs: ['civil-law'],
        availabilityStatus: 'active',
        approved: true,
      },
    ];
    const promoted = evaluateServiceLocationIndexability({
      seed: nashikSeed,
      districtRecord: mockApprovedDistrict,
      coverages: mockCoverages,
      advocatesById,
    });
    expect(promoted.indexable).toBe(true);
    expect(promoted.status).toBe('VERIFIED');
    expect(promoted.activeServiceClaim).toBe(true);
  });
});
