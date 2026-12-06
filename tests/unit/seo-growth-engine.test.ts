import { describe, expect, it } from 'vitest';
import { GET as growthDiffsGet, POST as growthDiffsPost } from '@/app/api/seo/growth/diffs/route';
import { POST as growthSourcesPost } from '@/app/api/seo/growth/sources/route';
import { GET as growthImpactGet } from '@/app/api/seo/growth/impact/route';
import { getRolePermissions } from '@/lib/seo-intelligence/auth';
import {
  buildBaselineGrowthDiffCatalog,
  buildComplianceScreenedDiff,
  transitionGrowthDiffState,
} from '@/lib/seo-intelligence/growth/diff-workflow';
import { evaluatePostPublicationImpact } from '@/lib/seo-intelligence/growth/impact-tracker';
import { computeGrowthOpportunityScore } from '@/lib/seo-intelligence/growth/scorer';
import {
  generateInternalLinkRecommendations,
  validateCompetitorSiteInput,
  validateSourceVerificationInput,
} from '@/lib/seo-intelligence/growth/sources-and-links';
import { buildCanonicalSeoPageRecords } from '@/lib/seo-intelligence/page-sync';

describe('Phase 4 — Autonomous SEO Growth & Optimization Engine', () => {
  it('scores opportunities with the 25/20/15/15/10/10/5 rubric and keeps unconfigured telemetry honest', () => {
    const pages = buildCanonicalSeoPageRecords();
    const dhulePage = pages.find((p) => p.canonicalPath === '/areas-served/dhule')!;

    const unmeasured = computeGrowthOpportunityScore({ page: dhulePage });
    expect(unmeasured.telemetryMeasured).toBe(false);
    expect(unmeasured.impressionVolume).toBe(0);
    expect(unmeasured.rankingStrikeDistance).toBe(0);
    expect(unmeasured.ctrGapPotential).toBe(0);
    expect(unmeasured.businessLocalPriority).toBe(15);

    const measured = computeGrowthOpportunityScore({
      page: dhulePage,
      impressionsLast28d: 600,
      averagePosition: 6.4,
      actualCtr: 0.01,
      geoBenchmarkCount: 3,
    });
    expect(measured.telemetryMeasured).toBe(true);
    expect(measured.impressionVolume).toBe(25);
    expect(measured.rankingStrikeDistance).toBe(20);
    expect(measured.ctrGapPotential).toBe(15);
    expect(measured.totalScore).toBeGreaterThanOrEqual(80);
    expect(measured.totalScore).toBeLessThanOrEqual(100);
  });

  it('enforces the 11-state diff lifecycle, Bar Council Rule 36 compliance gate, RBAC, and rollback restoration', () => {
    const blocked = buildComplianceScreenedDiff({
      diffCode: 'DIFF-ILLEGAL-1',
      canonicalPath: '/practice/criminal-law',
      targetField: 'meta_description',
      afterContent: 'Best No. 1 Advocate in Maharashtra guaranteeing 100% bail win!',
    });
    expect(blocked.workflowState).toBe('compliance_blocked');

    const safe = buildComplianceScreenedDiff({
      diffCode: 'DIFF-SAFE-1',
      canonicalPath: '/practice/criminal-law',
      targetField: 'meta_description',
      afterContent: 'Statutory BNSS bail and trial representation procedure overview before District & Taluka courts.',
    });
    expect(safe.workflowState).toBe('pending_review');

    // Analyst cannot approve or publish
    const analystAttempt = transitionGrowthDiffState({
      diff: safe,
      targetState: 'approved',
      permissions: getRolePermissions('analyst'),
    });
    expect(analystAttempt.ok).toBe(false);
    if (!analystAttempt.ok) {
      expect(analystAttempt.errorCode).toBe('FORBIDDEN_ROLE');
    }

    // Cannot jump straight from pending_review to published
    const skipAttempt = transitionGrowthDiffState({
      diff: safe,
      targetState: 'published',
      permissions: getRolePermissions('owner'),
    });
    expect(skipAttempt.ok).toBe(false);
    if (!skipAttempt.ok) {
      expect(skipAttempt.errorCode).toBe('INVALID_STATE_TRANSITION');
    }

    // Valid transition chain: pending_review -> approved -> published -> rolled_back
    const approved = transitionGrowthDiffState({
      diff: safe,
      targetState: 'approved',
      permissions: getRolePermissions('reviewer'),
    });
    expect(approved.ok).toBe(true);
    if (!approved.ok) return;

    const published = transitionGrowthDiffState({
      diff: approved.diff,
      targetState: 'published',
      permissions: getRolePermissions('owner'),
    });
    expect(published.ok).toBe(true);
    if (!published.ok) return;
    expect(published.rollbackSnapshot?.beforeContent).toBe(safe.beforeContent);

    const rolledBack = transitionGrowthDiffState({
      diff: published.diff,
      targetState: 'rolled_back',
      permissions: getRolePermissions('owner'),
      restoreReason: 'Verification test rollback',
    });
    expect(rolledBack.ok).toBe(true);
    if (!rolledBack.ok) return;
    expect(rolledBack.diff.workflowState).toBe('rolled_back');
    expect(rolledBack.rollbackSnapshot?.beforeContent).toBe(safe.beforeContent);
  });

  it('rejects SSRF URLs in sources & competitors and builds bilingual internal link recommendations', () => {
    const ssrfSource = validateSourceVerificationInput({
      canonicalPath: '/practice/civil-law',
      sourceTitle: 'Local metadata service',
      sourceUrl: 'http://169.254.169.254/latest/meta-data',
      authorityTier: 'govt_portal',
      verificationNote: 'Test block',
    });
    expect(ssrfSource.ok).toBe(false);

    const validSource = validateSourceVerificationInput({
      canonicalPath: '/practice/civil-law',
      sourceTitle: 'India Code Official Portal',
      sourceUrl: 'https://www.indiacode.nic.in/',
      authorityTier: 'statutory',
      verificationNote: 'Verified statutory source.',
    });
    expect(validSource.ok).toBe(true);

    const badCompetitor = validateCompetitorSiteInput({
      domainOrUrl: 'http://localhost:8080',
      displayName: 'Local test',
      regionScope: 'Dhule',
    });
    expect(badCompetitor.ok).toBe(false);

    const links = generateInternalLinkRecommendations(20);
    expect(links.length).toBeGreaterThan(0);
    expect(links.some((l) => l.locale === 'en')).toBe(true);
    expect(links.some((l) => l.locale === 'mr')).toBe(true);
  });

  it('tracks honest impact telemetry (unmeasured when disconnected vs calculated deltas when measured)', () => {
    const diffs = buildBaselineGrowthDiffCatalog();
    expect(diffs.length).toBeGreaterThan(0);

    const unmeasured = evaluatePostPublicationImpact({
      diff: diffs[0],
      windowDays: 14,
    });
    expect(unmeasured.measurementStatus).toBe('unmeasured_pending_provider');
    expect(unmeasured.learningOutcome).toBe('pending');

    const positive = evaluatePostPublicationImpact({
      diff: { ...diffs[0], publishedAt: '2026-12-01T00:00:00.000Z' },
      windowDays: 28,
      baseline: { clicks: 12, impressions: 400, position: 9.2 },
      post: { clicks: 26, impressions: 540, position: 5.8 },
    });
    expect(positive.measurementStatus).toBe('measured');
    expect(positive.learningOutcome).toBe('positive');
  });

  it('fails closed on unauthenticated /api/seo/growth/* requests with X-Robots-Tag: noindex, nofollow', async () => {
    const getDiffs = await growthDiffsGet(
      new Request('https://shirsath-and-advocates.vercel.app/api/seo/growth/diffs')
    );
    expect([401, 503]).toContain(getDiffs.status);
    expect(getDiffs.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');

    const postDiff = await growthDiffsPost(
      new Request('https://shirsath-and-advocates.vercel.app/api/seo/growth/diffs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Host: 'shirsath-and-advocates.vercel.app',
          Origin: 'https://shirsath-and-advocates.vercel.app',
        },
        body: JSON.stringify({}),
      })
    );
    expect([401, 503]).toContain(postDiff.status);

    const postSource = await growthSourcesPost(
      new Request('https://shirsath-and-advocates.vercel.app/api/seo/growth/sources', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Host: 'shirsath-and-advocates.vercel.app',
          Origin: 'https://shirsath-and-advocates.vercel.app',
        },
        body: JSON.stringify({}),
      })
    );
    expect([401, 503]).toContain(postSource.status);

    const getImpact = await growthImpactGet(
      new Request('https://shirsath-and-advocates.vercel.app/api/seo/growth/impact')
    );
    expect([401, 503]).toContain(getImpact.status);
  });
});
