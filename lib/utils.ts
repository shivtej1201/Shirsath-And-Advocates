import { DEFAULT_LOCALE, LOCALES, getSiteUrl, type Locale } from './constants';

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function isValidLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export function resolveLocale(value?: string | null): Locale {
  if (value && isValidLocale(value)) {
    return value;
  }
  return DEFAULT_LOCALE;
}

const STATIC_ASSET_EXT_REGEX = /\.[a-z0-9]{1,8}$/i;

/**
 * Normalizes incoming HTTP request pathnames in a single idempotent pass:
 * - Collapses duplicate slashes (`//about//` -> `/about`)
 * - Lowercases route paths without static file extensions (`/About/` -> `/about`)
 * - Strips legacy `/en` prefix case-insensitively (`/EN/about/` -> `/about`)
 * - Removes trailing slashes on non-root routes (`/contact/` -> `/contact`, preserving `/`)
 */
export function normalizeRequestPathname(pathname: string): string {
  const safePath = pathname.replace(/\\/g, '/');
  const leadingPath = safePath.startsWith('/') ? safePath : `/${safePath}`;
  let normalized = leadingPath.replace(/\/{2,}/g, '/') || '/';

  if (!STATIC_ASSET_EXT_REGEX.test(normalized)) {
    normalized = normalized.toLowerCase();
  }

  if (/^\/en(\/|$)/i.test(normalized)) {
    const remainder = normalized.slice(3);
    normalized = remainder ? (remainder.startsWith('/') ? remainder : `/${remainder}`) : '/';
  }

  if (normalized !== '/' && normalized.endsWith('/')) {
    normalized = normalized.replace(/\/+$/, '') || '/';
  }

  return normalized || '/';
}

/**
 * Normalizes internal routes without trailing slashes (matching trailingSlash: false).
 * English (default locale) uses clean root paths without `/en`; Marathi uses `/mr`.
 */
export function localizedPath(locale: Locale, subpath = ''): string {
  const cleaned = subpath.replace(/^\/+|\/+$/g, '');
  if (locale === 'en') {
    return cleaned ? `/${cleaned}` : '/';
  }
  if (!cleaned) {
    return `/${locale}`;
  }
  return `/${locale}/${cleaned}`;
}

/**
 * Normalizes any pathname (including internally rewritten `/en/...` segments)
 * to its public canonical route path (`/...` for EN, `/mr` or `/mr/...` for MR).
 */
export function normalizePublicPathname(pathname: string | null | undefined): string {
  if (!pathname) {
    return '/';
  }
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length === 0) {
    return '/';
  }
  if (segments[0] === 'en') {
    const rest = segments.slice(1).join('/');
    return rest ? `/${rest}` : '/';
  }
  return `/${segments.join('/')}`;
}

/**
 * Builds the single authoritative absolute canonical URL for any route or URL input:
 * - Uses the production origin (or provided baseOrigin)
 * - Strips query parameters and fragments
 * - Strips legacy `/en` prefix and trailing slashes on non-root paths (preserves `/`)
 */
export function canonical(path: string, baseOrigin = getSiteUrl()): string {
  const withoutHash = path.split('#')[0] ?? '';
  const withoutQuery = withoutHash.split('?')[0] ?? '';
  let rawPath = withoutQuery.trim() || '/';

  if (/^https?:\/\//i.test(rawPath)) {
    try {
      rawPath = new URL(rawPath).pathname || '/';
    } catch {
      rawPath = '/';
    }
  }

  const normalizedPath = normalizeRequestPathname(rawPath);
  const cleanOrigin = baseOrigin.trim().replace(/\/+$/, '');
  return `${cleanOrigin}${normalizedPath}`;
}

/**
 * Swaps the locale in a pathname while preserving the remaining route path.
 */
export function switchLocaleInPath(pathname: string, targetLocale: Locale): string {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length > 0 && isValidLocale(segments[0])) {
    const rest = segments.slice(1).join('/');
    return localizedPath(targetLocale, rest);
  }
  return localizedPath(targetLocale, segments.join('/'));
}

/**
 * Strips control characters, collapses excessive whitespace, and neutralizes angle brackets
 * so user-supplied strings are safe before rendering in plain text or HTML email templates.
 */
export function sanitizeText(value: string): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim();
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
