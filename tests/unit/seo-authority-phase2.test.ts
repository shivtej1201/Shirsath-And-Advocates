import { afterEach, describe, expect, it } from 'vitest';
import { getIndexableLegalTopics } from '@/lib/legal-topics';
import { getCanonicalEntityGraph, TIER_1_LOCATION_SLUGS, TIER_2_LOCATION_SLUGS, TIER_3_LOCATION_SLUGS } from '@/lib/seo/entity-registry';
import { buildLocalSearchIntentMatrix } from '@/lib/seo/local-intent-matrix';
import { buildLegalSourceCoverageMatrix, getSourcesForLegalTopic } from '@/lib/seo/legal-source-registry';
import { buildOrganizationEntity } from '@/lib/entities/entity-jsonld';

describe('SEO + GEO + AI Authority Phase 2 Registries', () => {
  const origSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const origVercelEnv = process.env.VERCEL_ENV;

  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_URL = origSiteUrl;
    process.env.VERCEL_ENV = origVercelEnv;
  });

  it('builds a contradiction-free central Entity Graph across Tier 1/2/3 places, 3 advocates, 8 practice areas, and Aurangabad High Court', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsath-and-advocates.vercel.app';
    process.env.VERCEL_ENV = 'production';

    const graphEn = getCanonicalEntityGraph('en');
    expect(graphEn.organization.canonicalNameEn).toBe('Shirsath & Associates');
    expect(graphEn.organization.hasStandaloneBranchOfficesOutsideMainOffice).toBe(false);
    expect(graphEn.people).toHaveLength(3);
    expect(graphEn.places).toHaveLength(39);
    expect(graphEn.practiceAreas).toHaveLength(8);
    expect(graphEn.courts.some((c) => c.level === 'high_court' && c.nameEn.includes('Aurangabad'))).toBe(true);

    expect(TIER_1_LOCATION_SLUGS).toHaveLength(10);
    expect(TIER_2_LOCATION_SLUGS).toHaveLength(15);
    expect(TIER_3_LOCATION_SLUGS).toHaveLength(14);

    // Every Organization JSON-LD node must expose knowsAbout and areaServed cleanly
    const orgSchema = buildOrganizationEntity('en');
    expect(Array.isArray(orgSchema.knowsAbout)).toBe(true);
    expect(Array.isArray(orgSchema.areaServed)).toBe(true);
    expect((orgSchema.knowsAbout as string[])).toHaveLength(8);
    expect((orgSchema.areaServed as unknown[]).length).toBeGreaterThanOrEqual(5);
  });

  it('maps 704+ EN+MR local search intents across all 39 locations without spawning keyword-swap pages', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsath-and-advocates.vercel.app';
    const matrix = buildLocalSearchIntentMatrix();
    expect(matrix.length).toBe(704); // 2 locales * (39 * 9 + 1 high court)

    const enRows = matrix.filter((r) => r.locale === 'en');
    const mrRows = matrix.filter((r) => r.locale === 'mr');
    expect(enRows).toHaveLength(352);
    expect(mrRows).toHaveLength(352);
    expect(matrix.some((r) => r.tier === 'tier_1_core_khandesh' && r.locationSlug === 'sakri')).toBe(true);
    expect(matrix.some((r) => r.queryClass === 'legal_consultation_location' && r.decision === 'DO_NOT_CREATE_KEYWORD_SWAP')).toBe(true);
  });

  it('provides verified institutional legal sources for all 26 topics and 8 practice domains', () => {
    const coverage = buildLegalSourceCoverageMatrix();
    const topicCount = getIndexableLegalTopics('en').length;
    expect(topicCount).toBe(26);
    expect(coverage.length).toBeGreaterThanOrEqual(topicCount * 3);

    const topicsCovered = new Set(coverage.map((c) => c.topicSlug));
    for (const t of getIndexableLegalTopics('en')) {
      expect(topicsCovered.has(t.slug)).toBe(true);
      const srcs = getSourcesForLegalTopic({
        topicSlug: t.slug,
        practiceSlug: t.practiceSlug,
        locale: 'en',
      });
      expect(srcs.length).toBeGreaterThanOrEqual(3);
      expect(srcs.every((s) => s.url.startsWith('https://'))).toBe(true);
    }
  });
});
