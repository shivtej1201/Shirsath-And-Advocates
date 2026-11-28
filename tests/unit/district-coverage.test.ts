import { describe, expect, it } from 'vitest';
import { buildAreasServedDistrictEntityGraph } from '@/lib/entities/entity-jsonld';
import {
  getDistrictBySlug,
  getServiceDistrictBySlug,
  getServiceDistricts,
} from '@/lib/location-directory';
import { getPracticeDistrictMatrix } from '@/lib/page-inventory';

describe('Multi-District Service Coverage Model (4 Districts)', () => {
  it('models all 4 target Maharashtra districts in both EN and MR mapped to their responsible advocates', () => {
    const enDistricts = getServiceDistricts('en');
    const mrDistricts = getServiceDistricts('mr');

    expect(enDistricts.map((d) => d.slug)).toEqual(['dhule', 'nashik', 'pune', 'nandurbar']);
    expect(mrDistricts.map((d) => d.slug)).toEqual(['dhule', 'nashik', 'pune', 'nandurbar']);

    const expectedMapping: Record<'dhule' | 'nashik' | 'pune' | 'nandurbar', string> = {
      dhule: 'adv-chandan-shirsath',
      nandurbar: 'adv-chandan-shirsath',
      nashik: 'adv-himanshu-sonawane',
      pune: 'adv-yugandhara-gadage',
    };

    for (const slug of ['dhule', 'nashik', 'pune', 'nandurbar'] as const) {
      const dist = getServiceDistrictBySlug('en', slug);
      expect(dist?.verifiedCoverage).toBe(true);
      expect(dist?.status).toBe('published');
      expect(dist?.indexationState).toBe('INDEXABLE');
      expect(dist?.teamMemberIds).toEqual([expectedMapping[slug]]);
      expect(dist?.practiceAreas).toEqual([
        'civil-law',
        'criminal-law',
        'family-law',
        'property-law',
        'legal-drafting',
        'banking-finance',
      ]);
    }
  });

  it('emits LegalService and responsible advocate Person entities across all 4 verified districts', () => {
    const expectedNames: Record<'dhule' | 'nashik' | 'pune' | 'nandurbar', string> = {
      dhule: 'Adv. Chandan D. Shirsath',
      nandurbar: 'Adv. Chandan D. Shirsath',
      nashik: 'Adv. Himanshu Sonawane',
      pune: 'Adv. Yugandhara Gadage',
    };

    for (const slug of ['dhule', 'nashik', 'pune', 'nandurbar'] as const) {
      const district = getDistrictBySlug('en', slug)!;
      const graph = buildAreasServedDistrictEntityGraph({
        locale: 'en',
        district,
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Areas Served', path: '/areas-served/' },
          { name: district.name, path: `/areas-served/${slug}/` },
        ],
      });
      const legalService = graph.find((n) => n['@type'] === 'LegalService');
      expect(legalService).toBeDefined();
      expect(JSON.stringify(legalService?.provider)).toContain(expectedNames[slug]);
      expect(JSON.stringify(legalService?.areaServed)).toContain(district.name);
    }
  });

  it('builds the complete 6 × 4 Practice × District coverage matrix accurately across 16 published practice-location pages', () => {
    const matrix = getPracticeDistrictMatrix();
    expect(matrix).toHaveLength(24);

    const indexable = matrix.filter((row) => row.indexable);
    expect(indexable).toHaveLength(16);
    expect(indexable.every((row) => row.coverageVerified && row.published)).toBe(true);
  });
});
