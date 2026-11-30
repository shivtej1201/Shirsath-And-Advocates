import { describe, expect, it } from 'vitest';
import {
  getFullPracticeLocationMatrix,
  getMasterPageInventory,
  getPageInventorySummary,
  getTeamCoverageSummary,
} from '@/lib/page-inventory';

describe('Complete Website Page Coverage & Inventory Parity', () => {
  it('achieves complete EN/MR bilingual parity across all 694 live indexable pages without dummy slots', () => {
    const inventory = getMasterPageInventory();
    const summary = getPageInventorySummary();

    expect(summary.requiredLocalizedRoutes).toBe(summary.implementedLocalizedRoutes);
    expect(summary.missingLocalizedRoutes).toBe(0);
    expect(summary.requiredBilingualSpecs).toBe(summary.implementedBilingualSpecs);
    // 7 static*2 (14) + 3 advocates*2 (6) + 6 practice*2 (12) + 1 areas*2 (2)
    // + 4 districts*2 (8) + 39 citywise locations*2 (78) + 16 practice-district*2 (32)
    // + 234 Service × Location*2 (468) + 1 Legal Resources Hub*2 (2)
    // + 18 Legal Topics*2 (36) + 18 Selective Topic × Location*2 (36) = 694
    expect(summary.indexableLocalizedRoutes).toBe(694);
    expect(summary.noindexLocalizedRoutes).toBe(0);
    expect(summary.allLivePublicUrls).toHaveLength(694);
    expect(summary.publishedTeamMembersCount).toBe(3);
    expect(summary.totalTeamSlotsCount).toBe(3);
    expect(summary.dummyTeamSlotsCount).toBe(0);
    expect(summary.districtCount).toBe(4);
    expect(summary.verifiedDistrictCount).toBe(4);
    expect(summary.plannedLocationsTotalCount).toBe(39);
    expect(summary.activatedCitywiseLocationsCount).toBe(39);
    expect(summary.nonDhulePendingLocationsCount).toBe(0);
    expect(summary.systemRoutes).toBe(5);
    expect(summary.notRequiredUtilitySpecs).toBe(3);

    const requiredBilingualRows = inventory.filter(
      (item) => item.required && item.type !== 'System / API'
    );
    expect(requiredBilingualRows).toHaveLength(347);
    for (const row of requiredBilingualRows) {
      expect(row.exists).toBe(true);
      expect(row.enRoute.startsWith('/')).toBe(true);
      expect(row.enRoute.startsWith('/en/')).toBe(false);
      expect(/^\/mr(\/|$)/.test(row.mrRoute)).toBe(true);
      expect(row.enRoute === '/' || !row.enRoute.endsWith('/')).toBe(true);
      expect(!row.mrRoute.endsWith('/')).toBe(true);
      expect(row.httpStatusExpected).toBe(200);
    }

    const legacyRedirect = inventory.find((item) => item.id === 'RED-01');
    expect(legacyRedirect?.httpStatusExpected).toBe(308);
    expect(legacyRedirect?.inSitemap).toBe(false);
    expect(legacyRedirect?.indexable).toBe(false);
  });

  it('tracks all 6 practices × 39 regional nodes across 234 Service × Location combinations (0 exclusions)', () => {
    const rows = getFullPracticeLocationMatrix();
    expect(rows).toHaveLength(234);

    const indexableRows = rows.filter((r) => r.indexable);
    expect(indexableRows).toHaveLength(234);
    expect(indexableRows.every((r) => r.coverageVerified)).toBe(true);

    const team = getTeamCoverageSummary();
    expect(team).toHaveLength(3);
  });
});
