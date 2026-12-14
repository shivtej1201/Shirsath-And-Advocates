import { z } from 'zod';
import {
  authenticateSeoAdmin,
  buildSeoApiResponse,
} from '@/lib/seo-intelligence/auth';
import {
  auditNapDirectoryListing,
  getBaselineNapListingsAndSources,
} from '@/lib/seo-intelligence/authority/nap-and-backlinks';
import { recordSeoAuditLog } from '@/lib/seo-intelligence/db';
import { createSupabaseServiceClient, isSupabaseConfigured } from '@/lib/supabase/server';

const NapAuditSchema = z.object({
  directoryName: z.string().trim().min(2).max(120),
  listingUrl: z.string().trim().min(8).max(500),
  observedName: z.string().trim().min(2).max(200),
  observedAddress: z.string().trim().min(4).max(350),
  observedPin: z.string().trim().max(16).nullable().optional(),
  observedPhone: z.string().trim().max(32).nullable().optional(),
  claimsExternalBranch: z.boolean().optional(),
});

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canViewDashboard' });
  if (!auth.ok) {
    return auth.response;
  }

  const baseline = getBaselineNapListingsAndSources();
  if (!isSupabaseConfigured()) {
    return buildSeoApiResponse(
      { ok: true, persisted: false, ...baseline },
      auth.requestId
    );
  }

  const service = createSupabaseServiceClient();
  const { data } = await service
    .from('seo_nap_listings')
    .select('*')
    .order('last_checked_at', { ascending: false });

  return buildSeoApiResponse(
    {
      ok: true,
      persisted: true,
      baselineNap: data?.length ? data : baseline.baselineNap,
      officialSources: baseline.officialSources,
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

  const parsed = NapAuditSchema.safeParse(body);
  if (!parsed.success) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid NAP audit payload.' },
      auth.requestId,
      400
    );
  }

  const audited = auditNapDirectoryListing(parsed.data);
  if (!audited.ok) {
    return buildSeoApiResponse(
      { ok: false, errorCode: audited.errorCode, message: audited.message },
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
  const napRes = await service.from('seo_nap_listings').upsert(
    {
      directory_name: audited.record.directoryName,
      listing_url: audited.record.listingUrl,
      observed_name: audited.record.observedName,
      observed_address: audited.record.observedAddress,
      observed_pin: audited.record.observedPin,
      observed_phone: audited.record.observedPhone,
      claims_external_branch: audited.record.claimsExternalBranch,
      discrepancy_status: audited.record.discrepancyStatus,
      discrepancy_notes: audited.record.discrepancyNotes,
      last_checked_at: new Date().toISOString(),
    },
    { onConflict: 'listing_url' }
  );
  if (napRes?.error) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'DB_ERROR', message: 'Failed to persist NAP directory audit.' },
      auth.requestId,
      500
    );
  }

  await recordSeoAuditLog({
    actorUserId: auth.user.id,
    action: 'NAP_LISTING_AUDITED',
    resourceType: 'seo_nap_listings',
    resourceId: audited.record.directoryName,
    metadata: { discrepancyStatus: audited.record.discrepancyStatus },
    requestId: auth.requestId,
  });

  return buildSeoApiResponse({ ok: true, listing: audited.record }, auth.requestId, 201);
}
