/**
 * Comprehensive Advocate, Location Mapping, Office Facts & Direct Connect Audit.
 *
 * Audits the built Next.js application across all 152 indexable routes (76 EN + 76 MR),
 * verifying:
 * - Zero placeholder or dummy advocate slots
 * - Strict geographic advocate mapping (Chandan -> Dhule + Nandurbar + Khandesh;
 *   Himanshu -> Nashik; Yugandhara -> Pune) in UI, internal links, and JSON-LD
 * - Complete 39 city/taluka pages (4 Dhule + 15 Nashik + 14 Pune + 6 Nandurbar)
 * - Complete 16 Practice x District pages (4 practices x 4 districts)
 * - Owner-verified office particulars (Pimpalner address, 7887512383, separate Availability 24/7 vs Office Hours)
 * - Contextual WhatsApp Direct Connect pre-filled neutral message without Email leakage
 * - 1-hop 308 legacy redirects and 404 isolation for removed dummy routes
 */
import { chromium } from '@playwright/test';
import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PORT = Number(process.env.MAPPING_AUDIT_PORT || 3113);
const EXTERNAL_URL = process.env.MAPPING_AUDIT_BASE_URL?.trim().replace(/\/+$/, '');
const BASE_URL = EXTERNAL_URL || `http://127.0.0.1:${PORT}`;
const ACK_STORAGE_KEY = 'shirsath_disclaimer_ack_v1';

const ADVOCATE_EXPECTATIONS = {
  dhule: {
    slug: 'chandan-d-shirsath',
    enName: 'Adv. Chandan D. Shirsath',
    mrName: 'अ‍ॅड. चंदन डी. शिरसाठ',
    profileIdSuffix: '/#principal-advocate',
  },
  nandurbar: {
    slug: 'chandan-d-shirsath',
    enName: 'Adv. Chandan D. Shirsath',
    mrName: 'अ‍ॅड. चंदन डी. शिरसाठ',
    profileIdSuffix: '/#principal-advocate',
  },
  nashik: {
    slug: 'himanshu-sonawane',
    enName: 'Adv. Himanshu Sonawane',
    mrName: 'अ‍ॅड. हिमांशू सोनवणे',
    profileIdSuffix: '/#advocate-himanshu-sonawane',
  },
  pune: {
    slug: 'yugandhara-gadage',
    enName: 'Adv. Yugandhara Gadage',
    mrName: 'अ‍ॅड. युगंधरा गाडगे',
    profileIdSuffix: '/#advocate-yugandhara-gadage',
  },
};

const DUMMY_SLUGS = ['john', 'sunny', 'shiva', 'modi'];

const REDIRECT_CASES = [
  { from: '/advocate/', target: '/advocates/chandan-d-shirsath/' },
  { from: '/mr/advocate/', target: '/mr/advocates/chandan-d-shirsath/' },
  { from: '/en/advocate/', target: '/advocates/chandan-d-shirsath/' },
  { from: '/advocates/chandan-shirsath/', target: '/advocates/chandan-d-shirsath/' },
  { from: '/mr/advocates/chandan-shirsath/', target: '/mr/advocates/chandan-d-shirsath/' },
  { from: '/areas-served/', target: '/areas/' },
  { from: '/mr/areas-served/', target: '/mr/areas/' },
  { from: '/areas-served/pune/pune-city/', target: '/areas-served/pune/pune/' },
  { from: '/mr/areas-served/pune/pune-city/', target: '/mr/areas-served/pune/pune/' },
  { from: '/practice/civil-law/pune-city/', target: '/practice/civil-law/pune/' },
  { from: '/mr/practice/criminal-law/pune-city/', target: '/mr/practice/criminal-law/pune/' },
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
      // keep polling
    }
    await wait(350);
  }
  throw new Error(`Timed out waiting for Next server at ${url}`);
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
    // ignore cleanup error
  }
}

function normalizePath(rawPath) {
  if (!rawPath) return '/';
  let p = rawPath.split('#')[0].split('?')[0] || '/';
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

  let server = null;
  if (!EXTERNAL_URL) {
    const isWin = process.platform === 'win32';
    server = spawn(
      isWin ? 'cmd.exe' : 'npx',
      isWin ? ['/c', 'npx', 'next', 'start', '-p', String(PORT)] : ['next', 'start', '-p', String(PORT)],
      { cwd: process.cwd(), stdio: 'pipe' }
    );
  }

  const failures = [];
  let mappedLocationUrlsChecked = 0;
  let mappedPracticeDistrictUrlsChecked = 0;
  let advocateProfilesChecked = 0;
  let directConnectChecksPassed = 0;
  let redirectsVerified = 0;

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
    const sitemapSet = new Set(sitemapPaths);

    if (sitemapPaths.length !== 694) {
      failures.push(`EXPECTED_694_SITEMAP_URLS_GOT_${sitemapPaths.length}`);
    }

    // 1. Verify legacy redirects + 404 isolation
    for (const red of REDIRECT_CASES) {
      const res = await fetch(`${BASE_URL}${red.from}`, { redirect: 'manual' });
      const loc = res.headers.get('location') || '';
      if (res.status !== 308 || !loc.endsWith(red.target)) {
        failures.push(`REDIRECT_FAIL: ${red.from} -> ${res.status} (${loc}), expected 308 -> ${red.target}`);
      } else {
        redirectsVerified += 1;
      }
    }

    for (const dummySlug of DUMMY_SLUGS) {
      for (const path404 of [`/advocates/${dummySlug}/`, `/mr/advocates/${dummySlug}/`]) {
        const res = await fetch(`${BASE_URL}${path404}`, { redirect: 'manual' });
        if (res.status !== 404 || sitemapSet.has(path404)) {
          failures.push(`DUMMY_ROUTE_LEAK: ${path404} -> ${res.status}`);
        }
      }
    }

    const browser = await chromium.launch({ headless: true });
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx.addInitScript((key) => {
      window.localStorage.setItem(key, 'accepted');
    }, ACK_STORAGE_KEY);
    const page = await ctx.newPage();

    // 2. Verify /advocates/ and /mr/advocates/ plus all 3 advocate profile pages
    for (const locale of ['en', 'mr']) {
      const dirPath = locale === 'mr' ? '/mr/advocates/' : '/advocates/';
      const res = await page.goto(`${BASE_URL}${dirPath}`, { waitUntil: 'domcontentloaded' });
      if ((res?.status() ?? 0) !== 200) {
        failures.push(`DIRECTORY_HTTP_${res?.status()}: ${dirPath}`);
        continue;
      }
      const mainText = await page.locator('main').innerText();
      if (/Position\s+[1-4]|पद\s+[१-४]|Placeholder/i.test(mainText)) {
        failures.push(`PLACEHOLDER_SLOT_IN_DIRECTORY: ${dirPath}`);
      }
      for (const expectedName of [
        locale === 'mr' ? 'अ‍ॅड. चंदन डी. शिरसाठ' : 'Adv. Chandan D. Shirsath',
        locale === 'mr' ? 'अ‍ॅड. हिमांशू सोनवणे' : 'Adv. Himanshu Sonawane',
        locale === 'mr' ? 'अ‍ॅड. युगंधरा गाडगे' : 'Adv. Yugandhara Gadage',
      ]) {
        if (!mainText.includes(expectedName)) {
          failures.push(`DIRECTORY_MISSING_ADVOCATE (${expectedName}): ${dirPath}`);
        }
      }
    }

    const advocateCoverageExpectations = [
      {
        slug: 'chandan-d-shirsath',
        enName: 'Adv. Chandan D. Shirsath',
        mrName: 'अ‍ॅड. चंदन डी. शिरसाठ',
        requiredDistricts: ['dhule', 'nandurbar'],
        requiredLocations: [
          '/areas-served/dhule/sakri/',
          '/areas-served/nandurbar/shahada/',
        ],
      },
      {
        slug: 'himanshu-sonawane',
        enName: 'Adv. Himanshu Sonawane',
        mrName: 'अ‍ॅड. हिमांशू सोनवणे',
        requiredDistricts: ['nashik'],
        requiredLocations: [
          '/areas-served/nashik/nashik/',
          '/areas-served/nashik/malegaon/',
        ],
      },
      {
        slug: 'yugandhara-gadage',
        enName: 'Adv. Yugandhara Gadage',
        mrName: 'अ‍ॅड. युगंधरा गाडगे',
        requiredDistricts: ['pune'],
        requiredLocations: [
          '/areas-served/pune/pune/',
          '/areas-served/pune/baramati/',
        ],
      },
    ];

    for (const adv of advocateCoverageExpectations) {
      for (const locale of ['en', 'mr']) {
        const routePath = locale === 'mr' ? `/mr/advocates/${adv.slug}/` : `/advocates/${adv.slug}/`;
        const res = await page.goto(`${BASE_URL}${routePath}`, { waitUntil: 'domcontentloaded' });
        if ((res?.status() ?? 0) !== 200) {
          failures.push(`PROFILE_HTTP_${res?.status()}: ${routePath}`);
          continue;
        }
        advocateProfilesChecked += 1;
        const prefix = locale === 'mr' ? '/mr' : '';
        const mainText = await page.locator('main').innerText();
        const links = await page.locator('main a[href]').evaluateAll((els) =>
          els.map((el) => el.getAttribute('href') || '')
        );
        const linkSet = new Set(links);

        const expectedName = locale === 'mr' ? adv.mrName : adv.enName;
        if (!mainText.includes(expectedName)) {
          failures.push(`PROFILE_NAME_MISSING (${expectedName}): ${routePath}`);
        }
        for (const dSlug of adv.requiredDistricts) {
          if (!linkSet.has(`${prefix}/areas-served/${dSlug}/`)) {
            failures.push(`PROFILE_MISSING_DISTRICT_LINK (${dSlug}): ${routePath}`);
          }
        }
        for (const lPath of adv.requiredLocations) {
          if (!linkSet.has(`${prefix}${lPath}`)) {
            failures.push(`PROFILE_MISSING_LOCATION_LINK (${lPath}): ${routePath}`);
          }
        }
      }
    }

    // 3. Verify EVERY District (4) + City/Taluka (39) page maps exclusively to its assigned advocate
    for (const dist of matrix.districts) {
      const mapping = ADVOCATE_EXPECTATIONS[dist.slug];
      if (!mapping) {
        failures.push(`UNEXPECTED_DISTRICT_SLUG: ${dist.slug}`);
        continue;
      }

      const routesForDistrict = [
        `/areas-served/${dist.slug}/`,
        `/mr/areas-served/${dist.slug}/`,
        ...dist.talukas.flatMap((t) => [
          `/areas-served/${dist.slug}/${t}/`,
          `/mr/areas-served/${dist.slug}/${t}/`,
        ]),
      ];

      const districtHubSet = new Set([
        `/areas-served/${dist.slug}/`,
        `/mr/areas-served/${dist.slug}/`,
      ]);

      for (const routePath of routesForDistrict) {
        const isMr = routePath.startsWith('/mr/');
        const expectedAdvName = isMr ? mapping.mrName : mapping.enName;
        const expectedAdvHref = `${isMr ? '/mr' : ''}/advocates/${mapping.slug}/`;
        const otherAdvIdSuffixes = Object.values(ADVOCATE_EXPECTATIONS)
          .map((a) => a.profileIdSuffix)
          .filter((idSuffix) => idSuffix !== mapping.profileIdSuffix);

        const res = await page.goto(`${BASE_URL}${routePath}`, { waitUntil: 'domcontentloaded' });
        if ((res?.status() ?? 0) !== 200) {
          failures.push(`LOCATION_HTTP_${res?.status()}: ${routePath}`);
          continue;
        }
        mappedLocationUrlsChecked += 1;

        const snap = await page.evaluate(() => ({
          robots: document.querySelector('meta[name="robots"]')?.getAttribute('content') || '',
          mainText: document.querySelector('main')?.innerText || '',
          advLinks: Array.from(document.querySelectorAll('main a[href*="/advocates/"]'))
            .map((a) => a.getAttribute('href') || '')
            .filter((href) => !/\/advocates\/?$/.test(href)),
          ldRaw: Array.from(document.querySelectorAll('script[type="application/ld+json"]'))
            .map((s) => s.textContent || '')
            .join(' '),
        }));

        if (/\bnoindex\b/i.test(snap.robots) || !sitemapSet.has(routePath)) {
          failures.push(`LOCATION_NOT_INDEXABLE_IN_SITEMAP: ${routePath}`);
        }
        if (!snap.mainText.includes(expectedAdvName)) {
          failures.push(`LOCATION_MISSING_MAPPED_ADVOCATE (${expectedAdvName}): ${routePath}`);
        }
        const uniqueAdvLinks = Array.from(new Set(snap.advLinks));
        if (districtHubSet.has(routePath)) {
          if (!uniqueAdvLinks.includes(expectedAdvHref)) {
            failures.push(`DISTRICT_MISSING_PRIMARY_ADVOCATE_LINK (${uniqueAdvLinks.join(', ')}): ${routePath}`);
          }
        } else if (
          !uniqueAdvLinks.includes(expectedAdvHref) ||
          uniqueAdvLinks.some((h) => !h.endsWith(`/${mapping.slug}/`))
        ) {
          failures.push(`LOCATION_ADVOCATE_LINK_MISMATCH (${uniqueAdvLinks.join(', ')}): ${routePath}`);
        }
        if (
          !snap.ldRaw.includes(mapping.profileIdSuffix) ||
          otherAdvIdSuffixes.some((other) => snap.ldRaw.includes(other))
        ) {
          failures.push(`LOCATION_SCHEMA_PROVIDER_MISMATCH (${mapping.profileIdSuffix}): ${routePath}`);
        }
      }
    }

    // 4. Verify all 16 Practice x District pages (EN + MR = 32 URLs)
    for (const pl of matrix.practiceLocationPages) {
      const mapping = ADVOCATE_EXPECTATIONS[pl.districtSlug];
      for (const locale of ['en', 'mr']) {
        const routePath = locale === 'mr' ? `/mr/${pl.slug}/` : `/${pl.slug}/`;
        const expectedAdvName = locale === 'mr' ? mapping.mrName : mapping.enName;
        const expectedAdvHref = `${locale === 'mr' ? '/mr' : ''}/advocates/${mapping.slug}/`;

        const res = await page.goto(`${BASE_URL}${routePath}`, { waitUntil: 'domcontentloaded' });
        if ((res?.status() ?? 0) !== 200) {
          failures.push(`PRACTICE_LOC_HTTP_${res?.status()}: ${routePath}`);
          continue;
        }
        mappedPracticeDistrictUrlsChecked += 1;

        const snap = await page.evaluate(() => ({
          robots: document.querySelector('meta[name="robots"]')?.getAttribute('content') || '',
          mainText: document.querySelector('main')?.innerText || '',
          advLinks: Array.from(document.querySelectorAll('main a[href*="/advocates/"]'))
            .map((a) => a.getAttribute('href') || '')
            .filter((href) => !/\/advocates\/?$/.test(href)),
          ldRaw: Array.from(document.querySelectorAll('script[type="application/ld+json"]'))
            .map((s) => s.textContent || '')
            .join(' '),
        }));

        if (/\bnoindex\b/i.test(snap.robots) || !sitemapSet.has(routePath)) {
          failures.push(`PRACTICE_LOC_NOT_INDEXABLE: ${routePath}`);
        }
        if (!snap.mainText.includes(expectedAdvName)) {
          failures.push(`PRACTICE_LOC_MISSING_ADVOCATE (${expectedAdvName}): ${routePath}`);
        }
        const uniqueAdvLinks = Array.from(new Set(snap.advLinks));
        if (!uniqueAdvLinks.includes(expectedAdvHref) || uniqueAdvLinks.some((h) => !h.endsWith(`/${mapping.slug}/`))) {
          failures.push(`PRACTICE_LOC_LINK_MISMATCH (${uniqueAdvLinks.join(', ')}): ${routePath}`);
        }
        if (!snap.ldRaw.includes(mapping.profileIdSuffix)) {
          failures.push(`PRACTICE_LOC_SCHEMA_MISMATCH (${mapping.profileIdSuffix}): ${routePath}`);
        }
      }
    }

    // 5. Verify Owner Office Facts & Contextual Header Contact (Phone + WhatsApp) behavior
    await page.goto(`${BASE_URL}/office/`, { waitUntil: 'domcontentloaded' });
    const officeEnText = await page.locator('main').innerText();
    if (
      !officeEnText.includes('Pimpalner, Tal. Sakri, Dist. Dhule 424306') ||
      !officeEnText.includes('+91 7887512383') ||
      !officeEnText.includes('English, Hindi and Marathi') ||
      !/Office Hours/i.test(officeEnText) ||
      !/08:00 AM\s*[–-]\s*7:00 PM,\s*All days/i.test(officeEnText) ||
      /Office available 24\/7/i.test(officeEnText)
    ) {
      failures.push('OFFICE_EN_FACTS_OR_HOURS_FAIL');
    }

    await page.goto(`${BASE_URL}/mr/office/`, { waitUntil: 'domcontentloaded' });
    const officeMrText = await page.locator('main').innerText();
    if (
      !officeMrText.includes('पिंपळनेर, ता. साक्री, जि. धुळे ४२४३०६') ||
      !officeMrText.includes('+91 7887512383')
    ) {
      failures.push('OFFICE_MR_FACTS_FAIL');
    }

    const dcChecks = [
      { route: '/', expectedPlace: 'enquire regarding a legal matter', isMr: false },
      { route: '/areas/', expectedPlace: 'enquire regarding a legal matter', isMr: false },
      { route: '/areas-served/pune/pune/', expectedPlace: 'Pune', isMr: false },
      { route: '/areas-served/nashik/malegaon/', expectedPlace: 'Malegaon', isMr: false },
      { route: '/mr/areas-served/pune/pune/', expectedPlace: 'पुणे', isMr: true },
      { route: '/practice/criminal-law/pune/', expectedPlace: 'Criminal Law in Pune', isMr: false },
      { route: '/mr/practice/family-law/nashik/', expectedPlace: 'नाशिक', isMr: true },
    ];
    for (const check of dcChecks) {
      await page.goto(`${BASE_URL}${check.route}`, { waitUntil: 'domcontentloaded' });
      const dcCount = await page.locator('[data-direct-connect], header [data-header-contact], header a[href^="tel:"], header a[href*="wa.me"]').count();
      if (dcCount !== 0) {
        failures.push(`HEADER_CONTACT_OR_DIRECT_CONNECT_PRESENT_${dcCount}: ${check.route}`);
        continue;
      }
      const groupEl = page.locator('[data-floating-controls="true"]');
      const callEl = page.locator('a[data-floating-call="true"]');
      const waEl = page.locator('a[data-floating-whatsapp="true"]');
      const callHref = await callEl.getAttribute('href');
      const waHref = await waEl.getAttribute('href');
      const groupPos = await groupEl.evaluate((el) => getComputedStyle(el).position);
      const emailCount = await page.locator('header a[href^="mailto:"]').count();
      if (groupPos !== 'fixed') {
        failures.push(`FLOATING_GROUP_NOT_FIXED (${groupPos}): ${check.route}`);
      } else if (callHref !== 'tel:+917887512383') {
        failures.push(`FLOATING_CALL_HREF_FAIL (${callHref}): ${check.route}`);
      } else if (!waHref || !waHref.startsWith('https://wa.me/917887512383?text=')) {
        failures.push(`FLOATING_WA_HREF_FAIL (${waHref}): ${check.route}`);
      } else {
        const decodedText = new URL(waHref).searchParams.get('text') || '';
        if (!decodedText.includes(check.expectedPlace)) {
          failures.push(`FLOATING_WA_PREFILL_MISSING_PLACE (${check.expectedPlace} in "${decodedText}"): ${check.route}`);
        } else if (emailCount !== 0) {
          failures.push(`HEADER_UNCONFIGURED_EMAIL_SHOWN: ${check.route}`);
        } else {
          directConnectChecksPassed += 1;
        }
      }
    }

    await ctx.close();
    await browser.close();

    const report = {
      status: failures.length === 0 ? 'PASS' : 'FAIL',
      sitemapUrls: sitemapPaths.length,
      redirectsVerified,
      advocateProfilesChecked,
      mappedLocationUrlsChecked,
      mappedPracticeDistrictUrlsChecked,
      directConnectChecksPassed,
      failures,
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
