import { NextResponse, type NextRequest } from 'next/server';
import {
  DEFAULT_LOCALE,
  LOCALES,
  isIndexingAllowed,
  type Locale,
} from './lib/constants';
import { isValidLocale } from './lib/utils';

function negotiateLocale(request: NextRequest): Locale {
  const acceptLanguage = request.headers.get('accept-language');
  if (!acceptLanguage) {
    return DEFAULT_LOCALE;
  }

  const normalized = acceptLanguage.toLowerCase();
  if (normalized.includes('mr')) {
    return 'mr';
  }
  return DEFAULT_LOCALE;
}

function applyRobotsHeader(response: NextResponse): NextResponse {
  if (!isIndexingAllowed()) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  return response;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === '/') {
    const locale = negotiateLocale(request);
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}/`;
    return applyRobotsHeader(NextResponse.redirect(url));
  }

  const firstSegment = pathname.split('/').filter(Boolean)[0];
  if (firstSegment && isValidLocale(firstSegment)) {
    return applyRobotsHeader(NextResponse.next());
  }

  if (LOCALES.some((loc) => pathname === `/${loc}`)) {
    const url = request.nextUrl.clone();
    url.pathname = `${pathname}/`;
    return applyRobotsHeader(NextResponse.redirect(url));
  }

  return applyRobotsHeader(NextResponse.next());
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon|images|logo|robots\\.txt|sitemap\\.xml).*)',
  ],
};
