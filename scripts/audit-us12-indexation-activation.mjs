import { chromium } from '@playwright/test';
import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PORT = Number(process.env.US12_PORT || 3112);
const BASE_URL =
  process.env.US12_BASE_URL?.replace(/\/+$/, '') || `http://127.0.0.1:${PORT}`;
const SKIP_SERVER_SPAWN = Boolean(process.env.US12_BASE_URL);
const ACK_STORAGE_KEY = 'shirsath_disclaimer_ack_v1';

const DUMMY_ADVOCATE_SLUGS = ['john', 'sunny', 'shiva', 'modi'];
const ACTIVE_DISTRICT_ROUTES = [
  '/areas-served/dhule',
  '/areas-served/nashik',
  '/areas-served/pune',
  '/areas-served/nandurbar',
  '/mr/areas-served/dhule',
  '/mr/areas-served/nashik',
  '/mr/areas-served/pune',
  '/mr/areas-served/nandurbar',
];
const DISTRICT_ADVOCATES = {
  dhule: { en: 'Adv. Chandan D. Shirsath', mr: 'अ‍ॅड. चंदन डी. शिरसाठ' },
  nandurbar: { en: 'Adv. Chandan D. Shirsath', mr: 'अ‍ॅड. चंदन डी. शिरसाठ' },
  nashik: { en: 'Adv. Himanshu Sonawane', mr: 'अ‍ॅड. हिमांशू सोनवणे' },
  pune: { en: 'Adv. Yugandhara Gadage', mr: 'अ‍ॅड. युगंधरा गाडगे' },
};
const FAKE_ADVOCATE_REGEX =
  /\b(?:John|Sunny|Shiva|Modi)\b|(?:^|[^\u0900-\u097F])(?:जॉन|सनी|शिवा|मोदी)(?=$|[^\u0900-\u097F])|Bar Council of Maharashtra Registration No\./i;
const PROHIBITED_TERMS_REGEX =
  /\b(?:best|top|no\.?\s*1|number\s+one|leading|cheapest|affordable|trusted|guaranteed|winning|success\s+rate|lowest\s+fees?)\b/i;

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
    // ignore cleanup issues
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

async function main() {
  const matrix = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'content', 'approval-matrix.json'), 'utf8')
  );
  const approvals = Array.isArray(matrix.locationCoverageApprovals)
    ? matrix.locationCoverageApprovals
    : [];
  const approvalByKey = new Map(
    approvals.map((entry) => [`${entry.district}:${entry.location}`, entry])
  );

  const citywisePlan = [];
  for (const dist of matrix.districts) {
    for (const locSlug of dist.talukas) {
      const approval = approvalByKey.get(`${dist.slug}:${locSlug}`);
      const expectedIndexable = Boolean(
        approval &&
          approval.verified === true &&
          approval.approvedForPublication === true &&
          approval.approvedForIndexing === true
      );
      citywisePlan.push({
        district: dist.slug,
        location: locSlug,
        expectedIndexable,
        approvalStatus: expectedIndexable ? 'verified' : 'pending_verification',
        enUrl: `/areas-served/${dist.slug}/${locSlug}`,
        mrUrl: `/mr/areas-served/${dist.slug}/${locSlug}`,
      });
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
    const sitemapPaths = new Set(sitemapLocs.map((u) => normalizePath(new URL(u).pathname)));

    const robotsRes = await fetch(`${BASE_URL}/robots.txt`);
    const robotsTxt = await robotsRes.text();
    if (robotsRes.status !== 200 || !/sitemap:/i.test(robotsTxt)) {
      criticalFailures.push('ROBOTS_TXT_MISSING_SITEMAP_DIRECTIVE');
    }

    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await context.addInitScript((key) => {
      window.localStorage.setItem(key, 'accepted');
    }, ACK_STORAGE_KEY);
    const page = await context.newPage();

    // Build internal link graph from /areas-served/ -> District Hubs -> Citywise pages
    const incomingCounts = new Map();
    for (const item of citywisePlan) {
      incomingCounts.set(item.enUrl, 0);
      incomingCounts.set(item.mrUrl, 0);
    }

    const hubRoutesToDiscover = [
      '/areas',
      '/mr/areas',
      ...ACTIVE_DISTRICT_ROUTES,
    ];
    for (const hubRoute of hubRoutesToDiscover) {
      await page.goto(`${BASE_URL}${hubRoute}`, { waitUntil: 'domcontentloaded' });
      const hrefs = await page.locator('a[href]').evaluateAll((els) =>
        els.map((a) => a.getAttribute('href') || '').filter(Boolean)
      );
      for (const href of hrefs) {
        if (!href.startsWith('/')) continue;
        const norm = normalizePath(href);
        if (incomingCounts.has(norm)) {
          incomingCounts.set(norm, (incomingCounts.get(norm) || 0) + 1);
        }
      }
    }

    const pageRecords = [];
    const enTitles = new Set();
    const enDescs = new Set();
    const enH1s = new Set();
    const mrTitles = new Set();
    const mrDescs = new Set();
    const mrH1s = new Set();

    // Crawl all 78 citywise URLs (39 EN + 39 MR across all 4 districts)
    for (const item of citywisePlan) {
      const adv = DISTRICT_ADVOCATES[item.district];
      for (const locale of ['EN', 'MR']) {
        const urlPath = locale === 'EN' ? item.enUrl : item.mrUrl;
        const altEnUrl = item.enUrl;
        const altMrUrl = item.mrUrl;
        const expectedAdvName = locale === 'EN' ? adv.en : adv.mr;

        const res = await page.goto(`${BASE_URL}${urlPath}`, { waitUntil: 'domcontentloaded' });
        const httpStatus = res?.status() ?? 0;

        const snap = await page.evaluate(() => {
          const robots = Array.from(document.querySelectorAll('meta[name="robots"]')).map(
            (m) => m.getAttribute('content') || ''
          );
          const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
          const alternates = Array.from(
            document.querySelectorAll('link[rel="alternate"][hreflang]')
          ).map((l) => ({
            hreflang: l.getAttribute('hreflang') || '',
            href: l.getAttribute('href') || '',
          }));
          const title = document.title.trim();
          const metaDescription =
            document.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() || '';
          const h1 = (document.querySelector('h1')?.textContent || '').trim();
          const mainText = (document.querySelector('main')?.innerText || '').trim();
          const internalLinks = Array.from(document.querySelectorAll('main a[href]'))
            .map((a) => a.getAttribute('href') || '')
            .filter((href) => href.startsWith('/'));
          const jsonLdRaw = Array.from(
            document.querySelectorAll('script[type="application/ld+json"]')
          ).map((s) => s.textContent || '');
          return {
            robots,
            canonical,
            alternates,
            title,
            metaDescription,
            h1,
            mainText,
            internalLinks,
            jsonLdRaw,
          };
        });

        for (const href of snap.internalLinks) {
          const norm = normalizePath(href);
          if (norm !== urlPath && incomingCounts.has(norm)) {
            incomingCounts.set(norm, (incomingCounts.get(norm) || 0) + 1);
          }
        }

        const robotsTag = snap.robots.join(', ');
        const isNoIndex = /\bnoindex\b/i.test(robotsTag);
        const indexable = !isNoIndex && /\bindex\b/i.test(robotsTag);
        const inSitemap = sitemapPaths.has(urlPath);
        const canonicalPath = snap.canonical ? normalizePath(new URL(snap.canonical).pathname) : '';
        const selfCanonicalPass =
          canonicalPath === urlPath && !snap.canonical.includes('/en/');

        const byLang = Object.fromEntries(snap.alternates.map((a) => [a.hreflang, a.href]));
        const enHreflang = byLang['en-IN'] || '';
        const mrHreflang = byLang['mr-IN'] || '';
        const xDefHreflang = byLang['x-default'] || '';
        const enAltPath = enHreflang ? normalizePath(new URL(enHreflang).pathname) : '';
        const mrAltPath = mrHreflang ? normalizePath(new URL(mrHreflang).pathname) : '';
        const xDefPath = xDefHreflang ? normalizePath(new URL(xDefHreflang).pathname) : '';
        const hreflangInitialOk =
          enAltPath === altEnUrl && mrAltPath === altMrUrl && xDefPath === altEnUrl;

        const words = snap.mainText.split(/\s+/).filter(Boolean);
        const wordCount = words.length;
        const mrTranslationPresent =
          locale === 'EN' ? true : /[\u0900-\u097F]/.test(snap.mainText);

        const parsedNodes = [];
        for (const raw of snap.jsonLdRaw) {
          try {
            const p = JSON.parse(raw);
            for (const node of Array.isArray(p) ? p : [p]) {
              if (node && typeof node === 'object') parsedNodes.push(node);
            }
          } catch {
            // caught below
          }
        }
        const schemaTypes = Array.from(
          new Set(parsedNodes.map((n) => String(n['@type'] || '')).filter(Boolean))
        );
        const legalServicePresent = schemaTypes.includes('LegalService');
        const servicePresent = schemaTypes.includes('Service');
        const webPagePresent = schemaTypes.includes('WebPage');
        const breadcrumbPresent = schemaTypes.includes('BreadcrumbList');

        const joinedLd = snap.jsonLdRaw.join(' ');
        const fakeAdvocateLeak =
          FAKE_ADVOCATE_REGEX.test(snap.mainText) ||
          FAKE_ADVOCATE_REGEX.test(joinedLd) ||
          !snap.mainText.includes(expectedAdvName) ||
          !joinedLd.includes(expectedAdvName);

        const prohibitedHit =
          PROHIBITED_TERMS_REGEX.test(snap.title) ||
          PROHIBITED_TERMS_REGEX.test(snap.metaDescription) ||
          PROHIBITED_TERMS_REGEX.test(snap.mainText);

        const unexpectedLdEmail = Array.from(joinedLd.matchAll(/"email"\s*:\s*"([^"]*)"/gi)).some(
          (m) => m[1] !== 'shirsathassociates@gmail.com'
        );
        const compliancePass =
          !fakeAdvocateLeak &&
          !prohibitedHit &&
          !/AggregateRating|"hasCredential"/i.test(joinedLd) &&
          !unexpectedLdEmail &&
          !snap.mainText.includes('Planned / Pending Verification') &&
          !snap.mainText.includes('नियोजित / पडताळणीच्या अधीन');

        if (locale === 'EN') {
          enTitles.add(snap.title);
          enDescs.add(snap.metaDescription);
          enH1s.add(snap.h1);
        } else {
          mrTitles.add(snap.title);
          mrDescs.add(snap.metaDescription);
          mrH1s.add(snap.h1);
        }

        const expectedMatchesState = item.expectedIndexable
          ? indexable && inSitemap && webPagePresent && breadcrumbPresent && servicePresent && legalServicePresent
          : !indexable && !inSitemap && !legalServicePresent && !servicePresent;

        const rowFailures = [];
        if (httpStatus !== 200) rowFailures.push(`HTTP_${httpStatus}`);
        if (!selfCanonicalPass) rowFailures.push('CANONICAL_FAIL');
        if (!hreflangInitialOk) rowFailures.push('HREFLANG_FAIL');
        if (!mrTranslationPresent) rowFailures.push('MISSING_MR_TRANSLATION');
        if (!compliancePass) rowFailures.push('COMPLIANCE_FAIL');
        if (!expectedMatchesState) rowFailures.push('INDEXATION_OR_SCHEMA_MISMATCH');
        if (snap.title.length < 15 || snap.title.length > 75) rowFailures.push(`TITLE_LEN_${snap.title.length}`);
        if (snap.metaDescription.length < 60 || snap.metaDescription.length > 165) {
          rowFailures.push(`DESC_LEN_${snap.metaDescription.length}`);
        }

        if (rowFailures.length > 0) {
          criticalFailures.push(`${urlPath}: ${rowFailures.join(', ')}`);
        }

        pageRecords.push({
          url: urlPath,
          altUrl: locale === 'EN' ? altMrUrl : altEnUrl,
          locale,
          district: item.district,
          location: item.location,
          approvalStatus: item.approvalStatus,
          indexationState: item.expectedIndexable ? 'INDEXABLE' : 'PENDING_REVIEW',
          httpStatus,
          robotsTag,
          indexable,
          inSitemap,
          canonicalUrl: snap.canonical,
          selfCanonicalPass,
          enHreflang,
          mrHreflang,
          hreflangReciprocalPass: hreflangInitialOk,
          title: snap.title,
          metaDescription: snap.metaDescription,
          h1: snap.h1,
          wordCount,
          mrTranslationPresent,
          schemaTypes,
          legalServicePresent,
          fakeAdvocateLeak,
          internalLinksCount: snap.internalLinks.length,
          orphanRisk: false,
          compliancePass,
          status: rowFailures.length === 0 ? 'PASS' : 'FAIL',
        });
      }
    }

    const recordByUrl = new Map(pageRecords.map((r) => [r.url, r]));
    for (const rec of pageRecords) {
      const partner = recordByUrl.get(rec.altUrl);
      const partnerOk = Boolean(
        partner &&
          partner.enHreflang === rec.enHreflang &&
          partner.mrHreflang === rec.mrHreflang
      );
      rec.hreflangReciprocalPass = rec.hreflangReciprocalPass && partnerOk;
      if (!rec.hreflangReciprocalPass) {
        rec.status = 'FAIL';
        criticalFailures.push(`NON_RECIPROCAL_HREFLANG: ${rec.url}`);
      }
      const incoming = incomingCounts.get(rec.url) || 0;
      rec.orphanRisk = incoming === 0;
      if (rec.orphanRisk) {
        rec.status = 'FAIL';
        criticalFailures.push(`ORPHAN_CITYWISE_ROUTE: ${rec.url}`);
      }
    }

    if (enTitles.size !== 39 || enDescs.size !== 39 || enH1s.size !== 39) {
      criticalFailures.push(
        `EN_DUPLICATE_CITYWISE_META: titles=${enTitles.size}, descs=${enDescs.size}, h1s=${enH1s.size}`
      );
    }
    if (mrTitles.size !== 39 || mrDescs.size !== 39 || mrH1s.size !== 39) {
      criticalFailures.push(
        `MR_DUPLICATE_CITYWISE_META: titles=${mrTitles.size}, descs=${mrDescs.size}, h1s=${mrH1s.size}`
      );
    }

    // Verify all 4 District Hubs are INDEXABLE, in sitemap, and emit LegalService
    for (const distRoute of ACTIVE_DISTRICT_ROUTES) {
      const res = await page.goto(`${BASE_URL}${distRoute}`, { waitUntil: 'domcontentloaded' });
      const robots =
        (await page.locator('meta[name="robots"]').first().getAttribute('content')) || '';
      const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
      if (res?.status() !== 200 || /\bnoindex\b/i.test(robots) || !sitemapPaths.has(distRoute) || !/LegalService/.test(ld)) {
        criticalFailures.push(`DISTRICT_INDEXABLE_GATE_FAIL: ${distRoute}`);
      }
    }

    for (const dummy of DUMMY_ADVOCATE_SLUGS) {
      for (const routePath of [`/advocates/${dummy}`, `/mr/advocates/${dummy}`]) {
        const res = await page.goto(`${BASE_URL}${routePath}`, { waitUntil: 'domcontentloaded' });
        const robots =
          (await page.locator('meta[name="robots"]').first().getAttribute('content')) || '';
        if (res?.status() !== 404 || !/\bnoindex\b/i.test(robots) || sitemapPaths.has(routePath)) {
          criticalFailures.push(`DUMMY_ADVOCATE_ROUTE_LEAK: ${routePath} -> ${res?.status() ?? 0}`);
        }
      }
    }

    const badRes = await page.goto(`${BASE_URL}/areas-served/nashik/invalid-taluka`, {
      waitUntil: 'domcontentloaded',
    });
    if ((badRes?.status() ?? 0) !== 404) {
      criticalFailures.push(`EXPECTED_404_FAILED: returned ${badRes?.status() ?? 0}`);
    }

    await context.close();
    await browser.close();

    const enCitywise = pageRecords.filter((r) => r.locale === 'EN');
    const mrCitywise = pageRecords.filter((r) => r.locale === 'MR');
    const activatedCitywise = pageRecords.filter((r) => r.indexable && r.inSitemap);
    const pendingCitywise = pageRecords.filter((r) => !r.indexable);

    const summary = {
      status: criticalFailures.length === 0 ? 'PASS' : 'FAIL',
      totalSitemapUrls: sitemapPaths.size,
      totalCitywiseUrlsAudited: pageRecords.length,
      enCitywiseUrls: enCitywise.length,
      mrCitywiseUrls: mrCitywise.length,
      activatedCitywiseUrls: activatedCitywise.length,
      pendingCitywiseUrls: pendingCitywise.length,
      canonicalFailures: pageRecords.filter((r) => !r.selfCanonicalPass).length,
      hreflangFailures: pageRecords.filter((r) => !r.hreflangReciprocalPass).length,
      orphanCount: pageRecords.filter((r) => r.orphanRisk).length,
      fakeAdvocateLeaks: pageRecords.filter((r) => r.fakeAdvocateLeak).length,
      complianceFailures: pageRecords.filter((r) => !r.compliancePass).length,
      failedPagesCount: pageRecords.filter((r) => r.status !== 'PASS').length,
      criticalFailures,
      pages: pageRecords,
    };

    const json = JSON.stringify(summary, null, 2);
    if (process.env.US12_OUT_JSON?.trim()) {
      fs.mkdirSync(path.dirname(process.env.US12_OUT_JSON), { recursive: true });
      fs.writeFileSync(process.env.US12_OUT_JSON, json, 'utf8');
    }

    console.log(
      JSON.stringify(
        {
          status: summary.status,
          totalSitemapUrls: summary.totalSitemapUrls,
          totalCitywiseUrlsAudited: summary.totalCitywiseUrlsAudited,
          activatedCitywiseUrls: summary.activatedCitywiseUrls,
          pendingCitywiseUrls: summary.pendingCitywiseUrls,
          canonicalFailures: summary.canonicalFailures,
          hreflangFailures: summary.hreflangFailures,
          orphanCount: summary.orphanCount,
          fakeAdvocateLeaks: summary.fakeAdvocateLeaks,
          complianceFailures: summary.complianceFailures,
          failedPagesCount: summary.failedPagesCount,
          criticalFailures: summary.criticalFailures,
        },
        null,
        2
      )
    );

    if (summary.status !== 'PASS') {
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
