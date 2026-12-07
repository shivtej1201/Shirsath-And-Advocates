import {
  authenticateSeoAdmin,
  buildSeoApiResponse,
} from '@/lib/seo-intelligence/auth';
import {
  buildPhase9ProductionMonitoringSnapshot,
  buildPhase9SearchIntelligenceBaseline,
  evaluatePhase9ApprovalBlockers,
  inspectPhase9EnvironmentAndMigrationStatus,
} from '@/lib/seo/phase9-production-readiness';

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canViewDashboard' });
  if (!auth.ok) {
    return auth.response;
  }

  return buildSeoApiResponse(
    {
      ok: true,
      environmentAndMigrations: inspectPhase9EnvironmentAndMigrationStatus(),
      monitors: buildPhase9ProductionMonitoringSnapshot(),
      approvalBlockers: evaluatePhase9ApprovalBlockers(),
      searchIntelligenceBaseline: buildPhase9SearchIntelligenceBaseline(),
    },
    auth.requestId
  );
}
