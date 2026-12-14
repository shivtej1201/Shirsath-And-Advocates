import {
  authenticateSeoAdmin,
  buildAdminPanelDisabledResponse,
  buildSeoApiResponse,
  isAdminPanelEnabled,
} from '@/lib/seo-intelligence/auth';
import { detectContentOpportunities } from '@/lib/seo-intelligence/content-gap';

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canViewDashboard' });
  if (!auth.ok) {
    return auth.response;
  }
  if (!isAdminPanelEnabled()) {
    return buildAdminPanelDisabledResponse(auth.requestId);
  }

  const opportunities = detectContentOpportunities({});
  return buildSeoApiResponse(
    {
      ok: true,
      total: opportunities.length,
      items: opportunities.slice(0, 100),
    },
    auth.requestId
  );
}
