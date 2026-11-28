import { NextResponse } from 'next/server';
import { isEmailConfigured } from '@/lib/email';
import { REQUEST_ID_HEADER, resolveRequestId } from '@/lib/observability/request-id';

export async function GET(request: Request) {
  const requestId = resolveRequestId(request.headers);
  const emailConfigured = isEmailConfigured();

  return NextResponse.json(
    {
      ok: emailConfigured,
      status: emailConfigured ? 'ready' : 'degraded',
      requestId,
      checks: {
        emailTransport: emailConfigured ? 'configured' : 'unconfigured',
      },
    },
    {
      status: emailConfigured ? 200 : 503,
      headers: {
        [REQUEST_ID_HEADER]: requestId,
        'Cache-Control': 'no-store, max-age=0',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    }
  );
}
