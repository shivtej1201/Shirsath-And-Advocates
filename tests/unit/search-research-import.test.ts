import { describe, expect, it } from 'vitest';
import { GET as expansionGet } from '@/app/api/seo/expansion/route';
import sitemap from '@/app/sitemap';
import { getAllServiceLocations } from '@/lib/location-directory';
import {
  evaluatePdfTemplateCompliance,
  evaluateResearchClustersForExpansion,
  inspectImportedWorkbook,
  mapImportedKeywordsToExisting742Pages,
  normalizeAndClusterWorkbookKeywords,
  reconcileWorkbookLocations,
} from '@/lib/seo/research-import';

describe('Search Research Import & Controlled Page Expansion (Stages 1-9)', () => {
  it('imports all 5 sheets verbatim and audits exact counts, duplicates, and missing fields (Stage 1)', () => {
    const audit = inspectImportedWorkbook();
    expect(audit.sheetCounts).toEqual({
      keywords: 245,
      locations: 55,
      pageCombos: 920,
      pagePatterns: 8,
      notes: 6,
    });
    expect(audit.duplicateKeywordsExact.map((d) => d.keyword)).toEqual(['वकील', 'अधिवक्ता']);
    expect(audit.locationsMissingLocalCourtCount).toBe(16);
    expect(audit.locationsWithVerifyTagCount).toBe(39);
    expect(audit.placeholderKeywordCount).toBe(5);
    expect(audit.comboUniqueCities).toBe(23);
    expect(audit.comboUniqueBaseKeywords).toBe(40);
  });

  it('reconciles all 55 workbook locations against the 39 canonical locations without auto-adding (Stage 2)', () => {
    expect(getAllServiceLocations().length).toBe(39);

    const reconciled = reconcileWorkbookLocations();
    expect(reconciled.length).toBe(55);

    const dondaicha = reconciled.find((r) => r.cityOrArea === 'Dondaicha');
    expect(dondaicha?.talukaMismatch).toBe(true);
    expect(dondaicha?.publicExpansionAction).toBe('DO_NOT_AUTO_ADD');

    const nawapur = reconciled.find((r) => r.cityOrArea === 'Nawapur');
    expect(nawapur?.reconciliationStatus).toBe('spelling_variant_canonical_match');
    expect(nawapur?.matchedCanonicalSlug).toBe('navapur');

    const pimpalner = reconciled.find((r) => r.cityOrArea === 'Pimpalner');
    expect(pimpalner?.reconciliationStatus).toBe('primary_office_hq_within_taluka');
    expect(pimpalner?.matchedCanonicalSlug).toBe('sakri');

    for (const row of reconciled) {
      expect(row.singleOfficeRuleCompliant).toBe(true);
      expect(row.districtMismatch).toBe(false);
    }
  });

  it('normalizes all 245 multilingual keywords and maps them to 742 canonical routes without inventing metrics (Stages 3 & 4)', () => {
    const normalized = normalizeAndClusterWorkbookKeywords();
    expect(normalized.length).toBe(245);
    expect(normalized.filter((k) => k.isDuplicateInWorkbook).length).toBe(2);

    const mapped = mapImportedKeywordsToExisting742Pages();
    expect(mapped.length).toBe(245);

    for (const m of mapped) {
      expect(m.searchVolume).toBeNull();
      expect(m.keywordDifficulty).toBeNull();
      expect(m.currentRanking).toBeNull();
      expect(m.impressions).toBeNull();
      expect(m.clicks).toBeNull();
    }

    expect(mapped.find((r) => r.index === 10)?.targetUrl).toBe('/legal-resources/anticipatory-bail');
    expect(mapped.find((r) => r.index === 183)?.targetUrl).toBe('/mr/advocates');
    expect(mapped.find((r) => r.index === 192)?.targetUrl).toBe('/mr/legal-resources/divorce');
    expect(mapped.find((r) => r.index === 193)?.targetUrl).toBe('/mr/legal-resources/maintenance');
    expect(mapped.find((r) => r.index === 194)?.targetUrl).toBe('/mr/legal-resources/bail');
    expect(mapped.find((r) => r.index === 199)?.targetUrl).toBe('/mr/areas');
    expect(mapped.find((r) => r.index === 202)?.targetUrl).toBe('/mr/legal-resources/property-disputes');
    expect(mapped.find((r) => r.index === 209)?.targetUrl).toBe('/mr/legal-resources/bail');
    expect(mapped.find((r) => r.index === 212)?.targetUrl).toBe('/areas-served/dhule');
    expect(mapped.find((r) => r.index === 214)?.targetUrl).toBe('/areas-served/dhule');
    expect(mapped.find((r) => r.index === 226)?.targetUrl).toBe('/areas-served/nashik/malegaon');
    expect(mapped.find((r) => r.index === 226)?.geographicRelevance).toBe('nashik (malegaon)');
    expect(mapped.find((r) => r.index === 232)?.targetUrl).toBe('/areas-served/nashik/baglan');
    expect(mapped.find((r) => r.index === 232)?.geographicRelevance).toBe('nashik (baglan)');
  });

  it('audits advocate page template.pdf and rejects non-compliant elements and 40% thin rule (Stage 5)', () => {
    const items = evaluatePdfTemplateCompliance();
    expect(items.length).toBe(11);
    expect(items.filter((i) => i.verdict === 'REJECTED').length).toBe(10);
    expect(items.some((i) => i.rawTemplateElement.includes('40%') && i.verdict === 'REJECTED')).toBe(
      true
    );
    expect(
      items.some((i) => i.rawTemplateElement.includes('PostalAddress') && i.verdict === 'REJECTED')
    ).toBe(true);
  });

  it('prioritizes Stage 7 clusters, holds unconfirmed scopes, blocks 920 combos, and preserves 742 sitemap URLs (Stages 6-8)', async () => {
    const clusters = evaluateResearchClustersForExpansion();
    expect(clusters.length).toBe(20);
    expect(clusters.slice(0, 8).every((c) => c.isStage7InitialPriority)).toBe(true);

    const createClusters = clusters.filter((c) => c.decision === 'CREATE');
    const expandClusters = clusters.filter((c) => c.decision === 'EXPAND');
    const mergeClusters = clusters.filter((c) => c.decision === 'MERGE');
    const holdClusters = clusters.filter((c) => c.decision === 'HOLD FOR LEGAL REVIEW');
    const rejectClusters = clusters.filter((c) => c.decision === 'REJECT');

    expect(createClusters.length).toBe(1);
    expect(expandClusters.length).toBe(6);
    expect(mergeClusters.length).toBe(5);
    expect(holdClusters.length).toBe(5);
    expect(rejectClusters.length).toBe(3);

    expect(createClusters[0]?.clusterId).toBe('CLU-P4-INHERITANCE-WILL-SUCCESSION');

    for (const c of createClusters) {
      expect(c.releaseStatus).toBe('DRAFT_AWAITING_APPROVAL');
      expect(c.complianceApprovalStatus).toBe('compliant_educational');
      expect(c.proposedDraftPathEn).toMatch(/^\/legal-resources\//);
      expect(c.proposedDraftPathMr).toMatch(/^\/mr\/legal-resources\//);
    }

    expect(
      rejectClusters.find((c) => c.clusterId === 'CLU-REJECT-920-DOORWAY-COMBOS')?.keywordCount
    ).toBe(920);

    // Sitemap stays strictly locked at 742 verified public URLs
    const entries = sitemap();
    expect(entries.length).toBe(742);

    const apiRes = await expansionGet(
      new Request('https://shirsath-and-advocates.vercel.app/api/seo/expansion')
    );
    expect([401, 503]).toContain(apiRes.status);
    expect(apiRes.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
  });
});
