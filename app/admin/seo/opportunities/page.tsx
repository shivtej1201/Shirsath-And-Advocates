import React from 'react';
import { GrowthDiffsClient } from '@/components/admin/GrowthDiffsClient';
import { RecommendationsClient } from '@/components/admin/RecommendationsClient';
import { getOptionalSeoSession } from '@/lib/seo-intelligence/auth';
import { detectContentOpportunities } from '@/lib/seo-intelligence/content-gap';
import { buildBaselineGrowthDiffCatalog } from '@/lib/seo-intelligence/growth/diff-workflow';
import { generateRecommendationsFromOpportunities } from '@/lib/seo-intelligence/recommendations';

export const dynamic = 'force-dynamic';

export default async function AdminSeoOpportunitiesPage() {
  const session = await getOptionalSeoSession();
  const opportunities = detectContentOpportunities({});
  const recommendations = generateRecommendationsFromOpportunities(opportunities);
  const baselineDiffs = buildBaselineGrowthDiffCatalog();

  return (
    <div className="space-y-8">
      <div className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <h1 className="font-serif text-3xl font-medium text-[#171717]">
          Content Opportunities, Diffs &amp; Human-Approved Queue
        </h1>
        <p className="mt-1 text-xs text-[#6F6A62]">
          {opportunities.length} deterministic baseline opportunities identified across the 742-page
          bilingual architecture. All recommendations and Phase 4 before/after diffs require Bar
          Council compliance clearance and authorized reviewer/owner approval before implementation.
        </p>
      </div>

      <RecommendationsClient
        initialRecommendations={recommendations}
        canApprove={session.permissions?.canApproveChanges ?? false}
        canGenerate={session.permissions?.canGenerateProposals ?? false}
        persisted={session.configured}
      />

      <GrowthDiffsClient
        initialDiffs={baselineDiffs}
        canApprove={session.permissions?.canApproveChanges ?? false}
        persisted={session.configured}
      />
    </div>
  );
}
