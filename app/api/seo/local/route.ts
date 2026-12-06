import {
  authenticateSeoAdmin,
  buildSeoApiResponse,
} from '@/lib/seo-intelligence/auth';
import { getLocalSeoIntelligenceSummary } from '@/lib/seo-intelligence/local-intelligence';

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canViewDashboard' });
  if (!auth.ok) {
    return auth.response;
  }

  const summary = getLocalSeoIntelligenceSummary();
  return buildSeoApiResponse({ ok: true, ...summary }, auth.requestId);
}
