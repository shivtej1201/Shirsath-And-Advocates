import { z } from 'zod';
import {
  authenticateSeoAdmin,
  buildSeoApiResponse,
} from '@/lib/seo-intelligence/auth';
import {
  assessBacklinkQuality,
  createSanitizedBrandMention,
} from '@/lib/seo-intelligence/authority/nap-and-backlinks';
import { recordSeoAuditLog } from '@/lib/seo-intelligence/db';
import { createSupabaseServiceClient, isSupabaseConfigured } from '@/lib/supabase/server';

const MentionOrBacklinkSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('mention'),
    sourceUrl: z.string().trim().min(8).max(500),
    titleRaw: z.string().trim().min(2).max(400),
    snippetRaw: z.string().trim().min(2).max(1500),
    mentionType: z.enum(['legal_portal', 'news', 'directory', 'court_record', 'social_profile', 'other']),
    observedAt: z.string().trim().min(8).max(32),
  }),
  z.object({
    kind: z.literal('backlink'),
    sourceUrl: z.string().trim().min(8).max(500),
    targetPath: z.string().trim().min(1).max(300),
    anchorTextRaw: z.string().trim().max(300),
    linkStatus: z.enum(['active', 'lost', 'broken']).optional(),
  }),
]);

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canViewDashboard' });
  if (!auth.ok) {
    return auth.response;
  }

  if (!isSupabaseConfigured()) {
    return buildSeoApiResponse(
      {
        ok: true,
        persisted: false,
        mentions: [],
        backlinks: [],
        telemetryNote: 'External brand mentions and backlinks remain empty until observed/logged or synced.',
      },
      auth.requestId
    );
  }

  const service = createSupabaseServiceClient();
  const [mentionsRes, backlinksRes] = await Promise.all([
    service.from('seo_brand_mentions').select('*').order('observed_at', { ascending: false }).limit(50),
    service.from('seo_backlinks').select('*').order('first_seen_at', { ascending: false }).limit(50),
  ]);

  return buildSeoApiResponse(
    {
      ok: true,
      persisted: true,
      mentions: mentionsRes.data ?? [],
      backlinks: backlinksRes.data ?? [],
    },
    auth.requestId
  );
}

export async function POST(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canGenerateProposals' });
  if (!auth.ok) {
    return auth.response;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid JSON request body.' },
      auth.requestId,
      400
    );
  }

  const parsed = MentionOrBacklinkSchema.safeParse(body);
  if (!parsed.success) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid mention/backlink payload.' },
      auth.requestId,
      400
    );
  }

  if (!isSupabaseConfigured()) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'CONFIGURATION_ERROR', message: 'Database is not configured.' },
      auth.requestId,
      503
    );
  }

  const service = createSupabaseServiceClient();

  if (parsed.data.kind === 'mention') {
    const res = createSanitizedBrandMention(parsed.data);
    if (!res.ok) {
      return buildSeoApiResponse(
        { ok: false, errorCode: res.errorCode, message: res.message },
        auth.requestId,
        400
      );
    }

    const mentionRes = await service.from('seo_brand_mentions').upsert(
      {
        source_domain: res.mention.sourceDomain,
        source_url: res.mention.sourceUrl,
        title_sanitized: res.mention.titleSanitized,
        snippet_sanitized: res.mention.snippetSanitized,
        mention_type: res.mention.mentionType,
        sentiment_or_accuracy: res.mention.sentimentOrAccuracy,
        verification_status: res.mention.verificationStatus,
        observed_at: res.mention.observedAt,
      },
      { onConflict: 'source_url' }
    );
    if (mentionRes?.error) {
      return buildSeoApiResponse(
        { ok: false, errorCode: 'DB_ERROR', message: 'Failed to persist brand mention.' },
        auth.requestId,
        500
      );
    }

    await recordSeoAuditLog({
      actorUserId: auth.user.id,
      action: 'BRAND_MENTION_RECORDED',
      resourceType: 'seo_brand_mentions',
      resourceId: res.mention.sourceDomain,
      requestId: auth.requestId,
    });

    return buildSeoApiResponse({ ok: true, mention: res.mention }, auth.requestId, 201);
  }

  const linkRes = assessBacklinkQuality(parsed.data);
  if (!linkRes.ok) {
    return buildSeoApiResponse(
      { ok: false, errorCode: linkRes.errorCode, message: linkRes.message },
      auth.requestId,
      400
    );
  }

  const backlinkRes = await service.from('seo_backlinks').upsert(
    {
      source_url: linkRes.assessment.sourceUrl,
      target_path: linkRes.assessment.targetPath,
      source_domain: linkRes.assessment.sourceDomain,
      anchor_text_sanitized: linkRes.assessment.anchorTextSanitized,
      backlink_category: linkRes.assessment.category,
      link_status: linkRes.assessment.linkStatus,
      quality_tier: linkRes.assessment.qualityTier,
      risk_flags: linkRes.assessment.riskFlags,
      first_seen_at: new Date().toISOString().slice(0, 10),
      last_verified_at: linkRes.assessment.lastVerifiedAt,
    },
    { onConflict: 'source_url,target_path' }
  );
  if (backlinkRes?.error) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'DB_ERROR', message: 'Failed to persist backlink assessment.' },
      auth.requestId,
      500
    );
  }

  await recordSeoAuditLog({
    actorUserId: auth.user.id,
    action: 'BACKLINK_QUALITY_ASSESSED',
    resourceType: 'seo_backlinks',
    resourceId: linkRes.assessment.sourceDomain,
    metadata: {
      qualityTier: linkRes.assessment.qualityTier,
      category: linkRes.assessment.category,
    },
    requestId: auth.requestId,
  });

  return buildSeoApiResponse({ ok: true, backlink: linkRes.assessment }, auth.requestId, 201);
}
