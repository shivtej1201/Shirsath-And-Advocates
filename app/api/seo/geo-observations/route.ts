import { z } from 'zod';
import type { Locale } from '@/lib/constants';
import {
  authenticateSeoAdmin,
  buildAdminPanelDisabledResponse,
  buildSeoApiResponse,
  isAdminPanelEnabled,
} from '@/lib/seo-intelligence/auth';
import { recordSeoAuditLog } from '@/lib/seo-intelligence/db';
import {
  getGeoBenchmarkSummary,
  validateManualAiObservation,
} from '@/lib/seo-intelligence/geo-monitor';
import { createSupabaseServiceClient, isSupabaseConfigured } from '@/lib/supabase/server';

const CreateObservationSchema = z.object({
  benchmarkQueryId: z.string().trim().min(3).max(40),
  provider: z.enum([
    'google_ai_overviews',
    'chatgpt_search',
    'perplexity',
    'gemini',
    'claude',
    'manual_web_search',
  ]),
  observedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  resultUrl: z.string().max(1024).nullable().optional(),
  citedSourceUrl: z.string().max(1024).nullable().optional(),
  firmMentioned: z.boolean(),
  advocateMentioned: z.boolean(),
  websiteCited: z.boolean(),
  citationPosition: z.number().int().min(1).max(100).nullable().optional(),
  evidenceNote: z.string().trim().min(5).max(1000),
});

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canViewDashboard' });
  if (!auth.ok) {
    return auth.response;
  }
  if (!isAdminPanelEnabled()) {
    return buildAdminPanelDisabledResponse(auth.requestId);
  }

  const url = new URL(request.url);
  const localeParam = url.searchParams.get('locale');
  const locale: Locale | 'all' =
    localeParam === 'en' || localeParam === 'mr' ? localeParam : 'all';

  const summary = getGeoBenchmarkSummary({
    locale,
    category: url.searchParams.get('category') ?? undefined,
    limit: Number.parseInt(url.searchParams.get('limit') ?? '100', 10) || 100,
  });

  if (!isSupabaseConfigured()) {
    return buildSeoApiResponse(
      { ok: true, persisted: false, ...summary, observations: [] },
      auth.requestId
    );
  }

  const service = createSupabaseServiceClient();
  const { data } = await service
    .from('seo_ai_visibility_observations')
    .select('*')
    .order('observed_date', { ascending: false })
    .limit(200);

  return buildSeoApiResponse(
    { ok: true, persisted: true, ...summary, observations: data ?? [] },
    auth.requestId
  );
}

export async function POST(request: Request) {
  const auth = await authenticateSeoAdmin({
    request,
    requiredPermission: 'canVerifyAiObservations',
  });
  if (!auth.ok) {
    return auth.response;
  }
  if (!isAdminPanelEnabled()) {
    return buildAdminPanelDisabledResponse(auth.requestId);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid JSON payload.' },
      auth.requestId,
      400
    );
  }

  const parsed = CreateObservationSchema.safeParse(body);
  if (!parsed.success) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid GEO observation fields.' },
      auth.requestId,
      400
    );
  }

  const validated = validateManualAiObservation(parsed.data, true);
  if (!validated.ok) {
    return buildSeoApiResponse(
      { ok: false, errorCode: validated.errorCode, message: validated.message },
      auth.requestId,
      400
    );
  }

  if (!isSupabaseConfigured()) {
    return buildSeoApiResponse(
      { ok: true, persisted: false, observation: validated.observation },
      auth.requestId
    );
  }

  const service = createSupabaseServiceClient();
  const { data, error } = await service
    .from('seo_ai_visibility_observations')
    .insert({
      benchmark_query_id: validated.observation.benchmarkQueryId,
      provider: validated.observation.provider,
      observed_date: validated.observation.observedDate,
      result_url: validated.observation.resultUrl ?? null,
      cited_source_url: validated.observation.citedSourceUrl ?? null,
      firm_mentioned: validated.observation.firmMentioned,
      advocate_mentioned: validated.observation.advocateMentioned,
      website_cited: validated.observation.websiteCited,
      citation_position: validated.observation.citationPosition ?? null,
      visibility_stage: validated.observation.visibilityStage,
      evidence_note: validated.observation.evidenceNote,
      verification_status: validated.observation.verificationStatus,
      verified_by_user_id: auth.user.id,
    })
    .select('*')
    .single();

  if (error) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'REQUEST_FAILED', message: 'Unable to store GEO observation.' },
      auth.requestId,
      500
    );
  }

  await recordSeoAuditLog({
    actorUserId: auth.user.id,
    action: 'GEO_OBSERVATION_RECORDED',
    resourceType: 'seo_ai_visibility_observation',
    resourceId: String(data?.id ?? validated.observation.benchmarkQueryId),
    requestId: auth.requestId,
  });

  return buildSeoApiResponse({ ok: true, persisted: true, observation: data }, auth.requestId, 201);
}
