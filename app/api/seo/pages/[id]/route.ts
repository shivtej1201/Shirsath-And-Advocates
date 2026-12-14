import {
  authenticateSeoAdmin,
  buildAdminPanelDisabledResponse,
  buildSeoApiResponse,
  isAdminPanelEnabled,
} from '@/lib/seo-intelligence/auth';
import { getSinglePageIntelligence } from '@/lib/seo-intelligence/inventory-service';

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canViewDashboard' });
  if (!auth.ok) {
    return auth.response;
  }
  if (!isAdminPanelEnabled()) {
    return buildAdminPanelDisabledResponse(auth.requestId);
  }

  const { id } = await context.params;
  const decodedPath = decodeURIComponent(id);
  const record = getSinglePageIntelligence(decodedPath === 'root' ? '/' : decodedPath);

  if (!record) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'NOT_FOUND', message: 'Canonical page not found in inventory.' },
      auth.requestId,
      404
    );
  }

  return buildSeoApiResponse({ ok: true, page: record }, auth.requestId);
}
