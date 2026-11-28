import { chromium } from '@playwright/test';
import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PORT = Number(process.env.CITYWISE_PORT || 3111);
const BASE_URL =
  process.env.CITYWISE_BASE_URL?.replace(/\/+$/, '') || `http://127.0.0.1:${PORT}`;
const SKIP_SERVER_SPAWN = Boolean(process.env.CITYWISE_BASE_URL);
const ACK_STORAGE_KEY = 'shirsath_disclaimer_ack_v1';

const DUMMY_ADVOCATE_SLUGS = ['john', 'sunny', 'shiva', 'modi'];

const DISTRICT_ADVOCATES = {
  dhule: { en: 'Adv. Chandan D. Shirsath', mr: 'अ‍ॅड. चंदन डी. शिरसाठ', slug: 'chandan-d-shirsath' },
  nandurbar: { en: 'Adv. Chandan D. Shirsath', mr: 'अ‍ॅड. चंदन डी. शिरसाठ', slug: 'chandan-d-shirsath' },
  nashik: { en: 'Adv. Himanshu Sonawane', mr: 'अ‍ॅड. हिमांशू सोनवणे', slug: 'himanshu-sonawane' },
  pune: { en: 'Adv. Yugandhara Gadage', mr: 'अ‍ॅड. युगंधरा गाडगे', slug: 'yugandhara-gadage' },
};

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
  if (p !== '/' && !p.endsWith('/') && !/\.[a-z0-9]{1,8}$/i.test(p)) {
    p = `${p}/`;
  }
  return p;
}

async function main() {
  const matrix = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'content', 'approval-matrix.json'), 'utf8')
  );

  const districts = matrix.districts;
  const totalPlannedLocations = districts.reduce((sum, d) => sum + d.talukas.length, 0);
  const locationApprovals = Array.isArray(matrix.locationCoverageApprovals)
    ? matrix.locationCoverageApprovals
    : [];
  const approvedLocationSet = new Set(
    locationApprovals
      .filter((a) => a.verified === true && a.approvedForPublication === true && a.approvedForIndexing === true)
      .map((a) => `${a.district}:${a.location}`)
  );

  const locationRoutes = [];
  const allKeys = [];
  for (const dist of districts) {
    for (const locSlug of dist.talukas) {
      allKeys.push(`${dist.slug}:${locSlug}`);
      locationRoutes.push({
        district: dist.slug,
        slug: locSlug,
        expectedIndexable: approvedLocationSet.has(`${dist.slug}:${locSlug}`),
        en: `/areas-served/${dist.slug}/${locSlug}/`,
        mr: `/mr/areas-served/${dist.slug}/${locSlug}/`,
      });
    }
  }

  const duplicateSlugsCount = allKeys.length - new Set(allKeys).size;

  let server = null;
  if (!SKIP_SERVER_SPAWN) {
    const isWin = process.platform === 'win32';
    server = spawn(
      isWin ? 'cmd.exe' : 'npx',
      isWin ? ['/c', 'npx', 'next', 'start', '-p', String(PORT)] : ['next', 'start', '-p', String(PORT)],
      { cwd: process.cwd(), stdio: 'pipe' }
    );
  }

  const failures = [];
  let missingPagesCount = 0;
  let brokenPagesCount = 0;
  let missingMetadataCount = 0;
  let missingBreadcrumbsCount = 0;
  let missingAdvocateMappingCount = 0;
  let indexableFailureCount = 0;
  let sitemapMismatchCount = 0;
  let legalServiceMissingCount = 0;
  let areaServedMissingCount = 0;
  let fakePersonEntitiesCount = 0;

  try {
    await waitForServer(`${BASE_URL}/`);

    const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`);
    const sitemapXml = await sitemapRes.text();
    const sitemapPaths = new Set(
      Array.from(sitemapXml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)).map((m) =>
        normalizePath(new URL(m[1].trim()).pathname)
      )
    );

    const browser = await chromium.launch({ headless: true });
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx.addInitScript((key) => {
      window.localStorage.setItem(key, 'accepted');
    }, ACK_STORAGE_KEY);
    const page = await ctx.newPage();

    const enTitles = new Set();
    const mrTitles = new Set();
    const enDescriptions = new Set();
    const mrDescriptions = new Set();

    // 1. Audit all 39 location pages x 2 locales = 78 URLs
    for (const loc of locationRoutes) {
      const adv = DISTRICT_ADVOCATES[loc.district];
      for (const locale of ['en', 'mr']) {
        const routePath = locale === 'en' ? loc.en : loc.mr;
        const expectedAdvName = locale === 'en' ? adv.en : adv.mr;
        const res = await page.goto(`${BASE_URL}${routePath}`, { waitUntil: 'domcontentloaded' });
        const status = res?.status() ?? 0;

        if (status === 404) {
          missingPagesCount += 1;
          failures.push(`MISSING_PAGE (404): ${routePath}`);
          continue;
        }
        if (status !== 200) {
          brokenPagesCount += 1;
          failures.push(`BROKEN_PAGE (${status}): ${routePath}`);
          continue;
        }

        const snap = await page.evaluate(() => ({
          title: document.title.trim(),
          description:
            document.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() || '',
          robots:
            document.querySelector('meta[name="robots"]')?.getAttribute('content')?.trim() || '',
          canonical:
            document.querySelector('link[rel="canonical"]')?.getAttribute('href')?.trim() || '',
          h1: (document.querySelector('h1')?.textContent || '').trim(),
          breadcrumbText:
            document.querySelector('nav[aria-label]')?.textContent?.trim() || '',
          mainText: (document.querySelector('main')?.innerText || '').trim(),
          advLinks: Array.from(document.querySelectorAll('main a[href*="/advocates/"]')).map(
            (a) => a.getAttribute('href') || ''
          ),
          jsonLdRaw: Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map(
            (s) => s.textContent || ''
          ),
        }));

        if (!snap.title || !snap.description || !snap.h1) {
          missingMetadataCount += 1;
          failures.push(`MISSING_METADATA: ${routePath}`);
        } else if (locale === 'en') {
          enTitles.add(snap.title);
          enDescriptions.add(snap.description);
        } else {
          mrTitles.add(snap.title);
          mrDescriptions.add(snap.description);
        }

        if (!snap.breadcrumbText || !snap.canonical.endsWith(routePath) || snap.canonical.includes('/en/')) {
          missingBreadcrumbsCount += 1;
          failures.push(`BREADCRUMB_OR_CANONICAL_ERROR: ${routePath}`);
        }

        if (!snap.mainText.includes(expectedAdvName) || !snap.advLinks.some((h) => h.endsWith(`/${adv.slug}/`))) {
          missingAdvocateMappingCount += 1;
          failures.push(`MISSING_MAPPED_ADVOCATE (${expectedAdvName}): ${routePath}`);
        }

        if (/Planned\s*\/\s*Pending|नियोजित\s*\/\s*पडताळणी/i.test(snap.mainText)) {
          failures.push(`STALE_PENDING_TEXT: ${routePath}`);
        }

        const joinedLd = snap.jsonLdRaw.join(' ');
        if (/\bnoindex\b/i.test(snap.robots) || !loc.expectedIndexable) {
          indexableFailureCount += 1;
          failures.push(`UNEXPECTED_NOINDEX: ${routePath}`);
        }
        if (!sitemapPaths.has(routePath)) {
          sitemapMismatchCount += 1;
          failures.push(`MISSING_FROM_SITEMAP: ${routePath}`);
        }
        if (!/"Service"/.test(joinedLd) || !/"LegalService"/.test(joinedLd)) {
          legalServiceMissingCount += 1;
          failures.push(`MISSING_SERVICE_SCHEMA: ${routePath}`);
        }
        if (!/"areaServed"/.test(joinedLd)) {
          areaServedMissingCount += 1;
          failures.push(`MISSING_AREASERVED_SCHEMA: ${routePath}`);
        }
        if (
          /\b(?:John|Sunny|Shiva|Modi)\b|(?:^|[^\u0900-\u097F])(?:जॉन|सनी|शिवा|मोदी)(?=$|[^\u0900-\u097F])/i.test(
            `${snap.mainText} ${joinedLd}`
          ) ||
          !joinedLd.includes(expectedAdvName)
        ) {
          fakePersonEntitiesCount += 1;
          failures.push(`ADVOCATE_ENTITY_OR_DUMMY_ERROR: ${routePath}`);
        }
      }
    }

    if (enTitles.size !== locationRoutes.length || enDescriptions.size !== locationRoutes.length) {
      failures.push(
        `NON_UNIQUE_EN_META: titles=${enTitles.size}/${locationRoutes.length}, descriptions=${enDescriptions.size}/${locationRoutes.length}`
      );
    }
    if (mrTitles.size !== locationRoutes.length || mrDescriptions.size !== locationRoutes.length) {
      failures.push(
        `NON_UNIQUE_MR_META: titles=${mrTitles.size}/${locationRoutes.length}, descriptions=${mrDescriptions.size}/${locationRoutes.length}`
      );
    }

    // 2. Audit removed dummy advocate paths return 404 and stay out of sitemap
    for (const dummySlug of DUMMY_ADVOCATE_SLUGS) {
      for (const locale of ['en', 'mr']) {
        const routePath = locale === 'en' ? `/advocates/${dummySlug}/` : `/mr/advocates/${dummySlug}/`;
        const res = await page.goto(`${BASE_URL}${routePath}`, { waitUntil: 'domcontentloaded' });
        const status = res?.status() ?? 0;

        if (status !== 404) {
          brokenPagesCount += 1;
          failures.push(`DUMMY_ADVOCATE_EXPECTED_404_GOT_${status}: ${routePath}`);
          continue;
        }
        if (sitemapPaths.has(routePath)) {
          sitemapMismatchCount += 1;
          failures.push(`DUMMY_ADVOCATE_IN_SITEMAP: ${routePath}`);
        }
      }
    }

    // 3. Audit verified Dhule district preservation
    await page.goto(`${BASE_URL}/areas-served/dhule/`, { waitUntil: 'domcontentloaded' });
    const dhuleRobots = await page.locator('meta[name="robots"]').first().getAttribute('content');
    const dhuleLd = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
    if (/\bnoindex\b/i.test(dhuleRobots || '') || !dhuleLd.includes('LegalService') || !sitemapPaths.has('/areas-served/dhule/')) {
      failures.push('VERIFIED_DHULE_COVERAGE_REGRESSION');
    }

    await ctx.close();
    await browser.close();

    const enLocationStatus =
      missingPagesCount === 0 && brokenPagesCount === 0 && missingMetadataCount === 0 ? 'PASS' : 'FAIL';
    const mrLocationStatus = enLocationStatus;

    const summaryLines = [
      `Districts: ${districts.length}`,
      `Total indexable locations: ${totalPlannedLocations} (${locationRoutes.length * 2} EN/MR URLs)`,
      '',
      `EN location pages: ${enLocationStatus}`,
      `MR location pages: ${mrLocationStatus}`,
      '',
      `Missing pages: ${missingPagesCount}`,
      `Broken pages: ${brokenPagesCount}`,
      `Duplicate slugs: ${duplicateSlugsCount}`,
      `Missing metadata: ${missingMetadataCount}`,
      `Missing breadcrumbs: ${missingBreadcrumbsCount}`,
      `Missing mapped advocate: ${missingAdvocateMappingCount}`,
      '',
      `Indexable status checks: ${indexableFailureCount === 0 ? 'PASS' : 'FAIL'}`,
      `Sitemap parity: ${sitemapMismatchCount === 0 ? 'PASS' : 'FAIL'}`,
      `LegalService schema: ${legalServiceMissingCount === 0 ? 'PASS' : 'FAIL'}`,
      `areaServed schema: ${areaServedMissingCount === 0 ? 'PASS' : 'FAIL'}`,
      `Advocate entity parity / zero dummy: ${fakePersonEntitiesCount === 0 ? 'PASS' : 'FAIL'}`,
    ];

    const report = {
      status: failures.length === 0 ? 'PASS' : 'FAIL',
      districts: districts.length,
      plannedLocations: totalPlannedLocations,
      enLocationPages: enLocationStatus,
      mrLocationPages: mrLocationStatus,
      missingPages: missingPagesCount,
      brokenPages: brokenPagesCount,
      duplicateSlugs: duplicateSlugsCount,
      missingMetadata: missingMetadataCount,
      missingBreadcrumbs: missingBreadcrumbsCount,
      missingAdvocateMapping: missingAdvocateMappingCount,
      indexableStatus: indexableFailureCount === 0 ? 'PASS' : 'FAIL',
      sitemapParity: sitemapMismatchCount === 0 ? 'PASS' : 'FAIL',
      legalServiceSchema: legalServiceMissingCount === 0 ? 'PASS' : 'FAIL',
      areaServedSchema: areaServedMissingCount === 0 ? 'PASS' : 'FAIL',
      fakePersonEntities: fakePersonEntitiesCount,
      failures,
      formattedReport: summaryLines.join('\n'),
    };

    if (process.env.CITYWISE_OUT_JSON) {
      fs.writeFileSync(process.env.CITYWISE_OUT_JSON, JSON.stringify(report, null, 2), 'utf8');
    }

    console.log(summaryLines.join('\n'));
    if (failures.length > 0) {
      console.error('\nFAILURES:', JSON.stringify(failures, null, 2));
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
