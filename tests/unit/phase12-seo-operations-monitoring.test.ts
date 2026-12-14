import { describe, expect, it } from 'vitest';
import { GET as cronGet } from '@/app/api/seo/cron/[job]/route';
import sitemap from '@/app/sitemap';
import { CURRENT_DEPLOYED_PRODUCTION_ORIGIN } from '@/lib/constants';
import { buildSeparatedCrawlerRules } from '@/lib/seo/ai-crawler-policy';
import {
  buildPhase9ProductionMonitoringSnapshot,
  verifyNoClientServiceRoleExposure,
} from '@/lib/seo/phase9-production-readiness';
import { buildCanonicalSeoPageRecords } from '@/lib/seo-intelligence/page-sync';
import {
  getTechnicalMonitorSnapshot,
  redactMonitorTelemetry,
  runOperationalMonitoringChecks,
} from '@/lib/seo-intelligence/technical-monitor';

describe('Phase 12 — SEO Operations, Actionable Alerting, False-Positive Guards & Secret Safety', () => {
  it('passes baseline operational monitoring cleanly across all 742 pages, sitemap, robots, and llms manifests without DB writes', () => {
    const report = runOperationalMonitoringChecks({
      expectedOrigin: CURRENT_DEPLOYED_PRODUCTION_ORIGIN,
      indexingAllowedOverride: true,
      dryRun: true,
    });

    expect(report.readOnly).toBe(true);
    expect(report.checkedPagesCount).toBe(742);
    expect(report.sitemapUrlsCount).toBe(742);
    expect(report.alerts).toEqual([]);
    expect(report.countsByPriority).toEqual({ P0: 0, P1: 0, P2: 0, P3: 0 });
    expect(report.healthy).toBe(true);

    const legacySnapshot = getTechnicalMonitorSnapshot();
    expect(legacySnapshot.checkedPagesCount).toBe(742);
    expect(legacySnapshot.staticAuditGates.length).toBeGreaterThanOrEqual(7);
  });

  it('triggers actionable P0 and P1 alerts on controlled draft leaks, sitemap drift, origin leaks, AI crawler blocks, and noindex leaks', () => {
    const baseSitemap = sitemap();

    // P0: held draft leaked into sitemap
    const draftLeakReport = runOperationalMonitoringChecks({
      expectedOrigin: CURRENT_DEPLOYED_PRODUCTION_ORIGIN,
      indexingAllowedOverride: true,
      sitemapEntriesOverride: [
        ...baseSitemap,
        {
          url: `${CURRENT_DEPLOYED_PRODUCTION_ORIGIN}/legal-resources/wills-succession-and-legal-heir-procedure-maharashtra`,
        },
      ],
    });
    const draftAlert = draftLeakReport.alerts.find((a) => a.issueKey === 'HELD_DRAFT_SITEMAP_LEAK');
    expect(draftAlert?.priority).toBe('P0');
    expect(draftAlert?.recommendedFix).toBeTruthy();
    expect(draftAlert?.validationMethod).toBeTruthy();
    expect(draftLeakReport.healthy).toBe(false);

    // P1: unexpected sitemap drop + origin leakage
    const driftAndOrigin = runOperationalMonitoringChecks({
      expectedOrigin: CURRENT_DEPLOYED_PRODUCTION_ORIGIN,
      indexingAllowedOverride: true,
      sitemapEntriesOverride: [
        ...baseSitemap.slice(0, 740),
        { url: 'https://shirsathadvocates.in/about' },
      ],
    });
    expect(driftAndOrigin.alerts.some((a) => a.issueKey === 'SITEMAP_URL_COUNT_DRIFT' && a.priority === 'P1')).toBe(
      true
    );
    expect(driftAndOrigin.alerts.some((a) => a.issueKey === 'SITEMAP_ORIGIN_LEAKAGE' && a.priority === 'P1')).toBe(
      true
    );

    // P1: OAI-SearchBot & Claude-SearchBot accidentally disallowed
    const blockedSearchBots = runOperationalMonitoringChecks({
      expectedOrigin: CURRENT_DEPLOYED_PRODUCTION_ORIGIN,
      indexingAllowedOverride: true,
      robotsRulesOverride: {
        rules: [
          { userAgent: 'OAI-SearchBot', disallow: '/' },
          { userAgent: 'Claude-SearchBot', disallow: '/' },
        ],
      },
    });
    const aiAlert = blockedSearchBots.alerts.find((a) => a.issueKey === 'AI_SEARCH_CRAWLER_BLOCKED');
    expect(aiAlert?.priority).toBe('P1');
    expect(aiAlert?.summary).toContain('OAI-SearchBot');
    expect(aiAlert?.summary).toContain('Claude-SearchBot');

    // P1: llms.txt origin mismatch
    const badLlms = runOperationalMonitoringChecks({
      expectedOrigin: CURRENT_DEPLOYED_PRODUCTION_ORIGIN,
      indexingAllowedOverride: true,
      llmsTxtOverride: '# Shirsath & Associates\nhttps://shirsathassociates.in/office\n',
    });
    expect(badLlms.alerts.some((a) => a.issueKey === 'LLMS_MANIFEST_VALIDATION_FAILED' && a.priority === 'P1')).toBe(
      true
    );

    // P1: noindex page present on sitemap + P2: orphan canonical page
    const pages = buildCanonicalSeoPageRecords();
    pages[0] = { ...pages[0], indexabilityStatus: 'noindex, nofollow' };
    pages[1] = { ...pages[1], inboundLinksCount: 0 };
    const pageAlertReport = runOperationalMonitoringChecks({
      expectedOrigin: CURRENT_DEPLOYED_PRODUCTION_ORIGIN,
      indexingAllowedOverride: true,
      pagesOverride: pages,
    });
    expect(pageAlertReport.alerts.some((a) => a.issueKey === 'NOINDEX_ON_SITEMAP_PAGE' && a.priority === 'P1')).toBe(
      true
    );
    expect(pageAlertReport.alerts.some((a) => a.issueKey === 'ORPHAN_CANONICAL_PAGES' && a.priority === 'P2')).toBe(
      true
    );
  });

  it('prevents false positives when blocking training crawlers or running preview noindex mode, and keeps alerts free of removed admin URLs', () => {
    const trainingBlockedRules = buildSeparatedCrawlerRules({ blockAiTraining: true });
    const trainingBlockedCheck = runOperationalMonitoringChecks({
      expectedOrigin: CURRENT_DEPLOYED_PRODUCTION_ORIGIN,
      indexingAllowedOverride: true,
      robotsRulesOverride: { rules: trainingBlockedRules },
    });
    expect(trainingBlockedCheck.alerts.some((a) => a.issueKey === 'AI_SEARCH_CRAWLER_BLOCKED')).toBe(false);

    const previewCheck = runOperationalMonitoringChecks({
      expectedOrigin: CURRENT_DEPLOYED_PRODUCTION_ORIGIN,
      indexingAllowedOverride: false,
      robotsRulesOverride: { rules: [{ userAgent: '*', disallow: '/' }] },
    });
    expect(previewCheck.alerts.some((a) => a.issueKey === 'AI_SEARCH_CRAWLER_BLOCKED')).toBe(false);

    const monitors = buildPhase9ProductionMonitoringSnapshot();
    for (const m of monitors) {
      expect(m.recoveryAction).not.toContain('/admin/seo/operations');
      expect(m.alertMessage).not.toContain('001..005');
    }
  });

  it('never leaks secrets, tokens, or env var names across telemetry redaction, client scan, and unauthenticated cron probes', async () => {
    const redacted = redactMonitorTelemetry(
      'Failed Bearer eyJhbGciOiJIUzI1NiJ9.payloadvalue.sig and key re_1234567890abcdef in header'
    );
    expect(redacted).not.toContain('re_1234567890abcdef');
    expect(redacted).not.toContain('eyJhbGciOiJIUzI1NiJ9');
    expect(redacted).toContain('[REDACTED]');

    const secretScan = verifyNoClientServiceRoleExposure();
    expect(secretScan.clean).toBe(true);
    expect(secretScan.exposedFiles).toEqual([]);

    const unauthCron = await cronGet(new Request('http://localhost/api/seo/cron/technical_audit'), {
      params: Promise.resolve({ job: 'technical_audit' }),
    });
    expect(unauthCron.status).toBe(401);
    const bodyText = await unauthCron.text();
    expect(bodyText).not.toContain('CRON_SECRET');
    expect(bodyText).not.toContain('SUPABASE');
  });
});
