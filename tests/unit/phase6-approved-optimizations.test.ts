import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { areasServedEn } from '@/content/locations/en';
import { areasServedMr } from '@/content/locations/mr';
import { practiceLocationMr } from '@/content/practice-location/mr';
import { buildAreasServedDistrictEntityGraph } from '@/lib/entities/entity-jsonld';
import { getDistrictBySlug } from '@/lib/location-directory';
import {
  PUBLICATION_LIFECYCLE_STATES,
  resolveDraftLifecycleState,
  type BilingualDraftApprovalWorkflowState,
  type BilingualPublicationPreconditions,
} from '@/lib/seo/expansion-governance';
import {
  PHASE9_2_BILINGUAL_DRAFTS,
  PHASE9_2_EXPAND_BLUEPRINTS,
} from '@/lib/seo/phase9-2-bilingual-expansion';

const ALL_PRECONDITIONS_TRUE: BilingualPublicationPreconditions = {
  advocateApproved: true,
  ownerApproved: true,
  legalContentValidated: true,
  bilingualParityValidated: true,
  canonicalHreflangValidated: true,
  indexabilityValidated: true,
  sitemapInclusionValidated: true,
};

const BASE_WORKFLOW: BilingualDraftApprovalWorkflowState = {
  targetId: 'P9_2-DRAFT-WILLS-SUCCESSION',
  currentState: 'DRAFT',
  workflowVersion: 1,
  versionReviewed: 'v1',
  contentHash: 'sha256-test',
  authorUserId: 'author-1',
  isPublicIndexable: false,
  inSitemap: false,
  advocateApproval: null,
  ownerApproval: null,
  changesRequestedLog: [],
  revisionHistory: [],
  processedRequestIds: [],
};

describe('Phase 6 — Approved SEO Optimizations & Publication Lifecycle Gates', () => {
  it('enforces the 3-state publication lifecycle (DRAFT_READY, PUBLICATION_APPROVED, PUBLISHED)', () => {
    expect(PUBLICATION_LIFECYCLE_STATES).toEqual([
      'DRAFT_READY',
      'PUBLICATION_APPROVED',
      'PUBLISHED',
    ]);

    const draftRes = resolveDraftLifecycleState(BASE_WORKFLOW, ALL_PRECONDITIONS_TRUE);
    expect(draftRes.lifecycleState).toBe('DRAFT_READY');
    expect(draftRes.indexable).toBe(false);
    expect(draftRes.inSitemap).toBe(false);
    expect(draftRes.publiclyPromoted).toBe(false);

    const signOff = {
      reviewerUserId: 'rev-1',
      reviewerEmail: 'advocate@example.com',
      reviewerRole: 'reviewer' as const,
      versionReviewed: 'v1',
      contentHashReviewed: 'sha256-test',
      comments: 'Reviewed',
      decidedAt: '2026-12-13T18:00:00.000Z',
      requestId: 'req-1',
    };

    const approvedRes = resolveDraftLifecycleState(
      {
        ...BASE_WORKFLOW,
        currentState: 'OWNER_APPROVED',
        advocateApproval: signOff,
        ownerApproval: { ...signOff, reviewerUserId: 'owner-1', reviewerRole: 'owner' },
      },
      ALL_PRECONDITIONS_TRUE
    );
    expect(approvedRes.lifecycleState).toBe('PUBLICATION_APPROVED');
    expect(approvedRes.indexable).toBe(false);
    expect(approvedRes.inSitemap).toBe(false);

    const publishedWithoutSignOff = resolveDraftLifecycleState(
      {
        ...BASE_WORKFLOW,
        currentState: 'PUBLISHED',
        isPublicIndexable: true,
        inSitemap: true,
        advocateApproval: null,
        ownerApproval: null,
      },
      ALL_PRECONDITIONS_TRUE
    );
    expect(publishedWithoutSignOff.lifecycleState).toBe('DRAFT_READY');
    expect(publishedWithoutSignOff.indexable).toBe(false);

    const publishedValid = resolveDraftLifecycleState(
      {
        ...BASE_WORKFLOW,
        currentState: 'PUBLISHED',
        isPublicIndexable: true,
        inSitemap: true,
        advocateApproval: signOff,
        ownerApproval: { ...signOff, reviewerUserId: 'owner-1', reviewerRole: 'owner' },
      },
      ALL_PRECONDITIONS_TRUE
    );
    expect(publishedValid.lifecycleState).toBe('PUBLISHED');
    expect(publishedValid.indexable).toBe(true);
    expect(publishedValid.inSitemap).toBe(true);
    expect(publishedValid.publiclyPromoted).toBe(true);
  });

  it('keeps both held drafts and all 6 Phase 9.2 enrichments excluded from sitemap at 742 URLs', () => {
    const smUrls = new Set(sitemap().map((e) => new URL(e.url).pathname));
    expect(smUrls.size).toBe(742);

    for (const draft of PHASE9_2_BILINGUAL_DRAFTS) {
      expect(draft.publicationState).toBe('DRAFT');
      expect(draft.indexable).toBe(false);
      expect(draft.inSitemap).toBe(false);
      expect(smUrls.has(draft.en.urlPath)).toBe(false);
      expect(smUrls.has(draft.mr.urlPath)).toBe(false);
    }

    for (const bp of PHASE9_2_EXPAND_BLUEPRINTS) {
      expect(bp.workflowState).toBe('REVIEW_PENDING');
    }
  });

  it('provides factual EN/MR District Hub FAQs with FAQPage JSON-LD and clean Marathi meta lengths', () => {
    for (const slug of ['dhule', 'nashik', 'pune', 'nandurbar'] as const) {
      expect(areasServedEn.districts[slug].faqs?.length).toBe(2);
      expect(areasServedMr.districts[slug].faqs?.length).toBe(2);

      const mrDesc = areasServedMr.districts[slug].seoDescription;
      expect(mrDesc.length).toBeGreaterThanOrEqual(125);
      expect(mrDesc.length).toBeLessThanOrEqual(162);

      for (const locale of ['en', 'mr'] as const) {
        const resolved = getDistrictBySlug(locale, slug)!;
        expect(resolved.faqs).toHaveLength(2);
        const graph = buildAreasServedDistrictEntityGraph({
          locale,
          district: resolved,
          breadcrumbs: [{ name: 'Home', path: locale === 'en' ? '/' : '/mr' }],
        });
        const faqNode = graph.find((n) => n['@type'] === 'FAQPage');
        expect(faqNode).toBeDefined();

        if (slug === 'nashik' || slug === 'pune') {
          expect(JSON.stringify(resolved.faqs)).not.toMatch(/Aurangabad|औरंगाबाद|Mumbai|मुंबई/i);
        }
      }
    }
  });

  it('ensures all 16 Marathi Practice x District meta descriptions stay factual, unique, and within 125-162 chars', () => {
    const descriptions = Object.values(practiceLocationMr.pages).map((p) => p.seoDescription);
    expect(descriptions.length).toBe(16);
    expect(new Set(descriptions).size).toBe(16);
    for (const desc of descriptions) {
      expect(desc.length).toBeGreaterThanOrEqual(125);
      expect(desc.length).toBeLessThanOrEqual(162);
    }
  });
});
