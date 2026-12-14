import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { AUTHORITATIVE_SOURCES } from '@/lib/content-sources';
import { LEGAL_TOPIC_DEFINITIONS, WITHHELD_TOPIC_CANDIDATES } from '@/content/legal-resources/topics-data';
import { buildLegalSourceCoverageMatrix, SOURCE_REGISTRY } from '@/lib/seo/legal-source-registry';
import { SITE_ENTITY } from '@/lib/site-entity';

const REPO = path.resolve(__dirname, '..', '..');

describe('Phase 9 — Search Authority, Content Consolidation & Cross-Cluster Linking', () => {
  it('displays verified editorial governance review labels cleanly across substantive legal and jurisdiction templates', () => {
    const templateFiles = [
      'components/seo/ServiceLocationMatrixPage.tsx',
      'components/seo/LegalTopicPage.tsx',
      'components/seo/TopicLocationPage.tsx',
      'components/seo/PracticeLocationPage.tsx',
      'components/seo/ServiceLocationPage.tsx',
    ];
    for (const rel of templateFiles) {
      const src = fs.readFileSync(path.join(REPO, rel), 'utf8');
      expect(src).toContain('SITE_ENTITY.editorialGovernance.reviewLabelEn');
      expect(src).toContain('SITE_ENTITY.editorialGovernance.reviewLabelMr');
    }
    expect(SITE_ENTITY.editorialGovernance.reviewLabelEn).toBe(
      'Editorial & Factual Review: December 2026'
    );
    expect(SITE_ENTITY.editorialGovernance.reviewLabelMr).toContain('डिसेंबर २०२६');
  });

  it('connects LegalTopicPage, TopicLocationPage, and AdvocateProfile cleanly to the central Pimpalner office page', () => {
    const linkTemplates = [
      'components/seo/LegalTopicPage.tsx',
      'components/seo/TopicLocationPage.tsx',
      'components/advocate/AdvocateProfile.tsx',
    ];
    for (const rel of linkTemplates) {
      const src = fs.readFileSync(path.join(REPO, rel), 'utf8');
      expect(src).toContain("localizedPath(locale, 'office')");
    }
  });

  it('maps every withheld overlapping topic candidate exclusively to an indexable canonical topic without circular targets', () => {
    const indexableSlugs = new Set(
      LEGAL_TOPIC_DEFINITIONS.filter((t) => t.indexabilityStatus === 'INDEXABLE').map((t) => t.slug)
    );
    const withheldSlugs = new Set(WITHHELD_TOPIC_CANDIDATES.map((w) => w.slug));

    expect(WITHHELD_TOPIC_CANDIDATES.length).toBe(10);
    for (const candidate of WITHHELD_TOPIC_CANDIDATES) {
      expect(candidate.indexabilityStatus).toBe('WITHHELD');
      expect(withheldSlugs.has(candidate.mergedIntoTopicSlug)).toBe(false);
      expect(indexableSlugs.has(candidate.mergedIntoTopicSlug)).toBe(true);
    }
  });

  it('maintains verified HTTPS official source URLs across SOURCE_REGISTRY and legal-source coverage matrix while keeping sitemap at 742 URLs', () => {
    const sm = sitemap();
    expect(sm.length).toBe(742);

    for (const src of Object.values(AUTHORITATIVE_SOURCES)) {
      expect(src.url.startsWith('https://')).toBe(true);
      expect(src.publisherEn.length).toBeGreaterThan(3);
      expect(src.publisherMr.length).toBeGreaterThan(3);
    }
    expect(SOURCE_REGISTRY.length).toBeGreaterThanOrEqual(10);
    for (const rec of SOURCE_REGISTRY) {
      expect(rec.url.startsWith('https://')).toBe(true);
      expect(rec.dateChecked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    const matrix = buildLegalSourceCoverageMatrix();
    expect(matrix.length).toBeGreaterThan(100);
    for (const row of matrix) {
      expect(row.sourceUrl.startsWith('https://')).toBe(true);
      expect(row.lastVerified).toBe('2026-12-03');
    }
  });
});
