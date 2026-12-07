import {
  authenticateSeoAdmin,
  buildSeoApiResponse,
} from '@/lib/seo-intelligence/auth';
import {
  buildSearchOpportunityDatabase,
  buildTopicalAuthorityClusters,
  evaluateAllExpansionCandidates,
} from '@/lib/seo/coverage-expansion';
import {
  evaluatePdfTemplateCompliance,
  evaluateResearchClustersForExpansion,
  inspectImportedWorkbook,
  reconcileWorkbookLocations,
} from '@/lib/seo/research-import';

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canViewDashboard' });
  if (!auth.ok) {
    return auth.response;
  }

  const candidates = evaluateAllExpansionCandidates();
  const opportunities = buildSearchOpportunityDatabase();
  const clusters = buildTopicalAuthorityClusters();
  const workbookAudit = inspectImportedWorkbook();
  const locationReconciliation = reconcileWorkbookLocations();
  const intentClusters = evaluateResearchClustersForExpansion();
  const pdfTemplateAudit = evaluatePdfTemplateCompliance();

  const summary = {
    existingIndexablePages: 742,
    totalCandidateEvaluations: candidates.length,
    createDraftsAwaitingApproval: candidates.filter((c) => c.decision === 'CREATE').length,
    expandExistingTargets: candidates.filter((c) => c.decision === 'EXPAND').length,
    mergedIntoCanonical: candidates.filter((c) => c.decision === 'MERGE').length,
    rejectedDoNotCreate: candidates.filter((c) => c.decision === 'DO NOT CREATE').length,
    totalUnifiedQueryRows: opportunities.length,
    topicalClustersCount: clusters.length,
    importedKeywordsCount: workbookAudit.sheetCounts.keywords,
    importedLocationsCount: workbookAudit.sheetCounts.locations,
    rejectedDoorwayCombosCount: workbookAudit.sheetCounts.pageCombos,
    intentClustersCount: intentClusters.length,
    holdForLegalReviewCount: intentClusters.filter((c) => c.decision === 'HOLD FOR LEGAL REVIEW')
      .length,
  };

  return buildSeoApiResponse(
    {
      ok: true,
      summary,
      candidates,
      clusters,
      sampleOpportunities: opportunities.slice(0, 100),
      researchImport: {
        audit: workbookAudit,
        locationReconciliationSummary: {
          totalRows: locationReconciliation.length,
          talukaMismatches: locationReconciliation.filter((l) => l.talukaMismatch).map((l) => l.cityOrArea),
          missingCourts: workbookAudit.locationsMissingLocalCourtCount,
          unapprovedSubLocations: locationReconciliation.filter(
            (l) => l.reconciliationStatus === 'sub_taluka_or_urban_area_unapproved'
          ).length,
        },
        intentClusters,
        pdfTemplateAudit,
      },
    },
    auth.requestId
  );
}
