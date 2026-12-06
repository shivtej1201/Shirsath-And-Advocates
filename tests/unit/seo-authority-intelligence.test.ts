import { describe, expect, it } from 'vitest';
import { GET as entityGet } from '@/app/api/seo/authority/entity/route';
import { GET as mentionsGet, POST as mentionsPost } from '@/app/api/seo/authority/mentions/route';
import { POST as napPost } from '@/app/api/seo/authority/nap/route';
import { POST as actionsPost } from '@/app/api/seo/authority/actions/route';
import { getRolePermissions } from '@/lib/seo-intelligence/auth';
import {
  auditEntityParityAgainstObserved,
  buildCanonicalAuthorityEntityGraph,
} from '@/lib/seo-intelligence/authority/entity-graph';
import {
  assessBacklinkQuality,
  auditNapDirectoryListing,
  createSanitizedBrandMention,
  getBaselineNapListingsAndSources,
  sanitizeUntrustedHtmlText,
} from '@/lib/seo-intelligence/authority/nap-and-backlinks';
import {
  buildScreenedExternalReviewAction,
  transitionExternalReviewAction,
} from '@/lib/seo-intelligence/authority/review-workflow';
import { generateSeoCommandCenterExport } from '@/lib/seo-intelligence/exports';
import {
  fetchSafeExternalResource,
  resolveAndValidateExternalUrl,
} from '@/lib/seo-intelligence/url-safety';
import {
  InMemoryWorkerRunStore,
  executeSeoWorkerJob,
} from '@/lib/seo-intelligence/workers/runner';

describe('Phase 5 — Digital Authority, Reputation & Trust Intelligence (Complete)', () => {
  it('builds verified entity graph across firm, 3 advocates, 8 practices, 4 districts, 39 locations, 26 topics and single Pimpalner 424306 office', () => {
    const graph = buildCanonicalAuthorityEntityGraph();
    expect(graph.verifiedFacts.verifiedPin).toBe('424306');
    expect(graph.nodes.some((n) => n.nodeKey === 'firm:shirsath-associates')).toBe(true);
    expect(graph.nodes.filter((n) => n.nodeType === 'advocate').length).toBe(3);
    expect(graph.nodes.filter((n) => n.nodeType === 'practice').length).toBe(8);
    expect(graph.nodes.filter((n) => n.nodeType === 'district').length).toBe(4);
    expect(graph.nodes.filter((n) => n.nodeType === 'location').length).toBe(39);
    expect(graph.nodes.filter((n) => n.nodeType === 'legal_topic').length).toBe(26);

    const clean = auditEntityParityAgainstObserved({
      firmName: graph.verifiedFacts.firmName,
      principalAdvocate: graph.verifiedFacts.principalAdvocate,
      qualifications: graph.verifiedFacts.qualifications,
      postalPin: '424306',
      phone: '+91 7887512383',
      claimsStandaloneBranch: false,
    });
    expect(clean.parityScore).toBe(100);
    expect(clean.mismatches).toEqual([]);

    const mismatch = auditEntityParityAgainstObserved({
      postalPin: '424305',
      claimsStandaloneBranch: true,
    });
    expect(mismatch.parityScore).toBeLessThan(100);
    expect(mismatch.mismatches.length).toBe(2);
  });

  it('audits third-party NAP listings, catches 424305 vs 424306 PIN discrepancies, includes official legal sources, and sanitizes untrusted HTML', () => {
    const baseline = getBaselineNapListingsAndSources();
    expect(
      baseline.baselineNap.some(
        (l) => l.discrepancyStatus === 'pin_mismatch' && l.observedPin === '424305'
      )
    ).toBe(true);
    expect(baseline.officialSources.some((s) => s.category === 'india_code')).toBe(true);
    expect(baseline.officialSources.some((s) => s.category === 'bombay_high_court')).toBe(true);
    expect(baseline.officialSources.some((s) => s.category === 'land_records')).toBe(true);
    expect(baseline.officialSources.some((s) => s.category === 'maharashtra_govt')).toBe(true);

    const falseBranch = auditNapDirectoryListing({
      directoryName: 'Unknown Directory',
      listingUrl: 'https://directory.example.org/shirsath',
      observedName: 'Shirsath & Associates Pune Branch',
      observedAddress: 'MG Road, Pune',
      observedPin: '411001',
      claimsExternalBranch: true,
    });
    expect(falseBranch.ok).toBe(true);
    if (falseBranch.ok) {
      expect(falseBranch.record.discrepancyStatus).toBe('false_branch_claim');
    }

    const xssCleaned = sanitizeUntrustedHtmlText(
      '<div>Shirsath &amp; Associates<script>alert("xss")</script> <img src=x onerror=fetch("bad")> मराठी</div>'
    );
    expect(xssCleaned).not.toContain('<script');
    expect(xssCleaned).not.toContain('onerror=');
    expect(xssCleaned).toContain('मराठी');

    const mention = createSanitizedBrandMention({
      sourceUrl: 'https://news.example.org/dhule-bar',
      titleRaw: '<b>Dhule Bar Event</b><script>bad()</script>',
      snippetRaw: 'Mentions Pimpalner PIN 424305 listing correction.',
      mentionType: 'news',
      observedAt: '2026-12-06',
    });
    expect(mention.ok).toBe(true);
    if (mention.ok) {
      expect(mention.mention.titleSanitized).toBe('Dhule Bar Event');
      expect(mention.mention.verificationStatus).toBe('unverified_snippet');
      expect(mention.mention.sentimentOrAccuracy).toBe('inaccurate_nap');
    }
  });

  it('enforces hardened SSRF protection against private IPs, DNS rebinding, unsafe redirects, and oversized bodies', async () => {
    // DNS rebinding attempt where public-looking host resolves to 127.0.0.1
    const dnsRebindBlocked = await resolveAndValidateExternalUrl(
      'https://rebind-test.example/path',
      async () => [{ address: '127.0.0.1', family: 4 }]
    );
    expect(dnsRebindBlocked.valid).toBe(false);
    expect(dnsRebindBlocked.reason).toContain('DNS rebinding');

    // Redirect pointing to AWS metadata 169.254.169.254 blocked cleanly
    const redirectBlocked = await fetchSafeExternalResource({
      url: 'https://public-legal.example/start',
      dnsLookupFn: async () => [{ address: '93.184.216.34', family: 4 }],
      fetchImpl: async () =>
        new Response(null, {
          status: 302,
          headers: { Location: 'https://169.254.169.254/latest/meta-data' },
        }),
    });
    expect(redirectBlocked.ok).toBe(false);

    // Oversized body enforces maxBytes truncation cleanly
    const largeChunk = new Uint8Array(4096).fill(65);
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(largeChunk);
        controller.close();
      },
    });
    const boundedRes = await fetchSafeExternalResource({
      url: 'https://public-legal.example/doc',
      maxBytes: 1024,
      dnsLookupFn: async () => [{ address: '93.184.216.34', family: 4 }],
      fetchImpl: async () => new Response(stream, { status: 200 }),
    });
    expect(boundedRes.ok).toBe(true);
    expect(boundedRes.truncated).toBe(true);
    expect(boundedRes.bodyText.length).toBeLessThanOrEqual(1024);
  });

  it('classifies backlinks across 8 categories and enforces 10-state external review ethical guardrails', () => {
    const govLink = assessBacklinkQuality({
      sourceUrl: 'https://dhule.dcourts.gov.in/bar-notice',
      targetPath: '/areas-served/dhule',
      anchorTextRaw: 'District Court Dhule Advocates',
    });
    expect(govLink.ok).toBe(true);
    if (govLink.ok) {
      expect(govLink.assessment.qualityTier).toBe('authoritative');
      expect(govLink.assessment.category).toBe('gov_judiciary');
    }

    const spamLink = assessBacklinkQuality({
      sourceUrl: 'https://buy-links-pbn.example/page',
      targetPath: '/',
      anchorTextRaw: '100% guarantee bail win',
      linkStatus: 'lost',
    });
    expect(spamLink.ok).toBe(true);
    if (spamLink.ok) {
      expect(spamLink.assessment.qualityTier).toBe('toxic_risk');
      expect(spamLink.assessment.category).toBe('suspicious');
      expect(spamLink.assessment.linkStatus).toBe('lost');
    }

    const unethical = buildScreenedExternalReviewAction({
      actionCode: 'EXT-BAD-1',
      actionType: 'profile_update',
      platformOrUrl: 'https://reviews.example',
      proposedInstruction: 'Buy 10 paid reviews and unsolicited bulk outreach on directory',
    });
    expect(unethical.complianceStatus).toBe('blocked');
    expect(unethical.workflowState).toBe('review_required');

    const valid = buildScreenedExternalReviewAction({
      actionCode: 'EXT-GOOD-1',
      actionType: 'nap_correction',
      platformOrUrl: 'https://www.justdial.com/',
      proposedInstruction:
        'Request manual update of postal PIN on third-party listing to verified Pimpalner PIN 424306.',
    });
    expect(valid.complianceStatus).toBe('compliant');
    expect(valid.workflowState).toBe('awaiting_approval');

    const analystBlocked = transitionExternalReviewAction({
      action: valid,
      targetState: 'approved',
      permissions: getRolePermissions('analyst'),
    });
    expect(analystBlocked.ok).toBe(false);
    if (!analystBlocked.ok) {
      expect(analystBlocked.errorCode).toBe('FORBIDDEN_ROLE');
    }

    const approved = transitionExternalReviewAction({
      action: valid,
      targetState: 'approved',
      permissions: getRolePermissions('owner'),
      reviewerId: 'owner-1',
    });
    expect(approved.ok).toBe(true);
    if (!approved.ok) return;
    expect(approved.action.workflowState).toBe('approved');
    expect(approved.action.actionHistory.length).toBe(2);

    const completed = transitionExternalReviewAction({
      action: approved.action,
      targetState: 'action_completed',
      permissions: getRolePermissions('owner'),
      reviewerId: 'owner-1',
    });
    expect(completed.ok).toBe(true);
    if (!completed.ok) return;
    expect(completed.action.workflowState).toBe('action_completed');
  });

  it('runs Phase 5 authority workers cleanly with retry/idempotency and exports valid authority workbooks', async () => {
    const store = new InMemoryWorkerRunStore();
    const run1 = await executeSeoWorkerJob({
      jobName: 'authority_brand_monitor',
      triggerSource: 'cron',
      idempotencyKey: 'auth-weekly-2026-12-07',
      store,
    });
    expect(run1.run.status).toBe('completed');
    expect(run1.run.rowsProcessed).toBeGreaterThan(75);

    const dup = await executeSeoWorkerJob({
      jobName: 'authority_brand_monitor',
      triggerSource: 'cron',
      idempotencyKey: 'auth-weekly-2026-12-07',
      store,
    });
    expect(dup.deduplicated).toBe(true);

    const run2 = await executeSeoWorkerJob({
      jobName: 'authority_source_freshness',
      triggerSource: 'cron',
      idempotencyKey: 'auth-fresh-2026-12-07',
      store,
    });
    expect(run2.run.status).toBe('completed');
    expect(run2.run.rowsProcessed).toBe(6);

    const run3 = await executeSeoWorkerJob({
      jobName: 'authority_monthly_digest',
      triggerSource: 'cron',
      idempotencyKey: 'auth-digest-2026-12-01',
      store,
    });
    expect(run3.run.status).toBe('completed');

    const exportXlsx = await generateSeoCommandCenterExport({ format: 'xlsx', scope: 'authority' });
    expect(exportXlsx.buffer.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]))).toBe(
      true
    );
  });

  it('fails closed on unauthenticated /api/seo/authority/* requests with X-Robots-Tag: noindex, nofollow', async () => {
    for (const handler of [entityGet, mentionsGet]) {
      const res = await handler(
        new Request('https://shirsath-and-advocates.vercel.app/api/seo/authority/entity')
      );
      expect([401, 503]).toContain(res.status);
      expect(res.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    }

    for (const handler of [napPost, mentionsPost, actionsPost]) {
      const res = await handler(
        new Request('https://shirsath-and-advocates.vercel.app/api/seo/authority/nap', {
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
