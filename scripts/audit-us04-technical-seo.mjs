import { chromium } from '@playwright/test';
import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';

const PORT = Number(process.env.AUDIT_PORT || 3104);
const BASE_URL = process.env.AUDIT_BASE_URL?.replace(/\/+$/, '') || `http://127.0.0.1:${PORT}`;
const SKIP_SERVER_SPAWN = Boolean(process.env.AUDIT_BASE_URL);
const ACK_STORAGE_KEY = 'shirsath_disclaimer_ack_v1';

const MOBILE_WIDTHS = [320, 360, 375, 390, 414];
const MOBILE_SAMPLE_ROUTES = [
  '/',
  '/mr',
  '/practice/criminal-law',
  '/areas-served/dhule',
  '/criminal-lawyers-in-dhule',
  '/mr/criminal-lawyers-in-dhule',
  '/office',
  '/contact',
];

const PENDING_NOINDEX_ROUTES = [];

const EXPECTED_404_ROUTES = [
  '/nonexistent',
  '/practice/nonexistent',
  '/areas-served/nonexistent',
  '/criminal-lawyers-in-invalid-location',
  '/criminal-lawyers-in-sakri',
  '/mr/nonexistent',
  '/mr/practice/nonexistent',
];

const REDIRECT_CASES = [
  { from: '/en/', expectedStatus: 308, expectedPath: '/' },
  { from: '/en', expectedStatus: 308, expectedPath: '/' },
  { from: '/en/about/', expectedStatus: 308, expectedPath: '/about' },
  { from: '/en/advocates/', expectedStatus: 308, expectedPath: '/advocates' },
  { from: '/advocate/', expectedStatus: 308, expectedPath: '/advocates/chandan-d-shirsath' },
  { from: '/mr/advocate/', expectedStatus: 308, expectedPath: '/mr/advocates/chandan-d-shirsath' },
  { from: '/en/advocate/', expectedStatus: 308, expectedPath: '/advocates/chandan-d-shirsath' },
  { from: '/advocates/chandan-shirsath/', expectedStatus: 308, expectedPath: '/advocates/chandan-d-shirsath' },
  { from: '/mr/advocates/chandan-shirsath/', expectedStatus: 308, expectedPath: '/mr/advocates/chandan-d-shirsath' },
  { from: '/areas-served/pune/pune-city/', expectedStatus: 308, expectedPath: '/areas-served/pune/pune' },
  { from: '/mr/areas-served/pune/pune-city/', expectedStatus: 308, expectedPath: '/mr/areas-served/pune/pune' },
  { from: '/en/practice/', expectedStatus: 308, expectedPath: '/practice' },
  { from: '/en/practice/criminal-law/', expectedStatus: 308, expectedPath: '/practice/criminal-law' },
  { from: '/en/contact/', expectedStatus: 308, expectedPath: '/contact' },
  { from: '/en/areas/', expectedStatus: 308, expectedPath: '/areas' },
  { from: '/areas-served/', expectedStatus: 308, expectedPath: '/areas' },
  { from: '/mr/areas-served/', expectedStatus: 308, expectedPath: '/mr/areas' },
  { from: '/en/criminal-lawyers-in-dhule/', expectedStatus: 308, expectedPath: '/criminal-lawyers-in-dhule' },
  { from: '/About', expectedStatus: 308, expectedPath: '/about' },
  { from: '/EN/About', expectedStatus: 308, expectedPath: '/about' },
  { from: '/about/', expectedStatus: 308, expectedPath: '/about' },
  { from: '/mr/', expectedStatus: 308, expectedPath: '/mr' },
  { from: '/mr/About', expectedStatus: 308, expectedPath: '/mr/about' },
];

const NON_PROD_HOST_PATTERNS = [
  /\b(?:https?:\/\/)?(?:localhost|127\.0\.0\.1|0\.0\.0\.0)(?::\d+)?\b/gi,
  /\bhttps?:\/\/[a-z0-9.-]+\.vercel\.app\b/gi,
  /\bhttps?:\/\/[a-z0-9.-]+\.netlify\.app\b/gi,
  /\bhttps?:\/\/(?:qa|uat|dev|stage|staging)\.[a-z0-9.-]+\b/gi,
];

function normalizePath(rawPath) {
  if (!rawPath) return '/';
  let p = rawPath.split('#')[0].split('?')[0];
  if (!p.startsWith('/')) p = `/${p}`;
  p = p.replace(/\/{2,}/g, '/') || '/';
  if (p !== '/' && p.endsWith('/')) {
    p = p.replace(/\/+$/, '') || '/';
  }
  return p;
}

function scanHostLeakage(text, expectedOrigin) {
  const leaks = new Set();
  const normExpected = expectedOrigin.replace(/\/+$/, '').toLowerCase();
  const bareExpected = normExpected.replace(/^https?:\/\//, '');

  const cleanLines = text
    .split(/\r?\n/)
    .filter((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) {
        return false;
      }
      // Exclude explicit RegExp pattern definitions & `.includes('localhost')` guard checks
      if (
        /(?:PATTERN|REGEX)\s*=/.test(trimmed) ||
        /^\/.*(?:localhost|vercel\.app|shirsathadvocates\.in).*\/[gimuy]*[,;]?$/i.test(trimmed) ||
        trimmed.includes(".includes('localhost')") ||
        trimmed.includes('0 legacy .vercel.app or localhost')
      ) {
        return false;
      }
      return true;
    })
    .join('\n');

  for (const regex of NON_PROD_HOST_PATTERNS) {
    const matches = cleanLines.match(regex) ?? [];
    for (const hit of matches) {
      const normHit = hit.replace(/\/+$/, '').toLowerCase();
      if (normHit === normExpected || normHit === bareExpected) {
        continue;
      }
      leaks.add(hit);
    }
  }
  return Array.from(leaks);
}

function walkSourceFiles(dirPath, collected = []) {
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      walkSourceFiles(full, collected);
    } else if (/\.(ts|tsx|js|mjs|json)$/.test(entry.name)) {
      collected.push(full);
    }
  }
  return collected;
}

async function waitForServer(url, timeoutMs = 45_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url, { redirect: 'manual' });
      if (res.status < 500) return;
    } catch {
      // retry until ready
    }
    await new Promise((resolve) => setTimeout(resolve, 350));
  }
  throw new Error(`Timed out waiting for server at ${url}`);
}

function stopServerProcess(child) {
  if (!child?.pid) return;
  try {
    if (process.platform === 'win32') {
      execSync(`taskkill /PID ${child.pid} /T /F`, { stdio: 'ignore' });
    } else {
      child.kill('SIGTERM');
    }
  } catch {
    // ignore process cleanup failures
  }
}

async function testRawHttpPath(baseUrl, rawPath) {
  const target = new URL(baseUrl);
  return new Promise((resolve, reject) => {
    const socket = net.createConnection(
      { host: target.hostname, port: Number(target.port || 80) },
      () => {
        socket.write(
          `GET ${rawPath} HTTP/1.1\r\nHost: ${target.host}\r\nConnection: close\r\n\r\n`
        );
      }
    );
    let raw = '';
    socket.on('data', (chunk) => {
      raw += chunk.toString('utf8');
    });
    socket.on('end', () => {
      const [headSection] = raw.split('\r\n\r\n');
      const lines = headSection.split('\r\n');
      const statusMatch = lines[0]?.match(/HTTP\/\S+\s+(\d{3})/);
      const status = statusMatch ? Number(statusMatch[1]) : 0;
      const locationLine = lines.find((line) => line.toLowerCase().startsWith('location:'));
      const location = locationLine ? locationLine.slice(locationLine.indexOf(':') + 1).trim() : null;
      resolve({ status, location });
    });
    socket.on('error', reject);
  });
}

async function main() {
  const matrix = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'content', 'approval-matrix.json'), 'utf8')
  );
  const approvedLocationSet = new Set(
    (matrix.locationCoverageApprovals || [])
      .filter((a) => a.verified === true && a.approvedForPublication === true && a.approvedForIndexing === true)
      .map((a) => `${a.district}:${a.location}`)
  );
  const locationToDistrict = new Map();
  for (const dist of matrix.districts || []) {
    for (const locSlug of dist.talukas || []) {
      locationToDistrict.set(locSlug, dist.slug);
    }
  }

  let server = null;
  if (!SKIP_SERVER_SPAWN) {
    const isWin = process.platform === 'win32';
    server = spawn(
      isWin ? 'cmd.exe' : 'npx',
      isWin ? ['/c', 'npx', 'next', 'start', '-p', String(PORT)] : ['next', 'start', '-p', String(PORT)],
      { cwd: process.cwd(), stdio: 'pipe' }
    );
  }

  const criticalFailures = [];
  const warnings = [];
  const statusDistribution = {};

  const recordStatus = (status) => {
    const key = String(status);
    statusDistribution[key] = (statusDistribution[key] || 0) + 1;
  };

  try {
    await waitForServer(`${BASE_URL}/`);

    // 1. Fetch & audit robots.txt
    const robotsRes = await fetch(`${BASE_URL}/robots.txt`);
    recordStatus(robotsRes.status);
    const robotsText = await robotsRes.text();
    const robotsErrors = [];
    if (robotsRes.status !== 200) {
      robotsErrors.push(`robots.txt returned HTTP ${robotsRes.status}`);
    }
    if (!/User-agent:\s*\*/i.test(robotsText)) {
      robotsErrors.push('robots.txt missing User-agent: *');
    }
    if (!/Allow:\s*\/(?:\s|$)/im.test(robotsText)) {
      robotsErrors.push('robots.txt missing Allow: /');
    }
    if (/^Disallow:\s*\/\s*$/im.test(robotsText)) {
      robotsErrors.push('robots.txt contains broad Disallow: /');
    }
    if (/^Disallow:\s*\/(?:_next|images|favicon|logo)/im.test(robotsText)) {
      robotsErrors.push('robots.txt blocks rendering assets');
    }
    const sitemapHeaderMatch = robotsText.match(/^Sitemap:\s*(\S+)/im);
    if (!sitemapHeaderMatch) {
      robotsErrors.push('robots.txt missing Sitemap directive');
    }
    criticalFailures.push(...robotsErrors.map((e) => `ROBOTS: ${e}`));

    // 2. Fetch & audit sitemap.xml
    const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`);
    recordStatus(sitemapRes.status);
    const sitemapXml = await sitemapRes.text();
    const sitemapErrors = [];
    if (sitemapRes.status !== 200) {
      sitemapErrors.push(`sitemap.xml returned HTTP ${sitemapRes.status}`);
    }

    const urlBlocks = sitemapXml.match(/<url>[\s\S]*?<\/url>/gi) ?? [];
    const sitemapEntries = [];
    const seenSitemapUrls = new Set();

    for (const block of urlBlocks) {
      const locMatch = block.match(/<loc>\s*([^<]+?)\s*<\/loc>/i);
      if (!locMatch) {
        sitemapErrors.push('<url> missing <loc>');
        continue;
      }
      const loc = locMatch[1].trim();
      if (seenSitemapUrls.has(loc)) {
        sitemapErrors.push(`Duplicate sitemap URL: ${loc}`);
      }
      seenSitemapUrls.add(loc);

      const alternates = {};
      for (const linkMatch of block.matchAll(/<xhtml:link[^>]*>/gi)) {
        const tag = linkMatch[0];
        const hreflang = tag.match(/hreflang="([^"]+)"/i)?.[1];
        const href = tag.match(/href="([^"]+)"/i)?.[1];
        if (hreflang && href) {
          alternates[hreflang] = href;
        }
      }
      for (const lang of ['en-IN', 'mr-IN', 'x-default']) {
        if (!alternates[lang]) {
          sitemapErrors.push(`Sitemap entry ${loc} missing xhtml:link ${lang}`);
        }
      }
      sitemapEntries.push({ loc, alternates });
    }

    if (sitemapEntries.length === 0) {
      sitemapErrors.push('sitemap.xml contains 0 URLs');
    }

    const configuredSiteOrigin = sitemapEntries[0]
      ? new URL(sitemapEntries[0].loc).origin
      : 'http://localhost:3000';

    if (
      sitemapHeaderMatch &&
      sitemapHeaderMatch[1].trim() !== `${configuredSiteOrigin}/sitemap.xml`
    ) {
      sitemapErrors.push(
        `robots.txt Sitemap (${sitemapHeaderMatch[1].trim()}) mismatches ${configuredSiteOrigin}/sitemap.xml`
      );
    }

    if (process.env.STRICT_PRODUCTION_HOST === 'true') {
      if (!configuredSiteOrigin.startsWith('https://')) {
        criticalFailures.push(`STRICT_PRODUCTION_HOST: Origin ${configuredSiteOrigin} must use HTTPS`);
      }
      if (/localhost|127\.0\.0\.1|\.vercel\.app|\.netlify\.app/i.test(configuredSiteOrigin)) {
        criticalFailures.push(`STRICT_PRODUCTION_HOST: Non-production origin ${configuredSiteOrigin}`);
      }
    }

    // Verify zero hardcoded environment leakage in source files (outside env-fallback constants/rate-limit/svg xmlns)
    const sourceHostLeaks = [];
    for (const dirName of ['app', 'components', 'content', 'lib']) {
      for (const file of walkSourceFiles(path.join(process.cwd(), dirName))) {
        const rel = path.relative(process.cwd(), file).replace(/\\/g, '/');
        if (
          rel === 'lib/constants.ts' ||
          rel === 'lib/rate-limit.ts' ||
          rel === 'lib/technical-seo-audit.ts' ||
          rel === 'lib/entities/canonical-entities.ts' ||
          rel === 'lib/entities/entity-consistency.ts'
        ) {
          continue;
        }
        const src = fs.readFileSync(file, 'utf8');
        const hits = scanHostLeakage(src, '');
        if (hits.length > 0) {
          sourceHostLeaks.push(`${rel}: ${hits.join(', ')}`);
        }
      }
    }
    if (sourceHostLeaks.length > 0) {
      criticalFailures.push(`SOURCE_HOST_LEAKAGE: ${sourceHostLeaks.join('; ')}`);
    }

    // 3. Verify redirects & normalization variants
    const redirectChains = [];
    for (const item of REDIRECT_CASES) {
      let currentPath = item.from;
      let hops = 0;
      const trace = [];
      while (hops < 5) {
        const res = await fetch(`${BASE_URL}${currentPath}`, { redirect: 'manual' });
        recordStatus(res.status);
        const location = res.headers.get('location');
        trace.push({ path: currentPath, status: res.status, location });
        if (res.status >= 300 && res.status < 400 && location) {
          const parsedLoc = new URL(location, BASE_URL);
          currentPath = `${parsedLoc.pathname}${parsedLoc.search}`;
          hops += 1;
        } else {
          break;
        }
      }
      const last = trace[trace.length - 1];
      if (trace[0].status !== item.expectedStatus) {
        criticalFailures.push(
          `REDIRECT: ${item.from} returned ${trace[0].status}, expected ${item.expectedStatus}`
        );
      }
      if (hops !== 1) {
        criticalFailures.push(`REDIRECT_CHAIN: ${item.from} took ${hops} redirect hops (expected 1)`);
      }
      if (last.status !== 200 || normalizePath(last.path) !== item.expectedPath) {
        criticalFailures.push(
          `REDIRECT_TARGET: ${item.from} ended at ${last.path} (${last.status}), expected ${item.expectedPath} (200)`
        );
      }
      redirectChains.push({ from: item.from, hops, finalPath: last.path, finalStatus: last.status });
    }

    // Check raw duplicate-slash normalization via TCP socket until final destination
    for (const dupCase of [
      { from: '/about//', expectedFinal: '/about' },
      { from: '/en//about', expectedFinal: '/about' },
      { from: '/mr//contact', expectedFinal: '/mr/contact' },
    ]) {
      let hopPath = dupCase.from;
      let hops = 0;
      let finalStatus = 0;
      while (hops < 5) {
        const rawRes = await testRawHttpPath(BASE_URL, hopPath);
        recordStatus(rawRes.status);
        finalStatus = rawRes.status;
        if (rawRes.status >= 300 && rawRes.status < 400 && rawRes.location) {
          const dest = new URL(rawRes.location, BASE_URL);
          if (/\/{2,}/.test(dest.pathname)) {
            criticalFailures.push(`DUPLICATE_SLASH: ${dupCase.from} redirected to uncollapsed ${dest.pathname}`);
          }
          hopPath = `${dest.pathname}${dest.search}`;
          hops += 1;
        } else {
          break;
        }
      }
      if (finalStatus !== 200 || normalizePath(hopPath) !== dupCase.expectedFinal) {
        criticalFailures.push(
          `DUPLICATE_SLASH_TARGET: ${dupCase.from} ended at ${hopPath} (${finalStatus}), expected ${dupCase.expectedFinal} (200)`
        );
      }
      redirectChains.push({
        from: dupCase.from,
        hops,
        finalPath: hopPath,
        finalStatus,
      });
    }

    // 4. Launch Chromium and run live crawl across indexable, noindex, 404, query variants, mobile, CWV
    const browser = await chromium.launch({ headless: true });
    const desktopCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await desktopCtx.addInitScript((key) => {
      window.localStorage.setItem(key, 'accepted');
    }, ACK_STORAGE_KEY);
    const page = await desktopCtx.newPage();

    const indexableSet = new Set(sitemapEntries.map((e) => normalizePath(new URL(e.loc).pathname)));
    const outboundAdjacency = new Map();
    const internalLinkCache = new Map();
    const externalLinksFound = new Map();
    const pageRecords = new Map();
    const assetChecks = new Map();
    const structuredDataErrors = [];
    const canonicalErrors = [];
    const hreflangErrors = [];
    const hostLeakageFindings = [];
    const securityHeaderErrors = [];
    const breadcrumbErrors = [];

    for (const sitemapEntry of sitemapEntries) {
      const routePath = normalizePath(new URL(sitemapEntry.loc).pathname);
      const response = await page.goto(`${BASE_URL}${routePath}`, { waitUntil: 'load' });
      const status = response?.status() ?? 0;
      recordStatus(status);

      if (status !== 200) {
        criticalFailures.push(`INDEXABLE_STATUS: ${routePath} returned HTTP ${status}`);
        continue;
      }

      const headers = response.headers();
      for (const reqHeader of [
        'content-security-policy',
        'x-content-type-options',
        'x-frame-options',
        'referrer-policy',
        'permissions-policy',
      ]) {
        if (!headers[reqHeader]) {
          securityHeaderErrors.push(`${routePath} missing header ${reqHeader}`);
        }
      }

      await page.evaluate(async () => {
        window.scrollTo(0, document.body.scrollHeight);
        await Promise.all(
          Array.from(document.querySelectorAll('img')).map((img) =>
            img.complete && img.naturalWidth > 0
              ? Promise.resolve()
              : new Promise((resolve) => {
                  img.addEventListener('load', resolve, { once: true });
                  img.addEventListener('error', resolve, { once: true });
                  setTimeout(resolve, 1500);
                })
          )
        );
      });

      const data = await page.evaluate(() => {
        const htmlEl = document.documentElement;
        const lang = htmlEl.getAttribute('lang') || '';
        const title = document.title || '';
        const description =
          document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
        const robots =
          Array.from(document.querySelectorAll('meta[name="robots"]')).map((m) =>
            m.getAttribute('content') || ''
          );
        const canonicals = Array.from(document.querySelectorAll('link[rel="canonical"]')).map((l) =>
          l.getAttribute('href') || ''
        );
        const alternates = Array.from(
          document.querySelectorAll('link[rel="alternate"][hreflang]')
        ).map((l) => ({
          hreflang: l.getAttribute('hreflang') || '',
          href: l.getAttribute('href') || '',
        }));
        const og = {
          title: document.querySelector('meta[property="og:title"]')?.getAttribute('content') || '',
          description:
            document.querySelector('meta[property="og:description"]')?.getAttribute('content') || '',
          url: document.querySelector('meta[property="og:url"]')?.getAttribute('content') || '',
          image: document.querySelector('meta[property="og:image"]')?.getAttribute('content') || '',
          type: document.querySelector('meta[property="og:type"]')?.getAttribute('content') || '',
        };
        const h1Texts = Array.from(document.querySelectorAll('h1')).map((el) =>
          (el.textContent || '').trim()
        );
        const mainText = (document.querySelector('main')?.innerText || '').trim();
        const jsonLdRaw = Array.from(
          document.querySelectorAll('script[type="application/ld+json"]')
        ).map((s) => s.textContent || '');
        const breadcrumbsVisible = Array.from(
          document.querySelectorAll(
            'main nav ol li, nav[aria-label*="Breadcrumb" i] ol li, nav[aria-label="पृष्ठ मार्ग"] ol li'
          )
        ).map((li) => {
          const anchor = li.querySelector('a');
          return {
            label: (li.textContent || '').trim(),
            href: anchor?.getAttribute('href') || null,
          };
        });
        const anchors = Array.from(document.querySelectorAll('a[href]')).map((a) => ({
          href: a.getAttribute('href') || '',
          text: (a.textContent || '').trim(),
        }));
        const imgs = Array.from(document.querySelectorAll('img')).map((img) => ({
          src: img.getAttribute('src') || '',
          currentSrc: img.currentSrc || '',
          alt: img.getAttribute('alt'),
          loading: img.getAttribute('loading') || '',
          fetchPriority: img.getAttribute('fetchpriority') || '',
          complete: img.complete,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
        }));
        const stylesheets = Array.from(
          document.querySelectorAll('link[rel="stylesheet"][href]')
        ).map((l) => l.getAttribute('href') || '');
        const scripts = Array.from(document.querySelectorAll('script[src]')).map(
          (s) => s.getAttribute('src') || ''
        );
        const icons = Array.from(document.querySelectorAll('link[rel*="icon"][href]')).map(
          (l) => l.getAttribute('href') || ''
        );
        const viewportMeta =
          document.querySelector('meta[name="viewport"]')?.getAttribute('content') || '';

        return {
          lang,
          title,
          description,
          robots,
          canonicals,
          alternates,
          og,
          h1Texts,
          mainText,
          jsonLdRaw,
          breadcrumbsVisible,
          anchors,
          imgs,
          stylesheets,
          scripts,
          icons,
          viewportMeta,
        };
      });

      const isMr = routePath === '/mr' || routePath.startsWith('/mr/');
      const expectedLang = isMr ? 'mr-IN' : 'en-IN';
      if (data.lang !== expectedLang) {
        criticalFailures.push(`LANG: ${routePath} declared lang="${data.lang}", expected "${expectedLang}"`);
      }
      if (isMr && !/[\u0900-\u097F]/.test(data.mainText)) {
        criticalFailures.push(`LANG_CONTENT: ${routePath} lacks Devanagari content matching mr-IN`);
      }
      if (!data.title) {
        criticalFailures.push(`TITLE: ${routePath} missing <title>`);
      }
      if (data.h1Texts.length !== 1 || !data.h1Texts[0]) {
        criticalFailures.push(`H1: ${routePath} expected 1 non-empty H1, got ${data.h1Texts.length}`);
      }
      if (data.robots.some((r) => /noindex/i.test(r))) {
        criticalFailures.push(`NOINDEX_SITEMAP: ${routePath} in sitemap has noindex meta`);
      }

      // Canonical validation
      if (data.canonicals.length !== 1) {
        canonicalErrors.push(`${routePath} has ${data.canonicals.length} canonical tags (expected 1)`);
      } else {
        const canonical = data.canonicals[0];
        const canonicalMatches =
          canonical === sitemapEntry.loc ||
          (routePath === '/' && canonical === new URL(sitemapEntry.loc).origin);
        if (!canonicalMatches) {
          canonicalErrors.push(`${routePath} canonical "${canonical}" != sitemap loc "${sitemapEntry.loc}"`);
        }
        if (/\/en(\/|$)/i.test(new URL(canonical).pathname)) {
          canonicalErrors.push(`${routePath} canonical contains /en/: ${canonical}`);
        }
        if (data.og.url !== canonical) {
          canonicalErrors.push(`${routePath} og:url "${data.og.url}" != canonical "${canonical}"`);
        }
      }

      // JSON-LD technical validation + Entity consistency
      const schemaTypes = [];
      let jsonLdBreadcrumbNodes = [];
      if (data.jsonLdRaw.length === 0) {
        structuredDataErrors.push(`${routePath} missing JSON-LD`);
      }
      for (const rawLd of data.jsonLdRaw) {
        if (/AggregateRating|"Review"|"@type":\s*"Award"|"@type":\s*"Rating"|"hasCredential"/i.test(rawLd)) {
          structuredDataErrors.push(`${routePath} JSON-LD contains prohibited rating/unverified contact field`);
        }
        const mismatchedEmails = Array.from(rawLd.matchAll(/"email"\s*:\s*"([^"]*)"/gi)).filter(
          (m) => m[1] !== 'shirsathassociates@gmail.com'
        );
        if (mismatchedEmails.length > 0) {
          structuredDataErrors.push(`${routePath} JSON-LD contains unexpected email: ${mismatchedEmails.map((m) => m[1]).join(', ')}`);
        }
        try {
          const parsed = JSON.parse(rawLd);
          const nodes = Array.isArray(parsed) ? parsed : [parsed];
          for (const node of nodes) {
            if (!node['@context'] || !node['@type']) {
              structuredDataErrors.push(`${routePath} JSON-LD node missing @context or @type`);
              continue;
            }
            const t = node['@type'];
            schemaTypes.push(t);
            if (t === 'BreadcrumbList' && Array.isArray(node.itemListElement)) {
              jsonLdBreadcrumbNodes = node.itemListElement;
            }
            if (t === 'Organization' && !String(node.name || '').includes('शिरसाठ') && !String(node.name || '').includes('Shirsath')) {
              structuredDataErrors.push(`${routePath} Organization name mismatch`);
            }
            if (t === 'Service' || t === 'LegalService') {
              const areaJson = JSON.stringify(node.areaServed || '');
              const locMatch = routePath.match(/^\/(?:mr\/)?areas-served\/(dhule|nashik|pune|nandurbar)(?:\/([^/]+))?$/);
              const pdMatch = routePath.match(/-in-(dhule|nashik|pune|nandurbar)$/);
              const svcLocMatch = routePath.match(
                /^\/(?:mr\/)?practice\/(?:civil-law|criminal-law|family-law|property-law|legal-drafting|banking-finance)\/([^/]+)$/
              );
              const topicLocMatch = routePath.match(
                /^\/(?:mr\/)?legal-resources\/([^/]+)\/([^/]+)$/
              );
              const highCourtRouteMatch =
                /^\/(?:mr\/)?practice\/high-court-matters$/.test(routePath) ||
                /^\/(?:mr\/)?legal-resources\/(?:writ-petitions|high-court-appeals-and-bail)$/.test(routePath);
              const legalTopicMatch = routePath.match(
                /^\/(?:mr\/)?legal-resources\/([^/]+)$/
              );
              if (highCourtRouteMatch) {
                if (!/(?:High Court|Aurangabad|Sambhajinagar|Maharashtra|उच्च न्यायालय|औरंगाबाद|महाराष्ट्र)/i.test(areaJson)) {
                  structuredDataErrors.push(`${routePath} ${t} areaServed missing Aurangabad Bench / Maharashtra`);
                }
              } else if (locMatch) {
                const [, distSlug, locSlug] = locMatch;
                if (locSlug && !approvedLocationSet.has(`${distSlug}:${locSlug}`)) {
                  structuredDataErrors.push(`${routePath} unapproved citywise route emitted ${t}`);
                } else if (!new RegExp(distSlug, 'i').test(areaJson) && !/[\u0900-\u097F]/.test(areaJson)) {
                  structuredDataErrors.push(`${routePath} ${t} areaServed missing approved district ${distSlug}`);
                }
              } else if (pdMatch) {
                const [, distSlug] = pdMatch;
                if (!new RegExp(distSlug, 'i').test(areaJson) && !/[\u0900-\u097F]/.test(areaJson)) {
                  structuredDataErrors.push(`${routePath} ${t} areaServed missing approved district ${distSlug}`);
                }
              } else if (svcLocMatch) {
                const [, locSlug] = svcLocMatch;
                const distSlug = locationToDistrict.get(locSlug);
                if (!distSlug || !approvedLocationSet.has(`${distSlug}:${locSlug}`)) {
                  structuredDataErrors.push(`${routePath} unapproved service-location route emitted ${t}`);
                } else if (!new RegExp(distSlug, 'i').test(areaJson) && !/[\u0900-\u097F]/.test(areaJson)) {
                  structuredDataErrors.push(`${routePath} ${t} areaServed missing approved district ${distSlug}`);
                }
              } else if (topicLocMatch) {
                const [, , locSlug] = topicLocMatch;
                const distSlug = locationToDistrict.get(locSlug);
                if (!distSlug || !approvedLocationSet.has(`${distSlug}:${locSlug}`)) {
                  structuredDataErrors.push(`${routePath} unapproved topic-location route emitted ${t}`);
                } else if (!new RegExp(distSlug, 'i').test(areaJson) && !/[\u0900-\u097F]/.test(areaJson)) {
                  structuredDataErrors.push(`${routePath} ${t} areaServed missing approved district ${distSlug}`);
                }
              } else if (legalTopicMatch) {
                if (!/(?:Dhule|Nandurbar|Nashik|Pune|धुळे|नंदुरबार|नाशिक|पुणे)/i.test(areaJson)) {
                  structuredDataErrors.push(`${routePath} ${t} areaServed missing verified district`);
                }
              } else if (!/(?:Dhule|धुळे)/i.test(areaJson)) {
                structuredDataErrors.push(`${routePath} ${t} areaServed missing Dhule / धुळे`);
              }
            }
          }
        } catch (err) {
          structuredDataErrors.push(`${routePath} invalid JSON-LD syntax: ${err.message}`);
        }
      }
      if (!schemaTypes.includes('WebPage')) {
        structuredDataErrors.push(`${routePath} missing WebPage JSON-LD`);
      }
      const isHome = routePath === '/' || routePath === '/mr';
      if (!isHome) {
        if (!schemaTypes.includes('BreadcrumbList')) {
          structuredDataErrors.push(`${routePath} missing BreadcrumbList JSON-LD`);
        } else if (data.breadcrumbsVisible.length !== jsonLdBreadcrumbNodes.length) {
          breadcrumbErrors.push(
            `${routePath} breadcrumb length mismatch: visible=${data.breadcrumbsVisible.length} vs jsonLd=${jsonLdBreadcrumbNodes.length}`
          );
        } else {
          for (let i = 0; i < data.breadcrumbsVisible.length; i++) {
            const vis = data.breadcrumbsVisible[i];
            const ld = jsonLdBreadcrumbNodes[i];
            if (vis.label !== (ld.name || '').trim()) {
              breadcrumbErrors.push(`${routePath} breadcrumb label "${vis.label}" != "${ld.name}"`);
            }
            if (!ld.item || new URL(ld.item).origin !== configuredSiteOrigin) {
              breadcrumbErrors.push(`${routePath} breadcrumb item invalid URL: ${ld.item}`);
            }
            if (i === data.breadcrumbsVisible.length - 1 && ld.item !== sitemapEntry.loc) {
              breadcrumbErrors.push(`${routePath} final breadcrumb "${ld.item}" != canonical "${sitemapEntry.loc}"`);
            }
          }
        }
      }

      // Host leakage check in canonical, alternates, OG, JSON-LD
      const serializedMeta = JSON.stringify({
        canonicals: data.canonicals,
        alternates: data.alternates,
        og: data.og,
        jsonLd: data.jsonLdRaw,
      });
      const hostLeaks = scanHostLeakage(serializedMeta, configuredSiteOrigin);
      if (hostLeaks.length > 0) {
        hostLeakageFindings.push(`${routePath}: ${hostLeaks.join(', ')}`);
      }

      // Collect internal links & external links
      const neighbors = [];
      for (const anchor of data.anchors) {
        if (!anchor.href || anchor.href.startsWith('#')) continue;
        if (anchor.href.startsWith('/')) {
          if (/^\/en(\/|$)/i.test(anchor.href)) {
            criticalFailures.push(`EN_LINK: ${routePath} links to /en/ path "${anchor.href}"`);
          }
          const targetPath = normalizePath(anchor.href);
          neighbors.push(targetPath);
          if (!internalLinkCache.has(targetPath)) {
            const linkRes = await fetch(`${BASE_URL}${targetPath}`, { redirect: 'manual' });
            internalLinkCache.set(targetPath, linkRes.status);
            recordStatus(linkRes.status);
            if (linkRes.status !== 200) {
              criticalFailures.push(
                `INTERNAL_LINK: ${routePath} links to "${targetPath}" which returned HTTP ${linkRes.status}`
              );
            }
          }
        } else if (/^https?:\/\//i.test(anchor.href)) {
          const leaks = scanHostLeakage(anchor.href, '');
          if (leaks.length > 0) {
            criticalFailures.push(`EXTERNAL_HOST_LEAK: ${routePath} links to ${anchor.href}`);
          }
          const extParsed = new URL(anchor.href);
          const extKey =
            extParsed.hostname === 'wa.me'
              ? `${extParsed.origin}${extParsed.pathname}`
              : anchor.href;
          if (!externalLinksFound.has(extKey)) {
            externalLinksFound.set(extKey, routePath);
          }
        }
      }
      outboundAdjacency.set(routePath, neighbors);

      // Register images & static assets for crawlability check
      for (const img of data.imgs) {
        if (img.alt === null) {
          criticalFailures.push(`IMAGE_ALT: ${routePath} image ${img.src} missing alt attribute`);
        }
        if (!img.complete || img.naturalWidth === 0) {
          criticalFailures.push(`IMAGE_BROKEN: ${routePath} image ${img.src} failed to decode`);
        }
        if (img.src) assetChecks.set(img.src, 'image');
      }
      for (const href of [...data.stylesheets, ...data.icons]) {
        if (href) assetChecks.set(href, href.endsWith('.css') ? 'css' : 'icon');
      }
      for (const src of data.scripts) {
        if (src && src.startsWith('/')) assetChecks.set(src, 'js');
      }
      if (data.og.image) {
        assetChecks.set(new URL(data.og.image).pathname, 'image');
      }

      pageRecords.set(routePath, {
        loc: sitemapEntry.loc,
        expectedLang,
        alternates: data.alternates,
        schemaTypes,
      });
    }

    // 5. Hreflang reciprocal audit across all 40 indexable pages
    for (const [routePath, record] of pageRecords.entries()) {
      const byLang = Object.fromEntries(record.alternates.map((a) => [a.hreflang, a.href]));
      for (const reqLang of ['en-IN', 'mr-IN', 'x-default']) {
        const targetHref = byLang[reqLang];
        if (!targetHref) {
          hreflangErrors.push(`${routePath} missing hreflang="${reqLang}"`);
          continue;
        }
        const targetPath = normalizePath(new URL(targetHref).pathname);
        if (!pageRecords.has(targetPath)) {
          hreflangErrors.push(`${routePath} hreflang="${reqLang}" points to missing/non-indexable ${targetPath}`);
          continue;
        }
        const targetRecord = pageRecords.get(targetPath);
        const reciprocalByLang = Object.fromEntries(
          targetRecord.alternates.map((a) => [a.hreflang, a.href])
        );
        const reciprocalHref = reciprocalByLang[record.expectedLang] || '';
        const reciprocalMatches =
          reciprocalHref === record.loc ||
          (routePath === '/' && reciprocalHref === new URL(record.loc).origin);
        if (!reciprocalMatches) {
          hreflangErrors.push(
            `${routePath} -> ${targetPath} missing reciprocal ${record.expectedLang} link back to ${record.loc}`
          );
        }
      }
    }

    // 6. Query parameter & hash canonical protection test
    for (const variant of [
      '/?utm_source=test&utm_campaign=audit&ref=test',
      '/about/?page=1&utm_source=test',
      '/criminal-lawyers-in-dhule/?utm_medium=cpc#section-work',
    ]) {
      const cleanPath = normalizePath(variant);
      const res = await page.goto(`${BASE_URL}${variant}`, { waitUntil: 'domcontentloaded' });
      recordStatus(res?.status() ?? 0);
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      const expectedCanonical = cleanPath === '/' ? `${configuredSiteOrigin}/` : `${configuredSiteOrigin}${cleanPath}`;
      const queryCanonicalOk =
        canonical === expectedCanonical || (cleanPath === '/' && canonical === configuredSiteOrigin);
      if (res?.status() !== 200 || !queryCanonicalOk) {
        canonicalErrors.push(
          `Query variant ${variant} returned status ${res?.status()} with canonical "${canonical}"`
        );
      }
    }

    // 7. Pending non-indexable regional pages & 404 routes audit
    let noindexCount = 0;
    for (const pendingPath of PENDING_NOINDEX_ROUTES) {
      const res = await page.goto(`${BASE_URL}${pendingPath}`, { waitUntil: 'domcontentloaded' });
      recordStatus(res?.status() ?? 0);
      const robots = await page
        .locator('meta[name="robots"]')
        .evaluateAll((els) => els.map((e) => e.getAttribute('content') || ''));
      if (res?.status() !== 200) {
        criticalFailures.push(`NOINDEX_PAGE: ${pendingPath} returned HTTP ${res?.status()}`);
      }
      if (!robots.some((r) => /noindex/i.test(r))) {
        criticalFailures.push(`NOINDEX_MISSING: Pending page ${pendingPath} missing noindex meta`);
      } else {
        noindexCount += 1;
      }
      if (seenSitemapUrls.has(`${configuredSiteOrigin}${pendingPath}`)) {
        sitemapErrors.push(`Pending route ${pendingPath} leaked into sitemap.xml`);
      }
    }

    let notFoundCount = 0;
    for (const invalidPath of EXPECTED_404_ROUTES) {
      const res = await page.goto(`${BASE_URL}${invalidPath}`, { waitUntil: 'domcontentloaded' });
      const status = res?.status() ?? 0;
      recordStatus(status);
      const robots = await page
        .locator('meta[name="robots"]')
        .evaluateAll((els) => els.map((e) => e.getAttribute('content') || ''));
      const canonicalCount = await page.locator('link[rel="canonical"]').count();
      if (status !== 404) {
        criticalFailures.push(`NOT_FOUND_STATUS: ${invalidPath} returned HTTP ${status}, expected 404`);
      } else {
        notFoundCount += 1;
      }
      if (!robots.some((r) => /noindex/i.test(r))) {
        criticalFailures.push(`NOT_FOUND_NOINDEX: ${invalidPath} missing noindex meta`);
      }
      if (canonicalCount > 0) {
        canonicalErrors.push(`NOT_FOUND_CANONICAL: 404 page ${invalidPath} emitted canonical tag`);
      }
      if (seenSitemapUrls.has(`${configuredSiteOrigin}${invalidPath}`)) {
        sitemapErrors.push(`404 route ${invalidPath} leaked into sitemap.xml`);
      }
    }

    // 8. Compute BFS crawl depth from homepages / and /mr
    const depths = new Map([
      ['/', 0],
      ['/mr', 0],
    ]);
    const queue = ['/', '/mr'];
    const inboundMap = new Map();

    for (const [src, targets] of outboundAdjacency.entries()) {
      for (const tgt of targets) {
        if (tgt === src) continue;
        if (!inboundMap.has(tgt)) inboundMap.set(tgt, new Set());
        inboundMap.get(tgt).add(src);
      }
    }

    let idx = 0;
    while (idx < queue.length) {
      const current = queue[idx++];
      const nextDepth = (depths.get(current) ?? 0) + 1;
      for (const neighbor of outboundAdjacency.get(current) ?? []) {
        if (!depths.has(neighbor)) {
          depths.set(neighbor, nextDepth);
          queue.push(neighbor);
        }
      }
    }

    const crawlDepthReport = [];
    const orphanUrls = [];
    const depthDistribution = {};
    for (const target of indexableSet) {
      const d = depths.has(target) ? depths.get(target) : null;
      const sources = Array.from(inboundMap.get(target) ?? []);
      if (d === null || sources.length === 0) {
        orphanUrls.push(target);
      }
      const dKey = d === null ? 'unreachable' : `depth_${d}`;
      depthDistribution[dKey] = (depthDistribution[dKey] || 0) + 1;
      crawlDepthReport.push({
        url: target,
        depth: d,
        inboundLinks: sources.length,
        sourcePages: sources.slice(0, 6),
      });
    }

    // 9. Verify static asset HTTP 200 and MIME types
    const assetErrors = [];
    for (const [assetPath, expectedKind] of assetChecks.entries()) {
      const res = await fetch(`${BASE_URL}${assetPath}`);
      recordStatus(res.status);
      const mime = (res.headers.get('content-type') || '').toLowerCase();
      if (res.status !== 200) {
        assetErrors.push(`Asset ${assetPath} returned HTTP ${res.status}`);
        continue;
      }
      if (expectedKind === 'css' && !mime.includes('text/css')) {
        assetErrors.push(`CSS asset ${assetPath} wrong MIME: ${mime}`);
      } else if (expectedKind === 'js' && !mime.includes('javascript')) {
        assetErrors.push(`JS asset ${assetPath} wrong MIME: ${mime}`);
      } else if ((expectedKind === 'image' || expectedKind === 'icon') && !mime.includes('image/')) {
        assetErrors.push(`Image asset ${assetPath} wrong MIME: ${mime}`);
      }
    }

    // 10. External link audit (HTTPS check + live reachability check)
    const externalLinksReport = [];
    for (const [extUrl, sourceRoute] of externalLinksFound.entries()) {
      const parsed = new URL(extUrl);
      if (parsed.protocol !== 'https:') {
        warnings.push(`External link ${extUrl} on ${sourceRoute} is not HTTPS`);
      }
      try {
        const res = await fetch(extUrl, {
          method: 'HEAD',
          signal: AbortSignal.timeout(6000),
          redirect: 'follow',
        });
        externalLinksReport.push({ url: extUrl, sourceRoute, status: res.status, https: parsed.protocol === 'https:' });
        if (res.status >= 400 && res.status !== 405 && res.status !== 403 && res.status !== 429) {
          warnings.push(`External link ${extUrl} returned status ${res.status}`);
        }
      } catch (err) {
        externalLinksReport.push({
          url: extUrl,
          sourceRoute,
          status: 'timeout_or_network_blocked',
          note: err.message,
          https: parsed.protocol === 'https:',
        });
      }
    }

    // 11. Mobile crawl across 320, 360, 375, 390, 414px widths
    const mobileErrors = [];
    const mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    await mobileCtx.addInitScript((key) => {
      window.localStorage.setItem(key, 'accepted');
    }, ACK_STORAGE_KEY);
    const mobilePage = await mobileCtx.newPage();

    for (const width of MOBILE_WIDTHS) {
      await mobilePage.setViewportSize({ width, height: 844 });
      for (const samplePath of MOBILE_SAMPLE_ROUTES) {
        await mobilePage.goto(`${BASE_URL}${samplePath}`, { waitUntil: 'domcontentloaded' });
        const mobileSnap = await mobilePage.evaluate(() => {
          const overflow = document.documentElement.scrollWidth > window.innerWidth;
          const viewport =
            document.querySelector('meta[name="viewport"]')?.getAttribute('content') || '';
          const h1 = (document.querySelector('h1')?.textContent || '').trim();
          const canonical =
            document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
          const jsonLdCount = document.querySelectorAll('script[type="application/ld+json"]').length;
          const menuButtonVisible = Boolean(
            document.querySelector('header button[aria-controls]')
          );
          return { overflow, viewport, h1, canonical, jsonLdCount, menuButtonVisible };
        });

        const desktopRef = pageRecords.get(samplePath);
        if (mobileSnap.overflow) {
          mobileErrors.push(`Mobile horizontal overflow at ${width}px on ${samplePath}`);
        }
        if (!mobileSnap.viewport.includes('width=device-width')) {
          mobileErrors.push(`Missing width=device-width viewport meta at ${width}px on ${samplePath}`);
        }
        if (!mobileSnap.h1) {
          mobileErrors.push(`Missing H1 on mobile ${width}px for ${samplePath}`);
        }
        const mobileCanonicalOk =
          desktopRef &&
          (mobileSnap.canonical === desktopRef.loc ||
            (samplePath === '/' && mobileSnap.canonical === new URL(desktopRef.loc).origin));
        if (desktopRef && !mobileCanonicalOk) {
          mobileErrors.push(`Mobile canonical mismatch at ${width}px on ${samplePath}`);
        }
        if (!mobileSnap.menuButtonVisible) {
          mobileErrors.push(`Mobile menu trigger missing at ${width}px on ${samplePath}`);
        }
      }
    }

    // 12. Core Web Vitals Baseline (TTFB, LCP, CLS, interaction latency)
    const cwvBaseline = [];
    const cwvCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await cwvCtx.addInitScript((key) => {
      window.localStorage.setItem(key, 'accepted');
      window.__cwv = { lcp: 0, cls: 0, inp: 0 };
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          window.__cwv.lcp = entry.startTime;
        }
      }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) window.__cwv.cls += entry.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.duration > window.__cwv.inp) window.__cwv.inp = entry.duration;
        }
      }).observe({ type: 'event', durationThreshold: 16, buffered: true });
    }, ACK_STORAGE_KEY);

    for (const target of ['/', '/advocates', '/advocates/chandan-d-shirsath', '/practice/criminal-law', '/criminal-lawyers-in-dhule', '/mr']) {
      const cwvPage = await cwvCtx.newPage();
      await cwvPage.goto(`${BASE_URL}${target}`, { waitUntil: 'networkidle' });
      const trigger = cwvPage.locator('button[id^="practice-faq-trigger-"]').first();
      if ((await trigger.count()) > 0 && (await trigger.isVisible())) {
        await trigger.click();
      } else {
        await cwvPage.locator('main h1').first().click();
      }
      await cwvPage.waitForTimeout(200);

      const metrics = await cwvPage.evaluate(() => {
        const nav = performance.getEntriesByType('navigation')[0];
        const ttfb = nav ? Math.round(nav.responseStart - nav.requestStart) : null;
        return {
          ttfbMs: ttfb,
          lcpMs: Math.round(window.__cwv?.lcp || 0),
          cls: Number((window.__cwv?.cls || 0).toFixed(4)),
          inpMs: Math.round(window.__cwv?.inp || 0),
        };
      });
      await cwvPage.close();
      cwvBaseline.push({ route: target, ...metrics });
    }
    await cwvCtx.close();

    await mobileCtx.close();
    await desktopCtx.close();
    await browser.close();

    criticalFailures.push(
      ...sitemapErrors.map((e) => `SITEMAP: ${e}`),
      ...canonicalErrors.map((e) => `CANONICAL: ${e}`),
      ...hreflangErrors.map((e) => `HREFLANG: ${e}`),
      ...hostLeakageFindings.map((e) => `HOST_LEAKAGE: ${e}`),
      ...structuredDataErrors.map((e) => `JSONLD: ${e}`),
      ...breadcrumbErrors.map((e) => `BREADCRUMB: ${e}`),
      ...assetErrors.map((e) => `ASSET: ${e}`),
      ...securityHeaderErrors.map((e) => `HEADER: ${e}`),
      ...mobileErrors.map((e) => `MOBILE: ${e}`),
      ...orphanUrls.map((u) => `ORPHAN: ${u}`)
    );

    const summary = {
      totalUrlsCrawled:
        sitemapEntries.length +
        PENDING_NOINDEX_ROUTES.length +
        EXPECTED_404_ROUTES.length +
        REDIRECT_CASES.length +
        3 + // raw duplicate slash variants
        assetChecks.size +
        2, // robots.txt + sitemap.xml
      indexableUrls: sitemapEntries.length,
      noindexUrls: noindexCount,
      notFoundUrls: notFoundCount,
      redirectUrls: REDIRECT_CASES.length + 3,
      sitemapUrlCount: sitemapEntries.length,
      httpStatusDistribution: statusDistribution,
      canonicalErrorsCount: canonicalErrors.length,
      hreflangErrorsCount: hreflangErrors.length,
      sitemapErrorsCount: sitemapErrors.length,
      robotsErrorsCount: robotsErrors.length,
      brokenInternalLinksCount: criticalFailures.filter((f) => f.startsWith('INTERNAL_LINK')).length,
      brokenExternalLinksCount: warnings.filter((w) => w.startsWith('External link')).length,
      orphanUrlsCount: orphanUrls.length,
      crawlDepthDistribution: depthDistribution,
      crawlDepthReport,
      redirectChains,
      hostLeakageFindings,
      externalLinksReport,
      structuredDataErrorsCount: structuredDataErrors.length,
      breadcrumbErrorsCount: breadcrumbErrors.length,
      assetErrorsCount: assetErrors.length,
      mobileErrorsCount: mobileErrors.length,
      cwvBaseline,
      warnings,
      criticalFailures,
    };

    console.log(JSON.stringify(summary, null, 2));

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
