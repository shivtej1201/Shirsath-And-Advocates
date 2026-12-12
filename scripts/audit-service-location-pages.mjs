import fs from 'node:fs';
import path from 'node:path';
import { execSync, spawn } from 'node:child_process';
import { chromium } from '@playwright/test';

const PORT = Number(process.env.SERVICE_LOCATION_AUDIT_PORT || 3115);
const EXTERNAL_URL = process.env.SERVICE_LOCATION_AUDIT_BASE_URL?.trim();
const BASE_URL = EXTERNAL_URL || `http://127.0.0.1:${PORT}`;
const ACK_STORAGE_KEY = 'shirsath_disclaimer_ack_v1';

const PRACTICE_SLUGS = [
  'civil-law',
  'criminal-law',
  'family-law',
  'property-law',
  'legal-drafting',
  'banking-finance',
];

const SERVICE_NAMES = {
  'civil-law': { en: 'Civil Law', mr: 'दिवाणी कायदा' },
  'criminal-law': { en: 'Criminal Law', mr: 'फौजदारी कायदा' },
  'family-law': { en: 'Family Law', mr: 'कौटुंबिक कायदा' },
  'property-law': { en: 'Property Law', mr: 'मालमत्ता कायदा' },
  'legal-drafting': { en: 'Legal Drafting', mr: 'कायदेशीर मसुदा लेखन' },
  'banking-finance': { en: 'Banking & Finance', mr: 'बँकिंग व वित्त कायदा' },
};

const ADVOCATE_BY_DISTRICT = {
  dhule: {
    slug: 'chandan-d-shirsath',
    profileIdSuffix: '#principal-advocate',
    en: 'Adv. Chandan D. Shirsath',
    mr: 'अ‍ॅड. चंदन डी. शिरसाठ',
    forbiddenEn: /Himanshu\s+Sonawane|Yugandhara\s+Gadage/i,
    forbiddenMr: /हिमांशू\s+सोनवणे|युगंधरा\s+गाडगे/i,
  },
  nandurbar: {
    slug: 'chandan-d-shirsath',
    profileIdSuffix: '#principal-advocate',
    en: 'Adv. Chandan D. Shirsath',
    mr: 'अ‍ॅड. चंदन डी. शिरसाठ',
    forbiddenEn: /Himanshu\s+Sonawane|Yugandhara\s+Gadage/i,
    forbiddenMr: /हिमांशू\s+सोनवणे|युगंधरा\s+गाडगे/i,
  },
  nashik: {
    slug: 'himanshu-sonawane',
    profileIdSuffix: '#advocate-himanshu-sonawane',
    en: 'Adv. Himanshu Sonawane',
    mr: 'अ‍ॅड. हिमांशू सोनवणे',
    forbiddenEn: /Chandan\s+D\.\s+Shirsath|Yugandhara\s+Gadage/i,
    forbiddenMr: /चंदन\s+डी\.\s+शिरसाठ|युगंधरा\s+गाडगे/i,
  },
  pune: {
    slug: 'yugandhara-gadage',
    profileIdSuffix: '#advocate-yugandhara-gadage',
    en: 'Adv. Yugandhara Gadage',
    mr: 'अ‍ॅड. युगंधरा गाडगे',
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
    // ignore cleanup errors
  }
}

function normalizePath(p) {
  if (!p) return '/';
  const cleaned = p.split('#')[0].split('?')[0] || '/';
  if (cleaned === '/') return '/';
  return cleaned.replace(/\/+$/, '') || '/';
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

function jaccardSimilarity(a, b) {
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

  const expectedRoutes = [];
  const locationDistrictMap = new Map();
  for (const dist of matrix.districts || []) {
    for (const locSlug of dist.talukas || []) {
      locationDistrictMap.set(locSlug, dist.slug);
      for (const serviceSlug of PRACTICE_SLUGS) {
        expectedRoutes.push({
          locale: 'en',
          serviceSlug,
          locationSlug: locSlug,
          districtSlug: dist.slug,
          path: `/practice/${serviceSlug}/${locSlug}`,
          peerPath: `/mr/practice/${serviceSlug}/${locSlug}`,
        });
        expectedRoutes.push({
          locale: 'mr',
          serviceSlug,
          locationSlug: locSlug,
          districtSlug: dist.slug,
          path: `/mr/practice/${serviceSlug}/${locSlug}`,
          peerPath: `/practice/${serviceSlug}/${locSlug}`,
        });
      }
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
    const configuredOrigin = sitemapLocs[0] ? new URL(sitemapLocs[0]).origin : 'https://shirsathassociates.in';
    const sitemapPathSet = new Set(sitemapLocs.map((u) => normalizePath(new URL(u).pathname)));

    if (sitemapLocs.length !== 742) {
      criticalFailures.push(`SITEMAP_TOTAL_EXPECTED_742_GOT_${sitemapLocs.length}`);
    }

    for (const item of expectedRoutes) {
      if (!sitemapPathSet.has(item.path)) {
        criticalFailures.push(`MISSING_FROM_SITEMAP: ${item.path}`);
      }
    }

    const browser = await chromium.launch({ headless: true });
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx.addInitScript((key) => {
      window.localStorage.setItem(key, 'accepted');
    }, ACK_STORAGE_KEY);

    const enTitles = new Set();
    const mrTitles = new Set();
    const enDescriptions = new Set();
    const mrDescriptions = new Set();
    const enH1s = new Set();
    const mrH1s = new Set();
    const collectedInternalLinks = new Set();

    let enVerified = 0;
    let mrVerified = 0;
    let advocateLeakCount = 0;
    let missingSectionsCount = 0;
    let parentPracticeLinksVerified = 0;
    let parentLocationLinksVerified = 0;
    const coverageByDistrict = { dhule: 0, nandurbar: 0, nashik: 0, pune: 0 };
    const coverageByService = {};
    const coverageByAdvocate = { chandan: 0, himanshu: 0, yugandhara: 0 };
    const enFingerprints = [];
    const mrFingerprints = [];

    // 4-worker parallel pool across all 468 Service x Location pages
    const WORKER_COUNT = 4;
    let nextIdx = 0;
    const workers = Array.from({ length: WORKER_COUNT }, async () => {
      const workerPage = await ctx.newPage();
      while (nextIdx < expectedRoutes.length) {
        const current = expectedRoutes[nextIdx];
        nextIdx += 1;
        if (!current) continue;

        const isMr = current.locale === 'mr';
        const adv = ADVOCATE_BY_DISTRICT[current.districtSlug];
        const expectedAdvName = isMr ? adv.mr : adv.en;
        const expectedAdvHref = `${isMr ? '/mr' : ''}/advocates/${adv.slug}`;
        const expectedServiceName = SERVICE_NAMES[current.serviceSlug][current.locale];

        const res = await workerPage.goto(`${BASE_URL}${current.path}`, {
          waitUntil: 'domcontentloaded',
        });
        const status = res?.status() ?? 0;
        if (status !== 200) {
          criticalFailures.push(`HTTP_${status}: ${current.path}`);
          continue;
        }

        const snap = await workerPage.evaluate(() => ({
          lang: document.documentElement.getAttribute('lang') || '',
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
          h1Count: document.querySelectorAll('h1').length,
          h1: (document.querySelector('h1')?.textContent || '').trim(),
          mainText: (document.querySelector('main')?.innerText || '').trim(),
          proseText: Array.from(document.querySelectorAll('main article p, main article li'))
            .map((el) => (el.textContent || '').trim())
            .join(' '),
          articleCount: document.querySelectorAll('main article').length,
          breadcrumbsCount: document.querySelectorAll('main nav ol li').length,
          advLinks: Array.from(document.querySelectorAll('main a[href*="/advocates/"]'))
            .map((a) => a.getAttribute('href') || '')
            .filter((href) => !/\/advocates\/?$/.test(href)),
          internalLinks: Array.from(document.querySelectorAll('main a[href^="/"]')).map(
            (a) => a.getAttribute('href') || ''
          ),
          mailtoLinks: Array.from(document.querySelectorAll('a[href^="mailto:"]')).map(
            (a) => a.getAttribute('href') || ''
          ),
          jsonLdRaw: Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map(
            (s) => s.textContent || ''
          ),
        }));

        if (snap.lang !== (isMr ? 'mr-IN' : 'en-IN')) {
          criticalFailures.push(`LANG_MISMATCH (${snap.lang}): ${current.path}`);
        }
        if (/\bnoindex\b/i.test(snap.robots) || !/\bindex\b/i.test(snap.robots)) {
          criticalFailures.push(`ROBOTS_NOT_INDEXABLE (${snap.robots}): ${current.path}`);
        }
        if (snap.canonical !== `${configuredOrigin}${current.path}`) {
          criticalFailures.push(`CANONICAL_MISMATCH (${snap.canonical}): ${current.path}`);
        }

        const altMap = Object.fromEntries(snap.alternates.map((a) => [a.hreflang, a.href]));
        const expectedEnUrl = `${configuredOrigin}${isMr ? current.peerPath : current.path}`;
        const expectedMrUrl = `${configuredOrigin}${isMr ? current.path : current.peerPath}`;
        if (
          altMap['en-IN'] !== expectedEnUrl ||
          altMap['mr-IN'] !== expectedMrUrl ||
          altMap['x-default'] !== expectedEnUrl
        ) {
          criticalFailures.push(`HREFLANG_MISMATCH: ${current.path}`);
        }

        if (snap.h1Count !== 1 || !snap.h1 || !snap.title || !snap.description) {
          criticalFailures.push(`META_OR_H1_MISSING: ${current.path}`);
        }
        if (!snap.title.includes(expectedServiceName) || !snap.mainText.includes(expectedServiceName)) {
          criticalFailures.push(`SERVICE_NAME_MISSING (${expectedServiceName}): ${current.path}`);
        }
        if (isMr && !/[\u0900-\u097F]/.test(snap.mainText)) {
          criticalFailures.push(`MARATHI_CONTENT_MISSING: ${current.path}`);
        }
        if (!isMr && PROHIBITED_CLAIMS_REGEX.test(`${snap.title} ${snap.description} ${snap.mainText}`)) {
          criticalFailures.push(`PROHIBITED_CLAIM: ${current.path}`);
        }
        if (DUMMY_NAMES_REGEX.test(`${snap.title} ${snap.mainText}`)) {
          advocateLeakCount += 1;
          criticalFailures.push(`DUMMY_NAME_LEAK: ${current.path}`);
        }

        const joinedLd = snap.jsonLdRaw.join(' ');
        const forbiddenRegex = isMr ? adv.forbiddenMr : adv.forbiddenEn;
        if (
          !snap.mainText.includes(expectedAdvName) ||
          forbiddenRegex.test(snap.mainText) ||
          forbiddenRegex.test(joinedLd)
        ) {
          advocateLeakCount += 1;
          criticalFailures.push(`ADVOCATE_OWNERSHIP_VIOLATION: ${current.path}`);
        }
        const uniqueAdvLinks = Array.from(new Set(snap.advLinks));
        if (uniqueAdvLinks.length !== 1 || uniqueAdvLinks[0] !== expectedAdvHref) {
          criticalFailures.push(`ADVOCATE_LINK_MISMATCH (${uniqueAdvLinks.join(',')}): ${current.path}`);
        }
        if (
          !joinedLd.includes('"Service"') ||
          !joinedLd.includes('"LegalService"') ||
          !joinedLd.includes('"FAQPage"') ||
          !joinedLd.includes('"BreadcrumbList"') ||
          !joinedLd.includes(adv.profileIdSuffix)
        ) {
          criticalFailures.push(`JSONLD_GRAPH_INCOMPLETE: ${current.path}`);
        }
        if (snap.breadcrumbsCount !== 4) {
          criticalFailures.push(`BREADCRUMB_COUNT_${snap.breadcrumbsCount}: ${current.path}`);
        }
        if (snap.articleCount < 7) {
          missingSectionsCount += 1;
          criticalFailures.push(`MISSING_REQUIRED_SECTIONS (${snap.articleCount}): ${current.path}`);
        }

        const expectedParentPractice = `${isMr ? '/mr' : ''}/practice/${current.serviceSlug}`;
        const expectedParentLocation = `${isMr ? '/mr' : ''}/areas-served/${current.districtSlug}/${current.locationSlug}`;
        const linkSet = new Set(snap.internalLinks.map((h) => normalizePath(h)));
        if (linkSet.has(expectedParentPractice)) parentPracticeLinksVerified += 1;
        else criticalFailures.push(`MISSING_PARENT_PRACTICE_LINK: ${current.path}`);
        if (linkSet.has(expectedParentLocation)) parentLocationLinksVerified += 1;
        else criticalFailures.push(`MISSING_PARENT_LOCATION_LINK: ${current.path}`);

        const proseInfo = buildShingles(snap.proseText, 4);
        const fullInfo = buildShingles(snap.mainText, 4);
        (isMr ? mrFingerprints : enFingerprints).push({
          path: current.path,
          proseWords: proseInfo.wordCount,
          proseShingles: proseInfo.shingles,
          fullWords: fullInfo.wordCount,
          fullShingles: fullInfo.shingles,
        });

        coverageByDistrict[current.districtSlug] =
          (coverageByDistrict[current.districtSlug] || 0) + 1;
        coverageByService[current.serviceSlug] =
          (coverageByService[current.serviceSlug] || 0) + 1;
        if (current.districtSlug === 'nashik') coverageByAdvocate.himanshu += 1;
        else if (current.districtSlug === 'pune') coverageByAdvocate.yugandhara += 1;
        else coverageByAdvocate.chandan += 1;
        if (snap.mailtoLinks.some((href) => href !== 'mailto:shirsathassociates@gmail.com')) {
          criticalFailures.push(`UNVERIFIED_MAILTO_LEAK: ${current.path}`);
        }

        (isMr ? mrTitles : enTitles).add(snap.title);
        (isMr ? mrDescriptions : enDescriptions).add(snap.description);
        (isMr ? mrH1s : enH1s).add(snap.h1);

        for (const href of snap.internalLinks) {
          if (/^\/en(\/|$)/i.test(href)) {
            criticalFailures.push(`EN_PREFIX_LINK_LEAK: ${current.path} -> ${href}`);
          } else {
            collectedInternalLinks.add(normalizePath(href));
          }
        }

        if (isMr) mrVerified += 1;
        else enVerified += 1;
      }
      await workerPage.close();
    });

    await Promise.all(workers);

    if (enTitles.size !== 234 || mrTitles.size !== 234) {
      criticalFailures.push(`DUPLICATE_TITLES_DETECTED (en=${enTitles.size}, mr=${mrTitles.size})`);
    }
    if (enDescriptions.size !== 234 || mrDescriptions.size !== 234) {
      criticalFailures.push(`DUPLICATE_DESCRIPTIONS_DETECTED (en=${enDescriptions.size}, mr=${mrDescriptions.size})`);
    }
    if (enH1s.size !== 234 || mrH1s.size !== 234) {
      criticalFailures.push(`DUPLICATE_H1S_DETECTED (en=${enH1s.size}, mr=${mrH1s.size})`);
    }

    // Intra-locale anti-doorway fingerprint & thin-content evaluation across all live pages
    const govThresholds = matrix.serviceLocationGovernance?.thresholds ?? {};
    const maxAllowedProse = govThresholds.maxProseSimilarity ?? 0.62;
    const maxAllowedFull = govThresholds.maxFullSimilarity ?? 0.65;
    let duplicateFingerprintCount = 0;
    let thinContentCount = 0;

    function measureLocaleFingerprints(list, minWords) {
      let maxProse = 0;
      let maxFull = 0;
      let minObservedWords = list.length > 0 ? Infinity : 0;
      for (let i = 0; i < list.length; i += 1) {
        if (list[i].proseWords < minObservedWords) minObservedWords = list[i].proseWords;
        if (list[i].proseWords < minWords) {
          thinContentCount += 1;
          criticalFailures.push(`THIN_CONTENT (${list[i].proseWords}w < ${minWords}w): ${list[i].path}`);
        }
        for (let j = i + 1; j < list.length; j += 1) {
          const pSim = jaccardSimilarity(list[i].proseShingles, list[j].proseShingles);
          const fSim = jaccardSimilarity(list[i].fullShingles, list[j].fullShingles);
          if (pSim > maxProse) maxProse = pSim;
          if (fSim > maxFull) maxFull = fSim;
          if (pSim > maxAllowedProse || fSim > maxAllowedFull) {
            duplicateFingerprintCount += 1;
            criticalFailures.push(
              `HIGH_SIMILARITY (prose=${pSim.toFixed(3)}, full=${fSim.toFixed(3)}): ${list[i].path} vs ${list[j].path}`
            );
          }
        }
      }
      return {
        maxProse: Number(maxProse.toFixed(4)),
        maxFull: Number(maxFull.toFixed(4)),
        minObservedWords,
      };
    }

    const enSimStats = measureLocaleFingerprints(enFingerprints, govThresholds.minEnWords ?? 220);
    const mrSimStats = measureLocaleFingerprints(mrFingerprints, govThresholds.minMrWords ?? 180);

    // Check internal links from main across all 468 pages resolve HTTP 200
    let brokenLinksCount = 0;
    for (const target of collectedInternalLinks) {
      const r = await fetch(`${BASE_URL}${target}`, { redirect: 'manual' });
      if (r.status !== 200) {
        brokenLinksCount += 1;
        criticalFailures.push(`BROKEN_INTERNAL_LINK (${r.status}): ${target}`);
      }
    }

    // Bidirectional discovery & orphan check:
    // Every /practice/<service>/ page links all 39 locations; every representative /areas-served/<d>/<l>/ links all 6 services; every advocate links their covered matrix pages.
    const page = await ctx.newPage();
    const discoveredServiceLocations = new Set();

    for (const locale of ['en', 'mr']) {
      const prefix = locale === 'mr' ? '/mr' : '';
      for (const serviceSlug of PRACTICE_SLUGS) {
        await page.goto(`${BASE_URL}${prefix}/practice/${serviceSlug}`, {
          waitUntil: 'domcontentloaded',
        });
        const links = await page
          .locator(`main a[href^="${prefix}/practice/${serviceSlug}/"]`)
          .evaluateAll((els) => els.map((el) => el.getAttribute('href') || ''));
        for (const href of links) {
          discoveredServiceLocations.add(normalizePath(href));
        }
      }

      for (const advSlug of ['chandan-d-shirsath', 'himanshu-sonawane', 'yugandhara-gadage']) {
        await page.goto(`${BASE_URL}${prefix}/advocates/${advSlug}`, {
          waitUntil: 'domcontentloaded',
        });
        const advMatrixLinks = await page
          .locator(`main a[href*="/practice/"]`)
          .evaluateAll((els) =>
            els
              .map((el) => el.getAttribute('href') || '')
              .filter((h) => /^\/(?:mr\/)?practice\/[^/]+\/[^/]+$/.test(h))
          );
        if (advMatrixLinks.length === 0) {
          criticalFailures.push(`ADVOCATE_MISSING_SERVICE_LOCATION_LINKS: ${prefix}/advocates/${advSlug}`);
        }
      }
    }

    let orphanCount = 0;
    for (const expected of expectedRoutes) {
      if (!discoveredServiceLocations.has(expected.path)) {
        orphanCount += 1;
        criticalFailures.push(`ORPHAN_SERVICE_LOCATION_PAGE: ${expected.path}`);
      }
    }

    // Redirects (pune-city -> pune) & 404 boundaries
    for (const red of [
      { from: '/practice/civil-law/pune-city/', to: '/practice/civil-law/pune' },
      { from: '/mr/practice/criminal-law/pune-city/', to: '/mr/practice/criminal-law/pune' },
    ]) {
      const r = await fetch(`${BASE_URL}${red.from}`, { redirect: 'manual' });
      const loc = r.headers.get('location') || '';
      if (r.status !== 308 || !loc.endsWith(red.to)) {
        criticalFailures.push(`PUNE_CITY_REDIRECT_FAIL: ${red.from} -> ${r.status} (${loc})`);
      }
    }

    const badRes = await page.goto(`${BASE_URL}/practice/civil-law/nonexistent-city`, {
      waitUntil: 'domcontentloaded',
    });
    if ((badRes?.status() ?? 0) !== 404) {
      criticalFailures.push(`INVALID_MATRIX_ROUTE_NOT_404 (${badRes?.status() ?? 0})`);
    }

    // Contextual Floating WhatsApp link across representative district + language pairs
    let directConnectPassed = 0;
    for (const dc of [
      { route: '/practice/criminal-law/pune', expected: ['Criminal Law', 'Pune'] },
      { route: '/practice/civil-law/nashik', expected: ['Civil Law', 'Nashik'] },
      { route: '/practice/family-law/sakri', expected: ['Family Law', 'Sakri'] },
      { route: '/practice/property-law/shahada', expected: ['Property Law', 'Shahada'] },
      { route: '/mr/practice/criminal-law/pune', expected: ['फौजदारी कायदा', 'पुणे'] },
      { route: '/mr/practice/legal-drafting/nashik', expected: ['नाशिक'] },
    ]) {
      await page.goto(`${BASE_URL}${dc.route}`, { waitUntil: 'domcontentloaded' });
      const dcRemaining = await page
        .locator('[data-direct-connect], header [data-header-contact], header a[href^="tel:"], header a[href*="wa.me"]')
        .count();
      const waHref = await page
        .locator('a[data-floating-whatsapp="true"]')
        .getAttribute('href');
      const decoded = waHref ? new URL(waHref).searchParams.get('text') || '' : '';
      const ok =
        dcRemaining === 0 &&
        Boolean(waHref?.startsWith('https://wa.me/917887512383?text=')) &&
        dc.expected.every((token) => decoded.includes(token));
      if (!ok) {
        criticalFailures.push(`FLOATING_WA_PREFILL_FAIL (${decoded}): ${dc.route}`);
      } else {
        directConnectPassed += 1;
      }
    }

    // Responsive check (320px, 375px, 1280px)
    let responsiveOverflowCount = 0;
    for (const width of [320, 375, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      for (const route of ['/practice/civil-law/pune', '/mr/practice/criminal-law/sakri']) {
        await page.goto(`${BASE_URL}${route}`, { waitUntil: 'domcontentloaded' });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        if (overflow) {
          responsiveOverflowCount += 1;
          criticalFailures.push(`HORIZONTAL_OVERFLOW_${width}PX: ${route}`);
        }
      }
    }

    await page.close();
    await ctx.close();
    await browser.close();

    const theoreticalCombinations = PRACTICE_SLUGS.length * locationDistrictMap.size * 2;
    const totalServiceLocationPages = enVerified + mrVerified;
    const report = {
      status: criticalFailures.length === 0 ? 'PASS' : 'FAIL',
      totalServices: PRACTICE_SLUGS.length,
      totalLocations: locationDistrictMap.size,
      theoreticalPairs: PRACTICE_SLUGS.length * locationDistrictMap.size,
      theoreticalCombinations,
      applicableCombinations: expectedRoutes.length,
      generatedCount: expectedRoutes.length,
      publishedCount: totalServiceLocationPages,
      verifiedCount: totalServiceLocationPages,
      indexableCount: totalServiceLocationPages,
      withheldCount: theoreticalCombinations - totalServiceLocationPages,
      enPagesVerified: enVerified,
      mrPagesVerified: mrVerified,
      totalServiceLocationPages,
      totalSitemapUrls: sitemapLocs.length,
      coverageByDistrict,
      coverageByService,
      coverageByAdvocate,
      uniqueTitlesEn: enTitles.size,
      uniqueTitlesMr: mrTitles.size,
      uniqueDescriptionsEn: enDescriptions.size,
      uniqueDescriptionsMr: mrDescriptions.size,
      uniqueH1sEn: enH1s.size,
      uniqueH1sMr: mrH1s.size,
      minWordCountEn: enSimStats.minObservedWords,
      minWordCountMr: mrSimStats.minObservedWords,
      maxProseSimilarityEn: enSimStats.maxProse,
      maxProseSimilarityMr: mrSimStats.maxProse,
      maxFullSimilarityEn: enSimStats.maxFull,
      maxFullSimilarityMr: mrSimStats.maxFull,
      duplicateFingerprintCount,
      thinContentCount,
      missingSectionsCount,
      parentPracticeLinksVerified,
      parentLocationLinksVerified,
      orphanCount,
      advocateLeakCount,
      internalLinksVerified: collectedInternalLinks.size,
      brokenLinksCount,
      directConnectPassed,
      responsiveOverflowCount,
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
