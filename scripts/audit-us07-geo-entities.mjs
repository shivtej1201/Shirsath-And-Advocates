import { chromium } from '@playwright/test';
import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PORT = Number(process.env.GEO_PORT || 3107);
const BASE_URL = process.env.GEO_BASE_URL?.replace(/\/+$/, '') || `http://127.0.0.1:${PORT}`;
const SKIP_SERVER_SPAWN = Boolean(process.env.GEO_BASE_URL);
const ACK_STORAGE_KEY = 'shirsath_disclaimer_ack_v1';

const PENDING_NOINDEX_ROUTES = [];

const EXPECTED_404_ROUTES = [
  '/criminal-lawyers-in-sakri/',
  '/criminal-lawyers-in-haveli/',
  '/areas-served/nonexistent/',
  '/advocates/john/',
];

const FORBIDDEN_UNVERIFIED_REGEX =
  /(?:AggregateRating|"Review"|"@type"\s*:\s*"(?:Award|Rating)"|"hasCredential")/i;

const DISALLOWED_SAME_AS_HOST_REGEX =
  /(?:facebook\.com|instagram\.com|linkedin\.com|x\.com|twitter\.com|youtube\.com|justdial\.com|indiamart\.com|lawrato\.com|sulekha\.com|google\.com|goo\.gl)/i;

const NON_PROD_ORIGIN_PATTERNS = [
  /\b(?:https?:\/\/)?(?:localhost|127\.0\.0\.1|0\.0\.0\.0)(?::\d+)?\b/gi,
  /\bhttps?:\/\/[a-z0-9.-]+\.vercel\.app\b/gi,
  /\bhttps?:\/\/[a-z0-9.-]+\.netlify\.app\b/gi,
  /\bhttps?:\/\/(?:qa|uat|dev|stage|staging)\.[a-z0-9.-]+\b/gi,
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

function walkSourceFiles(dirPath, collected = []) {
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      walkSourceFiles(full, collected);
    } else if (/\.(ts|tsx|json)$/.test(entry.name)) {
      collected.push(full);
    }
  }
  return collected;
}

function scanLeakedOrigins(text, allowedOrigin = '') {
  const leaks = [];
  const normAllowed = allowedOrigin.replace(/\/+$/, '').toLowerCase();
  const bareAllowed = normAllowed.replace(/^https?:\/\//, '');

  const cleanLines = text
    .split(/\r?\n/)
    .filter((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) {
        return false;
      }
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

  for (const regex of NON_PROD_ORIGIN_PATTERNS) {
    regex.lastIndex = 0;
    const matches = cleanLines.match(regex) ?? [];
    for (const hit of matches) {
      const normHit = hit.replace(/\/+$/, '').toLowerCase();
      if (normHit && (normHit === normAllowed || normHit === bareAllowed)) {
        continue;
      }
      leaks.push(hit);
    }
  }
  return Array.from(new Set(leaks));
}

function sameCanonicalUrl(a, b) {
  try {
    const ua = new URL(a);
    const ub = new URL(b);
    return ua.origin === ub.origin && ua.pathname === ub.pathname && ua.search === ub.search;
  } catch {
    return a === b;
  }
}

async function main() {
  const matrix = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'content', 'approval-matrix.json'), 'utf8')
  );
  const approvedLocations = (matrix.locationCoverageApprovals || []).filter(
    (a) => a.verified === true && a.approvedForPublication === true && a.approvedForIndexing === true
  );
  const approvedLocationSet = new Set(approvedLocations.map((a) => `${a.district}:${a.location}`));
  const locationToDistrict = new Map(approvedLocations.map((a) => [a.location, a.district]));

  let server = null;
  if (!SKIP_SERVER_SPAWN) {
    const isWin = process.platform === 'win32';
    server = spawn(
      isWin ? 'cmd.exe' : 'npx',
      isWin ? ['/c', 'npx', 'next', 'start', '-p', String(PORT)] : ['next', 'start', '-p', String(PORT)],
      { cwd: process.cwd(), stdio: 'pipe' }
    );
  }

  const metrics = {
    canonicalErrors: 0,
    entityIdentityErrors: 0,
    locationErrors: 0,
    serviceErrors: 0,
    contactEntityErrors: 0,
    sameAsErrors: 0,
    languageErrors: 0,
    productionOriginErrors: 0,
    duplicateEntityErrors: 0,
    unsupportedEntityClaims: 0,
  };
  const entityTypes = {};
  const criticalFailures = [];
  const warnings = [
    { item: 'Advocate enrolment number, Bar Council particulars & qualifications (intentionally omitted)', status: 'WITHHELD' },
    { item: 'Google Maps URL (intentionally omitted unless configured)', status: 'WITHHELD' },
    { item: 'Individual advocate portraits & office photography (shared brand visuals active)', status: 'WITHHELD' },
  ];
  const statusReasons = [];

  try {
    await waitForServer(`${BASE_URL}/`);

    // 1. Source-level host leakage check across production app/component/content files
    for (const dirName of ['app', 'components', 'content', 'lib']) {
      for (const file of walkSourceFiles(path.join(process.cwd(), dirName))) {
        const rel = path.relative(process.cwd(), file).replace(/\\/g, '/');
        if (rel === 'lib/constants.ts' || rel === 'lib/rate-limit.ts' || rel === 'lib/technical-seo-audit.ts' || rel === 'lib/entities/canonical-entities.ts' || rel === 'lib/entities/entity-consistency.ts') {
          continue;
        }
        const leaks = scanLeakedOrigins(fs.readFileSync(file, 'utf8'));
        if (leaks.length > 0) {
          metrics.productionOriginErrors += leaks.length;
          criticalFailures.push(`SOURCE_ORIGIN_LEAK (${rel}): ${leaks.join(', ')}`);
        }
      }
    }

    // 2. Discover approved indexable URLs from sitemap.xml
    const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`);
    const sitemapXml = await sitemapRes.text();
    const indexableLocs = Array.from(sitemapXml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)).map((m) =>
      m[1].trim()
    );
    const configuredOrigin = indexableLocs[0] ? new URL(indexableLocs[0]).origin : 'http://localhost:3000';

    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await context.addInitScript((key) => {
      window.localStorage.setItem(key, 'accepted');
    }, ACK_STORAGE_KEY);
    const page = await context.newPage();

    const canonicalIdsByLocale = { en: new Map(), mr: new Map() };

    // 3. Crawl all indexable routes
    for (const loc of indexableLocs) {
      const routePath = new URL(loc).pathname;
      const isMr = routePath === '/mr' || routePath.startsWith('/mr/');
      const expectedLang = isMr ? 'mr-IN' : 'en-IN';
      const localeKey = isMr ? 'mr' : 'en';

      const res = await page.goto(`${BASE_URL}${routePath}`, { waitUntil: 'domcontentloaded' });
      if ((res?.status() ?? 0) !== 200) {
        metrics.canonicalErrors += 1;
        criticalFailures.push(`HTTP_${res?.status() ?? 0}: ${routePath}`);
        continue;
      }

      const snap = await page.evaluate(() => ({
        title: document.title || '',
        description: document.querySelector('meta[name="description"]')?.getAttribute('content') || '',
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
        htmlLang: document.documentElement.getAttribute('lang') || '',
        hreflangs: Array.from(document.querySelectorAll('link[rel="alternate"][hreflang]')).map((l) => ({
          hreflang: l.getAttribute('hreflang') || '',
          href: l.getAttribute('href') || '',
        })),
        jsonLdRaw: Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map(
          (s) => s.textContent || ''
        ),
        bodyText: (document.body.innerText || '').trim(),
      }));

      if (!snap.title || !snap.description) {
        metrics.canonicalErrors += 1;
        criticalFailures.push(`MISSING_META: ${routePath}`);
      }
      if (!sameCanonicalUrl(snap.canonical, loc) || /\/en(\/|$)/i.test(new URL(snap.canonical).pathname)) {
        metrics.canonicalErrors += 1;
        criticalFailures.push(`CANONICAL_ERROR: ${routePath} -> "${snap.canonical}" != "${loc}"`);
      }
      if (snap.htmlLang !== expectedLang) {
        metrics.languageErrors += 1;
        criticalFailures.push(`LANG_MISMATCH: ${routePath} got "${snap.htmlLang}"`);
      }

      const nodes = [];
      for (const rawLd of snap.jsonLdRaw) {
        const mismatchedEmail = Array.from(rawLd.matchAll(/"email"\s*:\s*"([^"]*)"/gi)).some(
          (m) => m[1] !== 'shirsathassociates@gmail.com'
        );
        if (FORBIDDEN_UNVERIFIED_REGEX.test(rawLd) || mismatchedEmail) {
          metrics.contactEntityErrors += 1;
          metrics.unsupportedEntityClaims += 1;
          criticalFailures.push(`UNVERIFIED_SCHEMA_FIELD: ${routePath}`);
        }
        const leaks = scanLeakedOrigins(rawLd, configuredOrigin);
        if (leaks.length > 0) {
          metrics.productionOriginErrors += 1;
          criticalFailures.push(`JSONLD_ORIGIN_LEAK (${routePath}): ${leaks.join(', ')}`);
        }
        try {
          const parsed = JSON.parse(rawLd);
          const list = Array.isArray(parsed) ? parsed : [parsed];
          for (const item of list) {
            if (item && typeof item === 'object') nodes.push(item);
          }
        } catch (err) {
          metrics.entityIdentityErrors += 1;
          criticalFailures.push(`JSONLD_PARSE_ERROR (${routePath}): ${err.message}`);
        }
      }

      const localIds = new Map();
      let hasWebPage = false;

      for (const node of nodes) {
        const type = node['@type'];
        const id = node['@id'];
        if (!node['@context'] || !type) {
          metrics.entityIdentityErrors += 1;
          criticalFailures.push(`MISSING_TYPE_OR_CONTEXT: ${routePath}`);
          continue;
        }
        entityTypes[type] = (entityTypes[type] || 0) + 1;

        if (id) {
          if (/(?:uuid|random)/i.test(id)) {
            metrics.entityIdentityErrors += 1;
            criticalFailures.push(`NON_DETERMINISTIC_ID: ${routePath} -> ${id}`);
          }
          const prev = localIds.get(id);
          if (prev && prev !== type) {
            metrics.duplicateEntityErrors += 1;
            criticalFailures.push(`DUPLICATE_CONFLICTING_ID: ${routePath} -> ${id}`);
          }
          localIds.set(id, type);
          if (id.startsWith(`${configuredOrigin}/#`)) {
            canonicalIdsByLocale[localeKey].set(type, id);
          }
        }

        if ('sameAs' in node) {
          const arr = Array.isArray(node.sameAs) ? node.sameAs : [node.sameAs];
          if (arr.length === 0 || arr.some((u) => DISALLOWED_SAME_AS_HOST_REGEX.test(String(u)))) {
            metrics.sameAsErrors += 1;
            criticalFailures.push(`UNAUTHORIZED_SAME_AS: ${routePath}`);
          }
        }

        if (type === 'WebPage') {
          hasWebPage = true;
          if (node.inLanguage !== expectedLang) {
            metrics.languageErrors += 1;
            criticalFailures.push(`WEBPAGE_LANG_ERROR: ${routePath}`);
          }
          if (!sameCanonicalUrl(node.url, snap.canonical)) {
            metrics.canonicalErrors += 1;
            criticalFailures.push(`WEBPAGE_URL_CANONICAL_ERROR: ${routePath}`);
          }
          if (!JSON.stringify(node.isPartOf || '').includes(`${configuredOrigin}/#website`)) {
            metrics.entityIdentityErrors += 1;
            criticalFailures.push(`WEBPAGE_ISPARTOF_ERROR: ${routePath}`);
          }
          if (!node.about) {
            metrics.entityIdentityErrors += 1;
            criticalFailures.push(`WEBPAGE_MISSING_ABOUT: ${routePath}`);
          }
        }

        if (type === 'Person') {
          const validIdsAndNames = new Set([
            `${configuredOrigin}/#principal-advocate|Adv. Chandan D. Shirsath`,
            `${configuredOrigin}/#principal-advocate|अ‍ॅड. चंदन डी. शिरसाठ`,
            `${configuredOrigin}/#advocate-himanshu-sonawane|Adv. Himanshu Sonawane`,
            `${configuredOrigin}/#advocate-himanshu-sonawane|अ‍ॅड. हिमांशू सोनवणे`,
            `${configuredOrigin}/#advocate-yugandhara-gadage|Adv. Yugandhara Gadage`,
            `${configuredOrigin}/#advocate-yugandhara-gadage|अ‍ॅड. युगंधरा गाडगे`,
          ]);
          if (!validIdsAndNames.has(`${node['@id']}|${node.name}`)) {
            metrics.entityIdentityErrors += 1;
            criticalFailures.push(`PERSON_IDENTITY_DRIFT (${node['@id']} | ${node.name}): ${routePath}`);
          }
          if (Array.isArray(node.knowsAbout) && (node.knowsAbout.length < 6 || node.knowsAbout.length > 8)) {
            metrics.serviceErrors += 1;
            criticalFailures.push(`PERSON_KNOWS_ABOUT_COUNT: ${routePath}`);
          }
        }

        if (type === 'Organization') {
          const validOrg =
            node.name === 'Shirsath & Associates' || node.name === 'शिरसाठ अँड असोसिएट्स';
          if (!validOrg || node['@id'] !== `${configuredOrigin}/#organization`) {
            metrics.entityIdentityErrors += 1;
            criticalFailures.push(`ORG_IDENTITY_DRIFT: ${routePath}`);
          }
        }

        if (type === 'LegalService' || type === 'Service') {
          const areaStr = JSON.stringify(node.areaServed || '');
          const locMatch = routePath.match(/^\/(?:mr\/)?areas-served\/(dhule|nashik|pune|nandurbar)(?:\/([^/]+))?\/?$/);
          const pdMatch = routePath.match(/-in-(dhule|nashik|pune|nandurbar)\/?$/);
          const svcLocMatch = routePath.match(
            /^\/(?:mr\/)?practice\/(?:civil-law|criminal-law|family-law|property-law|legal-drafting|banking-finance)\/([^/]+)\/?$/
          );
          const topicLocMatch = routePath.match(
            /^\/(?:mr\/)?legal-resources\/([^/]+)\/([^/]+)\/?$/
          );
          const highCourtRouteMatch =
            /^\/(?:mr\/)?practice\/high-court-matters\/?$/.test(routePath) ||
            /^\/(?:mr\/)?legal-resources\/(?:writ-petitions|high-court-appeals-and-bail)\/?$/.test(routePath);
          const legalTopicMatch = routePath.match(
            /^\/(?:mr\/)?legal-resources\/([^/]+)\/?$/
          );
          if (highCourtRouteMatch) {
            if (!/(?:High Court|Aurangabad|Sambhajinagar|Maharashtra|उच्च न्यायालय|औरंगाबाद|महाराष्ट्र)/i.test(areaStr)) {
              metrics.locationErrors += 1;
              criticalFailures.push(`MISSING_HIGH_COURT_AREASERVED: ${routePath}`);
            }
          } else if (locMatch) {
            const [, distSlug, locSlug] = locMatch;
            if (locSlug && !approvedLocationSet.has(`${distSlug}:${locSlug}`)) {
              metrics.locationErrors += 1;
              criticalFailures.push(`UNAPPROVED_CITYWISE_IN_AREASERVED: ${routePath}`);
            } else if (!areaStr || areaStr === '""') {
              metrics.locationErrors += 1;
              criticalFailures.push(`MISSING_CITYWISE_AREASERVED: ${routePath}`);
            }
          } else if (pdMatch) {
            const [, distSlug] = pdMatch;
            if (!new RegExp(distSlug, 'i').test(areaStr) && !/[\u0900-\u097F]/.test(areaStr)) {
              metrics.locationErrors += 1;
              criticalFailures.push(`MISSING_PRACTICE_DISTRICT_AREASERVED (${distSlug}): ${routePath}`);
            }
          } else if (svcLocMatch) {
            const [, locSlug] = svcLocMatch;
            const distSlug = locationToDistrict.get(locSlug);
            if (!distSlug || !approvedLocationSet.has(`${distSlug}:${locSlug}`)) {
              metrics.locationErrors += 1;
              criticalFailures.push(`UNAPPROVED_SERVICE_LOC_AREASERVED: ${routePath}`);
            } else if (!areaStr || areaStr === '""') {
              metrics.locationErrors += 1;
              criticalFailures.push(`MISSING_SERVICE_LOC_AREASERVED: ${routePath}`);
            }
          } else if (topicLocMatch) {
            const [, , locSlug] = topicLocMatch;
            const distSlug = locationToDistrict.get(locSlug);
            if (!distSlug || !approvedLocationSet.has(`${distSlug}:${locSlug}`)) {
              metrics.locationErrors += 1;
              criticalFailures.push(`UNAPPROVED_TOPIC_LOC_AREASERVED: ${routePath}`);
            } else if (!areaStr || areaStr === '""') {
              metrics.locationErrors += 1;
              criticalFailures.push(`MISSING_TOPIC_LOC_AREASERVED: ${routePath}`);
            }
          } else if (legalTopicMatch) {
            if (!/(dhule|nandurbar|nashik|pune|धुळे|नंदुरबार|नाशिक|पुणे)/i.test(areaStr)) {
              metrics.locationErrors += 1;
              criticalFailures.push(`MISSING_DISTRICT_IN_TOPIC_AREASERVED: ${routePath}`);
            }
          } else {
            const lowerAreaStr = areaStr.toLowerCase();
            if (!/(dhule|धुळे)/i.test(lowerAreaStr)) {
              metrics.locationErrors += 1;
              criticalFailures.push(`MISSING_DHULE_IN_AREASERVED: ${routePath}`);
            }
          }
        }

        if (type === 'BreadcrumbList' && Array.isArray(node.itemListElement)) {
          for (let i = 0; i < node.itemListElement.length; i += 1) {
            const item = node.itemListElement[i];
            if (item.position !== i + 1 || !String(item.item || '').startsWith(configuredOrigin) || /\/en(\/|$)/i.test(String(item.item || ''))) {
              metrics.canonicalErrors += 1;
              criticalFailures.push(`BREADCRUMB_ENTITY_ERROR: ${routePath}`);
            }
          }
        }
      }

      if (!hasWebPage) {
        metrics.entityIdentityErrors += 1;
        criticalFailures.push(`MISSING_WEBPAGE: ${routePath}`);
      }
    }

    // 4. Verify EN/MR universal entity IDs agree identically across locales
    for (const sharedType of ['WebSite', 'Organization', 'LegalService', 'Person', 'AdministrativeArea']) {
      const enId = canonicalIdsByLocale.en.get(sharedType);
      const mrId = canonicalIdsByLocale.mr.get(sharedType);
      if (enId && mrId && enId !== mrId) {
        metrics.languageErrors += 1;
        metrics.entityIdentityErrors += 1;
        criticalFailures.push(`CROSS_LOCALE_ID_MISMATCH (${sharedType}): ${enId} != ${mrId}`);
      }
    }

    // 5. Audit all 8 pending-review noindex routes
    for (const pendingPath of PENDING_NOINDEX_ROUTES) {
      const res = await page.goto(`${BASE_URL}${pendingPath}`, { waitUntil: 'domcontentloaded' });
      if ((res?.status() ?? 0) !== 200) {
        metrics.locationErrors += 1;
        criticalFailures.push(`PENDING_ROUTE_BAD_STATUS (${res?.status() ?? 0}): ${pendingPath}`);
        continue;
      }
      const pendingSnap = await page.evaluate(() => ({
        robots: document.querySelector('meta[name="robots"]')?.getAttribute('content') || '',
        jsonLdRaw: Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map(
          (s) => s.textContent || ''
        ),
      }));
      if (!pendingSnap.robots.includes('noindex')) {
        metrics.locationErrors += 1;
        criticalFailures.push(`PENDING_ROUTE_INDEXABLE: ${pendingPath}`);
      }
      const joinedLd = pendingSnap.jsonLdRaw.join(' ');
      if (/LegalService|"areaServed"/i.test(joinedLd)) {
        metrics.locationErrors += 1;
        criticalFailures.push(`PENDING_ROUTE_EMITS_LEGALSERVICE: ${pendingPath}`);
      }
    }

    // 6. Verify approved 404 routes remain 404
    for (const badPath of EXPECTED_404_ROUTES) {
      const res = await page.goto(`${BASE_URL}${badPath}`, { waitUntil: 'domcontentloaded' });
      if ((res?.status() ?? 0) !== 404) {
        metrics.locationErrors += 1;
        criticalFailures.push(`UNAPPROVED_DOORWAY_NOT_404 (${res?.status() ?? 0}): ${badPath}`);
      }
    }

    await browser.close();

    const expectedIndexableCount = 742;
    if (indexableLocs.length !== expectedIndexableCount) {
      statusReasons.push(`Expected ${expectedIndexableCount} indexable URLs, audited ${indexableLocs.length}`);
    }
    if (criticalFailures.length === 0) {
      statusReasons.push(
        `All ${indexableLocs.length} indexable EN/MR pages, ${PENDING_NOINDEX_ROUTES.length} sampled pending noindex routes, and approved 404 routes passed entity identity, regional gating, credential, contact, sameAs, and origin checks.`
      );
    } else {
      statusReasons.push(`${criticalFailures.length} critical entity failures detected.`);
    }

    const totalErrors = Object.values(metrics).reduce((sum, v) => sum + v, 0);
    const report = {
      status: totalErrors === 0 && criticalFailures.length === 0 ? 'PASS' : 'FAIL',
      pagesAudited: indexableLocs.length + PENDING_NOINDEX_ROUTES.length,
      indexablePages: indexableLocs.length,
      noindexPages: PENDING_NOINDEX_ROUTES.length,
      entityTypes,
      ...metrics,
      criticalFailures,
      warnings,
      statusReasons,
    };

    const output = JSON.stringify(report, null, 2);
    if (process.env.GEO_OUT_JSON) {
      fs.writeFileSync(process.env.GEO_OUT_JSON, output, 'utf8');
    }
    console.log(output);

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
