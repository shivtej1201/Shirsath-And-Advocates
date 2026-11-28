import { NextResponse, type NextRequest } from 'next/server';
import { isIndexingAllowed } from './lib/constants';
import { normalizeRequestPathname } from './lib/utils';

function applyRobotsHeader(response: NextResponse): NextResponse {
  if (!isIndexingAllowed()) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  return response;
}

function resolveCanonicalRedirectTarget(normalizedPathname: string): string {
  if (normalizedPathname === '/advocate/') {
    return '/advocates/chandan-shirsath/';
  }
  if (normalizedPathname === '/mr/advocate/') {
    return '/mr/advocates/chandan-shirsath/';
  }
  return normalizedPathname;
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const normalizedPathname = normalizeRequestPathname(pathname);
  const canonicalPathname = resolveCanonicalRedirectTarget(normalizedPathname);

  // Single-hop canonical redirect for uppercase, duplicate slashes, missing trailing slash, legacy /en/*, and /advocate/ -> /advocates/chandan-shirsath/
  if (canonicalPathname !== pathname) {
    const redirectUrl = new URL(`${canonicalPathname}${search}`, request.url);
    return applyRobotsHeader(NextResponse.redirect(redirectUrl, 308));
  }

  // Marathi routes serve natively under /mr/*
  if (normalizedPathname === '/mr/' || normalizedPathname.startsWith('/mr/')) {
    return applyRobotsHeader(NextResponse.next());
  }

  // Internally rewrite root/unprefixed English requests to /[locale=en]/...
  const rewriteUrl = request.nextUrl.clone();
  rewriteUrl.pathname = normalizedPathname === '/' ? '/en/' : `/en${normalizedPathname}`;
  return applyRobotsHeader(NextResponse.rewrite(rewriteUrl));
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon|images|logo|robots\\.txt|sitemap\\.xml).*)',
  ],
};
