import { NextResponse, type NextRequest } from 'next/server';
import { isIndexingAllowed, PRACTICE_SLUGS } from './lib/constants';
import { normalizeRequestPathname } from './lib/utils';

const VALID_PRACTICE_SLUGS = new Set<string>(PRACTICE_SLUGS);

function applyRobotsHeader(response: NextResponse): NextResponse {
  if (!isIndexingAllowed()) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  return response;
}

function resolveCanonicalRedirectTarget(normalizedPathname: string): string {
  if (normalizedPathname === '/advocate' || normalizedPathname === '/advocates/chandan-shirsath') {
    return '/advocates/chandan-d-shirsath';
  }
  if (
    normalizedPathname === '/mr/advocate' ||
    normalizedPathname === '/mr/advocates/chandan-shirsath'
  ) {
    return '/mr/advocates/chandan-d-shirsath';
  }
  if (normalizedPathname === '/areas-served') {
    return '/areas';
  }
  if (normalizedPathname === '/mr/areas-served') {
    return '/mr/areas';
  }
  if (normalizedPathname === '/areas-served/pune/pune-city') {
    return '/areas-served/pune/pune';
  }
  if (normalizedPathname === '/mr/areas-served/pune/pune-city') {
    return '/mr/areas-served/pune/pune';
  }
  const practicePuneCityMatch = normalizedPathname.match(
    /^(\/mr)?\/practice\/([^/]+)\/pune-city$/
  );
  if (practicePuneCityMatch && VALID_PRACTICE_SLUGS.has(practicePuneCityMatch[2])) {
    const localePrefix = practicePuneCityMatch[1] ?? '';
    return `${localePrefix}/practice/${practicePuneCityMatch[2]}/pune`;
  }
  return normalizedPathname;
}

const REMOVED_ADMIN_HTML =
  '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><meta name="robots" content="noindex, nofollow"/><title>404 — Not Found</title></head><body><h1>404 — Not Found</h1><p>This resource is unavailable.</p></body></html>';

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const collapsedPathname = pathname.replace(/\/{2,}/g, '/') || '/';

  // Temporarily removed Admin Panel: all /admin and /admin/* URLs return non-indexable 404
  if (/^\/admin(?:\/|$)/i.test(collapsedPathname)) {
    return new NextResponse(REMOVED_ADMIN_HTML, {
      status: 404,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Robots-Tag': 'noindex, nofollow',
        'Cache-Control': 'no-store, max-age=0',
      },
    });
  }

  const normalizedPathname = normalizeRequestPathname(pathname);
  const canonicalPathname = resolveCanonicalRedirectTarget(normalizedPathname);

  // Single-hop canonical redirect for uppercase, duplicate slashes, trailing slashes, legacy /en/*, and legacy slug redirects
  if (canonicalPathname !== pathname) {
    const redirectUrl = new URL(`${canonicalPathname}${search}`, request.url);
    return applyRobotsHeader(NextResponse.redirect(redirectUrl, 308));
  }

  // Marathi routes serve natively under /mr and /mr/*
  if (normalizedPathname === '/mr' || normalizedPathname.startsWith('/mr/')) {
    return applyRobotsHeader(NextResponse.next());
  }

  // Internally rewrite root/unprefixed English requests to /[locale=en]...
  const rewritePathname = normalizedPathname === '/' ? '/en' : `/en${normalizedPathname}`;
  const rewriteUrl = new URL(`${rewritePathname}${search}`, request.url);
  return applyRobotsHeader(NextResponse.rewrite(rewriteUrl));
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon|images|logo|robots\\.txt|sitemap\\.xml|llms\\.txt|llms-full\\.txt).*)',
  ],
};
