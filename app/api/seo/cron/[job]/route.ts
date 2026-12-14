import { resolveRequestId } from '@/lib/observability/request-id';
import {
  buildSeoApiResponse,
  verifyCronSecret,
} from '@/lib/seo-intelligence/auth';
import {
  executeSeoWorkerJob,
  isValidWorkerJobName,
} from '@/lib/seo-intelligence/workers/runner';
import { isSupabaseConfigured } from '@/lib/supabase/server';

async function handleCronInvocation(
  request: Request,
  context: { params: Promise<{ job: string }> }
) {
  const requestId = resolveRequestId(request.headers);

  if (!verifyCronSecret(request)) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'CRON_UNAUTHORIZED', message: 'Valid bearer authorization token is required.' },
      requestId,
      401
    );
  }

  const { job } = await context.params;
  if (!isValidWorkerJobName(job)) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'INVALID_JOB_NAME', message: 'Unsupported or invalid scheduled job name.' },
      requestId,
      400
    );
  }

  if (!isSupabaseConfigured()) {
    return buildSeoApiResponse(
      {
        ok: false,
        errorCode: 'CONFIGURATION_ERROR',
        message: 'Supabase database is not configured; cron execution skipped safely.',
      },
      requestId,
      503
    );
  }

  const result = await executeSeoWorkerJob({
    jobName: job,
    triggerSource: 'cron',
    requestId,
  });

  return buildSeoApiResponse(
    {
      ok: result.run.status !== 'failed',
      deduplicated: result.deduplicated,
      run: result.run,
    },
    requestId,
    result.run.status === 'failed' ? 500 : 200
  );
}

export async function GET(request: Request, context: { params: Promise<{ job: string }> }) {
  return handleCronInvocation(request, context);
}

export async function POST(request: Request, context: { params: Promise<{ job: string }> }) {
  return handleCronInvocation(request, context);
}
