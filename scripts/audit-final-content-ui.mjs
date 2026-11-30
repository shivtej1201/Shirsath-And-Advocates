/**
 * Final Location Mapping, Content, SEO & UI/UX Quality Audit.
 *
 * Audits the built Next.js application in real Chromium across all 152 indexable routes
 * (76 EN + 76 MR), all 8 removed dummy advocate paths (404), source files,
 * desktop & mobile responsive viewports, bilingual EN/MR parity, advocate mapping,
 * owner office facts, and zero obsolete copy.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync, spawn } from 'node:child_process';
import { chromium } from '@playwright/test';

const PORT = Number(process.env.FINAL_AUDIT_PORT || 3069);
const EXTERNAL_URL = process.env.FINAL_AUDIT_BASE_URL?.trim();
const BASE_URL = EXTERNAL_URL || `http://127.0.0.1:${PORT}`;
const ACK_STORAGE_KEY = 'shirsath_disclaimer_ack_v1';

const DUMMY_NAMES_REGEX =
  /\b(?:John|Sunny|Shiva|Modi)\b|(?:^|[^\u0900-\u097F])(?:जॉन|सनी|शिवा|मोदी)(?=$|[^\u0900-\u097F])/i;
const DUMMY_SLUGS = ['john', 'sunny', 'shiva', 'modi'];

const OBSOLETE_PUBLIC_PATTERNS = [
  { id: 'planned_pending', regex: /Planned\s*\/\s*Pending\s+Verification/i },
  { id: 'mr_planned_pending', regex: /नियोजित\s*\/\s*पडताळणीच्या\s+अधीन/i },
  { id: 'dev_placeholder', regex: /Development\s+Placeholder|विकास\s+प्लेसहोल्डर/i },
  { id: 'placeholder_notice', regex: /Placeholder\s+Notice:/i },
  { id: 'prior_to_launch', regex: /prior\s+to\s+(?:production\s+)?launch|prior\s+to\s+production\s+release/i },
  { id: 'pending_legal_review', regex: /pending\s+final\s+legal\s+review/i },
  { id: 'seo_debug_indexation', regex: /\bIndexation\s+Status\b|Included\s+in\s+sitemap\.xml|साइटमॅप\s*\(sitemap\.xml\)\s*मध्ये\s+समाविष्ट/i },
  { id: 'sakri_doubled', regex: /Sakri\s*\(Planned|Shirpur\s*\(Planned|Shindkheda\s*\(Planned/i },
  { id: 'dhule_only_claim', regex: /only\s+Dhule\s+District\s+carries\s+active\s+verified|केवळ\s+धुळे\s+जिल्ह्याची\s+सेवा\s+प्रमाणित/i },
  { id: 'obsolete_brand', regex: /Shirsath\s*(?:&|and)\s*Advocates?|Shirsath\s*Advocates?\b|शिरसाठ\s*(?:&|अँड|आणि)\s*अ‍?ॅडव्होकेट्स?/i },
  { id: 'chamber_term', regex: /\bchambers?\b|चेंबर/i },
  { id: 'frame_placeholder', regex: /frame\s+placeholder/i },
  { id: 'obsolete_quick_contact', regex: /\bQuick\s*(?:Contact|Connect)\b|त्वरित\s+संपर्क/i },
  { id: 'obsolete_direct_connect', regex: /\bDirect\s+Connect\b/i },
  { id: 'repeated_pimpalner_coordination', regex: /coordinated\s+with\s+the\s+Pimpalner\s+office/i },
  { id: 'lowers_courts_typo', regex: /\blowers\s+courts\b/i },
  { id: 'office_24_7_claim', regex: /Office\s+available\s+24\/7|कार्यालय\s+२४\/७\s+सुरू/i },
];

const DISTRICT_LABELS = {
  dhule: { en: 'Dhule', mr: 'धुळे' },
  nashik: { en: 'Nashik', mr: 'नाशिक' },
  pune: { en: 'Pune', mr: 'पुणे' },
  nandurbar: { en: 'Nandurbar', mr: 'नंदुरबार' },
};

const DISTRICT_ADVOCATE = {
  dhule: { en: 'Adv. Chandan D. Shirsath', mr: 'अ‍ॅड. चंदन डी. शिरसाठ', slug: 'chandan-d-shirsath' },
  nandurbar: { en: 'Adv. Chandan D. Shirsath', mr: 'अ‍ॅड. चंदन डी. शिरसाठ', slug: 'chandan-d-shirsath' },
  nashik: { en: 'Adv. Himanshu Sonawane', mr: 'अ‍ॅड. हिमांशू सोनवणे', slug: 'himanshu-sonawane' },
  pune: { en: 'Adv. Yugandhara Gadage', mr: 'अ‍ॅड. युगंधरा गाडगे', slug: 'yugandhara-gadage' },
};

const RESPONSIVE_ROUTES = [
  '/',
  '/mr',
  '/about',
  '/mr/about',
  '/advocates',
  '/mr/advocates',
  '/advocates/chandan-d-shirsath',
  '/advocates/himanshu-sonawane',
  '/advocates/yugandhara-gadage',
  '/office',
  '/mr/office',
  '/areas',
  '/mr/areas',
  '/areas-served/dhule',
  '/areas-served/dhule/sakri',
  '/areas-served/nashik/nashik',
  '/mr/areas-served/nashik/nashik',
  '/areas-served/pune/pune',
  '/areas-served/nandurbar/nandurbar',
  '/practice/civil-law/pune',
  '/mr/practice/criminal-law/sakri',
];

async function waitForServer(url, timeoutMs = 45000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status === 404) return;
    } catch {
      // keep polling
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  throw new Error(`Timed out waiting for Next server at ${url}`);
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

function normalizePath(p) {
  if (!p) return '/';
  const cleaned = p.split('#')[0].split('?')[0] || '/';
  if (cleaned === '/') return '/';
  return cleaned.replace(/\/+$/, '') || '/';
}

function walkSourceFiles(dirPath, acc = []) {
  if (!fs.existsSync(dirPath)) return acc;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      walkSourceFiles(full, acc);
    } else if (/\.(ts|tsx|json)$/i.test(entry.name)) {
      acc.push(full);
    }
  }
  return acc;
}

async function main() {
  const matrix = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'content', 'approval-matrix.json'), 'utf8')
  );

  const locationApprovals = new Map(
    (matrix.locationCoverageApprovals || []).map((a) => [`${a.district}:${a.location}`, a])
  );
  const locationToDistrict = new Map();
  for (const dist of matrix.districts || []) {
    for (const locSlug of dist.talukas || []) {
      locationToDistrict.set(locSlug, dist.slug);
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
    const sitemapPaths = Array.from(sitemapXml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)).map((m) =>
      normalizePath(new URL(m[1].trim()).pathname)
    );

    if (sitemapPaths.length !== 694) {
      criticalFailures.push(`SITEMAP_COUNT_MISMATCH: expected 694, got ${sitemapPaths.length}`);
    }

    // 1. Source hygiene scan (production UI/content/emails)
    let sourceDummyHits = 0;
    let sourceObsoleteBrandHits = 0;
    for (const dir of ['app', 'components', 'content', 'emails']) {
      for (const file of walkSourceFiles(path.join(process.cwd(), dir))) {
        const text = fs.readFileSync(file, 'utf8');
        const rel = path.relative(process.cwd(), file).replace(/\\/g, '/');
        if (DUMMY_NAMES_REGEX.test(text)) {
          sourceDummyHits += 1;
          criticalFailures.push(`SOURCE_DUMMY_ADVOCATE_NAME (${rel})`);
        }
        if (/Shirsath\s*(?:&|and)\s*Advocates?|\bchambers?\b|चेंबर/i.test(text)) {
          sourceObsoleteBrandHits += 1;
          criticalFailures.push(`SOURCE_OBSOLETE_BRAND_OR_CHAMBER (${rel})`);
        }
      }
    }

    const browser = await chromium.launch({ headless: true });
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx.addInitScript((key) => {
      window.localStorage.setItem(key, 'accepted');
    }, ACK_STORAGE_KEY);
    const page = await ctx.newPage();

    const enTitles = new Map();
    const mrTitles = new Map();
    const enDescriptions = new Map();
    const mrDescriptions = new Map();
    const enH1s = new Map();
    const mrH1s = new Map();

    let obsoleteCopyViolations = 0;
    let dummyDomLeaks = 0;
    let mappingViolations = 0;
    let marathiParityFailures = 0;
    let brokenInternalLinks = 0;
    const linkStatusCache = new Map();

    // 2. Audit ALL 152 sitemap URLs
    for (const urlPath of sitemapPaths) {
      const isMr = urlPath === '/mr' || urlPath.startsWith('/mr/');
      const res = await page.goto(`${BASE_URL}${urlPath}`, { waitUntil: 'domcontentloaded' });
      if ((res?.status() ?? 0) !== 200) {
        criticalFailures.push(`SITEMAP_URL_HTTP_${res?.status() ?? 0}: ${urlPath}`);
        continue;
      }

      const snap = await page.evaluate(() => ({
        lang: document.documentElement.getAttribute('lang') || '',
        title: document.title.trim(),
        description:
          document.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() || '',
        robots:
          document.querySelector('meta[name="robots"]')?.getAttribute('content')?.trim() || '',
        h1: (document.querySelector('h1')?.textContent || '').trim(),
        breadcrumbText: (document.querySelector('main nav[aria-label]')?.textContent || '').trim(),
        mainText: (document.querySelector('main')?.innerText || '').trim(),
        bodyText: (document.body?.innerText || '').trim(),
        jsonLdRaw: Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map(
          (s) => s.textContent || ''
        ),
        internalLinks: Array.from(document.querySelectorAll('a[href^="/"]')).map(
          (a) => a.getAttribute('href') || ''
        ),
      }));

      if (/\bnoindex\b/i.test(snap.robots)) {
        criticalFailures.push(`SITEMAP_URL_HAS_NOINDEX: ${urlPath}`);
      }

      // Language parity check
      if (isMr) {
        if (snap.lang !== 'mr-IN' || !/[\u0900-\u097F]/.test(snap.mainText)) {
          marathiParityFailures += 1;
          criticalFailures.push(`MARATHI_PARITY_MISSING: ${urlPath}`);
        }
      } else if (snap.lang !== 'en-IN') {
        criticalFailures.push(`ENGLISH_LANG_MISMATCH (${snap.lang}): ${urlPath}`);
      }

      // Duplicate metadata checks within locale
      const tMap = isMr ? mrTitles : enTitles;
      const dMap = isMr ? mrDescriptions : enDescriptions;
      const hMap = isMr ? mrH1s : enH1s;
      tMap.set(snap.title, [...(tMap.get(snap.title) || []), urlPath]);
      dMap.set(snap.description, [...(dMap.get(snap.description) || []), urlPath]);
      hMap.set(snap.h1, [...(hMap.get(snap.h1) || []), urlPath]);

      // Dummy advocate name leaks anywhere in DOM / schema / metadata
      const joinedLd = snap.jsonLdRaw.join(' ');
      if (
        DUMMY_NAMES_REGEX.test(snap.bodyText) ||
        DUMMY_NAMES_REGEX.test(snap.title) ||
        DUMMY_NAMES_REGEX.test(snap.description) ||
        DUMMY_NAMES_REGEX.test(joinedLd)
      ) {
        dummyDomLeaks += 1;
        criticalFailures.push(`DUMMY_ADVOCATE_LEAK_ON_PAGE: ${urlPath}`);
      }

      // Obsolete placeholder / dev scaffolding leaks
      for (const pat of OBSOLETE_PUBLIC_PATTERNS) {
        if (pat.regex.test(snap.bodyText) || pat.regex.test(snap.title) || pat.regex.test(snap.description)) {
          obsoleteCopyViolations += 1;
          criticalFailures.push(`OBSOLETE_PUBLIC_COPY (${pat.id}) on ${urlPath}`);
        }
      }

      // District hub and city/taluka advocate mapping checks across all 4 districts
      const distOrCityMatch = urlPath.match(
        /^\/(?:mr\/)?areas-served\/(dhule|nashik|pune|nandurbar)\/(?:([^/]+)\/)?$/
      );
      const svcLocMatch = urlPath.match(
        /^\/(?:mr\/)?practice\/(?:civil-law|criminal-law|family-law|property-law|legal-drafting|banking-finance)\/([^/]+)\/$/
      );
      if (distOrCityMatch) {
        const [, distSlug, locSlug] = distOrCityMatch;
        const expectedDistrictName = DISTRICT_LABELS[distSlug][isMr ? 'mr' : 'en'];
        const expectedAdv = DISTRICT_ADVOCATE[distSlug];
        const expectedAdvName = isMr ? expectedAdv.mr : expectedAdv.en;

        if (locSlug) {
          const approval = locationApprovals.get(`${distSlug}:${locSlug}`);
          if (!approval || !approval.approvedForIndexing) {
            mappingViolations += 1;
            criticalFailures.push(`UNAPPROVED_CITY_IN_SITEMAP: ${urlPath}`);
          }
        }
        if (
          !snap.breadcrumbText.includes(expectedDistrictName) ||
          !joinedLd.includes(expectedDistrictName) ||
          !snap.mainText.includes(expectedAdvName) ||
          !joinedLd.includes(expectedAdvName)
        ) {
          mappingViolations += 1;
          criticalFailures.push(`DISTRICT_OR_ADVOCATE_MISMATCH (${distSlug}): ${urlPath}`);
        }
      } else if (svcLocMatch) {
        const [, locSlug] = svcLocMatch;
        const distSlug = locationToDistrict.get(locSlug);
        const approval = distSlug ? locationApprovals.get(`${distSlug}:${locSlug}`) : null;
        if (!distSlug || !approval || !approval.approvedForIndexing) {
          mappingViolations += 1;
          criticalFailures.push(`UNAPPROVED_SERVICE_LOC_IN_SITEMAP: ${urlPath}`);
        } else {
          const expectedDistrictName = DISTRICT_LABELS[distSlug][isMr ? 'mr' : 'en'];
          const expectedAdv = DISTRICT_ADVOCATE[distSlug];
          const expectedAdvName = isMr ? expectedAdv.mr : expectedAdv.en;
          if (
            !joinedLd.includes(expectedDistrictName) ||
            !snap.mainText.includes(expectedAdvName) ||
            !joinedLd.includes(expectedAdvName)
          ) {
            mappingViolations += 1;
            criticalFailures.push(`SERVICE_LOC_ADVOCATE_MISMATCH (${distSlug}): ${urlPath}`);
          }
        }
      }

      // Verify all internal links
      for (const href of snap.internalLinks) {
        if (/^\/en(\/|$)/i.test(href)) {
          brokenInternalLinks += 1;
          criticalFailures.push(`EN_PREFIX_LINK_LEAK: ${urlPath} -> ${href}`);
          continue;
        }
        const target = normalizePath(href);
        if (!linkStatusCache.has(target)) {
          const r = await fetch(`${BASE_URL}${target}`, { redirect: 'manual' });
          linkStatusCache.set(target, r.status);
          if (r.status !== 200) {
            brokenInternalLinks += 1;
            criticalFailures.push(`BROKEN_INTERNAL_LINK (${r.status}): ${urlPath} -> ${target}`);
          }
        }
      }
    }

    for (const [label, map] of [
      ['EN_DUPLICATE_TITLE', enTitles],
      ['MR_DUPLICATE_TITLE', mrTitles],
      ['EN_DUPLICATE_DESC', enDescriptions],
      ['MR_DUPLICATE_DESC', mrDescriptions],
      ['EN_DUPLICATE_H1', enH1s],
      ['MR_DUPLICATE_H1', mrH1s],
    ]) {
      for (const [val, urls] of map.entries()) {
        if (urls.length > 1) {
          criticalFailures.push(`${label}: "${val}" -> ${urls.join(', ')}`);
        }
      }
    }

    // 3. Verify all 8 removed dummy advocate routes strictly return 404
    let removedDummyRoutes404 = 0;
    for (const slug of DUMMY_SLUGS) {
      for (const path404 of [`/advocates/${slug}/`, `/mr/advocates/${slug}/`]) {
        const res = await page.goto(`${BASE_URL}${path404}`, { waitUntil: 'domcontentloaded' });
        if (res?.status() === 404) {
          removedDummyRoutes404 += 1;
        } else {
          criticalFailures.push(`REMOVED_DUMMY_ROUTE_NOT_404 (${res?.status() ?? 0}): ${path404}`);
        }
      }
    }

    // 4. Responsive overflow checks across 320px, 375px, 414px mobile & 1280px desktop
    let responsiveOverflowCount = 0;
    for (const width of [320, 375, 414, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      for (const routePath of RESPONSIVE_ROUTES) {
        await page.goto(`${BASE_URL}${routePath}`, { waitUntil: 'domcontentloaded' });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        if (overflow) {
          responsiveOverflowCount += 1;
          criticalFailures.push(`HORIZONTAL_OVERFLOW_${width}PX: ${routePath}`);
        }
      }
    }

    await ctx.close();
    await browser.close();

    const report = {
      status: criticalFailures.length === 0 ? 'PASS' : 'FAIL',
      sitemapUrlsAudited: sitemapPaths.length,
      removedDummyRoutesVerified404: removedDummyRoutes404,
      sourceDummyHits,
      sourceObsoleteBrandHits,
      dummyDomLeaks,
      obsoleteCopyViolations,
      mappingViolations,
      marathiParityFailures,
      internalLinksVerified: linkStatusCache.size,
      brokenInternalLinks,
      responsiveOverflowCount,
      criticalFailures,
    };

    const json = JSON.stringify(report, null, 2);
    if (process.env.FINAL_AUDIT_OUT_JSON?.trim()) {
      fs.mkdirSync(path.dirname(process.env.FINAL_AUDIT_OUT_JSON), { recursive: true });
      fs.writeFileSync(process.env.FINAL_AUDIT_OUT_JSON, json, 'utf8');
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
