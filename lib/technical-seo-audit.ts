import { normalizeRequestPathname } from '@/lib/utils';

export interface CanonicalValidationInput {
  requestedUrl: string;
  canonicalUrl?: string | null;
  expectedOrigin: string;
  requireHttps?: boolean;
}

export interface CanonicalValidationResult {
  valid: boolean;
  errors: string[];
  normalizedCanonical?: string;
}

export function validateCanonicalUrl({
  requestedUrl,
  canonicalUrl,
  expectedOrigin,
  requireHttps = expectedOrigin.startsWith('https://'),
}: CanonicalValidationInput): CanonicalValidationResult {
  const errors: string[] = [];
  const raw = canonicalUrl?.trim();
  if (!raw) {
    return { valid: false, errors: ['Missing canonical link tag.'] };
  }

  let parsedCanonical: URL;
  let parsedRequest: URL;
  let parsedOrigin: URL;
  try {
    parsedCanonical = new URL(raw);
    parsedRequest = new URL(requestedUrl, expectedOrigin);
    parsedOrigin = new URL(expectedOrigin);
  } catch {
    return { valid: false, errors: [`Malformed canonical or request URL: "${raw}".`] };
  }

  if (requireHttps && parsedCanonical.protocol !== 'https:') {
    errors.push(`Canonical protocol must be https:, got "${parsedCanonical.protocol}".`);
  }

  if (parsedCanonical.origin !== parsedOrigin.origin) {
    errors.push(
      `Canonical origin "${parsedCanonical.origin}" does not match expected origin "${parsedOrigin.origin}".`
    );
  }

  if (parsedCanonical.search) {
    errors.push(`Canonical URL must not contain query string "${parsedCanonical.search}".`);
  }

  if (parsedCanonical.hash) {
    errors.push(`Canonical URL must not contain hash fragment "${parsedCanonical.hash}".`);
  }

  if (/^\/en(\/|$)/i.test(parsedCanonical.pathname)) {
    errors.push(`Canonical pathname "${parsedCanonical.pathname}" must not include /en/.`);
  }

  const normalizedCanonicalPath = normalizeRequestPathname(parsedCanonical.pathname);
  if (parsedCanonical.pathname !== normalizedCanonicalPath) {
    errors.push(
      `Canonical pathname "${parsedCanonical.pathname}" is not normalized (expected "${normalizedCanonicalPath}").`
    );
  }

  const expectedPath = normalizeRequestPathname(parsedRequest.pathname);
  if (normalizedCanonicalPath !== expectedPath) {
    errors.push(
      `Canonical pathname "${normalizedCanonicalPath}" does not self-reference normalized request "${expectedPath}".`
    );
  }

  return {
    valid: errors.length === 0,
    errors,
    normalizedCanonical: `${parsedOrigin.origin}${normalizedCanonicalPath}`,
  };
}

const NON_PRODUCTION_HOST_PATTERNS: RegExp[] = [
  /\b(?:https?:\/\/)?(?:localhost|127\.0\.0\.1|0\.0\.0\.0)(?::\d+)?\b/gi,
  /\bhttps?:\/\/[a-z0-9.-]+\.vercel\.app\b/gi,
  /\bhttps?:\/\/[a-z0-9.-]+\.netlify\.app\b/gi,
  /\bhttps?:\/\/(?:qa|uat|dev|stage|staging)\.[a-z0-9.-]+\b/gi,
];

export function detectHostLeakage(
  content: string,
  allowedLocalOrigin?: string
): string[] {
  const findings = new Set<string>();
  const normalizedAllowed = allowedLocalOrigin?.replace(/\/+$/, '').toLowerCase();

  for (const pattern of NON_PRODUCTION_HOST_PATTERNS) {
    const matches = content.match(pattern) ?? [];
    for (const rawMatch of matches) {
      const normalized = rawMatch.replace(/\/+$/, '').toLowerCase();
      if (normalizedAllowed) {
        const bareAllowedHost = normalizedAllowed.replace(/^https?:\/\//, '');
        if (normalized === normalizedAllowed || normalized === bareAllowedHost) {
          continue;
        }
      }
      findings.add(rawMatch);
    }
  }

  return Array.from(findings);
}

export interface RobotsAuditResult {
  valid: boolean;
  errors: string[];
  sitemapUrls: string[];
  disallowedPaths: string[];
}

export function validateRobotsTxt(
  robotsBody: string,
  expectedSitemapUrl: string,
  allowIndexing = true
): RobotsAuditResult {
  const errors: string[] = [];
  const lines = robotsBody
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));

  let hasUserAgent = false;
  const allowedPaths: string[] = [];
  const disallowedPaths: string[] = [];
  const sitemapUrls: string[] = [];

  for (const line of lines) {
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim().toLowerCase();
    const val = line.slice(colonIdx + 1).trim();

    if (key === 'user-agent') hasUserAgent = true;
    if (key === 'allow') allowedPaths.push(val);
    if (key === 'disallow') disallowedPaths.push(val);
    if (key === 'sitemap') sitemapUrls.push(val);
  }

  if (!hasUserAgent) {
    errors.push('robots.txt missing User-agent directive.');
  }

  if (allowIndexing) {
    if (disallowedPaths.includes('/')) {
      errors.push('robots.txt unexpectedly contains broad "Disallow: /" in indexable mode.');
    }
    for (const criticalPrefix of ['/_next', '/images', '/favicon', '/logo', '/css', '/js']) {
      if (disallowedPaths.some((rule) => rule.startsWith(criticalPrefix))) {
        errors.push(`robots.txt blocks rendering asset path "${criticalPrefix}".`);
      }
    }
    if (!allowedPaths.includes('/')) {
      errors.push('robots.txt should explicitly include "Allow: /".');
    }
    if (!sitemapUrls.includes(expectedSitemapUrl)) {
      errors.push(`robots.txt missing expected Sitemap URL "${expectedSitemapUrl}".`);
    }
  } else if (!disallowedPaths.includes('/')) {
    errors.push('Non-indexable preview environment must declare "Disallow: /".');
  }

  return {
    valid: errors.length === 0,
    errors,
    sitemapUrls,
    disallowedPaths,
  };
}

export interface ParsedSitemapEntry {
  loc: string;
  alternates: Record<string, string>;
}

export interface SitemapXmlAuditResult {
  valid: boolean;
  errors: string[];
  entries: ParsedSitemapEntry[];
}

export function validateSitemapXml(
  xml: string,
  expectedOrigin: string
): SitemapXmlAuditResult {
  const errors: string[] = [];
  const entries: ParsedSitemapEntry[] = [];
  const seenLocs = new Set<string>();
  const urlBlocks = xml.match(/<url>[\s\S]*?<\/url>/gi) ?? [];

  if (urlBlocks.length === 0) {
    errors.push('sitemap.xml contains zero <url> entries.');
  }

  const parsedExpected = new URL(expectedOrigin);

  for (const block of urlBlocks) {
    const locMatch = block.match(/<loc>\s*([^<]+?)\s*<\/loc>/i);
    if (!locMatch) {
      errors.push('Encountered <url> block without <loc>.');
      continue;
    }
    const loc = locMatch[1].trim();

    if (seenLocs.has(loc)) {
      errors.push(`Duplicate sitemap URL detected: ${loc}`);
    }
    seenLocs.add(loc);

    try {
      const parsed = new URL(loc);
      if (parsed.origin !== parsedExpected.origin) {
        errors.push(`Sitemap URL "${loc}" origin mismatches "${parsedExpected.origin}".`);
      }
      if (parsedExpected.protocol === 'https:' && parsed.protocol !== 'https:') {
        errors.push(`Sitemap URL "${loc}" must use HTTPS.`);
      }
      if (/^\/en(\/|$)/i.test(parsed.pathname)) {
        errors.push(`Sitemap URL "${loc}" must not contain /en/ prefix.`);
      }
      if (parsed.search || parsed.hash) {
        errors.push(`Sitemap URL "${loc}" contains query string or fragment.`);
      }
    } catch {
      errors.push(`Invalid URL in sitemap: "${loc}"`);
    }

    const alternates: Record<string, string> = {};
    const linkMatches = block.matchAll(/<xhtml:link[^>]*>/gi);
    for (const match of linkMatches) {
      const tag = match[0];
      const hreflangMatch = tag.match(/hreflang="([^"]+)"/i);
      const hrefMatch = tag.match(/href="([^"]+)"/i);
      if (hreflangMatch && hrefMatch) {
        const altHref = hrefMatch[1];
        alternates[hreflangMatch[1]] = altHref;
        try {
          const parsedAlt = new URL(altHref);
          if (parsedAlt.origin !== parsedExpected.origin) {
            errors.push(`Sitemap alternate "${altHref}" origin mismatches "${parsedExpected.origin}".`);
          }
          if (/\/en(\/|$)/i.test(parsedAlt.pathname)) {
            errors.push(`Sitemap alternate hreflang "${altHref}" contains /en/ prefix.`);
          }
        } catch {
          errors.push(`Malformed sitemap alternate URL "${altHref}".`);
        }
      }
    }

    for (const requiredLang of ['en-IN', 'mr-IN', 'x-default']) {
      if (!alternates[requiredLang]) {
        errors.push(`Sitemap URL "${loc}" missing alternate link "${requiredLang}".`);
      }
    }

    entries.push({ loc, alternates });
  }

  return {
    valid: errors.length === 0,
    errors,
    entries,
  };
}

export interface BreadcrumbValidationItem {
  label: string;
  href?: string;
}

export interface JsonLdBreadcrumbNode {
  position?: number;
  name?: string;
  item?: string;
}

export function validateBreadcrumbParity(
  visibleItems: BreadcrumbValidationItem[],
  jsonLdNodes: JsonLdBreadcrumbNode[],
  currentCanonicalUrl: string
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (visibleItems.length === 0) {
    errors.push('Visible breadcrumb list is empty.');
    return { valid: false, errors };
  }

  if (visibleItems.length !== jsonLdNodes.length) {
    errors.push(
      `Breadcrumb count mismatch: visible (${visibleItems.length}) vs JSON-LD (${jsonLdNodes.length}).`
    );
    return { valid: false, errors };
  }

  visibleItems.forEach((visible, idx) => {
    const ld = jsonLdNodes[idx];
    const expectedPos = idx + 1;
    if (ld.position !== expectedPos) {
      errors.push(`Breadcrumb position ${idx} expected ${expectedPos}, got ${String(ld.position)}.`);
    }
    if ((ld.name ?? '').trim() !== visible.label.trim()) {
      errors.push(
        `Breadcrumb name mismatch at position ${expectedPos}: "${visible.label}" vs "${ld.name}".`
      );
    }
    if (!ld.item || !ld.item.startsWith('http')) {
      errors.push(`Breadcrumb JSON-LD item missing absolute URL at position ${expectedPos}.`);
      return;
    }

    const isLast = idx === visibleItems.length - 1;
    if (!isLast && visible.href) {
      const visibleNorm = normalizeRequestPathname(visible.href);
      const ldPath = normalizeRequestPathname(new URL(ld.item).pathname);
      if (visibleNorm !== ldPath) {
        errors.push(
          `Breadcrumb href mismatch at position ${expectedPos}: "${visibleNorm}" vs "${ldPath}".`
        );
      }
    }

    if (isLast) {
      const currentPath = normalizeRequestPathname(new URL(currentCanonicalUrl).pathname);
      const lastPath = normalizeRequestPathname(new URL(ld.item).pathname);
      if (currentPath !== lastPath) {
        errors.push(
          `Final breadcrumb item "${lastPath}" does not match current canonical path "${currentPath}".`
        );
      }
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateExternalLink(href: string): {
  valid: boolean;
  warnings: string[];
  errors: string[];
} {
  const warnings: string[] = [];
  const errors: string[] = [];
  const trimmed = href.trim();

  if (!trimmed) {
    return { valid: false, warnings, errors: ['Empty external link href.'] };
  }

  if (/^(javascript|data|vbscript):/i.test(trimmed)) {
    return { valid: false, warnings, errors: [`Unsafe external href protocol: "${trimmed}".`] };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, warnings, errors: [`Malformed external URL: "${trimmed}".`] };
  }

  if (parsed.protocol === 'http:') {
    warnings.push(`External URL uses plain HTTP instead of HTTPS: "${trimmed}".`);
  } else if (parsed.protocol !== 'https:') {
    errors.push(`Unexpected external URL scheme "${parsed.protocol}" for "${trimmed}".`);
  }

  const leaked = detectHostLeakage(trimmed);
  if (leaked.length > 0) {
    errors.push(`External link points to non-production/local host: ${leaked.join(', ')}.`);
  }

  return {
    valid: errors.length === 0,
    warnings,
    errors,
  };
}

export interface CrawlDepthEntry {
  path: string;
  depth: number | null;
  inboundLinks: number;
  sourcePages: string[];
}

export function computeCrawlDepths(
  homePaths: string[],
  outboundAdjacency: Map<string, string[]>,
  allTargetPaths: string[]
): { entries: CrawlDepthEntry[]; orphans: string[]; deepPaths: string[] } {
  const normalizedHomes = homePaths.map(normalizeRequestPathname);
  const depths = new Map<string, number>();
  const inboundMap = new Map<string, Set<string>>();
  const normalizedAdjacency = new Map<string, string[]>();
  const queue: string[] = [];

  for (const home of normalizedHomes) {
    depths.set(home, 0);
    queue.push(home);
  }

  for (const [sourceRaw, targetsRaw] of outboundAdjacency.entries()) {
    const source = normalizeRequestPathname(sourceRaw);
    const list = normalizedAdjacency.get(source) ?? [];
    for (const targetRaw of targetsRaw) {
      const target = normalizeRequestPathname(targetRaw);
      list.push(target);
      if (target === source) continue;
      if (!inboundMap.has(target)) inboundMap.set(target, new Set());
      inboundMap.get(target)?.add(source);
    }
    normalizedAdjacency.set(source, list);
  }

  let cursor = 0;
  while (cursor < queue.length) {
    const current = queue[cursor++];
    const currentDepth = depths.get(current) ?? 0;
    const neighbors = normalizedAdjacency.get(current) ?? [];

    for (const neighbor of neighbors) {
      if (!depths.has(neighbor)) {
        depths.set(neighbor, currentDepth + 1);
        queue.push(neighbor);
      }
    }
  }

  const entries: CrawlDepthEntry[] = [];
  const orphans: string[] = [];
  const deepPaths: string[] = [];

  for (const rawTarget of allTargetPaths) {
    const target = normalizeRequestPathname(rawTarget);
    const sources = Array.from(inboundMap.get(target) ?? []);
    const depth = depths.has(target) ? (depths.get(target) ?? null) : null;

    if (depth === null || sources.length === 0) {
      orphans.push(target);
    }
    if (depth !== null && depth > 4) {
      deepPaths.push(target);
    }

    entries.push({
      path: target,
      depth,
      inboundLinks: sources.length,
      sourcePages: sources,
    });
  }

  return { entries, orphans, deepPaths };
}
