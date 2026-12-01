import { NextResponse } from 'next/server';
import { isEmailConfigured } from '@/lib/email';
import { REQUEST_ID_HEADER, resolveRequestId } from '@/lib/observability/request-id';
import { isSupabaseConfigured } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const requestId = resolveRequestId(request.headers);
  const emailConfigured = isEmailConfigured();
  const supabaseConfigured = isSupabaseConfigured();
  const ready = emailConfigured && supabaseConfigured;

  return NextResponse.json(
    {
      ok: ready,
      status: ready ? 'ready' : 'degraded',
      requestId,
      checks: {
        emailTransport: emailConfigured ? 'configured' : 'unconfigured',
        databasePersistence: supabaseConfigured ? 'configured' : 'unconfigured',
      },
    },
    {
      status: ready ? 200 : 503,
      headers: {
        [REQUEST_ID_HEADER]: requestId,
        'Cache-Control': 'no-store, max-age=0',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    }
  );
}
