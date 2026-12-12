import fs from 'node:fs';
import path from 'node:path';
import { execSync, spawn } from 'node:child_process';
import { chromium } from '@playwright/test';

const PORT = Number(process.env.SEO_QUALITY_AUDIT_PORT || 3118);
const EXTERNAL_URL = process.env.SEO_QUALITY_AUDIT_BASE_URL?.trim();
const BASE_URL = EXTERNAL_URL || `http://127.0.0.1:${PORT}`;
const ACK_STORAGE_KEY = 'shirsath_disclaimer_ack_v1';

const ADVOCATE_BY_DISTRICT = {
  dhule: {
    nameEn: 'Adv. Chandan D. Shirsath',
    nameMr: 'अ‍ॅड. चंदन डी. शिरसाठ',
    forbiddenEn: /Himanshu\s+Sonawane|Yugandhara\s+Gadage/i,
    forbiddenMr: /हिमांशू\s+सोनवणे|युगंधरा\s+गाडगे/i,
  },
  nandurbar: {
    nameEn: 'Adv. Chandan D. Shirsath',
    nameMr: 'अ‍ॅड. चंदन डी. शिरसाठ',
    forbiddenEn: /Himanshu\s+Sonawane|Yugandhara\s+Gadage/i,
    forbiddenMr: /हिमांशू\s+सोनवणे|युगंधरा\s+गाडगे/i,
  },
  nashik: {
    nameEn: 'Adv. Himanshu Sonawane',
    nameMr: 'अ‍ॅड. हिमांशू सोनवणे',
    forbiddenEn: /Chandan\s+D\.\s+Shirsath|Yugandhara\s+Gadage/i,
    forbiddenMr: /चंदन\s+डी\.\s+शिरसाठ|युगंधरा\s+गाडगे/i,
  },
  pune: {
    nameEn: 'Adv. Yugandhara Gadage',
    nameMr: 'अ‍ॅड. युगंधरा गाडगे',
    forbiddenEn: /Chandan\s+D\.\s+Shirsath|Himanshu\s+Sonawane/i,
    forbiddenMr: /चंदन\s+डी\.\s+शिरसाठ|हिमांशू\s+सोनवणे/i,
  },
};

const DUMMY_NAMES_REGEX =
  /\b(?:John|Sunny|Shiva|Modi)\b|(?:^|[^\u0900-\u097F])(?:जॉन|सनी|शिवा|मोदी)(?=$|[^\u0900-\u097F])/i;
const PROHIBITED_CLAIMS_REGEX =
  /\b(?:best|top|no\.?\s*1|number\s+one|leading)\s+(?:lawyer|lawyers|advocate|advocates)\b|\bguaranteed\b|\bguarantee\s+(?:outcomes?|success|win|victory)\b|\bresults\b/i;

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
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
    await wait(350);
  }
  throw new Error(`Timed out waiting for server at ${url}`);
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
    // ignore
  }
}

function normalizePath(p) {
  if (!p) return '/';
  const clean = p.split('#')[0].split('?')[0] || '/';
  if (clean === '/') return '/';
  return clean.replace(/\/+$/, '') || '/';
}

function buildShingles(text, size = 4) {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const set = new Set();
  if (words.length < size) {
    if (words.length > 0) set.add(words.join(' '));
    return { wordCount: words.length, shingles: set };
  }
  for (let i = 0; i <= words.length - size; i += 1) {
    set.add(words.slice(i, i + size).join(' '));
  }
  return { wordCount: words.length, shingles: set };
}

function jaccard(a, b) {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  const [small, large] = a.size <= b.size ? [a, b] : [b, a];
  for (const item of small) {
    if (large.has(item)) inter += 1;
  }
  const union = a.size + b.size - inter;
  return union === 0 ? 0 : inter / union;
}

async function main() {
  const matrix = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'content', 'approval-matrix.json'), 'utf8')
  );
  const topicsSource = fs.readFileSync(
    path.join(process.cwd(), 'content', 'legal-resources', 'topics-data.ts'),
    'utf8'
  );
  const withheldSection =
    topicsSource.split('export const WITHHELD_TOPIC_CANDIDATES')[1]?.split('export const LEGAL_TOPIC_DEFINITIONS')[0] || '';
  const withheldSlugs = Array.from(withheldSection.matchAll(/slug:\s*'([^']+)'/g)).map((m) => m[1]);

  const locationDistrictMap = new Map();
  for (const dist of matrix.districts || []) {
    for (const taluka of dist.talukas || []) {
      locationDistrictMap.set(taluka, dist.slug);
    }
  }

  let server = null;
  if (!EXTERNAL_URL) {
    const isWin = process.platform === 'win32';
    server = spawn(
      isWin ? 'cmd.exe' : 'npx',
      isWin ? ['/c', 'npx', 'next', 'start', '-p', String(PORT)] : ['next', 'start', '-p', String(PORT)],
      { cwd: process.cwd(), stdio: 'pipe' }
    );
  }

  const criticalFailures = [];

  try {
    await waitForServer(`${BASE_URL}/`);

    const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`);
    if (sitemapRes.status !== 200) {
      throw new Error(`Expected /sitemap.xml 200, got ${sitemapRes.status}`);
    }
    const sitemapXml = await sitemapRes.text();
    const sitemapLocs = Array.from(sitemapXml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)).map((m) =>
      m[1].trim()
    );
    const configuredOrigin = sitemapLocs[0]
      ? new URL(sitemapLocs[0]).origin
      : 'https://shirsathassociates.in';
    const sitemapPaths = sitemapLocs.map((u) => normalizePath(new URL(u).pathname));
    const sitemapSet = new Set(sitemapPaths);

    // 1. Check all withheld topic slugs return 404 and never appear in sitemap
    let withheldRoutes404Verified = 0;
    for (const wSlug of withheldSlugs) {
      for (const path404 of [`/legal-resources/${wSlug}`, `/mr/legal-resources/${wSlug}`]) {
        const res = await fetch(`${BASE_URL}${path404}`, { redirect: 'manual' });
        if (res.status !== 404 || sitemapSet.has(path404)) {
          criticalFailures.push(`WITHHELD_ROUTE_EXPOSED (${res.status}): ${path404}`);
        } else {
          withheldRoutes404Verified += 1;
        }
      }
    }

    const browser = await chromium.launch({ headless: true });
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 844 } });
    await ctx.addInitScript((key) => {
      window.localStorage.setItem(key, 'accepted');
    }, ACK_STORAGE_KEY);

    const titlesByLocale = { en: new Map(), mr: new Map() };
    const descriptionsByLocale = { en: new Map(), mr: new Map() };
    const h1sByLocale = { en: new Map(), mr: new Map() };
    const incomingLinkCounts = new Map(sitemapPaths.map((p) => [p, 0]));
    const topicFingerprints = { en: [], mr: [] };
    const topicLocationFingerprints = { en: [], mr: [] };

    let duplicateTitles = 0;
    let duplicateDescriptions = 0;
    let duplicateH1s = 0;
    let thinPages = 0;
    let missingSections = 0;
    let missingInternalLinks = 0;
    let missingCanonical = 0;
    let missingHreflang = 0;
    let schemaErrors = 0;
    let advocateMappingErrors = 0;
    let locationMappingErrors = 0;
    let prohibitedClaimsPages = 0;

    // 4-worker parallel page pool across all sitemap URLs
    const concurrency = 4;
    let cursor = 0;

    const worker = async () => {
      const workerPage = await ctx.newPage();
      try {
        while (cursor < sitemapPaths.length) {
          const idx = cursor;
          cursor += 1;
          const routePath = sitemapPaths[idx];
          const isMr = routePath === '/mr' || routePath.startsWith('/mr/');
          const locale = isMr ? 'mr' : 'en';
          const isHome = routePath === '/' || routePath === '/mr';

          const res = await workerPage.goto(`${BASE_URL}${routePath}`, {
            waitUntil: 'domcontentloaded',
          });
          if ((res?.status() ?? 0) !== 200) {
            criticalFailures.push(`NON_200_STATUS (${res?.status() ?? 0}): ${routePath}`);
            continue;
          }

          const snap = await workerPage.evaluate(() => {
            const h1Els = Array.from(document.querySelectorAll('h1'));
            const mainEl = document.querySelector('main') || document.body;
            const internalAnchors = Array.from(document.querySelectorAll('a[href^="/"]')).map(
              (a) => a.getAttribute('href') || ''
            );
            const mainAnchors = Array.from(mainEl.querySelectorAll('a[href^="/"]')).map(
              (a) => a.getAttribute('href') || ''
            );
            const h2Count = mainEl.querySelectorAll('h2').length;
            return {
              title: document.title.trim(),
              description:
                document.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() ||
                '',
              robots:
                document.querySelector('meta[name="robots"]')?.getAttribute('content')?.trim() || '',
              canonical:
                document.querySelector('link[rel="canonical"]')?.getAttribute('href')?.trim() || '',
              alternates: Array.from(document.querySelectorAll('link[rel="alternate"][hreflang]')).map(
                (el) => ({
                  hreflang: el.getAttribute('hreflang') || '',
                  href: el.getAttribute('href') || '',
                })
              ),
              h1Count: h1Els.length,
              h1: (h1Els[0]?.textContent || '').trim(),
              h2Count,
              mainText: (mainEl.innerText || '').trim(),
              internalAnchors,
              mainAnchorCount: mainAnchors.length,
              jsonLdRaw: Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map(
                (s) => s.textContent || ''
              ),
            };
          });

          // Track internal link graph
          for (const rawHref of snap.internalAnchors) {
            const norm = normalizePath(rawHref);
            if (incomingLinkCounts.has(norm) && norm !== routePath) {
              incomingLinkCounts.set(norm, (incomingLinkCounts.get(norm) || 0) + 1);
            }
          }

          if (snap.mainAnchorCount === 0) {
            missingInternalLinks += 1;
            criticalFailures.push(`MISSING_MAIN_INTERNAL_LINKS: ${routePath}`);
          }

          // Duplicate title / description / H1 per locale
          const tMap = titlesByLocale[locale];
          if (!snap.title) {
            criticalFailures.push(`EMPTY_TITLE: ${routePath}`);
          } else if (tMap.has(snap.title)) {
            duplicateTitles += 1;
            criticalFailures.push(
              `DUPLICATE_TITLE (${snap.title}): ${routePath} == ${tMap.get(snap.title)}`
            );
          } else {
            tMap.set(snap.title, routePath);
          }

          const dMap = descriptionsByLocale[locale];
          if (!snap.description) {
            criticalFailures.push(`EMPTY_DESCRIPTION: ${routePath}`);
          } else if (dMap.has(snap.description)) {
            duplicateDescriptions += 1;
            criticalFailures.push(
              `DUPLICATE_DESCRIPTION: ${routePath} == ${dMap.get(snap.description)}`
            );
          } else {
            dMap.set(snap.description, routePath);
          }

          const hMap = h1sByLocale[locale];
          if (snap.h1Count !== 1 || !snap.h1) {
            criticalFailures.push(`H1_COUNT_ERROR (${snap.h1Count}): ${routePath}`);
          } else if (hMap.has(snap.h1)) {
            duplicateH1s += 1;
            criticalFailures.push(`DUPLICATE_H1 (${snap.h1}): ${routePath} == ${hMap.get(snap.h1)}`);
          } else {
            hMap.set(snap.h1, routePath);
          }

          // Canonical & Hreflang
          const expectedCanonical =
            routePath === '/' ? `${configuredOrigin}/` : `${configuredOrigin}${routePath}`;
          const canonicalOk =
            snap.canonical === expectedCanonical ||
            (routePath === '/' && snap.canonical === configuredOrigin);
          if (!canonicalOk || /\/en(\/|$)/i.test(snap.canonical)) {
            missingCanonical += 1;
            criticalFailures.push(`CANONICAL_ERROR (${routePath}): ${snap.canonical}`);
          }

          const peerSubpath = isMr
            ? routePath === '/mr'
              ? '/'
              : routePath.replace(/^\/mr\//, '/')
            : routePath === '/'
              ? '/mr'
              : `/mr${routePath}`;
          const enUrlExpected = isMr ? `${configuredOrigin}${peerSubpath}` : expectedCanonical;
          const mrUrlExpected = isMr ? expectedCanonical : `${configuredOrigin}${peerSubpath}`;
          const altMap = Object.fromEntries(snap.alternates.map((a) => [a.hreflang, a.href]));
          const matchesUrl = (actual, expected) =>
            actual === expected ||
            (expected === `${configuredOrigin}/` && actual === configuredOrigin);
          if (
            !matchesUrl(altMap['en-IN'], enUrlExpected) ||
            !matchesUrl(altMap['mr-IN'], mrUrlExpected) ||
            !matchesUrl(altMap['x-default'], enUrlExpected)
          ) {
            missingHreflang += 1;
            criticalFailures.push(`HREFLANG_MISMATCH: ${routePath}`);
          }

          if (/\bnoindex\b/i.test(snap.robots)) {
            criticalFailures.push(`UNEXPECTED_NOINDEX_IN_SITEMAP: ${routePath}`);
          }

          // JSON-LD check
          const parsedNodes = [];
          for (const raw of snap.jsonLdRaw) {
            try {
              const obj = JSON.parse(raw);
              if (Array.isArray(obj)) parsedNodes.push(...obj);
              else parsedNodes.push(obj);
            } catch {
              schemaErrors += 1;
              criticalFailures.push(`INVALID_JSONLD: ${routePath}`);
            }
          }
          const types = new Set(parsedNodes.map((n) => n['@type']));
          if (!types.has('WebPage') || (!isHome && !types.has('BreadcrumbList'))) {
            schemaErrors += 1;
            criticalFailures.push(`MISSING_REQUIRED_SCHEMA: ${routePath}`);
          }

          // Thin & section checks
          const { wordCount, shingles } = buildShingles(snap.mainText, 4);
          const isUtilityPage =
            /^\/(?:mr\/)?(?:declaration|contact|about|office|advocates)\/?$/.test(routePath);
          const minWords = isUtilityPage ? 80 : isMr ? 140 : 180;
          if (wordCount < minWords) {
            thinPages += 1;
            criticalFailures.push(`THIN_PAGE (${wordCount} words < ${minWords}): ${routePath}`);
          }
          if (!isHome && !isUtilityPage && snap.h2Count < 2) {
            missingSections += 1;
            criticalFailures.push(`MISSING_SECTIONS (h2=${snap.h2Count}): ${routePath}`);
          }

          // Prohibited claims & dummy check
          if (DUMMY_NAMES_REGEX.test(snap.mainText) || PROHIBITED_CLAIMS_REGEX.test(snap.mainText)) {
            prohibitedClaimsPages += 1;
            criticalFailures.push(`PROHIBITED_COPY_OR_DUMMY: ${routePath}`);
          }

          // Collect Topic & Topic x Location fingerprints
          if (/^\/(?:mr\/)?legal-resources\/[^/]+$/.test(routePath)) {
            topicFingerprints[locale].push({ routePath, shingles });
          } else if (/^\/(?:mr\/)?legal-resources\/[^/]+\/[^/]+$/.test(routePath)) {
            topicLocationFingerprints[locale].push({ routePath, shingles });
          }

          // Advocate + Location mapping check on single-location routes
          const locMatch =
            routePath.match(/^\/(?:mr\/)?areas-served\/(dhule|nandurbar|nashik|pune)\/([^/]+)$/) ||
            routePath.match(
              /^\/(?:mr\/)?practice\/(?:civil-law|criminal-law|family-law|property-law|legal-drafting|banking-finance)\/([^/]+)$/
            ) ||
            routePath.match(/^\/(?:mr\/)?legal-resources\/[^/]+\/([^/]+)$/);

          if (locMatch) {
            const locSlug = locMatch[locMatch.length - 1];
            const distSlug = locationDistrictMap.get(locSlug);
            const expectedAdv = distSlug ? ADVOCATE_BY_DISTRICT[distSlug] : null;
            if (!distSlug || !expectedAdv) {
              locationMappingErrors += 1;
              criticalFailures.push(`UNKNOWN_LOCATION_MAPPING: ${routePath}`);
            } else {
              const expectedName = isMr ? expectedAdv.nameMr : expectedAdv.nameEn;
              const forbiddenRegex = isMr ? expectedAdv.forbiddenMr : expectedAdv.forbiddenEn;
              if (!snap.mainText.includes(expectedName) || forbiddenRegex.test(snap.mainText)) {
                advocateMappingErrors += 1;
                criticalFailures.push(`ADVOCATE_MAPPING_ERROR: ${routePath}`);
              }
            }
          }
        }
      } finally {
        await workerPage.close();
      }
    };

    await Promise.all(Array.from({ length: concurrency }, () => worker()));

    // Duplicate content fingerprint check across Legal Topics and Selective Topic x Location peers
    let duplicateContentFingerprints = 0;
    for (const locale of ['en', 'mr']) {
      for (const group of [topicFingerprints[locale], topicLocationFingerprints[locale]]) {
        for (let i = 0; i < group.length; i += 1) {
          for (let j = i + 1; j < group.length; j += 1) {
            const sim = jaccard(group[i].shingles, group[j].shingles);
            if (sim > 0.72) {
              duplicateContentFingerprints += 1;
              criticalFailures.push(
                `DUPLICATE_CONTENT_FINGERPRINT (${sim.toFixed(3)}): ${group[i].routePath} ~ ${group[j].routePath}`
              );
            }
          }
        }
      }
    }

    // Bidirectional multi-hop crawl checks
    const navPage = await ctx.newPage();
    let bidirectionalPathChecks = 0;
    try {
      await navPage.goto(`${BASE_URL}/practice/property-law`, { waitUntil: 'domcontentloaded' });
      await navPage.locator('main a[href="/legal-resources/property-disputes"]').first().click();
      await navPage.waitForURL('**/legal-resources/property-disputes');
      await navPage.locator('main a[href="/legal-resources/property-disputes/pune"]').first().click();
      await navPage.waitForURL('**/legal-resources/property-disputes/pune');
      await navPage.locator('main a[href="/advocates/yugandhara-gadage"]').first().click();
      await navPage.waitForURL('**/advocates/yugandhara-gadage');
      bidirectionalPathChecks += 1;

      await navPage.goto(`${BASE_URL}/areas-served/nashik/nashik`, { waitUntil: 'domcontentloaded' });
      await navPage.locator('main a[href="/legal-resources/maintenance/nashik"]').first().click();
      await navPage.waitForURL('**/legal-resources/maintenance/nashik');
      await navPage.locator('main a[href="/practice/family-law/nashik"]').first().click();
      await navPage.waitForURL('**/practice/family-law/nashik');
      bidirectionalPathChecks += 1;
    } catch (err) {
      criticalFailures.push(`BIDIRECTIONAL_PATH_ERROR: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      await navPage.close();
    }

    await ctx.close();
    await browser.close();

    // Homepages are entry points so filter only non-homepages for orphan count
    const orphanPagesList = Array.from(incomingLinkCounts.entries())
      .filter(([route, count]) => route !== '/' && route !== '/mr' && count === 0)
      .map(([route]) => route);
    for (const orphan of orphanPagesList) {
      criticalFailures.push(`ORPHAN_PAGE: ${orphan}`);
    }

    const report = {
      status: criticalFailures.length === 0 ? 'PASS' : 'FAIL',
      totalPages: sitemapPaths.length,
      indexablePages: sitemapPaths.length,
      draftPages: 0,
      withheldPages: withheldSlugs.length * 2,
      withheldRoutes404Verified,
      duplicateTitles,
      duplicateDescriptions,
      duplicateH1s,
      duplicateContentFingerprints,
      thinPages,
      missingSections,
      missingInternalLinks,
      missingCanonical,
      missingHreflang,
      schemaErrors,
      advocateMappingErrors,
      locationMappingErrors,
      orphanPages: orphanPagesList.length,
      prohibitedClaimsPages,
      bidirectionalPathChecks,
      criticalFailures,
    };

    console.log(JSON.stringify(report, null, 2));
    if (report.status !== 'PASS') {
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
