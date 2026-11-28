import { describe, expect, it } from 'vitest';
import {
  getFullPracticeLocationMatrix,
  getMasterPageInventory,
  getPageInventorySummary,
  getTeamCoverageSummary,
} from '@/lib/page-inventory';

describe('US-10A Complete Website Page Coverage & Inventory Parity', () => {
  it('achieves zero missing required pages and complete EN/MR bilingual parity', () => {
    const inventory = getMasterPageInventory();
    const summary = getPageInventorySummary();

    expect(summary.requiredLocalizedRoutes).toBe(summary.implementedLocalizedRoutes);
    expect(summary.missingLocalizedRoutes).toBe(0);
    expect(summary.requiredBilingualSpecs).toBe(summary.implementedBilingualSpecs);
    expect(summary.indexableLocalizedRoutes).toBe(40);
    expect(summary.noindexLocalizedRoutes).toBe(30);
    expect(summary.allLivePublicUrls).toHaveLength(70);
    expect(summary.publishedTeamMembersCount).toBe(1);
    expect(summary.totalTeamSlotsCount).toBe(5);
    expect(summary.districtCount).toBe(4);
    expect(summary.verifiedDistrictCount).toBe(1);
    expect(summary.systemRoutes).toBe(5);
    expect(summary.notRequiredUtilitySpecs).toBe(3);

    const requiredBilingualRows = inventory.filter(
      (item) => item.required && item.type !== 'System / API'
    );
    for (const row of requiredBilingualRows) {
      expect(row.exists).toBe(true);
      expect(row.enRoute.startsWith('/')).toBe(true);
      expect(row.enRoute.startsWith('/en/')).toBe(false);
      expect(row.mrRoute.startsWith('/mr/')).toBe(true);
      expect(row.httpStatusExpected).toBe(200);
    }

    const legacyRedirect = inventory.find((item) => item.id === 'RED-01');
    expect(legacyRedirect?.httpStatusExpected).toBe(308);
    expect(legacyRedirect?.inSitemap).toBe(false);
    expect(legacyRedirect?.indexable).toBe(false);
  });

  it('tracks all 6 practices × 39 regional nodes in getFullPracticeLocationMatrix', () => {
    const rows = getFullPracticeLocationMatrix();
    // 6 practice areas * 39 districts/talukas across 4 districts = 234 matrix intersections
    expect(rows).toHaveLength(234);

    const indexableRows = rows.filter((r) => r.indexable);
    expect(indexableRows).toHaveLength(4);
    expect(indexableRows.every((r) => r.districtSlug === 'dhule' && r.coverageVerified)).toBe(true);

    const team = getTeamCoverageSummary();
    expect(team).toHaveLength(5);
  });
});
