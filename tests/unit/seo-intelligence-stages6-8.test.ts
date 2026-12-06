import { describe, expect, it } from 'vitest';
import { detectCannibalizationGroups } from '@/lib/seo-intelligence/cannibalization';
import { detectContentOpportunities } from '@/lib/seo-intelligence/content-gap';
import {
  applyRecommendationStateTransition,
  buildComplianceCheckedRecommendation,
} from '@/lib/seo-intelligence/recommendations';
import {
  getGeoBenchmarkSummary,
  validateManualAiObservation,
} from '@/lib/seo-intelligence/geo-monitor';
import { getLocalSeoIntelligenceSummary } from '@/lib/seo-intelligence/local-intelligence';
import {
  detectTechnicalIssuesFromInventory,
  reconcileTechnicalIssues,
} from '@/lib/seo-intelligence/technical-monitor';
import { validateExternalHttpsUrl } from '@/lib/seo-intelligence/url-safety';

describe('Command Center Stages 6-8 — Cannibalization, Compliance Approvals, GEO/Local & Tech Lifecycle', () => {
  it('detects cannibalization separately per provider and recommends non-destructive actions only', () => {
    const groups = detectCannibalizationGroups({
      providerCode: 'google_search_console',
      observations: [
        {
          providerCode: 'google_search_console',
          observedDate: '2026-12-05',
          queryText: 'property advocate dhule',
          canonicalPath: '/practice/property-law/dhule',
          country: 'ind',
          device: 'mobile',
          searchAppearance: 'standard',
          clicks: 8,
          impressions: 120,
          ctr: 0.066,
          position: 5.0,
        },
        {
          providerCode: 'google_search_console',
          observedDate: '2026-12-05',
          queryText: 'property advocate dhule',
          canonicalPath: '/property-lawyers-in-dhule',
          country: 'ind',
          device: 'mobile',
          searchAppearance: 'standard',
          clicks: 3,
          impressions: 80,
          ctr: 0.037,
          position: 8.0,
        },
        {
          providerCode: 'bing_webmaster',
          observedDate: '2026-12-05',
          queryText: 'property advocate dhule',
          canonicalPath: '/areas-served/dhule',
          country: 'ind',
          device: 'all',
          searchAppearance: 'bing_organic',
          clicks: 1,
          impressions: 50,
          ctr: 0.02,
          position: 9.0,
        },
      ],
    });

    expect(groups).toHaveLength(1);
    expect(groups[0].competingPaths).toEqual([
      '/practice/property-law/dhule',
      '/property-lawyers-in-dhule',
    ]);
    expect(groups[0].recommendedAction).not.toMatch(/delete|noindex/i);
  });

  it('enforces Bar Council compliance gates and role checks on recommendation approval transitions', () => {
    const blocked = buildComplianceCheckedRecommendation({
      recCode: 'REC-BAD',
      affectedPath: '/practice/criminal-law',
      category: 'COPY',
      queryOrIssue: 'test',
      currentState: 'old',
      recommendedChange: 'Claim to be No. 1 best lawyer with standalone office in Pune',
      evidence: {},
      priority: 'high',
      confidence: 0.8,
      effort: 'low',
      expectedHypothesis: 'test',
    });
    expect(blocked.complianceStatus).toBe('blocked');

    const blockApprove = applyRecommendationStateTransition({
      existing: blocked,
      nextApprovalStatus: 'approved',
      actorCanApprove: true,
    });
    expect(blockApprove).toMatchObject({ ok: false, errorCode: 'COMPLIANCE_BLOCKED' });

    const compliant = buildComplianceCheckedRecommendation({
      recCode: 'REC-OK',
      affectedPath: '/practice/criminal-law',
      category: 'META',
      queryOrIssue: 'criminal bail procedure',
      currentState: 'old',
      recommendedChange: 'Clarify bail and remand court jurisdiction summary in plain factual wording.',
      evidence: {},
      priority: 'medium',
      confidence: 0.85,
      effort: 'low',
      expectedHypothesis: 'Improves snippet clarity without promotional framing.',
    });
    expect(compliant.complianceStatus).toBe('compliant');

    const unapprovedImpl = applyRecommendationStateTransition({
      existing: compliant,
      nextImplementationStatus: 'implemented',
      actorCanApprove: true,
    });
    expect(unapprovedImpl).toMatchObject({ ok: false, errorCode: 'APPROVAL_REQUIRED' });

    const roleDenied = applyRecommendationStateTransition({
      existing: compliant,
      nextApprovalStatus: 'approved',
      actorCanApprove: false,
    });
    expect(roleDenied).toMatchObject({ ok: false, status: 403, errorCode: 'INSUFFICIENT_ROLE' });

    const approved = applyRecommendationStateTransition({
      existing: compliant,
      nextApprovalStatus: 'approved',
      actorCanApprove: true,
    });
    expect(approved.ok).toBe(true);

    const opps = detectContentOpportunities({});
    expect(Array.isArray(opps)).toBe(true);
  });

  it('validates 260 GEO queries, SSRF URL rules, 4-district/39-location Pimpalner NAP, and issue lifecycle', () => {
    const geo = getGeoBenchmarkSummary({ limit: 300 });
    expect(geo.totalQueries).toBe(260);
    expect(geo.enCount).toBe(130);
    expect(geo.mrCount).toBe(130);
    expect(geo.items[0].aiCitationStatus).toBe('UNMEASURED_PENDING_VERIFIED_OBSERVATION');

    expect(validateExternalHttpsUrl('http://127.0.0.1:8080/admin').valid).toBe(false);
    expect(validateExternalHttpsUrl('https://169.254.169.254/latest/meta-data').valid).toBe(false);
    expect(validateExternalHttpsUrl('https://10.0.0.1/internal').valid).toBe(false);
    expect(validateExternalHttpsUrl('https://localhost/test').valid).toBe(false);
    expect(validateExternalHttpsUrl('https://indiankanoon.org/doc/12345').valid).toBe(true);

    const badGeo = validateManualAiObservation({
      benchmarkQueryId: 'EN-001',
      provider: 'perplexity',
      observedDate: '2026-12-06',
      resultUrl: 'http://192.168.1.1/ssrf',
      firmMentioned: true,
      advocateMentioned: false,
      websiteCited: false,
      evidenceNote: 'Invalid SSRF attempt',
    });
    expect(badGeo.ok).toBe(false);

    const goodGeo = validateManualAiObservation(
      {
        benchmarkQueryId: 'EN-001',
        provider: 'perplexity',
        observedDate: '2026-12-06',
        resultUrl: 'https://www.perplexity.ai/search/test',
        citedSourceUrl: 'https://shirsath-and-advocates.vercel.app/',
        firmMentioned: true,
        advocateMentioned: true,
        websiteCited: true,
        citationPosition: 1,
        evidenceNote: 'Observed manual citation check',
      },
      true
    );
    expect(goodGeo.ok).toBe(true);
    if (goodGeo.ok) {
      expect(goodGeo.observation.visibilityStage).toBe('ai_citation');
      expect(goodGeo.observation.verificationStatus).toBe('verified');
    }

    const local = getLocalSeoIntelligenceSummary();
    expect(local.singleOfficeRule.verifiedPin).toBe('424306');
    expect(local.singleOfficeRule.hasStandaloneBranches).toBe(false);
    expect(local.districts).toHaveLength(4);
    expect(local.locations).toHaveLength(39);

    const initialIssues = detectTechnicalIssuesFromInventory('2026-12-06T00:00:00Z');
    const syntheticIssue = {
      issueKey: 'MISSING_CANONICAL',
      issueType: 'TECHNICAL',
      severity: 'high' as const,
      status: 'open' as const,
      affectedPath: '/about',
      evidence: {},
      firstDetectedAt: '2026-12-01T00:00:00Z',
      lastDetectedAt: '2026-12-01T00:00:00Z',
    };
    const resolved = reconcileTechnicalIssues({
      existing: [syntheticIssue],
      detected: initialIssues,
      nowIso: '2026-12-06T01:00:00Z',
    });
    expect(resolved.find((r) => r.issueKey === 'MISSING_CANONICAL')?.status).toBe('resolved');

    const reopened = reconcileTechnicalIssues({
      existing: resolved,
      detected: [...initialIssues, syntheticIssue],
      nowIso: '2026-12-06T02:00:00Z',
    });
    expect(reopened.find((r) => r.issueKey === 'MISSING_CANONICAL')?.status).toBe('reopened');
  });
});
