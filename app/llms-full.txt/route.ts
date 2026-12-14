import { NextResponse } from 'next/server';
import { getSiteUrl, isIndexingAllowed } from '@/lib/constants';
import { buildLlmsFullTxt, buildLlmsTxt } from '@/lib/seo/llms-manifests';

export const dynamic = 'force-static';

export function GET() {
  if (!isIndexingAllowed()) {
    return new NextResponse('Unavailable on non-indexable preview deployments.', {
      status: 404,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Robots-Tag': 'noindex, nofollow',
        'Cache-Control': 'no-store, max-age=0',
      },
    });
  }

  const origin = getSiteUrl();
  const baseTxt = buildLlmsTxt(origin);
  const fullTxt = buildLlmsFullTxt(baseTxt, origin);

  return new NextResponse(fullTxt, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  });
}
