import { chromium } from '@playwright/test';
import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PORT = Number(process.env.PAGE_COVERAGE_PORT || 3110);
const BASE_URL =
  process.env.PAGE_COVERAGE_BASE_URL?.replace(/\/+$/, '') || `http://127.0.0.1:${PORT}`;
const SKIP_SERVER_SPAWN = Boolean(process.env.PAGE_COVERAGE_BASE_URL);
const ACK_STORAGE_KEY = 'shirsath_disclaimer_ack_v1';

const OBSOLETE_ORG_REGEX =
  /Shirsath\s*(?:&|and)\s*Advocates|Shirsath\s+Advocates|शिरसाठ\s+अँड\s+अ‍?ॅडव्होकेट्स/gi;
const CHAMBER_TERM_REGEX = /\bchambers?\b|चेंबर/gi;

const STATIC_PATHS = ['', '/about', '/advocates', '/practice', '/office', '/contact', '/declaration'];
const PRACTICE_SLUGS = [
  'criminal-law',
  'civil-law',
  'property-law',
  'family-law',
  'high-court-matters',
  'banking-finance',
  'legal-drafting',
  'legal-consultation',
];
const DISTRICT_MATRIX_PRACTICE_SLUGS = [
  'criminal-law',
  'civil-law',
  'property-law',
  'family-law',
  'banking-finance',
  'legal-drafting',
];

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
  throw new Error(`Timed out waiting for ${url}`);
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
    // ignore cleanup errors
  }
}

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

function walkProductionSourceFiles(dirPath, files = []) {
  if (!fs.existsSync(dirPath)) return files;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      walkProductionSourceFiles(full, files);
    } else if (/\.(ts|tsx|json|svg)$/i.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

async function main() {
  const matrix = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'content', 'approval-matrix.json'), 'utf8')
  );

  const publishedAdvocates = matrix.advocates.filter(
    (a) => a.approved && a.editorialStatus === 'published' && a.slug && !a.isPlaceholder
  );
  const dummyAdvocates = matrix.advocates.filter((a) => !a.approved && a.slug);
  const pendingAdvocateSlots = matrix.advocates.filter((a) => !a.approved);
  const activeDistricts = matrix.districts.filter(
    (d) => d.approved && d.editorialStatus === 'published'
  );
  const pendingDistricts = matrix.districts.filter(
    (d) => !(d.approved && d.editorialStatus === 'published')
  );
  const activePracticeLocation = matrix.practiceLocationPages.filter((p) => p.approved);
  const pendingPracticeLocation = matrix.practiceLocationPages.filter((p) => !p.approved);

  const expectedIndexableSet = new Set();
  const expectedNoindexSet = new Set();

  for (const base of STATIC_PATHS) {
    const enRoute = base ? `${base}` : '/';
    const mrRoute = base ? `/mr${base}` : '/mr';
    expectedIndexableSet.add(enRoute);
    expectedIndexableSet.add(mrRoute);
  }
  for (const adv of publishedAdvocates) {
    expectedIndexableSet.add(`/advocates/${adv.slug}`);
    expectedIndexableSet.add(`/mr/advocates/${adv.slug}`);
  }
  for (const adv of dummyAdvocates) {
    expectedNoindexSet.add(`/advocates/${adv.slug}`);
    expectedNoindexSet.add(`/mr/advocates/${adv.slug}`);
  }
  for (const pSlug of PRACTICE_SLUGS) {
    expectedIndexableSet.add(`/practice/${pSlug}`);
    expectedIndexableSet.add(`/mr/practice/${pSlug}`);
  }
  expectedIndexableSet.add('/areas');
  expectedIndexableSet.add('/mr/areas');

  let citywiseLocationPagesCount = 0;
  const locationApprovals = Array.isArray(matrix.locationCoverageApprovals)
    ? matrix.locationCoverageApprovals
    : [];
  const approvedLocationSet = new Set(
    locationApprovals
      .filter((a) => a.verified === true && a.approvedForPublication === true && a.approvedForIndexing === true)
      .map((a) => `${a.district}:${a.location}`)
  );

  for (const dist of [...activeDistricts, ...pendingDistricts]) {
    if (dist.approved && dist.editorialStatus === 'published') {
      expectedIndexableSet.add(`/areas-served/${dist.slug}`);
      expectedIndexableSet.add(`/mr/areas-served/${dist.slug}`);
    } else {
      expectedNoindexSet.add(`/areas-served/${dist.slug}`);
      expectedNoindexSet.add(`/mr/areas-served/${dist.slug}`);
    }
    for (const locSlug of dist.talukas) {
      const enLoc = `/areas-served/${dist.slug}/${locSlug}`;
      const mrLoc = `/mr/areas-served/${dist.slug}/${locSlug}`;
      if (approvedLocationSet.has(`${dist.slug}:${locSlug}`)) {
        expectedIndexableSet.add(enLoc);
        expectedIndexableSet.add(mrLoc);
        for (const pSlug of DISTRICT_MATRIX_PRACTICE_SLUGS) {
          expectedIndexableSet.add(`/practice/${pSlug}/${locSlug}`);
          expectedIndexableSet.add(`/mr/practice/${pSlug}/${locSlug}`);
        }
      } else {
        expectedNoindexSet.add(enLoc);
        expectedNoindexSet.add(mrLoc);
      }
      citywiseLocationPagesCount += 2;
    }
  }
  for (const locPage of activePracticeLocation) {
    expectedIndexableSet.add(`/${locPage.slug}`);
    expectedIndexableSet.add(`/mr/${locPage.slug}`);
  }
  for (const locPage of pendingPracticeLocation) {
    expectedNoindexSet.add(`/${locPage.slug}`);
    expectedNoindexSet.add(`/mr/${locPage.slug}`);
  }

  // Legal Resources Hub + 18 Legal Topics + 18 Selective Topic x Location Pages (74 EN/MR routes)
  expectedIndexableSet.add('/legal-resources');
  expectedIndexableSet.add('/mr/legal-resources');

  const topicsTsText = fs.readFileSync(
    path.join(process.cwd(), 'content', 'legal-resources', 'topics-data.ts'),
    'utf8'
  );
  const topicsDefsSection = topicsTsText.split('export const LEGAL_TOPIC_DEFINITIONS')[1] || '';
  const approvedTopicSlugs = Array.from(
    topicsDefsSection.matchAll(/^\s*slug:\s*'([^']+)'/gm)
  ).map((m) => m[1]);
  for (const tSlug of approvedTopicSlugs) {
    expectedIndexableSet.add(`/legal-resources/${tSlug}`);
    expectedIndexableSet.add(`/mr/legal-resources/${tSlug}`);
  }

  const topicLocTsText = fs.readFileSync(
    path.join(process.cwd(), 'content', 'legal-resources', 'topic-locations-data.ts'),
    'utf8'
  );
  const topicLocMatches = Array.from(
    topicLocTsText.matchAll(/topicSlug:\s*'([^']+)'[\s\S]*?locationSlug:\s*'([^']+)'/g)
  );
  for (const match of topicLocMatches) {
    expectedIndexableSet.add(`/legal-resources/${match[1]}/${match[2]}`);
    expectedIndexableSet.add(`/mr/legal-resources/${match[1]}/${match[2]}`);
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

  try {
    await waitForServer(`${BASE_URL}/`);

    // 1. Sitemap 1-to-1 audit against expectedIndexableSet
    const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`);
    const sitemapXml = await sitemapRes.text();
    const sitemapLocs = Array.from(sitemapXml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)).map((m) =>
      m[1].trim()
    );
    const sitemapPaths = new Set(sitemapLocs.map((loc) => normalizePath(new URL(loc).pathname)));
    const origin = sitemapLocs[0] ? new URL(sitemapLocs[0]).origin : 'https://shirsathassociates.in';

    const unexpectedSitemapEntries = [...sitemapPaths].filter((p) => !expectedIndexableSet.has(p));
    const missingFromSitemap = [...expectedIndexableSet].filter((p) => !sitemapPaths.has(p));

    if (unexpectedSitemapEntries.length > 0) {
      criticalFailures.push(`UNEXPECTED_SITEMAP_ENTRIES: ${unexpectedSitemapEntries.join(', ')}`);
    }
    if (missingFromSitemap.length > 0) {
      criticalFailures.push(`MISSING_SITEMAP_ENTRIES: ${missingFromSitemap.join(', ')}`);
    }

    // 2. Crawl all indexable + noindex routes via Chromium
    const browser = await chromium.launch({ headless: true });
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx.addInitScript((key) => {
      window.localStorage.setItem(key, 'accepted');
    }, ACK_STORAGE_KEY);
    const page = await ctx.newPage();

    const allRoutesToCrawl = [...expectedIndexableSet, ...expectedNoindexSet];
    const incomingLinkCounts = new Map([...expectedIndexableSet].map((p) => [p, 0]));
    const internalLinkCache = new Map();
    const brokenInternalLinks = [];
    const hreflangRecords = new Map();

    let implementedPagesCount = 0;
    let enMissingCount = 0;
    let mrMissingCount = 0;
    let metadataCompleteCount = 0;
    let canonicalValidCount = 0;
    let hreflangValidCount = 0;
    let schemaValidCount = 0;
    let unauthorizedIndexableCount = 0;
    let obsoleteOrgRenderedHits = 0;
    let chamberRenderedHits = 0;
    let dhuleOrgLevelLeakHits = 0;

    for (const routePath of allRoutesToCrawl) {
      const isIndexableExpected = expectedIndexableSet.has(routePath);
      const isMr = routePath === '/mr' || routePath.startsWith('/mr/');
      const res = await page.goto(`${BASE_URL}${routePath}`, { waitUntil: 'domcontentloaded' });
      const status = res?.status() ?? 0;

      if (status !== 200) {
        if (isMr) mrMissingCount += 1;
        else enMissingCount += 1;
        criticalFailures.push(`PAGE_MISSING_OR_ERROR (${status}): ${routePath}`);
        continue;
      }
      implementedPagesCount += 1;

      const snap = await page.evaluate(() => ({
        title: document.title.trim(),
        description:
          document.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() || '',
        robots:
          document.querySelector('meta[name="robots"]')?.getAttribute('content')?.trim() || '',
        canonical:
          document.querySelector('link[rel="canonical"]')?.getAttribute('href')?.trim() || '',
        alternates: Array.from(document.querySelectorAll('link[rel="alternate"][hreflang]')).map(
          (l) => ({
            hreflang: l.getAttribute('hreflang') || '',
            href: l.getAttribute('href') || '',
          })
        ),
        h1: (document.querySelector('h1')?.textContent || '').trim(),
        jsonLdRaw: Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map(
          (s) => s.textContent || ''
        ),
        anchors: Array.from(document.querySelectorAll('a[href^="/"]')).map(
          (a) => a.getAttribute('href') || ''
        ),
        bodyText: (document.body.innerText || '').trim(),
        footerText: (document.querySelector('footer')?.innerText || '').trim(),
      }));

      // Robots indexability verification
      const hasNoIndex = /\bnoindex\b/i.test(snap.robots);
      if (!isIndexableExpected && !hasNoIndex) {
        unauthorizedIndexableCount += 1;
        criticalFailures.push(`UNAUTHORIZED_INDEXABLE: ${routePath}`);
      }
      if (isIndexableExpected && hasNoIndex) {
        criticalFailures.push(`UNEXPECTED_NOINDEX: ${routePath}`);
      }

      // Metadata & H1
      if (snap.title && snap.description && snap.h1) {
        metadataCompleteCount += 1;
      } else {
        criticalFailures.push(`METADATA_OR_H1_INCOMPLETE: ${routePath}`);
      }

      // Self-canonical & zero /en/
      const expectedCanonical = routePath === '/' ? `${origin}/` : `${origin}${routePath}`;
      const canonicalMatches =
        snap.canonical === expectedCanonical ||
        (routePath === '/' && snap.canonical === origin);
      if (canonicalMatches && !/\/en(\/|$)/i.test(snap.canonical)) {
        canonicalValidCount += 1;
      } else {
        criticalFailures.push(`CANONICAL_ERROR (${routePath}): got "${snap.canonical}"`);
      }

      // Schema checks
      let routeSchemaOk = true;
      const parsedNodes = [];
      for (const raw of snap.jsonLdRaw) {
        try {
          const obj = JSON.parse(raw);
          if (Array.isArray(obj)) parsedNodes.push(...obj);
          else parsedNodes.push(obj);
        } catch {
          routeSchemaOk = false;
        }
      }
      const hasWebPage = parsedNodes.some((n) => n['@type'] === 'WebPage');
      if (!hasWebPage) routeSchemaOk = false;

      if (!isIndexableExpected) {
        const hasLegalService = parsedNodes.some((n) => n['@type'] === 'LegalService');
        if (hasLegalService) {
          routeSchemaOk = false;
          criticalFailures.push(`PENDING_PAGE_LEAKED_LEGALSERVICE: ${routePath}`);
        }
      }
      for (const node of parsedNodes) {
        if (node['@type'] === 'Organization') {
          const addrStr = JSON.stringify(node.address || '');
          if (!/Pimpalner/i.test(addrStr) || !/424306/.test(addrStr)) {
            dhuleOrgLevelLeakHits += 1;
            criticalFailures.push(`ORGANIZATION_VERIFIED_ADDRESS_MISMATCH: ${routePath}`);
          }
          if (/Advocates|अ‍?ॅडव्होकेट्स/i.test(String(node.name || ''))) {
            obsoleteOrgRenderedHits += 1;
            criticalFailures.push(`OBSOLETE_ORG_IN_SCHEMA: ${routePath}`);
          }
        }
      }
      if (routeSchemaOk) schemaValidCount += 1;
      else criticalFailures.push(`SCHEMA_ERROR: ${routePath}`);

      // Rendered obsolete brand / chamber checks & footer multi-district check
      const brandMatches = snap.bodyText.match(OBSOLETE_ORG_REGEX);
      if (brandMatches) {
        obsoleteOrgRenderedHits += brandMatches.length;
        criticalFailures.push(`OBSOLETE_BRAND_IN_DOM (${routePath}): ${brandMatches.join(', ')}`);
      }
      const chamberMatches = snap.bodyText.match(CHAMBER_TERM_REGEX);
      if (chamberMatches) {
        chamberRenderedHits += chamberMatches.length;
        criticalFailures.push(`CHAMBER_TERM_IN_DOM (${routePath}): ${chamberMatches.join(', ')}`);
      }
      if (!/(?:Dhule|धुळे)/i.test(snap.footerText) || !/(?:Pune|पुणे)/i.test(snap.footerText)) {
        dhuleOrgLevelLeakHits += 1;
        criticalFailures.push(`FOOTER_MULTI_DISTRICT_COVERAGE_MISSING: ${routePath}`);
      }

      // Reciprocal hreflang record collection for indexable pages
      if (isIndexableExpected) {
        hreflangRecords.set(routePath, {
          canonical: expectedCanonical,
          expectedLang: isMr ? 'mr-IN' : 'en-IN',
          alternates: snap.alternates,
        });
      }

      // Internal link health & incoming counts
      for (const href of snap.anchors) {
        if (/^\/en(\/|$)/i.test(href)) {
          brokenInternalLinks.push(`${routePath} -> ${href} (/en/ leak)`);
          continue;
        }
        const targetPath = normalizePath(href);
        if (isIndexableExpected && targetPath !== routePath && incomingLinkCounts.has(targetPath)) {
          incomingLinkCounts.set(targetPath, (incomingLinkCounts.get(targetPath) || 0) + 1);
        }
        if (!internalLinkCache.has(targetPath)) {
          const checkRes = await fetch(`${BASE_URL}${targetPath}`, { redirect: 'manual' });
          internalLinkCache.set(targetPath, checkRes.status);
          if (checkRes.status !== 200) {
            brokenInternalLinks.push(`${routePath} -> ${targetPath} (${checkRes.status})`);
          }
        }
      }
    }

    // Reciprocal hreflang validation across all expected indexable routes
    for (const [routePath, rec] of hreflangRecords.entries()) {
      const byLang = Object.fromEntries(rec.alternates.map((a) => [a.hreflang, a.href]));
      let ok = true;
      for (const langCode of ['en-IN', 'mr-IN', 'x-default']) {
        const href = byLang[langCode];
        if (!href) {
          ok = false;
          criticalFailures.push(`HREFLANG_MISSING_${langCode}: ${routePath}`);
          continue;
        }
        const targetPath = normalizePath(new URL(href).pathname);
        const peer = hreflangRecords.get(targetPath);
        const peerByLang = peer
          ? Object.fromEntries(peer.alternates.map((a) => [a.hreflang, a.href]))
          : {};
        const peerHref = peerByLang[rec.expectedLang] || '';
        const peerMatchesCanonical =
          peerHref === rec.canonical ||
          (rec.canonical === `${origin}/` && peerHref === origin);
        if (!peer || !peerMatchesCanonical) {
          ok = false;
          criticalFailures.push(`HREFLANG_RECIPROCAL_MISMATCH: ${routePath} -> ${targetPath}`);
        }
      }
      if (ok) hreflangValidCount += 1;
    }

    const orphanPages = [...incomingLinkCounts.entries()]
      .filter(([, count]) => count === 0)
      .map(([p]) => p);
    if (orphanPages.length > 0) {
      criticalFailures.push(`ORPHAN_PAGES: ${orphanPages.join(', ')}`);
    }
    if (brokenInternalLinks.length > 0) {
      criticalFailures.push(`BROKEN_INTERNAL_LINKS: ${brokenInternalLinks.join(' | ')}`);
    }

    // 3. Verify legacy redirects -> 308 & 404 isolation
    for (const red of [
      { from: '/advocate/', target: '/advocates/chandan-d-shirsath' },
      { from: '/mr/advocate/', target: '/mr/advocates/chandan-d-shirsath' },
      { from: '/en/advocate/', target: '/advocates/chandan-d-shirsath' },
      { from: '/advocates/chandan-shirsath/', target: '/advocates/chandan-d-shirsath' },
      { from: '/mr/advocates/chandan-shirsath/', target: '/mr/advocates/chandan-d-shirsath' },
      { from: '/areas-served/', target: '/areas' },
      { from: '/mr/areas-served/', target: '/mr/areas' },
      { from: '/areas-served/pune/pune-city/', target: '/areas-served/pune/pune' },
      { from: '/mr/areas-served/pune/pune-city/', target: '/mr/areas-served/pune/pune' },
    ]) {
      const res = await fetch(`${BASE_URL}${red.from}`, { redirect: 'manual' });
      const loc = res.headers.get('location') || '';
      if (res.status !== 308 || !loc.endsWith(red.target)) {
        criticalFailures.push(`LEGACY_REDIRECT_FAILED: ${red.from} -> ${res.status} (${loc})`);
      }
    }

    for (const invalidPath of [
      '/advocates/associate-99',
      '/advocates/nonexistent',
      '/criminal-lawyers-in-haveli',
    ]) {
      const res = await fetch(`${BASE_URL}${invalidPath}`, { redirect: 'manual' });
      if (res.status !== 404) {
        criticalFailures.push(`EXPECTED_404_FAILED: ${invalidPath} -> ${res.status}`);
      }
    }

    await ctx.close();
    await browser.close();

    // 4. Production source-code hygiene scan for obsolete brand / chamber terminology
    let sourceObsoleteOrgHits = 0;
    let sourceChamberHits = 0;
    for (const dir of ['app', 'components', 'content', 'emails', 'public/logo']) {
      for (const file of walkProductionSourceFiles(path.join(process.cwd(), dir))) {
        const text = fs.readFileSync(file, 'utf8');
        const rel = path.relative(process.cwd(), file).replace(/\\/g, '/');
        const bm = text.match(OBSOLETE_ORG_REGEX);
        if (bm) {
          sourceObsoleteOrgHits += bm.length;
          criticalFailures.push(`SOURCE_OBSOLETE_BRAND (${rel}): ${bm.join(', ')}`);
        }
        const cm = text.match(CHAMBER_TERM_REGEX);
        if (cm) {
          sourceChamberHits += cm.length;
          criticalFailures.push(`SOURCE_CHAMBER_TERM (${rel}): ${cm.join(', ')}`);
        }
      }
    }

    const requiredPagesCount = expectedIndexableSet.size + expectedNoindexSet.size;
    const teamPagesCount = 2 + (publishedAdvocates.length + dummyAdvocates.length) * 2;
    const districtPagesCount = 2 + (activeDistricts.length + pendingDistricts.length) * 2;
    const practicePagesCount = 2 + PRACTICE_SLUGS.length * 2;
    const practiceDistrictPagesCount =
      (activePracticeLocation.length + pendingPracticeLocation.length) * 2;
    const serviceLocationPagesCount = DISTRICT_MATRIX_PRACTICE_SLUGS.length * approvedLocationSet.size * 2;

    const report = {
      status: criticalFailures.length === 0 ? 'PASS' : 'FAIL',
      requiredPages: requiredPagesCount,
      implementedPages: implementedPagesCount,
      missingPages: requiredPagesCount - implementedPagesCount,
      englishPagesMissing: enMissingCount,
      marathiPagesMissing: mrMissingCount,
      indexablePages: expectedIndexableSet.size,
      noindexPages: expectedNoindexSet.size,
      teamPages: teamPagesCount,
      publishedTeamMembers: publishedAdvocates.length,
      pendingTeamSlots: pendingAdvocateSlots.length,
      districtHubsAndDistrictPages: districtPagesCount,
      citywiseLocationPages: citywiseLocationPagesCount,
      practicePages: practicePagesCount,
      practiceDistrictPages: practiceDistrictPagesCount,
      serviceLocationPages: serviceLocationPagesCount,
      metadataComplete: metadataCompleteCount,
      canonicalValid: canonicalValidCount,
      hreflangValid: hreflangValidCount,
      schemaValid: schemaValidCount,
      internalLinksChecked: internalLinkCache.size,
      brokenInternalLinksCount: brokenInternalLinks.length,
      orphanPagesCount: orphanPages.length,
      unauthorizedIndexablePagesCount: unauthorizedIndexableCount,
      unexpectedSitemapEntriesCount: unexpectedSitemapEntries.length,
      missingFromSitemapCount: missingFromSitemap.length,
      obsoleteOrganizationReferences: obsoleteOrgRenderedHits + sourceObsoleteOrgHits,
      chamberReferences: chamberRenderedHits + sourceChamberHits,
      dhuleOrganizationLevelReferences: dhuleOrgLevelLeakHits,
      criticalFailures,
    };

    const json = JSON.stringify(report, null, 2);
    if (process.env.PAGE_COVERAGE_OUT_JSON) {
      fs.writeFileSync(process.env.PAGE_COVERAGE_OUT_JSON, json, 'utf8');
    }
    console.log(json);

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
