import { z } from 'zod';
import {
  authenticateSeoAdmin,
  buildSeoApiResponse,
} from '@/lib/seo-intelligence/auth';
import { requestWorkerRunCancellation } from '@/lib/seo-intelligence/workers/runner';
import { isSupabaseConfigured } from '@/lib/supabase/server';

const UuidSchema = z.string().uuid();

export async function POST(
  request: Request,
  context: { params: Promise<{ runId: string }> }
) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canRunWorkers' });
  if (!auth.ok) {
    return auth.response;
  }

  const { runId } = await context.params;
  if (!UuidSchema.safeParse(runId).success) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid worker runId format.' },
      auth.requestId,
      400
    );
  }

  if (!isSupabaseConfigured()) {
    return buildSeoApiResponse(
      {
        ok: false,
        errorCode: 'CONFIGURATION_ERROR',
        message: 'Supabase database is not configured for worker run cancellation.',
      },
      auth.requestId,
      503
    );
  }

  const run = await requestWorkerRunCancellation({
    runId,
    actorUserId: auth.user.id,
    requestId: auth.requestId,
  });

  if (!run) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'NOT_FOUND', message: 'Worker run not found.' },
      auth.requestId,
      404
    );
  }

  return buildSeoApiResponse({ ok: true, run }, auth.requestId);
}
