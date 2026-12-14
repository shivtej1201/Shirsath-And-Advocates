import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { execSync, spawn } from 'node:child_process';

const ROOT = process.cwd();
const DEFAULT_PORT = Number(process.env.GEO_INVENTORY_PORT || 3129);
const PRODUCTION_ORIGIN = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://shirsath-and-advocates.vercel.app'
).replace(/\/+$/, '');
const BENCHMARK_PATH = path.join(ROOT, 'data', 'geo-query-benchmark.json');
const CSV_OUTPUT_PATH = path.join(ROOT, 'docs', 'SEO_URL_INVENTORY.csv');
const MASTER_INVENTORY_CSV_PATH = path.join(ROOT, 'SEO_PAGE_INVENTORY.csv');
const SUMMARY_OUTPUT_PATH = path.join(ROOT, 'docs', 'GEO_AUDIT_METRICS.json');

const ADVOCATE_META = {
  dhule: { en: 'Adv. Chandan D. Shirsath', mr: 'अ‍ॅड. चंदन डी. शिरसाठ' },
  nandurbar: { en: 'Adv. Chandan D. Shirsath', mr: 'अ‍ॅड. चंदन डी. शिरसाठ' },
  nashik: { en: 'Adv. Himanshu Sonawane', mr: 'अ‍ॅड. हिमांशू सोनवणे' },
  pune: { en: 'Adv. Yugandhara Gadage', mr: 'अ‍ॅड. युगंधरा गाडगे' },
};

function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function getFreePort(preferred) {
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', () => resolve(0));
    srv.listen(preferred, '127.0.0.1', () => {
      const addr = srv.address();
      const port = typeof addr === 'object' && addr ? addr.port : preferred;
      srv.close(() => resolve(port));
    });
  }).then(async (p) => {
    if (p) return p;
    return new Promise((resolve, reject) => {
      const s2 = net.createServer();
      s2.listen(0, '127.0.0.1', () => {
        const addr = s2.address();
        const port = typeof addr === 'object' && addr ? addr.port : 0;
        s2.close(() => resolve(port));
      });
      s2.on('error', reject);
    });
  });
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
    await wait(300);
  }
  throw new Error(`Timed out waiting for Next.js production server at ${url}`);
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
    // ignore cleanup failures
  }
}

function decodeHtmlEntities(input) {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function parseAttributes(tagStr) {
  const attrs = {};
  const attrRegex = /([a-zA-Z0-9:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m;
  while ((m = attrRegex.exec(tagStr)) !== null) {
    attrs[m[1].toLowerCase()] = decodeHtmlEntities(m[2] ?? m[3] ?? '');
  }
  return attrs;
}

function stripTags(htmlFragment) {
  return decodeHtmlEntities(
    htmlFragment
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  );
}

function csvEscape(val) {
  const s = String(val ?? '');
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

const DHULE_LOCATIONS = new Set(['dhule', 'sakri', 'shirpur', 'shindkheda']);
const NANDURBAR_LOCATIONS = new Set(['nandurbar', 'shahada', 'taloda', 'navapur', 'akkalkuwa', 'akrani']);
const NASHIK_LOCATIONS = new Set([
  'nashik', 'malegaon', 'sinnar', 'niphad', 'yeola', 'nandgaon', 'chandwad',
  'deola', 'baglan', 'kalwan', 'dindori', 'peth', 'surgana', 'igatpuri', 'trimbakeshwar',
]);
const PUNE_LOCATIONS = new Set([
  'pune', 'haveli', 'maval', 'mulshi', 'shirur', 'baramati', 'daund',
  'indapur', 'bhor', 'velhe', 'purandar', 'khed', 'junnar', 'ambegaon',
]);

function resolveDistrictForLocation(loc) {
  if (PUNE_LOCATIONS.has(loc)) return 'pune';
  if (NASHIK_LOCATIONS.has(loc)) return 'nashik';
  if (NANDURBAR_LOCATIONS.has(loc)) return 'nandurbar';
  if (DHULE_LOCATIONS.has(loc)) return 'dhule';
  return 'dhule';
}

function toProdUrl(rawUrl, fallbackPath = '') {
  try {
    const parsed = new URL(rawUrl);
    const p = parsed.pathname === '/' ? '/' : parsed.pathname.replace(/\/+$/, '');
    return `${PRODUCTION_ORIGIN}${p}`;
  } catch {
    const clean = fallbackPath === '/' ? '/' : fallbackPath.replace(/\/+$/, '');
    return `${PRODUCTION_ORIGIN}${clean}`;
  }
}

function classifyRoute(pathname, locale) {
  const isMr = locale === 'mr';
  const stripped = pathname.replace(/^\/mr(?=\/|$)/, '') || '/';

  if (stripped === '/') {
    return {
      pageType: 'Core_Home',
      intentType: 'Brand & Practice Overview',
      primaryTopic: 'Shirsath & Associates Legal Practice',
      district: 'Dhule; Nandurbar; Nashik; Pune',
      cityOrTaluka: 'All 39 Mapped Locations',
      advocate: isMr ? 'अ‍ॅड. चंदन डी. शिरसाठ (प्रमुख अधिवक्ता)' : 'Adv. Chandan D. Shirsath (Principal Advocate)',
    };
  }
  if (stripped === '/about') {
    return {
      pageType: 'Core_About',
      intentType: 'Practice Authority & Governance',
      primaryTopic: 'Practice Overview & High Court Coverage',
      district: 'Dhule; Nandurbar; Nashik; Pune',
      cityOrTaluka: 'Maharashtra',
      advocate: isMr ? 'अ‍ॅड. चंदन डी. शिरसाठ' : 'Adv. Chandan D. Shirsath',
    };
  }
  if (stripped === '/advocates') {
    return {
      pageType: 'Team_Directory',
      intentType: 'Counsel Discovery & Attribution',
      primaryTopic: 'Advocates Directory',
      district: 'Dhule; Nandurbar; Nashik; Pune',
      cityOrTaluka: 'Maharashtra',
      advocate: isMr
        ? 'अ‍ॅड. चंदन डी. शिरसाठ; अ‍ॅड. हिमांशू सोनवणे; अ‍ॅड. युगंधरा गाडगे'
        : 'Adv. Chandan D. Shirsath; Adv. Himanshu Sonawane; Adv. Yugandhara Gadage',
    };
  }
  if (stripped.startsWith('/advocates/')) {
    const slug = stripped.split('/')[2] || '';
    const advMap = {
      'chandan-d-shirsath': { dist: 'Dhule; Nandurbar', loc: 'Khandesh Region & 10 Locations', advEn: 'Adv. Chandan D. Shirsath', advMr: 'अ‍ॅड. चंदन डी. शिरसाठ' },
      'himanshu-sonawane': { dist: 'Nashik', loc: '15 Nashik Locations', advEn: 'Adv. Himanshu Sonawane', advMr: 'अ‍ॅड. हिमांशू सोनवणे' },
      'yugandhara-gadage': { dist: 'Pune', loc: '14 Pune Locations', advEn: 'Adv. Yugandhara Gadage', advMr: 'अ‍ॅड. युगंधरा गाडगे' },
    };
    const meta = advMap[slug] || advMap['chandan-d-shirsath'];
    return {
      pageType: 'Advocate_Profile',
      intentType: 'Advocate Credentials & Coverage',
      primaryTopic: `Advocate Profile (${slug})`,
      district: meta.dist,
      cityOrTaluka: meta.loc,
      advocate: isMr ? meta.advMr : meta.advEn,
    };
  }
  if (stripped === '/practice') {
    return {
      pageType: 'Practice_Hub',
      intentType: 'Legal Services Navigation',
      primaryTopic: 'All 8 Practice Domains',
      district: 'Dhule; Nandurbar; Nashik; Pune',
      cityOrTaluka: 'Maharashtra',
      advocate: isMr ? 'अ‍ॅड. चंदन डी. शिरसाठ' : 'Adv. Chandan D. Shirsath',
    };
  }
  if (stripped === '/office') {
    return {
      pageType: 'Core_Office',
      intentType: 'Office NAP & Verification',
      primaryTopic: 'Pimpalner Office Particulars & Timings',
      district: 'Dhule',
      cityOrTaluka: 'Pimpalner (Sakri)',
      advocate: isMr ? 'अ‍ॅड. चंदन डी. शिरसाठ' : 'Adv. Chandan D. Shirsath',
    };
  }
  if (stripped === '/contact') {
    return {
      pageType: 'Core_Contact',
      intentType: 'Enquiry Correspondence',
      primaryTopic: 'Written Enquiry & Telephone Contact',
      district: 'Dhule',
      cityOrTaluka: 'Pimpalner (Sakri)',
      advocate: isMr ? 'अ‍ॅड. चंदन डी. शिरसाठ' : 'Adv. Chandan D. Shirsath',
    };
  }
  if (stripped === '/declaration') {
    return {
      pageType: 'Core_Declaration',
      intentType: 'Regulatory & Bar Council Notice',
      primaryTopic: 'Non-Solicitation & Disclaimer',
      district: 'Maharashtra',
      cityOrTaluka: 'Statewide',
      advocate: isMr ? 'अ‍ॅड. चंदन डी. शिरसाठ' : 'Adv. Chandan D. Shirsath',
    };
  }
  if (stripped === '/areas') {
    return {
      pageType: 'Geographic_Hub',
      intentType: 'Regional Court Discovery',
      primaryTopic: '4 Districts & High Court Aurangabad',
      district: 'Dhule; Nandurbar; Nashik; Pune',
      cityOrTaluka: '39 Locations',
      advocate: isMr ? 'अ‍ॅड. चंदन डी. शिरसाठ' : 'Adv. Chandan D. Shirsath',
    };
  }
  if (stripped.startsWith('/areas-served/')) {
    const parts = stripped.split('/').filter(Boolean);
    const dist = parts[1] || 'dhule';
    const loc = parts[2] || '';
    const adv = ADVOCATE_META[dist]?.[locale] || ADVOCATE_META.dhule[locale];
    return {
      pageType: loc ? 'Location_Taluka_Page' : 'District_Hub',
      intentType: loc ? 'Local Court & Geographic Intent' : 'District Legal Coverage Intent',
      primaryTopic: loc ? `${loc} (${dist})` : `${dist} District Courts`,
      district: dist,
      cityOrTaluka: loc || `${dist} District HQ`,
      advocate: adv,
    };
  }
  if (stripped === '/legal-resources') {
    return {
      pageType: 'Legal_Resources_Hub',
      intentType: 'Informational Statutory Reference',
      primaryTopic: 'Legal Reference Library',
      district: 'Dhule; Nandurbar; Nashik; Pune',
      cityOrTaluka: 'Maharashtra',
      advocate: isMr ? 'अ‍ॅड. चंदन डी. शिरसाठ' : 'Adv. Chandan D. Shirsath',
    };
  }
  if (stripped.startsWith('/legal-resources/')) {
    const parts = stripped.split('/').filter(Boolean);
    const topic = parts[1] || '';
    const loc = parts[2] || '';
    const dist = loc ? resolveDistrictForLocation(loc) : 'All 4 Districts';
    const adv = loc
      ? ADVOCATE_META[dist][locale]
      : isMr ? 'अ‍ॅड. चंदन डी. शिरसाठ' : 'Adv. Chandan D. Shirsath';
    return {
      pageType: loc ? 'Topic_x_Location_Guide' : 'Legal_Topic_Guide',
      intentType: loc ? 'Local Procedural Q&A Intent' : 'Informational Statutory Guide',
      primaryTopic: topic,
      district: dist,
      cityOrTaluka: loc || 'Maharashtra',
      advocate: adv,
    };
  }
  if (stripped.startsWith('/practice/')) {
    const parts = stripped.split('/').filter(Boolean);
    const svc = parts[1] || '';
    const loc = parts[2] || '';
    if (!loc) {
      if (svc === 'high-court-matters') {
        return {
          pageType: 'Practice_Detail',
          intentType: 'High Court Practice Intent',
          primaryTopic: svc,
          district: 'Aurangabad Bench (Chhatrapati Sambhajinagar); Dhule; Nandurbar',
          cityOrTaluka: 'Bombay High Court, Bench at Aurangabad',
          advocate: isMr ? 'अ‍ॅड. चंदन डी. शिरसाठ' : 'Adv. Chandan D. Shirsath',
        };
      }
      return {
        pageType: 'Practice_Detail',
        intentType: 'Practice Area Intent',
        primaryTopic: svc,
        district: 'Dhule; Nandurbar; Nashik; Pune',
        cityOrTaluka: 'Maharashtra',
        advocate: isMr ? 'अ‍ॅड. चंदन डी. शिरसाठ' : 'Adv. Chandan D. Shirsath',
      };
    }
    const dist = resolveDistrictForLocation(loc);
    return {
      pageType: 'Service_x_Location',
      intentType: 'Local Service Intent',
      primaryTopic: svc,
      district: dist,
      cityOrTaluka: loc,
      advocate: ADVOCATE_META[dist][locale],
    };
  }

  // Practice x District SEO Slug e.g. /criminal-lawyers-in-pune
  const pdMatch = stripped.match(/^\/([a-z-]+)-(dhule|nandurbar|nashik|pune)$/);
  if (pdMatch) {
    const dist = pdMatch[2];
    return {
      pageType: 'Practice_x_District',
      intentType: 'District Service Intent',
      primaryTopic: pdMatch[1].replace(/-lawyers-in$/, ''),
      district: dist,
      cityOrTaluka: `${dist} District`,
      advocate: ADVOCATE_META[dist][locale],
    };
  }

  return {
    pageType: 'Other',
    intentType: 'Informational',
    primaryTopic: stripped,
    district: 'Maharashtra',
    cityOrTaluka: 'Maharashtra',
    advocate: isMr ? 'अ‍ॅड. चंदन डी. शिरसाठ' : 'Adv. Chandan D. Shirsath',
  };
}

async function main() {
  if (!fs.existsSync(path.join(ROOT, '.next', 'BUILD_ID'))) {
    throw new Error('Missing production build. Run `npm run build` first.');
  }

  const port = await getFreePort(DEFAULT_PORT);
  const baseUrl = `http://127.0.0.1:${port}`;
  const isWin = process.platform === 'win32';
  const server = spawn(
    isWin ? 'cmd.exe' : 'npx',
    isWin ? ['/c', 'npx', 'next', 'start', '-p', String(port)] : ['next', 'start', '-p', String(port)],
    {
      cwd: ROOT,
      stdio: 'pipe',
      env: {
        ...process.env,
        NEXT_PUBLIC_SITE_URL: PRODUCTION_ORIGIN,
      },
    }
  );

  const failures = [];
  try {
    await waitForServer(`${baseUrl}/`);

    const [robotsRes, sitemapRes, llmsRes, llmsFullRes] = await Promise.all([
      fetch(`${baseUrl}/robots.txt`),
      fetch(`${baseUrl}/sitemap.xml`),
      fetch(`${baseUrl}/llms.txt`),
      fetch(`${baseUrl}/llms-full.txt`),
    ]);

    if (robotsRes.status !== 200) failures.push(`robots.txt status ${robotsRes.status}`);
    if (sitemapRes.status !== 200) failures.push(`sitemap.xml status ${sitemapRes.status}`);
    if (llmsRes.status !== 200) failures.push(`llms.txt status ${llmsRes.status}`);
    if (llmsFullRes.status !== 200) failures.push(`llms-full.txt status ${llmsFullRes.status}`);

    const robotsText = await robotsRes.text();
    const sitemapXml = await sitemapRes.text();

    for (const bot of ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'GPTBot', 'PerplexityBot', 'ClaudeBot']) {
      if (!robotsText.includes(bot)) {
        failures.push(`robots.txt missing ${bot}`);
      }
    }

    const urlBlocks = Array.from(sitemapXml.matchAll(/<url>([\s\S]*?)<\/url>/gi)).map((m) => m[1]);
    const sitemapItems = [];
    for (const block of urlBlocks) {
      const locMatch = block.match(/<loc>\s*([^<]+?)\s*<\/loc>/i);
      const loc = locMatch ? decodeHtmlEntities(locMatch[1].trim()) : '';
      const altMatches = Array.from(
        block.matchAll(/<xhtml:link[^>]*hreflang=["']([^"']+)["'][^>]*href=["']([^"']+)["'][^>]*>/gi)
      );
      const alternates = Object.fromEntries(altMatches.map((m) => [m[1].trim(), decodeHtmlEntities(m[2].trim())]));
      if (loc) {
        sitemapItems.push({ loc, pathname: new URL(loc).pathname, alternates });
      }
    }

    const sitemapPathSet = new Set(sitemapItems.map((i) => i.pathname));
    const results = new Map();
    const adjacency = new Map();
    const inboundCounts = new Map();
    for (const p of sitemapPathSet) inboundCounts.set(p, 0);

    let cursor = 0;
    const workers = 10;

    async function worker() {
      while (cursor < sitemapItems.length) {
        const item = sitemapItems[cursor++];
        const res = await fetch(`${baseUrl}${item.pathname}`, { redirect: 'manual' });
        const status = res.status;
        if (status !== 200) {
          failures.push(`HTTP_${status}: ${item.pathname}`);
          continue;
        }
        const html = await res.text();
        const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
        const title = titleMatch ? decodeHtmlEntities(titleMatch[1]).trim() : '';

        let description = '';
        let robotsMeta = '';
        for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
          const attrs = parseAttributes(tag);
          if ((attrs.name || '').toLowerCase() === 'description') description = attrs.content || '';
          if ((attrs.name || '').toLowerCase() === 'robots') robotsMeta = attrs.content || '';
        }

        let canonicalHref = '';
        const hreflangs = {};
        for (const tag of html.match(/<link\b[^>]*>/gi) ?? []) {
          const attrs = parseAttributes(tag);
          const rel = (attrs.rel || '').toLowerCase().split(/\s+/);
          if (rel.includes('canonical')) canonicalHref = attrs.href || '';
          if (rel.includes('alternate') && attrs.hreflang) hreflangs[attrs.hreflang] = attrs.href || '';
        }

        const h1Matches = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) ?? [];
        if (h1Matches.length !== 1) {
          failures.push(`H1_COUNT_${h1Matches.length}: ${item.pathname}`);
        }

        const schemaTypes = [];
        const jsonLdRawList = [];
        for (const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
          jsonLdRawList.push(m[1]);
          try {
            const parsed = JSON.parse(m[1]);
            const arr = Array.isArray(parsed) ? parsed : [parsed];
            for (const n of arr) {
              if (n && n['@type']) schemaTypes.push(String(n['@type']));
            }
          } catch (err) {
            failures.push(`JSONLD_INVALID (${item.pathname}): ${err.message}`);
          }
        }

        const internalTargets = new Set();
        for (const tag of html.match(/<a\b[^>]*>/gi) ?? []) {
          const attrs = parseAttributes(tag);
          const href = (attrs.href || '').trim();
          if (!href || href.startsWith('#') || href.startsWith('tel:') || href.startsWith('mailto:') || href.startsWith('http')) {
            continue;
          }
          if (href.startsWith('/')) {
            const clean = (href.split('#')[0].split('?')[0] || '/').replace(/\/+$/, '') || '/';
            if (sitemapPathSet.has(clean)) {
              internalTargets.add(clean);
            }
          }
        }

        for (const t of internalTargets) {
          if (t !== item.pathname) {
            inboundCounts.set(t, (inboundCounts.get(t) ?? 0) + 1);
          }
        }
        adjacency.set(item.pathname, Array.from(internalTargets));

        results.set(item.pathname, {
          url: item.loc,
          pathname: item.pathname,
          locale: item.pathname === '/mr' || item.pathname.startsWith('/mr/') ? 'mr' : 'en',
          title,
          description,
          robotsMeta,
          canonicalHref,
          hreflangs,
          schemaTypes: Array.from(new Set(schemaTypes)),
          bodyText: stripTags(html),
          jsonLdText: jsonLdRawList.join(' '),
        });
      }
    }

    await Promise.all(Array.from({ length: workers }, worker));

    // Check duplicate titles and descriptions per locale + globally
    const titlesMap = new Map();
    const descMap = new Map();
    for (const [p, r] of results.entries()) {
      if (!r.title) failures.push(`EMPTY_TITLE: ${p}`);
      if (!r.description) failures.push(`EMPTY_DESC: ${p}`);
      titlesMap.set(r.title, [...(titlesMap.get(r.title) ?? []), p]);
      descMap.set(r.description, [...(descMap.get(r.description) ?? []), p]);
    }
    const duplicateTitles = [...titlesMap.entries()].filter(([, arr]) => arr.length > 1);
    const duplicateDescs = [...descMap.entries()].filter(([, arr]) => arr.length > 1);
    if (duplicateTitles.length > 0) {
      failures.push(`DUPLICATE_TITLES (${duplicateTitles.length}): ${duplicateTitles[0][1].join(', ')}`);
    }
    if (duplicateDescs.length > 0) {
      failures.push(`DUPLICATE_DESCRIPTIONS (${duplicateDescs.length}): ${duplicateDescs[0][1].join(', ')}`);
    }

    // BFS crawl depth from "/" and "/mr"
    const depths = new Map();
    const queue = [];
    for (const seed of ['/', '/mr']) {
      if (sitemapPathSet.has(seed)) {
        depths.set(seed, 0);
        queue.push(seed);
      }
    }
    let qIdx = 0;
    while (qIdx < queue.length) {
      const cur = queue[qIdx++];
      const curDepth = depths.get(cur);
      for (const nxt of adjacency.get(cur) ?? []) {
        if (!depths.has(nxt)) {
          depths.set(nxt, curDepth + 1);
          queue.push(nxt);
        }
      }
    }

    const orphanPaths = [];
    let maxDepth = 0;
    for (const p of sitemapPathSet) {
      const inb = inboundCounts.get(p) ?? 0;
      const d = depths.get(p);
      if (d !== undefined && d > maxDepth) maxDepth = d;
      if (inb === 0 || d === undefined) {
        orphanPaths.push(p);
      }
    }
    if (orphanPaths.length > 0) {
      failures.push(`ORPHAN_PAGES (${orphanPaths.length}): ${orphanPaths.slice(0, 10).join(', ')}`);
    }

    // Evaluate all 200 GEO benchmark queries against live crawled HTML/JSON-LD
    const benchmark = JSON.parse(fs.readFileSync(BENCHMARK_PATH, 'utf8'));
    let benchmarkPassed = 0;
    const benchmarkFailures = [];
    for (const q of benchmark.queries) {
      const pageRec = results.get(q.expectedPath);
      if (!pageRec) {
        benchmarkFailures.push(`${q.id}: target path ${q.expectedPath} missing`);
        continue;
      }
      const haystack = `${pageRec.title} ${pageRec.description} ${pageRec.bodyText} ${pageRec.jsonLdText}`;
      const haystackLower = haystack.toLowerCase();
      const missingEntities = (q.expectedEntityNames || []).filter((e) => !haystackLower.includes(e.toLowerCase()));
      const missingFacts = (q.requiredFacts || []).filter((f) => !haystackLower.includes(f.toLowerCase()));
      if (missingEntities.length > 0 || missingFacts.length > 0) {
        benchmarkFailures.push(
          `${q.id} (${q.expectedPath}): missing entities=[${missingEntities.join(', ')}] facts=[${missingFacts.join(', ')}]`
        );
      } else {
        benchmarkPassed += 1;
      }
    }
    if (benchmarkFailures.length > 0) {
      failures.push(`BENCHMARK_FAILURES (${benchmarkFailures.length}): ${benchmarkFailures.slice(0, 5).join(' | ')}`);
    }

    // Write docs/SEO_URL_INVENTORY.csv with ALL 17 required columns
    const header = [
      'url',
      'locale',
      'page_type',
      'intent_type',
      'primary_topic',
      'district',
      'city_or_taluka',
      'assigned_advocate',
      'verification_status',
      'editorial_status',
      'indexable',
      'sitemap_included',
      'canonical_url',
      'hreflang_target',
      'primary_schema_types',
      'inbound_internal_links_count',
      'orphan_flag',
    ];
    const rows = [header.join(',')];

    for (const item of sitemapItems) {
      const rec = results.get(item.pathname);
      const locale = item.pathname === '/mr' || item.pathname.startsWith('/mr/') ? 'mr' : 'en';
      const meta = classifyRoute(item.pathname, locale);
      const counterpartHref = locale === 'en' ? item.alternates['mr-IN'] : item.alternates['en-IN'];
      const inbound = inboundCounts.get(item.pathname) ?? 0;
      const isOrphan = inbound === 0 || !depths.has(item.pathname);
      rows.push(
        [
          toProdUrl(item.loc, item.pathname),
          locale,
          meta.pageType,
          meta.intentType,
          meta.primaryTopic,
          meta.district,
          meta.cityOrTaluka,
          meta.advocate,
          'verified_owner_facts',
          'published',
          'true',
          'true',
          toProdUrl(rec?.canonicalHref || item.loc, item.pathname),
          counterpartHref ? toProdUrl(counterpartHref) : '',
          (rec?.schemaTypes || []).join('; '),
          String(inbound),
          String(isOrphan),
        ]
          .map(csvEscape)
          .join(',')
      );
    }

    // Include key non-indexable system/redirect routes clearly labeled false
    const nonIndexableRows = [
      [`${PRODUCTION_ORIGIN}/en`, 'en', 'Legacy_Locale_Redirect', '308 Redirect to /', 'Legacy /en normalization', 'Maharashtra', 'N/A', 'Adv. Chandan D. Shirsath', 'system_redirect', 'redirect_308', 'false', 'false', `${PRODUCTION_ORIGIN}/`, `${PRODUCTION_ORIGIN}/mr`, 'None', '0', 'false'],
      [`${PRODUCTION_ORIGIN}/areas-served`, 'en', 'Legacy_Areas_Redirect', '308 Redirect to /areas', 'Legacy /areas-served normalization', 'Maharashtra', 'N/A', 'Adv. Chandan D. Shirsath', 'system_redirect', 'redirect_308', 'false', 'false', `${PRODUCTION_ORIGIN}/areas`, `${PRODUCTION_ORIGIN}/mr/areas`, 'None', '0', 'false'],
      [`${PRODUCTION_ORIGIN}/advocate`, 'en', 'Legacy_Advocate_Redirect', '308 Redirect to Principal Profile', 'Legacy /advocate normalization', 'Dhule; Nandurbar', 'Pimpalner', 'Adv. Chandan D. Shirsath', 'system_redirect', 'redirect_308', 'false', 'false', `${PRODUCTION_ORIGIN}/advocates/chandan-d-shirsath`, `${PRODUCTION_ORIGIN}/mr/advocates/chandan-d-shirsath`, 'None', '0', 'false'],
      [`${PRODUCTION_ORIGIN}/api/contact`, 'en', 'System_API', 'Form Enquiry Endpoint', 'API Disallowed by robots.txt', 'Maharashtra', 'N/A', 'System', 'api_endpoint', 'system_noindex', 'false', 'false', '', '', 'None', '0', 'false'],
      [`${PRODUCTION_ORIGIN}/llms.txt`, 'en', 'AI_Discovery_Manifest', 'Optional LLM Discovery Summary', 'Machine-Readable Site Summary', 'Dhule; Nandurbar; Nashik; Pune', 'All 39 Locations', 'Adv. Chandan D. Shirsath', 'verified_owner_facts', 'published_static', 'false', 'false', '', '', 'None', '0', 'false'],
      [`${PRODUCTION_ORIGIN}/llms-full.txt`, 'en', 'AI_Discovery_Compendium', 'Optional Extended LLM Reference', 'Extended Machine-Readable Reference', 'Dhule; Nandurbar; Nashik; Pune', 'All 39 Locations', 'Adv. Chandan D. Shirsath', 'verified_owner_facts', 'published_static', 'false', 'false', '', '', 'None', '0', 'false'],
    ];
    for (const row of nonIndexableRows) {
      rows.push(row.map(csvEscape).join(','));
    }

    fs.mkdirSync(path.dirname(CSV_OUTPUT_PATH), { recursive: true });
    fs.writeFileSync(CSV_OUTPUT_PATH, rows.join('\n') + '\n', 'utf8');

    // Also emit root SEO_PAGE_INVENTORY.csv with the full 19-column governance schema
    const masterHeader = [
      'URL',
      'language',
      'district',
      'location',
      'practice',
      'legal_topic',
      'intent',
      'page_type',
      'indexable',
      'canonical',
      'hreflang',
      'title',
      'description',
      'schema',
      'parent',
      'internal_links',
      'priority_score',
      'content_status',
      'verification_status',
    ];
    const resolveParentPath = (pathname, loc) => {
      const prefix = loc === 'mr' ? '/mr' : '';
      const stripped = pathname.replace(/^\/mr(?=\/|$)/, '') || '/';
      if (stripped === '/') return '/';
      if (stripped.startsWith('/practice/') && stripped.split('/').filter(Boolean).length === 3) {
        return `${prefix}/practice/${stripped.split('/').filter(Boolean)[1]}`;
      }
      if (stripped.startsWith('/practice/')) return `${prefix}/practice`;
      if (stripped.startsWith('/areas-served/') && stripped.split('/').filter(Boolean).length === 3) {
        return `${prefix}/areas-served/${stripped.split('/').filter(Boolean)[1]}`;
      }
      if (stripped.startsWith('/areas-served/')) return `${prefix}/areas`;
      if (stripped.startsWith('/advocates/')) return `${prefix}/advocates`;
      if (stripped.startsWith('/legal-resources/') && stripped.split('/').filter(Boolean).length === 3) {
        return `${prefix}/legal-resources/${stripped.split('/').filter(Boolean)[1]}`;
      }
      if (stripped.startsWith('/legal-resources/')) return `${prefix}/legal-resources`;
      if (stripped.includes('-lawyers-in-')) return `${prefix}/practice`;
      return prefix || '/';
    };
    const scorePagePriority = (pageType) => {
      const weights = {
        Core_Home: 100,
        Practice_Hub: 96,
        Practice_Detail: 96,
        District_Hub: 96,
        Legal_Resources_Hub: 96,
        Practice_x_District: 93,
        Legal_Topic_Guide: 93,
        Location_Taluka_Page: 90,
        Topic_x_Location_Guide: 90,
        Advocate_Profile: 90,
        Team_Directory: 90,
        Geographic_Hub: 90,
        Service_x_Location: 84,
      };
      return weights[pageType] ?? 65;
    };
    const masterRows = [masterHeader.join(',')];
    for (const item of sitemapItems) {
      const rec = results.get(item.pathname);
      const loc = item.pathname === '/mr' || item.pathname.startsWith('/mr/') ? 'mr' : 'en';
      const meta = classifyRoute(item.pathname, loc);
      const counterpartHref = loc === 'en' ? item.alternates['mr-IN'] : item.alternates['en-IN'];
      const inbound = inboundCounts.get(item.pathname) ?? 0;
      const stripped = item.pathname.replace(/^\/mr(?=\/|$)/, '') || '/';
      const parts = stripped.split('/').filter(Boolean);
      const practiceCol =
        stripped.startsWith('/practice/') && parts[1]
          ? parts[1]
          : stripped.includes('-lawyers-in-')
            ? stripped.replace(/^\//, '').replace(/-lawyers-in-.+$/, '-law')
            : meta.primaryTopic;
      const topicCol = stripped.startsWith('/legal-resources/') && parts[1] ? parts[1] : '';
      masterRows.push(
        [
          toProdUrl(item.loc, item.pathname),
          loc,
          meta.district,
          meta.cityOrTaluka,
          practiceCol,
          topicCol,
          meta.intentType,
          meta.pageType,
          'true',
          toProdUrl(rec?.canonicalHref || item.loc, item.pathname),
          counterpartHref ? `en-IN; mr-IN; x-default (${toProdUrl(counterpartHref)})` : '',
          rec?.title || '',
          rec?.description || '',
          (rec?.schemaTypes || []).join('; '),
          resolveParentPath(item.pathname, loc),
          String(inbound),
          String(scorePagePriority(meta.pageType)),
          'published',
          'verified_owner_facts',
        ]
          .map(csvEscape)
          .join(',')
      );
    }
    fs.writeFileSync(MASTER_INVENTORY_CSV_PATH, masterRows.join('\n') + '\n', 'utf8');

    const metrics = {
      status: failures.length === 0 ? 'PASS' : 'FAIL',
      origin: PRODUCTION_ORIGIN,
      indexablePagesAudited: results.size,
      totalCsvRows: rows.length - 1,
      duplicateTitlesCount: duplicateTitles.length,
      duplicateDescriptionsCount: duplicateDescs.length,
      orphanPagesCount: orphanPaths.length,
      orphanPaths,
      maxCrawlDepthFromRoots: maxDepth,
      minInboundLinks: Math.min(...inboundCounts.values()),
      benchmarkTotalQueries: benchmark.queries.length,
      benchmarkPassedQueries: benchmarkPassed,
      benchmarkFailures,
      failures,
    };
    fs.writeFileSync(SUMMARY_OUTPUT_PATH, JSON.stringify(metrics, null, 2) + '\n', 'utf8');
    console.log(JSON.stringify(metrics, null, 2));

    if (failures.length > 0) {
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
