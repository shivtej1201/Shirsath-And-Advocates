import {
  authenticateSeoAdmin,
  buildAdminPanelDisabledResponse,
  buildSeoApiResponse,
  isAdminPanelEnabled,
} from '@/lib/seo-intelligence/auth';
import { createSupabaseServiceClient, isSupabaseConfigured } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canViewDashboard' });
  if (!auth.ok) {
    return auth.response;
  }
  if (!isAdminPanelEnabled()) {
    return buildAdminPanelDisabledResponse(auth.requestId);
  }

  if (!isSupabaseConfigured()) {
    return buildSeoApiResponse(
      {
        ok: true,
        telemetryStatus: 'NOT_CONFIGURED',
        groups: [],
      },
      auth.requestId
    );
  }

  const service = createSupabaseServiceClient();
  const { data } = await service
    .from('seo_cannibalization_groups')
    .select('*')
    .order('intent_overlap_score', { ascending: false })
    .limit(100);

  return buildSeoApiResponse({ ok: true, groups: data ?? [] }, auth.requestId);
}
