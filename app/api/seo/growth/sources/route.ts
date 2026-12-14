import { z } from 'zod';
import {
  authenticateSeoAdmin,
  buildSeoApiResponse,
} from '@/lib/seo-intelligence/auth';
import { recordSeoAuditLog } from '@/lib/seo-intelligence/db';
import {
  buildVerifiedStatutorySourceLedger,
  validateSourceVerificationInput,
} from '@/lib/seo-intelligence/growth/sources-and-links';
import { createSupabaseServiceClient, isSupabaseConfigured } from '@/lib/supabase/server';

const CreateSourceSchema = z.object({
  canonicalPath: z.string().trim().min(1).max(300),
  sourceTitle: z.string().trim().min(4).max(300),
  sourceUrl: z.string().trim().min(8).max(500),
  authorityTier: z.enum(['statutory', 'supreme_court', 'high_court', 'govt_portal', 'gazette']),
  jurisdiction: z.string().trim().max(200).optional(),
  statuteOrCaseDate: z.string().trim().max(32).nullable().optional(),
  marathiAccuracyChecked: z.boolean().optional(),
  verificationNote: z.string().trim().min(4).max(500),
});

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canViewDashboard' });
  if (!auth.ok) {
    return auth.response;
  }

  const baseline = buildVerifiedStatutorySourceLedger();
  if (!isSupabaseConfigured()) {
    return buildSeoApiResponse({ ok: true, persisted: false, sources: baseline }, auth.requestId);
  }

  const service = createSupabaseServiceClient();
  const { data } = await service
    .from('seo_source_verifications')
    .select('*')
    .order('verified_at', { ascending: false })
    .limit(100);

  return buildSeoApiResponse(
    { ok: true, persisted: true, sources: data?.length ? data : baseline },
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

  const parsed = CreateSourceSchema.safeParse(body);
  if (!parsed.success) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid source verification input.' },
      auth.requestId,
      400
    );
  }

  const validated = validateSourceVerificationInput(parsed.data);
  if (!validated.ok) {
    return buildSeoApiResponse(
      { ok: false, errorCode: validated.errorCode, message: validated.message },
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
  const sourceRes = await service.from('seo_source_verifications').upsert(
    {
      canonical_path: validated.record.canonicalPath,
      source_title: validated.record.sourceTitle,
      source_url: validated.record.sourceUrl,
      authority_tier: validated.record.authorityTier,
      jurisdiction: validated.record.jurisdiction,
      statute_or_case_date: validated.record.statuteOrCaseDate,
      marathi_accuracy_checked: validated.record.marathiAccuracyChecked,
      verification_note: validated.record.verificationNote,
      verified_by_user_id: auth.user.id,
      verified_at: validated.record.verifiedAt,
      status: 'verified',
    },
    { onConflict: 'canonical_path,source_url' }
  );
  if (sourceRes?.error) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'DB_ERROR', message: 'Failed to persist source verification.' },
      auth.requestId,
      500
    );
  }

  await recordSeoAuditLog({
    actorUserId: auth.user.id,
    action: 'SOURCE_VERIFICATION_RECORDED',
    resourceType: 'seo_source_verifications',
    resourceId: validated.record.canonicalPath,
    metadata: {
      authorityTier: validated.record.authorityTier,
      marathiAccuracyChecked: validated.record.marathiAccuracyChecked,
    },
    requestId: auth.requestId,
  });

  return buildSeoApiResponse({ ok: true, source: validated.record }, auth.requestId, 201);
}
