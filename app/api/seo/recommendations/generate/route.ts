import {
  authenticateSeoAdmin,
  buildAdminPanelDisabledResponse,
  buildSeoApiResponse,
  isAdminPanelEnabled,
} from '@/lib/seo-intelligence/auth';
import { detectContentOpportunities } from '@/lib/seo-intelligence/content-gap';
import { recordSeoAuditLog } from '@/lib/seo-intelligence/db';
import { generateRecommendationsFromOpportunities } from '@/lib/seo-intelligence/recommendations';
import { createSupabaseServiceClient, isSupabaseConfigured } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const auth = await authenticateSeoAdmin({
    request,
    requiredPermission: 'canGenerateProposals',
  });
  if (!auth.ok) {
    return auth.response;
  }
  if (!isAdminPanelEnabled()) {
    return buildAdminPanelDisabledResponse(auth.requestId);
  }

  const opportunities = detectContentOpportunities({});
  const recommendations = generateRecommendationsFromOpportunities(opportunities);

  if (!isSupabaseConfigured()) {
    return buildSeoApiResponse(
      { ok: true, persisted: false, generatedCount: recommendations.length, recommendations },
      auth.requestId
    );
  }

  const service = createSupabaseServiceClient();
  const nowIso = new Date().toISOString();
  const rows = recommendations.map((r) => ({
    rec_code: r.recCode,
    affected_path: r.affectedPath,
    category: r.category,
    query_or_issue: r.queryOrIssue,
    current_state: r.currentState,
    recommended_change: r.recommendedChange,
    evidence: r.evidence,
    priority: r.priority,
    confidence: r.confidence,
    effort: r.effort,
    expected_hypothesis: r.expectedHypothesis,
    compliance_status: r.complianceStatus,
    updated_at: nowIso,
  }));

  if (rows.length > 0) {
    await service
      .from('seo_optimization_recommendations')
      .upsert(rows, { onConflict: 'rec_code' });
  }

  await recordSeoAuditLog({
    actorUserId: auth.user.id,
    action: 'RECOMMENDATIONS_GENERATED',
    resourceType: 'seo_optimization_recommendation',
    metadata: { generatedCount: recommendations.length },
    requestId: auth.requestId,
  });

  return buildSeoApiResponse(
    { ok: true, persisted: true, generatedCount: recommendations.length, recommendations },
    auth.requestId
  );
}
