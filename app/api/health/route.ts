import { NextResponse } from 'next/server';
import { getDeploymentMeta } from '@/lib/observability/logger';
import { REQUEST_ID_HEADER, resolveRequestId } from '@/lib/observability/request-id';

export async function GET(request: Request) {
  const requestId = resolveRequestId(request.headers);
  const deployment = getDeploymentMeta();

  return NextResponse.json(
    {
      ok: true,
      status: 'healthy',
      requestId,
      environment: deployment.environment,
      ...(deployment.commit ? { commit: deployment.commit } : {}),
    },
    {
      status: 200,
      headers: {
        [REQUEST_ID_HEADER]: requestId,
        'Cache-Control': 'no-store, max-age=0',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    }
  );
}
