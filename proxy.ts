import { NextResponse, type NextRequest } from 'next/server';
import { isIndexingAllowed } from './lib/constants';

function applyRobotsHeader(response: NextResponse): NextResponse {
  if (!isIndexingAllowed()) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  return response;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Permanently strip legacy /en/ prefix so default English routes live cleanly at root
  if (pathname === '/en' || pathname === '/en/') {
    const url = request.nextUrl.clone();
    url.pathname = '/';
    return applyRobotsHeader(NextResponse.redirect(url, 308));
  }

  if (pathname.startsWith('/en/')) {
    const url = request.nextUrl.clone();
    const withoutEn = pathname.slice(3);
    url.pathname = withoutEn.endsWith('/') ? withoutEn : `${withoutEn}/`;
    return applyRobotsHeader(NextResponse.redirect(url, 308));
  }

  // Enforce trailing slash before internal rewrites so Next.js never leaks /en/ on redirect
  if (pathname !== '/' && !pathname.endsWith('/') && !/\.[a-z0-9]+$/i.test(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = `${pathname}/`;
    return applyRobotsHeader(NextResponse.redirect(url, 308));
  }

  // Marathi routes serve natively under /mr/*
  if (pathname === '/mr/' || pathname.startsWith('/mr/')) {
    return applyRobotsHeader(NextResponse.next());
  }

  // Internally rewrite root/unprefixed English requests to /[locale=en]/...
  const rewriteUrl = request.nextUrl.clone();
  rewriteUrl.pathname = pathname === '/' ? '/en/' : `/en${pathname}`;
  return applyRobotsHeader(NextResponse.rewrite(rewriteUrl));
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon|images|logo|robots\\.txt|sitemap\\.xml).*)',
  ],
};
