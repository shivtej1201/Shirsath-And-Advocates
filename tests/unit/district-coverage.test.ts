import { describe, expect, it } from 'vitest';
import { buildAreasServedDistrictEntityGraph } from '@/lib/entities/entity-jsonld';
import {
  getDistrictBySlug,
  getServiceDistrictBySlug,
  getServiceDistricts,
} from '@/lib/location-directory';
import { getPracticeDistrictMatrix } from '@/lib/page-inventory';

describe('US-10A Multi-District Service Coverage Model (4 Districts)', () => {
  it('models all 4 target Maharashtra districts in both EN and MR with strict active vs pending separation', () => {
    const enDistricts = getServiceDistricts('en');
    const mrDistricts = getServiceDistricts('mr');

    expect(enDistricts.map((d) => d.slug)).toEqual(['dhule', 'nashik', 'pune', 'nandurbar']);
    expect(mrDistricts.map((d) => d.slug)).toEqual(['dhule', 'nashik', 'pune', 'nandurbar']);

    const dhule = getServiceDistrictBySlug('en', 'dhule');
    expect(dhule?.verifiedCoverage).toBe(true);
    expect(dhule?.status).toBe('published');
    expect(dhule?.indexationState).toBe('INDEXABLE');
    expect(dhule?.teamMemberIds).toEqual(['adv-chandan-shirsath']);
    expect(dhule?.practiceAreas).toEqual([
      'civil-law',
      'criminal-law',
      'family-law',
      'property-law',
      'legal-drafting',
      'banking-finance',
    ]);

    for (const pendingSlug of ['nashik', 'pune', 'nandurbar'] as const) {
      const dist = getServiceDistrictBySlug('en', pendingSlug);
      expect(dist?.verifiedCoverage).toBe(false);
      expect(dist?.status).toBe('pending_review');
      expect(dist?.indexationState).toBe('PENDING_REVIEW');
      expect(dist?.teamMemberIds).toEqual([]);
      expect(dist?.practiceAreas).toEqual([]);
    }
  });

  it('permits LegalService entity emission only on verified Dhule district and suppresses it on pending districts', () => {
    const dhule = getDistrictBySlug('en', 'dhule')!;
    const dhuleGraph = buildAreasServedDistrictEntityGraph({
      locale: 'en',
      district: dhule,
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Areas Served', path: '/areas-served/' },
        { name: 'Dhule', path: '/areas-served/dhule/' },
      ],
    });
    expect(dhuleGraph.some((n) => n['@type'] === 'LegalService')).toBe(true);

    for (const pendingSlug of ['nashik', 'pune', 'nandurbar'] as const) {
      const pending = getDistrictBySlug('en', pendingSlug)!;
      const pendingGraph = buildAreasServedDistrictEntityGraph({
        locale: 'en',
        district: pending,
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Areas Served', path: '/areas-served/' },
          { name: pending.name, path: `/areas-served/${pending.slug}/` },
        ],
      });
      expect(pendingGraph.some((n) => n['@type'] === 'LegalService')).toBe(false);
      expect(JSON.stringify(pendingGraph)).not.toContain('areaServed');
    }
  });

  it('builds the complete 6 × 4 Practice × District coverage matrix accurately', () => {
    const matrix = getPracticeDistrictMatrix();
    expect(matrix).toHaveLength(24);

    const indexable = matrix.filter((row) => row.indexable);
    expect(indexable).toHaveLength(4);
    expect(indexable.every((row) => row.districtSlug === 'dhule')).toBe(true);

    const pendingDedicatedRoutes = matrix.filter((row) => row.enRoute && !row.indexable);
    expect(pendingDedicatedRoutes).toHaveLength(12);
    expect(
      pendingDedicatedRoutes.every((row) =>
        ['nashik', 'pune', 'nandurbar'].includes(row.districtSlug)
      )
    ).toBe(true);
  });
});
