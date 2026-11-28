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
  const nonDhuleDistricts = districts.filter((d) => d.slug !== 'dhule');
  const totalPlannedLocations = districts.reduce((sum, d) => sum + d.talukas.length, 0);
  const locationApprovals = Array.isArray(matrix.locationCoverageApprovals)
    ? matrix.locationCoverageApprovals
    : [];
  const approvedLocationSet = new Set(
    locationApprovals
      .filter((a) => a.verified === true && a.approvedForPublication === true && a.approvedForIndexing === true)
      .map((a) => `${a.district}:${a.location}`)
  );

  const nonDhuleLocationRoutes = [];
  const allSlugs = [];
  for (const dist of nonDhuleDistricts) {
    for (const locSlug of dist.talukas) {
      allSlugs.push(locSlug);
      nonDhuleLocationRoutes.push({
        district: dist.slug,
        slug: locSlug,
        expectedIndexable: approvedLocationSet.has(`${dist.slug}:${locSlug}`),
        en: `/areas-served/${dist.slug}/${locSlug}/`,
        mr: `/mr/areas-served/${dist.slug}/${locSlug}/`,
      });
    }
  }

  const duplicateSlugsCount = allSlugs.length - new Set(allSlugs).size;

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

    let missingPagesCount = 0;
    let brokenPagesCount = 0;
    let missingMetadataCount = 0;
    let missingBreadcrumbsCount = 0;
    let missingPendingStatusCount = 0;
    let pendingNoindexFailedCount = 0;
    let pendingSitemapLeakCount = 0;
    let pendingLegalServiceLeakCount = 0;
    let pendingAreaServedLeakCount = 0;
    let fakeCredentialsCount = 0;
    let fakePersonEntitiesCount = 0;

    const enTitles = new Set();
    const enDescriptions = new Set();
    const mrTitles = new Set();
    const mrDescriptions = new Set();

    // 1. Audit all 35 EN + 35 MR city/taluka routes
    for (const loc of nonDhuleLocationRoutes) {
      for (const locale of ['en', 'mr']) {
        const routePath = loc[locale];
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
            document.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() ||
            '',
          robots:
            document.querySelector('meta[name="robots"]')?.getAttribute('content')?.trim() || '',
          canonical:
            document.querySelector('link[rel="canonical"]')?.getAttribute('href')?.trim() || '',
          h1: (document.querySelector('h1')?.textContent || '').trim(),
          breadcrumbText:
            document.querySelector('nav[aria-label]')?.textContent?.trim() || '',
          mainText: (document.querySelector('main')?.innerText || '').trim(),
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

        const expectedStatusToken = loc.expectedIndexable
          ? locale === 'en'
            ? 'Approved Location Coverage'
            : 'मान्यताप्राप्त कार्यक्षेत्र नोंद'
          : locale === 'en'
            ? 'Planned / Pending Verification'
            : 'नियोजित / पडताळणीच्या अधीन';
        if (!snap.mainText.includes(expectedStatusToken)) {
          missingPendingStatusCount += 1;
          failures.push(`MISSING_LOCATION_STATUS: ${routePath}`);
        }

        const joinedLd = snap.jsonLdRaw.join(' ');
        if (loc.expectedIndexable) {
          if (/\bnoindex\b/i.test(snap.robots)) {
            pendingNoindexFailedCount += 1;
            failures.push(`ACTIVATED_UNEXPECTED_NOINDEX: ${routePath}`);
          }
          if (!sitemapPaths.has(routePath)) {
            pendingSitemapLeakCount += 1;
            failures.push(`ACTIVATED_MISSING_FROM_SITEMAP: ${routePath}`);
          }
          if (!/"Service"/.test(joinedLd) || !/"LegalService"/.test(joinedLd) || !/"areaServed"/.test(joinedLd)) {
            pendingLegalServiceLeakCount += 1;
            failures.push(`ACTIVATED_MISSING_SERVICE_SCHEMA: ${routePath}`);
          }
          if (/"@type"\s*:\s*"Person"/i.test(joinedLd) || /\b(?:John|Sunny|Shiva|Modi)\b|जॉन|सनी|शिवा|मोदी/i.test(snap.mainText)) {
            fakePersonEntitiesCount += 1;
            failures.push(`ACTIVATED_PLACEHOLDER_ADVOCATE_LEAK: ${routePath}`);
          }
        } else {
          if (!/\bnoindex\b/i.test(snap.robots)) {
            pendingNoindexFailedCount += 1;
            failures.push(`PENDING_INDEXABLE_LEAK: ${routePath}`);
          }
          if (sitemapPaths.has(routePath)) {
            pendingSitemapLeakCount += 1;
            failures.push(`PENDING_IN_SITEMAP_LEAK: ${routePath}`);
          }
          if (/"LegalService"/.test(joinedLd)) {
            pendingLegalServiceLeakCount += 1;
            failures.push(`PENDING_LEGALSERVICE_LEAK: ${routePath}`);
          }
          if (/"areaServed"/.test(joinedLd)) {
            pendingAreaServedLeakCount += 1;
            failures.push(`PENDING_AREASERVED_LEAK: ${routePath}`);
          }
        }
      }
    }

    if (enTitles.size !== nonDhuleLocationRoutes.length || enDescriptions.size !== nonDhuleLocationRoutes.length) {
      failures.push(
        `NON_UNIQUE_EN_META: titles=${enTitles.size}/${nonDhuleLocationRoutes.length}, descriptions=${enDescriptions.size}/${nonDhuleLocationRoutes.length}`
      );
    }
    if (mrTitles.size !== nonDhuleLocationRoutes.length || mrDescriptions.size !== nonDhuleLocationRoutes.length) {
      failures.push(
        `NON_UNIQUE_MR_META: titles=${mrTitles.size}/${nonDhuleLocationRoutes.length}, descriptions=${mrDescriptions.size}/${nonDhuleLocationRoutes.length}`
      );
    }

    // 2. Audit dummy advocate placeholder profiles (4 EN + 4 MR = 8)
    for (const dummySlug of DUMMY_ADVOCATE_SLUGS) {
      for (const locale of ['en', 'mr']) {
        const routePath = locale === 'en' ? `/advocates/${dummySlug}/` : `/mr/advocates/${dummySlug}/`;
        const res = await page.goto(`${BASE_URL}${routePath}`, { waitUntil: 'domcontentloaded' });
        const status = res?.status() ?? 0;

        if (status !== 200) {
          brokenPagesCount += 1;
          failures.push(`DUMMY_ADVOCATE_HTTP_${status}: ${routePath}`);
          continue;
        }

        const snap = await page.evaluate(() => ({
          robots:
            document.querySelector('meta[name="robots"]')?.getAttribute('content')?.trim() || '',
          mainText: (document.querySelector('main')?.innerText || '').trim(),
          jsonLdRaw: Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map(
            (s) => s.textContent || ''
          ),
        }));

        if (!/\bnoindex\b/i.test(snap.robots)) {
          pendingNoindexFailedCount += 1;
          failures.push(`DUMMY_ADVOCATE_INDEXABLE_LEAK: ${routePath}`);
        }
        if (sitemapPaths.has(routePath)) {
          pendingSitemapLeakCount += 1;
          failures.push(`DUMMY_ADVOCATE_IN_SITEMAP: ${routePath}`);
        }
        const placeholderToken = locale === 'en' ? 'Development Placeholder' : 'विकास प्लेसहोल्डर';
        if (!snap.mainText.includes(placeholderToken)) {
          missingPendingStatusCount += 1;
          failures.push(`DUMMY_ADVOCATE_MISSING_PLACEHOLDER_BADGE: ${routePath}`);
        }
        if (/\b(LL\.B|LL\.M|MH\/\d|Bar Council of Maharashtra Registration No\.)\b/i.test(snap.mainText)) {
          fakeCredentialsCount += 1;
          failures.push(`DUMMY_ADVOCATE_FABRICATED_CREDENTIAL: ${routePath}`);
        }
        const joinedLd = snap.jsonLdRaw.join(' ');
        if (/"@type"\s*:\s*"Person"/i.test(joinedLd)) {
          fakePersonEntitiesCount += 1;
          failures.push(`DUMMY_ADVOCATE_FAKE_PERSON_JSONLD: ${routePath}`);
        }
      }
    }

    // 3. Audit verified Dhule district preservation & Quick Contact non-activation on pending Nashik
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
    const mrLocationStatus =
      missingPagesCount === 0 && brokenPagesCount === 0 && missingMetadataCount === 0 ? 'PASS' : 'FAIL';

    const summaryLines = [
      `Districts: ${districts.length}`,
      `Planned locations: ${totalPlannedLocations} including existing Dhule locations`,
      `Non-Dhule pending locations: ${nonDhuleLocationRoutes.length}`,
      '',
      `EN location pages: ${enLocationStatus}`,
      `MR location pages: ${mrLocationStatus}`,
      '',
      `Missing pages: ${missingPagesCount}`,
      `Broken pages: ${brokenPagesCount}`,
      `Duplicate slugs: ${duplicateSlugsCount}`,
      `Missing metadata: ${missingMetadataCount}`,
      `Missing breadcrumbs: ${missingBreadcrumbsCount}`,
      `Missing pending status: ${missingPendingStatusCount}`,
      '',
      `Pending noindex: ${pendingNoindexFailedCount === 0 ? 'PASS' : 'FAIL'}`,
      `Pending sitemap exclusion: ${pendingSitemapLeakCount === 0 ? 'PASS' : 'FAIL'}`,
      `Pending LegalService exclusion: ${pendingLegalServiceLeakCount === 0 ? 'PASS' : 'FAIL'}`,
      `Pending areaServed exclusion: ${pendingAreaServedLeakCount === 0 ? 'PASS' : 'FAIL'}`,
      '',
      `Dummy advocate placeholders: ${DUMMY_ADVOCATE_SLUGS.length}`,
      `Fake credentials: ${fakeCredentialsCount}`,
      `Fake Person entities: ${fakePersonEntitiesCount}`,
    ];

    const report = {
      status: failures.length === 0 ? 'PASS' : 'FAIL',
      districts: districts.length,
      plannedLocations: totalPlannedLocations,
      nonDhulePendingLocations: nonDhuleLocationRoutes.length,
      enLocationPages: enLocationStatus,
      mrLocationPages: mrLocationStatus,
      missingPages: missingPagesCount,
      brokenPages: brokenPagesCount,
      duplicateSlugs: duplicateSlugsCount,
      missingMetadata: missingMetadataCount,
      missingBreadcrumbs: missingBreadcrumbsCount,
      missingPendingStatus: missingPendingStatusCount,
      pendingNoindex: pendingNoindexFailedCount === 0 ? 'PASS' : 'FAIL',
      pendingSitemapExclusion: pendingSitemapLeakCount === 0 ? 'PASS' : 'FAIL',
      pendingLegalServiceExclusion: pendingLegalServiceLeakCount === 0 ? 'PASS' : 'FAIL',
      pendingAreaServedExclusion: pendingAreaServedLeakCount === 0 ? 'PASS' : 'FAIL',
      dummyAdvocatePlaceholders: DUMMY_ADVOCATE_SLUGS.length,
      fakeCredentials: fakeCredentialsCount,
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
