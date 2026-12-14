import {
  authenticateSeoAdmin,
  buildAdminPanelDisabledResponse,
  buildSeoApiResponse,
  isAdminPanelEnabled,
} from '@/lib/seo-intelligence/auth';
import { discoverGrowthOpportunities } from '@/lib/seo-intelligence/growth/discovery-and-intent';

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canViewDashboard' });
  if (!auth.ok) {
    return auth.response;
  }
  if (!isAdminPanelEnabled()) {
    return buildAdminPanelDisabledResponse(auth.requestId);
  }

  const url = new URL(request.url);
  const limitParam = Number(url.searchParams.get('limit') ?? '50');
  const signals = discoverGrowthOpportunities(Number.isFinite(limitParam) ? limitParam : 50);

  return buildSeoApiResponse(
    {
      ok: true,
      totalSignals: signals.length,
      signals,
    },
    auth.requestId
  );
}
