import {
  authenticateSeoAdmin,
  buildAdminPanelDisabledResponse,
  buildSeoApiResponse,
  isAdminPanelEnabled,
} from '@/lib/seo-intelligence/auth';
import { buildBaselineGrowthDiffCatalog } from '@/lib/seo-intelligence/growth/diff-workflow';
import { evaluatePostPublicationImpact } from '@/lib/seo-intelligence/growth/impact-tracker';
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
    const baselineDiffs = buildBaselineGrowthDiffCatalog();
    const measurements = baselineDiffs.map((d) =>
      evaluatePostPublicationImpact({ diff: d, windowDays: 28 })
    );
    return buildSeoApiResponse(
      { ok: true, persisted: false, measurements },
      auth.requestId
    );
  }

  const service = createSupabaseServiceClient();
  const { data } = await service
    .from('seo_impact_measurements')
    .select('*')
    .order('measured_at', { ascending: false })
    .limit(100);

  return buildSeoApiResponse(
    { ok: true, persisted: true, measurements: data ?? [] },
    auth.requestId
  );
}
