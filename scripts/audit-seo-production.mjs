import { chromium } from '@playwright/test';
import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';

const DEFAULT_PORT = Number(process.env.SEO_AUDIT_PORT || 3119);
const EXTERNAL_URL = process.env.SEO_AUDIT_BASE_URL?.replace(/\/+$/, '');
const ALLOW_PREVIEW_NOINDEX = process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'false';
const STATIC_ASSET_EXT_REGEX = /\.[a-z0-9]{1,8}$/i;

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function getFreePort(preferred) {
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', () => resolve(0));
    srv.listen(preferred, '127.0.0.1', () => {
      const addr = srv.address();
      const port = typeof addr === 'object' && addr ? addr.port : preferred;
      srv.close(() => resolve(port));
    });
  }).then(async (p) => {
    if (p) return p;
    return new Promise((resolve, reject) => {
      const srv2 = net.createServer();
      srv2.listen(0, '127.0.0.1', () => {
        const addr = srv2.address();
        const port = typeof addr === 'object' && addr ? addr.port : 0;
        srv2.close(() => resolve(port));
      });
      srv2.on('error', reject);
    });
  });
}

async function waitForServer(url, timeoutMs = 45_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url, { redirect: 'manual' });
      if (res.status < 500) return;
    } catch {
      // retry
    }
    await wait(300);
  }
  throw new Error(`Timed out waiting for Next.js production server at ${url}`);
}

function stopServerProcess(server) {
  if (!server?.pid) return;
  try {
    if (process.platform === 'win32') {
      execSync(`taskkill /PID ${server.pid} /T /F`, { stdio: 'ignore' });
    } else {
      server.kill('SIGTERM');
    }
  } catch {
    // ignore cleanup error
  }
}

function decodeHtmlEntities(input) {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function parseAttributes(tagStr) {
  const attrs = {};
  const attrRegex = /([a-zA-Z0-9:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m;
  while ((m = attrRegex.exec(tagStr)) !== null) {
    attrs[m[1].toLowerCase()] = decodeHtmlEntities(m[2] ?? m[3] ?? '');
  }
  return attrs;
}

function parseHeadAndLinks(html) {
  const langMatch = html.match(/<html\b([^>]*)>/i);
  const langAttrs = langMatch ? parseAttributes(langMatch[1]) : {};

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1]).trim() : '';

  const linkTags = html.match(/<link\b[^>]*>/gi) ?? [];
  const canonicals = [];
  const alternates = [];
  for (const tag of linkTags) {
    const attrs = parseAttributes(tag);
    const relTokens = (attrs.rel || '').toLowerCase().split(/\s+/).filter(Boolean);
    if (relTokens.includes('canonical') && attrs.href) {
      canonicals.push(attrs.href.trim());
    }
    if (relTokens.includes('alternate') && attrs.hreflang && attrs.href) {
      alternates.push({ hreflang: attrs.hreflang.trim(), href: attrs.href.trim() });
    }
  }

  const metaTags = html.match(/<meta\b[^>]*>/gi) ?? [];
  let description = '';
  let ogUrl = '';
  const robotsMetas = [];
  for (const tag of metaTags) {
    const attrs = parseAttributes(tag);
    const name = (attrs.name || '').toLowerCase();
    const prop = (attrs.property || '').toLowerCase();
    const content = (attrs.content || '').trim();
    if (name === 'description' && content) description = content;
    if (prop === 'og:url' && content) ogUrl = content;
    if (name === 'robots' && content) robotsMetas.push(content);
  }

  const jsonLdScripts = [];
  const ldRegex = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let ldMatch;
  while ((ldMatch = ldRegex.exec(html)) !== null) {
    jsonLdScripts.push(ldMatch[1].trim());
  }

  const internalHrefs = [];
  const aRegex = /<a\b([^>]*)>/gi;
  let aMatch;
  while ((aMatch = aRegex.exec(html)) !== null) {
    const attrs = parseAttributes(aMatch[1]);
    if (attrs.href) {
      internalHrefs.push(attrs.href.trim());
    }
  }

  return {
    lang: langAttrs.lang || '',
    title,
    description,
    canonicals,
    alternates,
    ogUrl,
    robotsMetas,
    jsonLdScripts,
    internalHrefs,
  };
}

function hasInvalidTrailingSlash(rawUrlOrPath) {
  try {
    const parsed = rawUrlOrPath.startsWith('http')
      ? new URL(rawUrlOrPath)
      : new URL(rawUrlOrPath, 'https://placeholder.local');
    const pathname = parsed.pathname;
    if (pathname === '/') return false;
    if (STATIC_ASSET_EXT_REGEX.test(pathname)) return false;
    return pathname.endsWith('/');
  } catch {
    return true;
  }
}

function urlsMatchCanonical(actualUrl, expectedSitemapLoc) {
  if (actualUrl === expectedSitemapLoc) return true;
  try {
    const expectedParsed = new URL(expectedSitemapLoc);
    // Next.js metadata resolver with trailingSlash:false serializes root "/" as origin without trailing slash
    if (expectedParsed.pathname === '/' && actualUrl === expectedParsed.origin) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

function collectJsonLdSiteUrls(node, siteOrigin, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (Array.isArray(node)) {
    for (const item of node) collectJsonLdSiteUrls(item, siteOrigin, out);
    return out;
  }
  for (const [key, value] of Object.entries(node)) {
    if ((key === 'url' || key === 'item' || key === '@id') && typeof value === 'string') {
      if (value.startsWith(siteOrigin)) {
        out.push({ key, value });
      }
    } else if (value && typeof value === 'object') {
      collectJsonLdSiteUrls(value, siteOrigin, out);
    }
  }
  return out;
}

const REDIRECT_CASES = [
  { from: '/about/', expectedStatus: 308, expectedPath: '/about' },
  { from: '/contact/', expectedStatus: 308, expectedPath: '/contact' },
  { from: '/advocates/', expectedStatus: 308, expectedPath: '/advocates' },
  { from: '/practice/', expectedStatus: 308, expectedPath: '/practice' },
  { from: '/practice/civil-law/', expectedStatus: 308, expectedPath: '/practice/civil-law' },
  { from: '/mr/', expectedStatus: 308, expectedPath: '/mr' },
  { from: '/mr/about/', expectedStatus: 308, expectedPath: '/mr/about' },
  { from: '/mr/practice/', expectedStatus: 308, expectedPath: '/mr/practice' },
  { from: '/en', expectedStatus: 308, expectedPath: '/' },
  { from: '/en/', expectedStatus: 308, expectedPath: '/' },
  { from: '/en/about/', expectedStatus: 308, expectedPath: '/about' },
  { from: '/EN/About', expectedStatus: 308, expectedPath: '/about' },
  { from: '/About', expectedStatus: 308, expectedPath: '/about' },
  { from: '/mr/About', expectedStatus: 308, expectedPath: '/mr/about' },
  { from: '/areas-served', expectedStatus: 308, expectedPath: '/areas' },
  { from: '/areas-served/', expectedStatus: 308, expectedPath: '/areas' },
  { from: '/mr/areas-served', expectedStatus: 308, expectedPath: '/mr/areas' },
  { from: '/mr/areas-served/', expectedStatus: 308, expectedPath: '/mr/areas' },
  { from: '/advocate/', expectedStatus: 308, expectedPath: '/advocates/chandan-d-shirsath' },
  { from: '/mr/advocate/', expectedStatus: 308, expectedPath: '/mr/advocates/chandan-d-shirsath' },
  { from: '/advocates/chandan-shirsath/', expectedStatus: 308, expectedPath: '/advocates/chandan-d-shirsath' },
  { from: '/mr/advocates/chandan-shirsath/', expectedStatus: 308, expectedPath: '/mr/advocates/chandan-d-shirsath' },
  { from: '/areas-served/pune/pune-city/', expectedStatus: 308, expectedPath: '/areas-served/pune/pune' },
  { from: '/mr/areas-served/pune/pune-city/', expectedStatus: 308, expectedPath: '/mr/areas-served/pune/pune' },
  { from: '/practice/civil-law/pune-city/', expectedStatus: 308, expectedPath: '/practice/civil-law/pune' },
  { from: '/mr/practice/criminal-law/pune-city/', expectedStatus: 308, expectedPath: '/mr/practice/criminal-law/pune' },
];

async function main() {
  if (!fs.existsSync(path.join(process.cwd(), '.next', 'BUILD_ID'))) {
    throw new Error('Missing production build (.next/BUILD_ID). Run `npm run build` before `npm run audit:seo-production`.');
  }

  let server = null;
  const port = EXTERNAL_URL ? DEFAULT_PORT : await getFreePort(DEFAULT_PORT);
  const baseUrl = EXTERNAL_URL || `http://127.0.0.1:${port}`;

  if (!EXTERNAL_URL) {
    const isWin = process.platform === 'win32';
    server = spawn(
      isWin ? 'cmd.exe' : 'npx',
      isWin ? ['/c', 'npx', 'next', 'start', '-p', String(port)] : ['next', 'start', '-p', String(port)],
      { cwd: process.cwd(), stdio: 'pipe' }
    );
  }

  const metrics = {
    totalPagesAudited: 0,
    trailingSlashCanonicalUrls: 0,
    missingCanonicals: 0,
    multipleCanonicals: 0,
    mismatchedCanonicals: 0,
    missingTitles: 0,
    missingDescriptions: 0,
    hreflangErrors: 0,
    sitemapMismatches: 0,
    ogUrlMismatches: 0,
    jsonLdUrlMismatches: 0,
    brokenInternalLinks: 0,
    trailingSlashInternalLinks: 0,
    redirectChains: 0,
    unexpectedNoindex: 0,
  };
  const criticalFailures = [];

  try {
    await waitForServer(`${baseUrl}/`);

    // 1. Validate robots.txt
    const robotsRes = await fetch(`${baseUrl}/robots.txt`);
    const robotsTxt = await robotsRes.text();
    if (robotsRes.status !== 200) {
      criticalFailures.push(`ROBOTS_HTTP_${robotsRes.status}`);
    } else if (!ALLOW_PREVIEW_NOINDEX && (!/Allow:\s*\//i.test(robotsTxt) || !/Sitemap:\s*https?:\/\/[^\s]+\/sitemap\.xml/i.test(robotsTxt))) {
      criticalFailures.push('ROBOTS_TXT_INVALID_DIRECTIVES');
    }

    // 2. Validate sitemap.xml
    const sitemapRes = await fetch(`${baseUrl}/sitemap.xml`);
    if (sitemapRes.status !== 200) {
      throw new Error(`Expected /sitemap.xml HTTP 200, got ${sitemapRes.status}`);
    }
    const sitemapXml = await sitemapRes.text();
    const urlBlocks = Array.from(sitemapXml.matchAll(/<url>([\s\S]*?)<\/url>/gi)).map((m) => m[1]);
    const sitemapEntries = [];
    for (const block of urlBlocks) {
      const locMatch = block.match(/<loc>\s*([^<]+?)\s*<\/loc>/i);
      const loc = locMatch ? decodeHtmlEntities(locMatch[1].trim()) : '';
      const altMatches = Array.from(
        block.matchAll(/<xhtml:link[^>]*hreflang=["']([^"']+)["'][^>]*href=["']([^"']+)["'][^>]*>/gi)
      );
      const alternates = Object.fromEntries(
        altMatches.map((m) => [m[1].trim(), decodeHtmlEntities(m[2].trim())])
      );
      if (loc) sitemapEntries.push({ loc, alternates });
    }

    const manifestPath = path.join(process.cwd(), '.next', 'prerender-manifest.json');
    const prerenderManifest = fs.existsSync(manifestPath)
      ? JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
      : null;
    const builtLocaleHtmlCount = prerenderManifest
      ? Object.keys(prerenderManifest.routes || {}).filter(
          (r) => r === '/en' || r.startsWith('/en/') || r === '/mr' || r.startsWith('/mr/')
        ).length
      : 0;

    if (sitemapEntries.length === 0 || (builtLocaleHtmlCount > 0 && sitemapEntries.length !== builtLocaleHtmlCount)) {
      metrics.sitemapMismatches += 1;
      criticalFailures.push(
        `SITEMAP_COUNT_${sitemapEntries.length}_MISMATCHES_BUILT_PUBLIC_${builtLocaleHtmlCount}`
      );
    }

    const configuredOrigin = sitemapEntries[0]
      ? new URL(sitemapEntries[0].loc).origin
      : process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://shirsath-and-advocates.vercel.app';
    const seenLocs = new Set();
    const sitemapMap = new Map();

    for (const entry of sitemapEntries) {
      if (seenLocs.has(entry.loc)) {
        metrics.sitemapMismatches += 1;
        criticalFailures.push(`SITEMAP_DUPLICATE: ${entry.loc}`);
      }
      seenLocs.add(entry.loc);
      const parsed = new URL(entry.loc);
      if (hasInvalidTrailingSlash(entry.loc)) {
        metrics.trailingSlashCanonicalUrls += 1;
        metrics.sitemapMismatches += 1;
        criticalFailures.push(`SITEMAP_TRAILING_SLASH: ${entry.loc}`);
      }
      if (/^\/en(\/|$)/i.test(parsed.pathname) || parsed.search || parsed.hash) {
        metrics.sitemapMismatches += 1;
        criticalFailures.push(`SITEMAP_INVALID_LOC: ${entry.loc}`);
      }
      for (const [langCode, altHref] of Object.entries(entry.alternates)) {
        if (hasInvalidTrailingSlash(altHref) || /^\/en(\/|$)/i.test(new URL(altHref).pathname)) {
          metrics.sitemapMismatches += 1;
          criticalFailures.push(`SITEMAP_ALT_INVALID (${langCode}): ${entry.loc} -> ${altHref}`);
        }
      }
      sitemapMap.set(parsed.pathname, entry);
    }

    const enSitemapCount = [...sitemapMap.keys()].filter((p) => !/^\/mr(\/|$)/.test(p)).length;
    const mrSitemapCount = [...sitemapMap.keys()].filter((p) => /^\/mr(\/|$)/.test(p)).length;
    if (enSitemapCount === 0 || enSitemapCount !== mrSitemapCount) {
      metrics.sitemapMismatches += 1;
      criticalFailures.push(`SITEMAP_LOCALE_PARITY_ERROR: EN=${enSitemapCount}, MR=${mrSitemapCount}`);
    }

    // 3. Audit ALL 742 live pages cleanly and verify canonical, metadata, hreflang, OG URL, JSON-LD, internal links, and robots
    const entriesList = [...sitemapMap.entries()];
    const pageRecords = new Map();
    const linkStatusCache = new Map();
    let cursor = 0;
    const concurrency = 10;

    async function runPageWorker() {
      while (cursor < entriesList.length) {
        const [routePath, sitemapEntry] = entriesList[cursor++];
        const res = await fetch(`${baseUrl}${routePath}`, { redirect: 'manual' });
        if (res.status !== 200) {
          metrics.sitemapMismatches += 1;
          criticalFailures.push(`PAGE_HTTP_${res.status}: ${routePath}`);
          continue;
        }
        metrics.totalPagesAudited += 1;
        const xRobots = res.headers.get('x-robots-tag') || '';
        const html = await res.text();
        const parsed = parseHeadAndLinks(html);
        const expectedLang = routePath === '/mr' || routePath.startsWith('/mr/') ? 'mr-IN' : 'en-IN';

        if (!parsed.title) {
          metrics.missingTitles += 1;
          criticalFailures.push(`MISSING_TITLE: ${routePath}`);
        }
        if (!parsed.description) {
          metrics.missingDescriptions += 1;
          criticalFailures.push(`MISSING_DESCRIPTION: ${routePath}`);
        }
        if (parsed.lang !== expectedLang) {
          metrics.hreflangErrors += 1;
          criticalFailures.push(`HTML_LANG_MISMATCH (${parsed.lang}): ${routePath}`);
        }

        if (!ALLOW_PREVIEW_NOINDEX && (/noindex/i.test(xRobots) || parsed.robotsMetas.some((r) => /noindex/i.test(r)))) {
          metrics.unexpectedNoindex += 1;
          criticalFailures.push(`UNEXPECTED_NOINDEX: ${routePath}`);
        }

        if (parsed.canonicals.length === 0) {
          metrics.missingCanonicals += 1;
          criticalFailures.push(`MISSING_CANONICAL: ${routePath}`);
        } else if (parsed.canonicals.length > 1) {
          metrics.multipleCanonicals += 1;
          criticalFailures.push(`MULTIPLE_CANONICALS (${parsed.canonicals.length}): ${routePath}`);
        } else {
          const canUrl = parsed.canonicals[0];
          if (hasInvalidTrailingSlash(canUrl)) {
            metrics.trailingSlashCanonicalUrls += 1;
            criticalFailures.push(`TRAILING_SLASH_CANONICAL: ${routePath} -> ${canUrl}`);
          }
          if (!urlsMatchCanonical(canUrl, sitemapEntry.loc)) {
            metrics.mismatchedCanonicals += 1;
            criticalFailures.push(`CANONICAL_MISMATCH: ${routePath} (${canUrl} != ${sitemapEntry.loc})`);
          }
          if (parsed.ogUrl !== canUrl) {
            metrics.ogUrlMismatches += 1;
            criticalFailures.push(`OG_URL_MISMATCH: ${routePath} (${parsed.ogUrl} != ${canUrl})`);
          }
        }

        // Hreflang checks on page
        const altByLang = Object.fromEntries(parsed.alternates.map((a) => [a.hreflang, a.href]));
        for (const reqLang of ['en-IN', 'mr-IN', 'x-default']) {
          const altHref = altByLang[reqLang];
          if (!altHref) {
            metrics.hreflangErrors += 1;
            criticalFailures.push(`HREFLANG_MISSING_${reqLang}: ${routePath}`);
          } else if (hasInvalidTrailingSlash(altHref) || /^\/en(\/|$)/i.test(new URL(altHref).pathname)) {
            metrics.hreflangErrors += 1;
            criticalFailures.push(`HREFLANG_INVALID_${reqLang}: ${routePath} -> ${altHref}`);
          }
        }
        pageRecords.set(routePath, {
          loc: sitemapEntry.loc,
          expectedLang,
          alternates: altByLang,
        });

        // JSON-LD URLs
        let hasWebPage = false;
        let webPageUrlOk = false;
        for (const rawLd of parsed.jsonLdScripts) {
          try {
            const obj = JSON.parse(rawLd);
            const items = Array.isArray(obj) ? obj : [obj];
            for (const item of items) {
              if (item && typeof item === 'object' && item['@type'] === 'WebPage') {
                hasWebPage = true;
                if (item.url === sitemapEntry.loc) {
                  webPageUrlOk = true;
                }
              }
            }
            const siteUrls = collectJsonLdSiteUrls(items, configuredOrigin);
            for (const { value } of siteUrls) {
              if (hasInvalidTrailingSlash(value) || /^\/en(\/|$)/i.test(new URL(value).pathname)) {
                metrics.jsonLdUrlMismatches += 1;
                criticalFailures.push(`JSONLD_TRAILING_OR_EN_URL: ${routePath} -> ${value}`);
              }
            }
          } catch (err) {
            metrics.jsonLdUrlMismatches += 1;
            criticalFailures.push(`JSONLD_PARSE_ERROR: ${routePath} (${err.message})`);
          }
        }
        if (!hasWebPage || !webPageUrlOk) {
          metrics.jsonLdUrlMismatches += 1;
          criticalFailures.push(`JSONLD_WEBPAGE_URL_MISMATCH: ${routePath}`);
        }

        // Internal link audit (deduped cache for HTTP 200, plus strict no-trailing-slash check)
        for (const rawHref of parsed.internalHrefs) {
          if (!rawHref.startsWith('/')) continue;
          const cleanHref = rawHref.split('#')[0].split('?')[0] || '/';
          if (cleanHref.startsWith('/api')) continue;
          if (/^\/en(\/|$)/i.test(cleanHref)) {
            metrics.brokenInternalLinks += 1;
            criticalFailures.push(`INTERNAL_LINK_EN_LEAK: ${routePath} -> ${rawHref}`);
            continue;
          }
          if (hasInvalidTrailingSlash(cleanHref)) {
            metrics.trailingSlashInternalLinks += 1;
            criticalFailures.push(`INTERNAL_LINK_TRAILING_SLASH: ${routePath} -> ${rawHref}`);
          }
          if (!linkStatusCache.has(cleanHref)) {
            const linkRes = await fetch(`${baseUrl}${cleanHref}`, { redirect: 'manual' });
            linkStatusCache.set(cleanHref, linkRes.status);
            if (linkRes.status !== 200) {
              metrics.brokenInternalLinks += 1;
              criticalFailures.push(`BROKEN_INTERNAL_LINK (${linkRes.status}): ${routePath} -> ${cleanHref}`);
            }
          }
        }
      }
    }

    await Promise.all(Array.from({ length: concurrency }, runPageWorker));

    // Reciprocal hreflang check across all 742 pages
    for (const [routePath, rec] of pageRecords.entries()) {
      for (const reqLang of ['en-IN', 'mr-IN', 'x-default']) {
        const altHref = rec.alternates[reqLang];
        if (!altHref) continue;
        const targetPath = new URL(altHref).pathname;
        const targetRec = pageRecords.get(targetPath);
        if (!targetRec || !urlsMatchCanonical(targetRec.alternates[rec.expectedLang], rec.loc)) {
          metrics.hreflangErrors += 1;
          criticalFailures.push(`HREFLANG_RECIPROCAL_MISMATCH: ${routePath} (${reqLang} -> ${targetPath})`);
        }
      }
    }

    // 4. Verify 1-hop permanent 308 redirects with ZERO redirect chains + final HTTP 200
    for (const item of REDIRECT_CASES) {
      let curPath = item.from;
      let hops = 0;
      let lastStatus = 0;
      while (hops < 5) {
        const res = await fetch(`${baseUrl}${curPath}`, { redirect: 'manual' });
        lastStatus = res.status;
        if (res.status >= 300 && res.status < 400) {
          const loc = res.headers.get('location') || '';
          if (!loc) {
            metrics.redirectChains += 1;
            criticalFailures.push(`REDIRECT_NO_LOCATION: ${item.from}`);
            break;
          }
          const parsedLoc = new URL(loc, baseUrl);
          if (hops === 0 && res.status !== item.expectedStatus) {
            metrics.redirectChains += 1;
            criticalFailures.push(`REDIRECT_STATUS_${res.status}_EXPECTED_${item.expectedStatus}: ${item.from}`);
          }
          curPath = `${parsedLoc.pathname}${parsedLoc.search}`;
          hops += 1;
        } else {
          break;
        }
      }
      if (hops !== 1 || lastStatus !== 200 || curPath !== item.expectedPath) {
        metrics.redirectChains += 1;
        criticalFailures.push(
          `REDIRECT_CHAIN_OR_TARGET: ${item.from} took ${hops} hops -> ${curPath} (${lastStatus}), expected 1 hop -> ${item.expectedPath} (200)`
        );
      }
    }

    // Verify query param stripping in canonical & 1-hop redirect on trailing-slash + query
    const utmRes = await fetch(`${baseUrl}/about/?utm_source=test`, { redirect: 'manual' });
    const utmLoc = utmRes.headers.get('location') || '';
    if (utmRes.status !== 308 || new URL(utmLoc, baseUrl).pathname !== '/about') {
      metrics.redirectChains += 1;
      criticalFailures.push(`QUERY_REDIRECT_MISMATCH: /about/?utm_source=test -> ${utmRes.status} (${utmLoc})`);
    }
    const cleanQueryRes = await fetch(`${baseUrl}/about?utm_source=test`);
    const cleanQueryParsed = parseHeadAndLinks(await cleanQueryRes.text());
    if (cleanQueryRes.status !== 200 || cleanQueryParsed.canonicals[0] !== `${configuredOrigin}/about`) {
      metrics.mismatchedCanonicals += 1;
      criticalFailures.push(`QUERY_CANONICAL_ERROR: /about?utm_source=test -> ${cleanQueryParsed.canonicals[0]}`);
    }

    // Verify 404 boundaries emit noindex and ZERO canonical tag
    for (const badPath of ['/nonexistent-seo-check', '/practice/not-real', '/mr/non-existent', '/advocates/john']) {
      const res404 = await fetch(`${baseUrl}${badPath}`, { redirect: 'manual' });
      const parsed404 = parseHeadAndLinks(await res404.text());
      if (res404.status !== 404 || parsed404.canonicals.length > 0 || !parsed404.robotsMetas.some((r) => /noindex/i.test(r))) {
        criticalFailures.push(`NOT_FOUND_BOUNDARY_ERROR (${res404.status}): ${badPath}`);
      }
    }

    // 5. Playwright Chromium hydration sanity check across core routes
    const browser = await chromium.launch({ headless: true });
    const ctx = await browser.newContext();
    await ctx.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
    const page = await ctx.newPage();
    try {
      for (const sampleRoute of ['/', '/about', '/advocates', '/practice/civil-law', '/areas', '/contact', '/mr', '/mr/about']) {
        const res = await page.goto(`${baseUrl}${sampleRoute}`, { waitUntil: 'domcontentloaded' });
        if ((res?.status() ?? 0) !== 200) {
          criticalFailures.push(`BROWSER_HTTP_${res?.status() ?? 0}: ${sampleRoute}`);
          continue;
        }
        const canHref = await page.locator('link[rel="canonical"]').getAttribute('href');
        const expectedLoc = sitemapMap.get(sampleRoute)?.loc;
        if (!expectedLoc || !urlsMatchCanonical(canHref || '', expectedLoc)) {
          metrics.mismatchedCanonicals += 1;
          criticalFailures.push(`BROWSER_CANONICAL_MISMATCH: ${sampleRoute} (${canHref} != ${expectedLoc})`);
        }
      }
    } finally {
      await ctx.close();
      await browser.close();
    }

    const report = {
      status: criticalFailures.length === 0 ? 'PASS' : 'FAIL',
      baseUrl,
      configuredOrigin,
      ...metrics,
      criticalFailures,
    };

    console.log(JSON.stringify(report, null, 2));
    if (criticalFailures.length > 0) {
      process.exitCode = 1;
    }
  } finally {
    stopServerProcess(server);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
