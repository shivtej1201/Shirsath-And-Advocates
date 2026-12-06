import {
  authenticateSeoAdmin,
  buildSeoApiResponse,
} from '@/lib/seo-intelligence/auth';
import { getTechnicalMonitorSnapshot } from '@/lib/seo-intelligence/technical-monitor';

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canViewDashboard' });
  if (!auth.ok) {
    return auth.response;
  }

  const snapshot = getTechnicalMonitorSnapshot();
  return buildSeoApiResponse({ ok: true, ...snapshot }, auth.requestId);
}
