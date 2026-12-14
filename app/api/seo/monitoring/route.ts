import {
  authenticateSeoAdmin,
  buildAdminPanelDisabledResponse,
  buildSeoApiResponse,
  isAdminPanelEnabled,
} from '@/lib/seo-intelligence/auth';
import {
  buildPhase9ProductionMonitoringSnapshot,
  buildPhase9SearchIntelligenceBaseline,
  buildUnifiedSearchIntelligenceDashboard,
  evaluatePhase9ApprovalBlockers,
  inspectPhase9EnvironmentAndMigrationStatus,
  verifyNoClientServiceRoleExposure,
} from '@/lib/seo/phase9-production-readiness';

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canViewDashboard' });
  if (!auth.ok) {
    return auth.response;
  }
  if (!isAdminPanelEnabled()) {
    return buildAdminPanelDisabledResponse(auth.requestId);
  }

  return buildSeoApiResponse(
    {
      ok: true,
      environmentAndMigrations: inspectPhase9EnvironmentAndMigrationStatus(),
      clientSecretSafety: verifyNoClientServiceRoleExposure(),
      monitors: buildPhase9ProductionMonitoringSnapshot(),
      approvalBlockers: evaluatePhase9ApprovalBlockers(),
      searchIntelligenceBaseline: buildPhase9SearchIntelligenceBaseline(),
      unifiedIntelligenceReports: buildUnifiedSearchIntelligenceDashboard(),
    },
    auth.requestId
  );
}
