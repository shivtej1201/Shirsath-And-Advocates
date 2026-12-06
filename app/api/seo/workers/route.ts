import { z } from 'zod';
import {
  authenticateSeoAdmin,
  buildSeoApiResponse,
} from '@/lib/seo-intelligence/auth';
import {
  SEO_WORKER_JOB_NAMES,
  executeSeoWorkerJob,
  isValidWorkerJobName,
  listRecentWorkerRuns,
} from '@/lib/seo-intelligence/workers/runner';
import { isSupabaseConfigured } from '@/lib/supabase/server';

const TriggerWorkerSchema = z.object({
  jobName: z.enum(SEO_WORKER_JOB_NAMES),
  idempotencyKey: z.string().trim().min(3).max(160).optional(),
  forceUniqueRun: z.boolean().optional(),
  checkpoint: z.record(z.string(), z.unknown()).optional(),
});

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canViewDashboard' });
  if (!auth.ok) {
    return auth.response;
  }

  const list = await listRecentWorkerRuns({ limit: 40 });
  return buildSeoApiResponse(
    {
      ok: true,
      persisted: list.persisted,
      supportedJobs: SEO_WORKER_JOB_NAMES,
      runs: list.runs,
    },
    auth.requestId
  );
}

export async function POST(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canRunWorkers' });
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

  const parsed = TriggerWorkerSchema.safeParse(body);
  if (!parsed.success || !isValidWorkerJobName(parsed.data.jobName)) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Unsupported or invalid worker jobName.' },
      auth.requestId,
      400
    );
  }

  if (!isSupabaseConfigured()) {
    return buildSeoApiResponse(
      {
        ok: false,
        errorCode: 'CONFIGURATION_ERROR',
        message: 'Supabase database is not configured for worker run persistence.',
      },
      auth.requestId,
      503
    );
  }

  const key = parsed.data.idempotencyKey
    ? parsed.data.idempotencyKey
    : parsed.data.forceUniqueRun
      ? `${parsed.data.jobName}:manual:${auth.requestId}`
      : undefined;

  const result = await executeSeoWorkerJob({
    jobName: parsed.data.jobName,
    triggerSource: 'manual',
    idempotencyKey: key,
    initialCheckpoint: parsed.data.checkpoint,
    actorUserId: auth.user.id,
    requestId: auth.requestId,
  });

  return buildSeoApiResponse(
    {
      ok: true,
      deduplicated: result.deduplicated,
      run: result.run,
    },
    auth.requestId,
    result.run.status === 'failed' ? 500 : 200
  );
}
