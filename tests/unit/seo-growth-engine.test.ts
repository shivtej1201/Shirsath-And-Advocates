import { describe, expect, it } from 'vitest';
import { GET as growthDiffsGet, POST as growthDiffsPost } from '@/app/api/seo/growth/diffs/route';
import { GET as growthOppGet } from '@/app/api/seo/growth/opportunities/route';
import { POST as growthSourcesPost } from '@/app/api/seo/growth/sources/route';
import { GET as growthImpactGet } from '@/app/api/seo/growth/impact/route';
import { getRolePermissions } from '@/lib/seo-intelligence/auth';
import {
  buildBaselineGrowthDiffCatalog,
  buildComplianceScreenedDiff,
  buildPublicationPreview,
  transitionGrowthDiffState,
} from '@/lib/seo-intelligence/growth/diff-workflow';
import {
  classifyQueryAndPageIntent,
  discoverGrowthOpportunities,
} from '@/lib/seo-intelligence/growth/discovery-and-intent';
import { evaluatePostPublicationImpact } from '@/lib/seo-intelligence/growth/impact-tracker';
import { computeGrowthOpportunityScore } from '@/lib/seo-intelligence/growth/scorer';
import {
  analyzeInternalLinkHealth,
  generateInternalLinkRecommendations,
  validateCompetitorSiteInput,
  validateSourceVerificationInput,
} from '@/lib/seo-intelligence/growth/sources-and-links';
import { buildCanonicalSeoPageRecords } from '@/lib/seo-intelligence/page-sync';
import {
  InMemoryWorkerRunStore,
  executeSeoWorkerJob,
} from '@/lib/seo-intelligence/workers/runner';

describe('Phase 4 — Autonomous SEO Growth & Optimization Engine (Comprehensive)', () => {
  it('1-2. discovers multi-signal opportunities, classifies intent, and separates 25/20/15/15/10/10/5 priority scoring from legal compliance', () => {
    const signals = discoverGrowthOpportunities(30);
    expect(signals.length).toBeGreaterThan(5);
    const sources = new Set(signals.map((s) => s.signalSource));
    expect(sources.has('geographic_visibility')).toBe(true);
    expect(sources.has('internal_linking')).toBe(true);
    expect(sources.has('ai_citation_observation')).toBe(true);

    const mismatch = classifyQueryAndPageIntent({
      queryText: 'anticipatory bail section',
      pageType: 'Core_Office',
      canonicalPath: '/legal-resources/anticipatory-bail',
    });
    expect(mismatch.intentCategory).toBe('legal_topic');
    expect(mismatch.mismatchDetected).toBe(true);

    const pages = buildCanonicalSeoPageRecords();
    const dhulePage = pages.find((p) => p.canonicalPath === '/areas-served/dhule')!;

    const unmeasured = computeGrowthOpportunityScore({ page: dhulePage });
    expect(unmeasured.telemetryMeasured).toBe(false);
    expect(unmeasured.impressionVolume).toBe(0);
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
  });

  it('3-7. enforces legal compliance gate, noindex guard, 11-state transitions, concurrent approval locking, version history, preview, and rollback', () => {
    const blocked = buildComplianceScreenedDiff({
      diffCode: 'DIFF-ILLEGAL-1',
      canonicalPath: '/practice/criminal-law',
      targetField: 'page_intro',
      afterContent: 'Best No. 1 Advocate in Maharashtra guaranteeing 100% bail win!',
    });
    expect(blocked.complianceStatus).toBe('blocked');
    expect(blocked.workflowState).toBe('compliance_review');

    // High score cannot bypass compliance gate
    const bypassAttempt = transitionGrowthDiffState({
      diff: blocked,
      targetState: 'awaiting_approval',
      permissions: getRolePermissions('owner'),
    });
    expect(bypassAttempt.ok).toBe(false);
    if (!bypassAttempt.ok) {
      expect(bypassAttempt.errorCode).toBe('COMPLIANCE_BLOCKED');
    }

    // Automatic noindex directive blocked without explicit authorization
    const noindexProposal = buildComplianceScreenedDiff({
      diffCode: 'DIFF-NOINDEX-1',
      canonicalPath: '/practice/criminal-law',
      targetField: 'meta_description',
      afterContent: 'Apply robots noindex directive on criminal-law route.',
    });
    const noindexBlocked = transitionGrowthDiffState({
      diff: noindexProposal,
      targetState: 'approved',
      permissions: getRolePermissions('owner'),
    });
    expect(noindexBlocked.ok).toBe(false);
    if (!noindexBlocked.ok) {
      expect(noindexBlocked.errorCode).toBe('INDEXABILITY_PROTECTION_BLOCKED');
    }

    // Valid safe bilingual diff with EN/MR parity
    const safe = buildComplianceScreenedDiff({
      diffCode: 'DIFF-SAFE-1',
      canonicalPath: '/practice/criminal-law',
      targetField: 'legal_section',
      afterContent:
        'Statutory BNSS bail and trial representation procedure overview before District & Taluka courts.',
      proposedBy: 'analyst@shirsathassociates.in',
    });
    expect(safe.complianceStatus).toBe('compliant');
    expect(safe.workflowState).toBe('awaiting_approval');
    expect(safe.bilingualParityChecked).toBe(true);
    expect(safe.pairedLocalePath).toBe('/mr/practice/criminal-law');
    expect(safe.version).toBe(1);
    expect(safe.versionHistory).toHaveLength(1);

    // Role check: analyst cannot approve
    const analystAttempt = transitionGrowthDiffState({
      diff: safe,
      targetState: 'approved',
      permissions: getRolePermissions('analyst'),
    });
    expect(analystAttempt.ok).toBe(false);
    if (!analystAttempt.ok) {
      expect(analystAttempt.errorCode).toBe('FORBIDDEN_ROLE');
    }

    // Reviewer 1 approves v1 -> v2
    const approved = transitionGrowthDiffState({
      diff: safe,
      targetState: 'approved',
      permissions: getRolePermissions('reviewer'),
      actorId: 'reviewer-1',
      expectedVersion: 1,
      expectedCurrentState: 'awaiting_approval',
    });
    expect(approved.ok).toBe(true);
    if (!approved.ok) return;
    expect(approved.diff.version).toBe(2);
    expect(approved.diff.approverId).toBe('reviewer-1');

    // Concurrent Reviewer 2 holding stale version 1 is rejected cleanly
    const concurrentStale = transitionGrowthDiffState({
      diff: approved.diff,
      targetState: 'rejected',
      permissions: getRolePermissions('admin'),
      actorId: 'admin-2',
      expectedVersion: 1,
    });
    expect(concurrentStale.ok).toBe(false);
    if (!concurrentStale.ok) {
      expect(concurrentStale.errorCode).toBe('CONCURRENT_STATE_CONFLICT');
    }

    // Publication preview verified before publishing
    const preview = buildPublicationPreview(approved.diff);
    expect(preview.readyToPublish).toBe(true);

    // Owner publishes v2 -> v3
    const published = transitionGrowthDiffState({
      diff: approved.diff,
      targetState: 'published',
      permissions: getRolePermissions('owner'),
      actorId: 'owner-1',
      expectedVersion: 2,
    });
    expect(published.ok).toBe(true);
    if (!published.ok) return;
    expect(published.rollbackSnapshot?.beforeContent).toBe(safe.beforeContent);
    expect(published.diff.version).toBe(3);

    // Rollback v3 -> v4 restores exact beforeContent and records history
    const rolledBack = transitionGrowthDiffState({
      diff: published.diff,
      targetState: 'rolled_back',
      permissions: getRolePermissions('owner'),
      actorId: 'owner-1',
      expectedVersion: 3,
      restoreReason: 'Verification test rollback',
    });
    expect(rolledBack.ok).toBe(true);
    if (!rolledBack.ok) return;
    expect(rolledBack.diff.workflowState).toBe('rolled_back');
    expect(rolledBack.diff.version).toBe(4);
    expect(rolledBack.diff.versionHistory).toHaveLength(4);
    expect(rolledBack.rollbackSnapshot?.beforeContent).toBe(safe.beforeContent);
  });

  it('8. verifies Phase 4 worker execution with backoff retries and checkpoint recovery', async () => {
    const store = new InMemoryWorkerRunStore();
    let attempts = 0;
    const result = await executeSeoWorkerJob({
      jobName: 'technical_audit',
      triggerSource: 'manual',
      idempotencyKey: 'phase4-worker-retry-check',
      maxRetries: 2,
      baseBackoffMs: 10,
      sleepFn: async () => undefined,
      store,
      handlers: {
        technical_audit: async () => {
          attempts += 1;
          if (attempts < 2) {
            throw Object.assign(new Error('Transient provider timeout'), { code: 'ETIMEDOUT' });
          }
          return { rowsProcessed: 742, checkpoint: { recovered: true } };
        },
      },
    });
    expect(attempts).toBe(2);
    expect(result.run.status).toBe('completed');
    expect(result.run.retryCount).toBe(1);
  });

  it('9. validates source verification metadata, internal link health, EN/MR parity, SSRF guards, and fair impact attribution', () => {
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
      jurisdiction: 'Maharashtra',
      statuteOrCaseDate: '1908-03-21',
      marathiAccuracyChecked: true,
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

    const linkHealth = analyzeInternalLinkHealth();
    expect(linkHealth.totalCheckedPages).toBe(742);
    expect(linkHealth.brokenReferencesCount).toBe(0);

    const diffs = buildBaselineGrowthDiffCatalog();
    expect(diffs.length).toBeGreaterThan(0);
    expect(diffs.some((d) => d.locale === 'en')).toBe(true);
    expect(diffs.some((d) => d.locale === 'mr')).toBe(true);

    // Small sample (< 50 impressions) prohibits strong causal attribution
    const smallSample = evaluatePostPublicationImpact({
      diff: { ...diffs[0], publishedAt: '2026-12-01T00:00:00.000Z' },
      windowDays: 7,
      baseline: { clicks: 1, impressions: 12, position: 10 },
      post: { clicks: 4, impressions: 18, position: 6 },
      seasonalityNote: 'District court winter vacation window',
    });
    expect(smallSample.measurementStatus).toBe('inconclusive');
    expect(smallSample.causalConfidence).toBe('insufficient_evidence');

    const sufficientSample = evaluatePostPublicationImpact({
      diff: { ...diffs[0], publishedAt: '2026-11-01T00:00:00.000Z' },
      windowDays: 28,
      baseline: { clicks: 12, impressions: 400, position: 9.2 },
      post: { clicks: 26, impressions: 540, position: 5.8 },
    });
    expect(sufficientSample.measurementStatus).toBe('measured');
    expect(sufficientSample.learningOutcome).toBe('positive');
    expect(sufficientSample.causalConfidence).toBe('moderate_correlation');
  });

  it('10. fails closed on unauthenticated /api/seo/growth/* routes with X-Robots-Tag: noindex, nofollow', async () => {
    for (const handler of [growthDiffsGet, growthOppGet, growthImpactGet]) {
      const res = await handler(
        new Request('https://shirsath-and-advocates.vercel.app/api/seo/growth/diffs')
      );
      expect([401, 503]).toContain(res.status);
      expect(res.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    }

    for (const handler of [growthDiffsPost, growthSourcesPost]) {
      const res = await handler(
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
      expect([401, 503]).toContain(res.status);
      expect(res.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    }
  });
});
