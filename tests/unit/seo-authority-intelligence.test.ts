import { describe, expect, it } from 'vitest';
import { GET as entityGet } from '@/app/api/seo/authority/entity/route';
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

describe('Phase 5 — Digital Authority, Reputation & Trust Intelligence', () => {
  it('builds verified entity graph anchored on single Pimpalner 424306 office and flags entity mismatches', () => {
    const graph = buildCanonicalAuthorityEntityGraph();
    expect(graph.verifiedFacts.verifiedPin).toBe('424306');
    expect(graph.nodes.some((n) => n.nodeKey === 'firm:shirsath-associates')).toBe(true);
    expect(graph.nodes.filter((n) => n.nodeType === 'district').length).toBe(4);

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

  it('audits third-party NAP listings, catches 424305 vs 424306 PIN discrepancies, blocks SSRF URLs, and sanitizes untrusted HTML', () => {
    const baseline = getBaselineNapListingsAndSources();
    expect(baseline.baselineNap.some((l) => l.discrepancyStatus === 'pin_mismatch' && l.observedPin === '424305')).toBe(true);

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

    const ssrfAttempt = auditNapDirectoryListing({
      directoryName: 'Internal Host',
      listingUrl: 'http://127.0.0.1:8080/admin',
      observedName: 'Test',
      observedAddress: 'Pimpalner',
    });
    expect(ssrfAttempt.ok).toBe(false);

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
      expect(mention.mention.sentimentOrAccuracy).toBe('inaccurate_nap');
    }
  });

  it('assesses backlink risk without paid link buying and enforces 10-state external review ethical guardrails', () => {
    const govLink = assessBacklinkQuality({
      sourceUrl: 'https://dhule.dcourts.gov.in/bar-notice',
      targetPath: '/areas-served/dhule',
      anchorTextRaw: 'District Court Dhule Advocates',
    });
    expect(govLink.ok).toBe(true);
    if (govLink.ok) {
      expect(govLink.assessment.qualityTier).toBe('authoritative');
    }

    const spamLink = assessBacklinkQuality({
      sourceUrl: 'https://buy-links-pbn.example/page',
      targetPath: '/',
      anchorTextRaw: '100% guarantee bail win',
    });
    expect(spamLink.ok).toBe(true);
    if (spamLink.ok) {
      expect(spamLink.assessment.qualityTier).toBe('toxic_risk');
      expect(spamLink.assessment.riskFlags.length).toBeGreaterThan(0);
    }

    const unethical = buildScreenedExternalReviewAction({
      actionCode: 'EXT-BAD-1',
      actionType: 'profile_update',
      platformOrUrl: 'https://reviews.example',
      proposedInstruction: 'Buy 10 paid reviews and fake review posts on directory',
    });
    expect(unethical.workflowState).toBe('compliance_blocked');

    const valid = buildScreenedExternalReviewAction({
      actionCode: 'EXT-GOOD-1',
      actionType: 'nap_correction',
      platformOrUrl: 'https://www.justdial.com/',
      proposedInstruction: 'Request manual update of postal PIN on third-party listing to verified Pimpalner PIN 424306.',
    });
    expect(valid.workflowState).toBe('pending_owner_approval');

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
    });
    expect(approved.ok).toBe(true);
    if (approved.ok) {
      expect(approved.action.workflowState).toBe('approved');
    }
  });

  it('fails closed on unauthenticated /api/seo/authority/* requests with X-Robots-Tag: noindex, nofollow', async () => {
    const resEntity = await entityGet(
      new Request('https://shirsath-and-advocates.vercel.app/api/seo/authority/entity')
    );
    expect([401, 503]).toContain(resEntity.status);
    expect(resEntity.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');

    const resNap = await napPost(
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
    expect([401, 503]).toContain(resNap.status);

    const resAction = await actionsPost(
      new Request('https://shirsath-and-advocates.vercel.app/api/seo/authority/actions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Host: 'shirsath-and-advocates.vercel.app',
          Origin: 'https://shirsath-and-advocates.vercel.app',
        },
        body: JSON.stringify({}),
      })
    );
    expect([401, 503]).toContain(resAction.status);
  });
});
