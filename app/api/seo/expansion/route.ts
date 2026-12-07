import {
  authenticateSeoAdmin,
  buildSeoApiResponse,
} from '@/lib/seo-intelligence/auth';
import {
  buildSearchOpportunityDatabase,
  buildTopicalAuthorityClusters,
  evaluateAllExpansionCandidates,
} from '@/lib/seo/coverage-expansion';

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canViewDashboard' });
  if (!auth.ok) {
    return auth.response;
  }

  const candidates = evaluateAllExpansionCandidates();
  const opportunities = buildSearchOpportunityDatabase();
  const clusters = buildTopicalAuthorityClusters();

  const summary = {
    existingIndexablePages: 742,
    totalCandidateEvaluations: candidates.length,
    createDraftsAwaitingApproval: candidates.filter((c) => c.decision === 'CREATE').length,
    expandExistingTargets: candidates.filter((c) => c.decision === 'EXPAND').length,
    mergedIntoCanonical: candidates.filter((c) => c.decision === 'MERGE').length,
    rejectedDoNotCreate: candidates.filter((c) => c.decision === 'DO NOT CREATE').length,
    totalUnifiedQueryRows: opportunities.length,
    topicalClustersCount: clusters.length,
  };

  return buildSeoApiResponse(
    {
      ok: true,
      summary,
      candidates,
      clusters,
      sampleOpportunities: opportunities.slice(0, 100),
    },
    auth.requestId
  );
}
