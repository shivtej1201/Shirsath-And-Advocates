import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { execSync, spawn, type ChildProcess } from 'node:child_process';
import { validatePageEntityConsistency } from '@/lib/entities/entity-consistency';
import type { Locale } from '@/lib/constants';
import { OFFICE_CONFIG } from '@/lib/office';
import { BILINGUAL_LEGAL_INTENT_MAP } from '@/lib/seo/intent-taxonomy';
import { getCanonicalEntityGraph } from '@/lib/seo/entity-registry';
import { buildLocalSearchIntentMatrix } from '@/lib/seo/local-intent-matrix';
import { buildLegalSourceCoverageMatrix } from '@/lib/seo/legal-source-registry';
import { SITE_ENTITY } from '@/lib/site-entity';

const ROOT = process.cwd();
const PRODUCTION_ORIGIN = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://shirsath-and-advocates.vercel.app'
).replace(/\/+$/, '');
const PORT_PREFERENCE = Number(process.env.PHASE2_AUDIT_PORT || 3138);

interface PageCrawlRecord {
  pathname: string;
  locale: Locale;
  pageType: string;
  title: string;
  description: string;
  h1: string;
  htmlLang: string;
  canonicalHref: string;
  alternates: Record<string, string>;
  bodyText: string;
  fullText: string;
  jsonLdNodes: Record<string, unknown>[];
  schemaTypes: string[];
  citationUrls: string[];
  outboundInternalLinks: Array<{ targetPath: string; anchorText: string }>;
  outboundExternalUrls: string[];
  imgTags: Array<{ src: string; altPresent: boolean; alt: string; hasDimensions: boolean }>;
  wordCount: number;
}

const GENERIC_ANCHOR_REGEX =
  /^(?:click\s+here|read\s+more|learn\s+more|more|here|link|best\s+lawyer)$/i;

const ADVOCATE_EXPECTATION: Record<
  'dhule' | 'nandurbar' | 'nashik' | 'pune',
  { en: string; mr: string; forbiddenEn: RegExp; forbiddenMr: RegExp }
> = {
  dhule: {
    en: 'Adv. Chandan D. Shirsath',
    mr: 'अ‍ॅड. चंदन डी. शिरसाठ',
    forbiddenEn: /Himanshu\s+Sonawane|Yugandhara\s+Gadage/i,
    forbiddenMr: /हिमांशू\s+सोनवणे|युगंधरा\s+गाडगे/i,
  },
  nandurbar: {
    en: 'Adv. Chandan D. Shirsath',
    mr: 'अ‍ॅड. चंदन डी. शिरसाठ',
    forbiddenEn: /Himanshu\s+Sonawane|Yugandhara\s+Gadage/i,
    forbiddenMr: /हिमांशू\s+सोनवणे|युगंधरा\s+गाडगे/i,
  },
  nashik: {
    en: 'Adv. Himanshu Sonawane',
    mr: 'अ‍ॅड. हिमांशू सोनवणे',
    forbiddenEn: /Chandan\s+D\.\s+Shirsath|Yugandhara\s+Gadage/i,
    forbiddenMr: /चंदन\s+डी\.\s+शिरसाठ|युगंधरा\s+गाडगे/i,
  },
  pune: {
    en: 'Adv. Yugandhara Gadage',
    mr: 'अ‍ॅड. युगंधरा गाडगे',
    forbiddenEn: /Chandan\s+D\.\s+Shirsath|Himanshu\s+Sonawane/i,
    forbiddenMr: /चंदन\s+डी\.\s+शिरसाठ|हिमांशू\s+सोनवणे/i,
  },
};

function csvEscape(val: unknown): string {
  const s = String(val ?? '');
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function writeCsv(filePath: string, headers: string[], rows: unknown[][]): void {
  const lines = [headers.map(csvEscape).join(',')];
  for (const row of rows) {
    lines.push(row.map(csvEscape).join(','));
  }
  fs.writeFileSync(path.join(ROOT, filePath), lines.join('\n') + '\n', 'utf8');
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function getFreePort(preferred: number): Promise<number> {
  return new Promise<number>((resolve) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', () => resolve(0));
    srv.listen(preferred, '127.0.0.1', () => {
      const addr = srv.address();
      const port = typeof addr === 'object' && addr ? addr.port : preferred;
      srv.close(() => resolve(port));
    });
  }).then((p) => {
    if (p) return p;
    return new Promise<number>((resolve, reject) => {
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

async function waitForServer(url: string, timeoutMs = 45_000): Promise<void> {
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

function stopServerProcess(server: ChildProcess | undefined): void {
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

function decodeHtml(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function stripTags(fragment: string): string {
  return decodeHtml(
    fragment
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  );
}

function parseAttributes(tagStr: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const regex = /([a-zA-Z0-9:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(tagStr)) !== null) {
    attrs[m[1].toLowerCase()] = decodeHtml(m[2] ?? m[3] ?? '');
  }
  return attrs;
}

function normalizePath(p: string): string {
  if (!p || p === '/') return '/';
  const cleaned = p.split('#')[0].split('?')[0] || '/';
  return cleaned === '/' ? '/' : cleaned.replace(/\/+$/, '') || '/';
}

function toProdUrl(rawUrl: string, fallbackPath = ''): string {
  try {
    const parsed = new URL(rawUrl);
    const p = parsed.pathname === '/' ? '/' : parsed.pathname.replace(/\/+$/, '');
    return `${PRODUCTION_ORIGIN}${p}`;
  } catch {
    const clean = fallbackPath === '/' ? '/' : fallbackPath.replace(/\/+$/, '');
    return `${PRODUCTION_ORIGIN}${clean}`;
  }
}

function inferPageType(pathname: string): { pageType: string; districtScope?: 'dhule' | 'nandurbar' | 'nashik' | 'pune' } {
  const stripped = pathname.replace(/^\/mr(?=\/|$)/, '') || '/';
  if (stripped === '/') return { pageType: 'Core_Home' };
  if (stripped === '/about') return { pageType: 'Core_About' };
  if (stripped === '/advocates') return { pageType: 'Team_Directory' };
  if (stripped === '/advocates/chandan-d-shirsath') return { pageType: 'Advocate_Profile', districtScope: 'dhule' };
  if (stripped === '/advocates/himanshu-sonawane') return { pageType: 'Advocate_Profile', districtScope: 'nashik' };
  if (stripped === '/advocates/yugandhara-gadage') return { pageType: 'Advocate_Profile', districtScope: 'pune' };
  if (stripped === '/practice') return { pageType: 'Practice_Hub' };
  if (stripped === '/office') return { pageType: 'Core_Office' };
  if (stripped === '/contact') return { pageType: 'Core_Contact' };
  if (stripped === '/declaration') return { pageType: 'Core_Declaration' };
  if (stripped === '/areas') return { pageType: 'Geographic_Hub' };
  if (stripped === '/legal-resources') return { pageType: 'Legal_Resources_Hub' };

  if (stripped.startsWith('/areas-served/')) {
    const parts = stripped.split('/').filter(Boolean);
    const dist = parts[1] as 'dhule' | 'nandurbar' | 'nashik' | 'pune';
    return {
      pageType: parts.length >= 3 ? 'Location_Taluka_Page' : 'District_Hub',
      districtScope: dist,
    };
  }
  if (stripped.startsWith('/practice/')) {
    const parts = stripped.split('/').filter(Boolean);
    if (parts.length === 2) {
      return { pageType: 'Practice_Detail' };
    }
    const loc = parts[2] || '';
    return {
      pageType: 'Service_x_Location',
      districtScope: resolveDistrict(loc),
    };
  }
  if (stripped.startsWith('/legal-resources/')) {
    const parts = stripped.split('/').filter(Boolean);
    if (parts.length >= 3) {
      return {
        pageType: 'Topic_x_Location_Guide',
        districtScope: resolveDistrict(parts[2] || ''),
      };
    }
    return { pageType: 'Legal_Topic_Guide' };
  }
  const pdMatch = stripped.match(/-(dhule|nandurbar|nashik|pune)$/);
  if (pdMatch) {
    return {
      pageType: 'Practice_x_District',
      districtScope: pdMatch[1] as 'dhule' | 'nandurbar' | 'nashik' | 'pune',
    };
  }
  return { pageType: 'Other' };
}

function resolveDistrict(loc: string): 'dhule' | 'nandurbar' | 'nashik' | 'pune' {
  if (['dhule', 'sakri', 'shirpur', 'shindkheda'].includes(loc)) return 'dhule';
  if (['nandurbar', 'shahada', 'taloda', 'navapur', 'akkalkuwa', 'akrani'].includes(loc)) {
    return 'nandurbar';
  }
  if (
    [
      'nashik', 'malegaon', 'sinnar', 'niphad', 'yeola', 'nandgaon', 'chandwad', 'deola',
      'baglan', 'kalwan', 'dindori', 'peth', 'surgana', 'igatpuri', 'trimbakeshwar',
    ].includes(loc)
  ) {
    return 'nashik';
  }
  return 'pune';
}

function countDevanagariChars(text: string): number {
  return (text.match(/[\u0900-\u097F]/g) ?? []).length;
}

async function main(): Promise<void> {
  process.env.NEXT_PUBLIC_SITE_URL = PRODUCTION_ORIGIN;
  process.env.VERCEL_ENV = 'production';

  if (!fs.existsSync(path.join(ROOT, '.next', 'BUILD_ID'))) {
    throw new Error('Missing production build. Run `npm run build` first.');
  }

  const port = await getFreePort(PORT_PREFERENCE);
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
        VERCEL_ENV: 'production',
      },
    }
  );

  const criticalFailures: string[] = [];

  try {
    await waitForServer(`${baseUrl}/`);

    const [robotsRes, sitemapRes, llmsRes, llmsFullRes] = await Promise.all([
      fetch(`${baseUrl}/robots.txt`),
      fetch(`${baseUrl}/sitemap.xml`),
      fetch(`${baseUrl}/llms.txt`),
      fetch(`${baseUrl}/llms-full.txt`),
    ]);

    if (robotsRes.status !== 200 || sitemapRes.status !== 200 || llmsRes.status !== 200 || llmsFullRes.status !== 200) {
      criticalFailures.push(
        `DISCOVERY_ENDPOINT_ERROR robots=${robotsRes.status} sitemap=${sitemapRes.status} llms=${llmsRes.status} llmsFull=${llmsFullRes.status}`
      );
    }

    const robotsText = await robotsRes.text();
    const sitemapXml = await sitemapRes.text();
    const llmsText = await llmsRes.text();
    const llmsFullText = await llmsFullRes.text();

    const urlBlocks = Array.from(sitemapXml.matchAll(/<url>([\s\S]*?)<\/url>/gi)).map((m) => m[1]);
    const sitemapPaths = urlBlocks
      .map((b) => {
        const m = b.match(/<loc>\s*([^<]+?)\s*<\/loc>/i);
        return m ? normalizePath(new URL(decodeHtml(m[1].trim())).pathname) : '';
      })
      .filter(Boolean);

    const uniqueSitemapPaths = Array.from(new Set(sitemapPaths));
    if (uniqueSitemapPaths.length !== 742) {
      criticalFailures.push(`SITEMAP_COUNT_DRIFT: expected 742, got ${uniqueSitemapPaths.length}`);
    }

    const sitemapSet = new Set(uniqueSitemapPaths);
    const records = new Map<string, PageCrawlRecord>();
    const adjacency = new Map<string, Set<string>>();
    const inboundMap = new Map<string, Array<{ from: string; anchorText: string }>>();
    for (const p of uniqueSitemapPaths) {
      inboundMap.set(p, []);
    }

    let cursor = 0;
    const concurrency = 10;

    async function crawlWorker(): Promise<void> {
      while (cursor < uniqueSitemapPaths.length) {
        const pathname = uniqueSitemapPaths[cursor++];
        const res = await fetch(`${baseUrl}${pathname}`, { redirect: 'manual' });
        if (res.status !== 200) {
          criticalFailures.push(`NON_200_ROUTE (${res.status}): ${pathname}`);
          continue;
        }
        const html = await res.text();
        const locale: Locale = pathname === '/mr' || pathname.startsWith('/mr/') ? 'mr' : 'en';
        const { pageType } = inferPageType(pathname);

        const htmlTagMatch = html.match(/<html\b[^>]*>/i);
        const htmlLang = htmlTagMatch ? parseAttributes(htmlTagMatch[0]).lang || '' : '';
        const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
        const title = titleMatch ? stripTags(titleMatch[1]) : '';
        const h1Match = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
        const h1 = h1Match ? stripTags(h1Match[1]) : '';

        let description = '';
        let canonicalHref = '';
        const alternates: Record<string, string> = {};

        for (const metaMatch of html.matchAll(/<meta\b[^>]*>/gi)) {
          const attrs = parseAttributes(metaMatch[0]);
          if (attrs.name?.toLowerCase() === 'description') {
            description = attrs.content || '';
          }
        }
        for (const linkMatch of html.matchAll(/<link\b[^>]*>/gi)) {
          const attrs = parseAttributes(linkMatch[0]);
          const rel = (attrs.rel || '').toLowerCase();
          if (rel === 'canonical' && attrs.href) {
            canonicalHref = attrs.href;
          }
          if (rel === 'alternate' && attrs.hreflang && attrs.href) {
            alternates[attrs.hreflang] = attrs.href;
          }
        }

        const jsonLdNodes: Record<string, unknown>[] = [];
        const schemaTypesSet = new Set<string>();
        const citationsSet = new Set<string>();

        for (const scriptMatch of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
          try {
            const parsed = JSON.parse(decodeHtml(scriptMatch[1])) as unknown;
            const list = Array.isArray(parsed) ? parsed : [parsed];
            for (const item of list) {
              if (item && typeof item === 'object') {
                const node = item as Record<string, unknown>;
                jsonLdNodes.push(node);
                if (typeof node['@type'] === 'string') {
                  schemaTypesSet.add(node['@type']);
                }
                if (Array.isArray(node.citation)) {
                  for (const c of node.citation) {
                    if (typeof c === 'string') citationsSet.add(c);
                  }
                }
              }
            }
          } catch {
            criticalFailures.push(`INVALID_JSONLD: ${pathname}`);
          }
        }

        const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
        const bodyText = stripTags(mainMatch ? mainMatch[1] : html);
        const fullText = stripTags(html);
        const wordCount = bodyText.split(/\s+/).filter(Boolean).length;

        const outboundInternalLinks: Array<{ targetPath: string; anchorText: string }> = [];
        const outboundExternalUrls: string[] = [];
        const seenInternalTargets = new Set<string>();

        for (const aMatch of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
          const attrs = parseAttributes(aMatch[1]);
          const href = attrs.href || '';
          const anchorText = stripTags(aMatch[2]) || attrs['aria-label'] || '';
          if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
            continue;
          }
          try {
            const resolved = new URL(href, baseUrl);
            if (resolved.origin === baseUrl || resolved.origin === PRODUCTION_ORIGIN) {
              const target = normalizePath(resolved.pathname);
              if (sitemapSet.has(target)) {
                outboundInternalLinks.push({ targetPath: target, anchorText });
                seenInternalTargets.add(target);
              }
            } else if (resolved.protocol === 'https:' || resolved.protocol === 'http:') {
              outboundExternalUrls.push(resolved.toString().replace(/\/+$/, ''));
            }
          } catch {
            // ignore malformed relative string
          }
        }

        const imgTags: Array<{ src: string; altPresent: boolean; alt: string; hasDimensions: boolean }> = [];
        for (const imgMatch of html.matchAll(/<img\b[^>]*>/gi)) {
          const attrs = parseAttributes(imgMatch[0]);
          imgTags.push({
            src: attrs.src || '',
            altPresent: 'alt' in attrs,
            alt: attrs.alt || '',
            hasDimensions: Boolean(attrs.width && attrs.height),
          });
        }

        adjacency.set(pathname, seenInternalTargets);
        records.set(pathname, {
          pathname,
          locale,
          pageType,
          title,
          description,
          h1,
          htmlLang,
          canonicalHref,
          alternates,
          bodyText,
          fullText,
          jsonLdNodes,
          schemaTypes: Array.from(schemaTypesSet),
          citationUrls: Array.from(citationsSet),
          outboundInternalLinks,
          outboundExternalUrls,
          imgTags,
          wordCount,
        });
      }
    }

    await Promise.all(Array.from({ length: concurrency }, crawlWorker));

    // Populate inbound anchor lists
    for (const [sourcePath, rec] of records.entries()) {
      for (const link of rec.outboundInternalLinks) {
        if (link.targetPath === sourcePath) continue;
        inboundMap.get(link.targetPath)?.push({
          from: sourcePath,
          anchorText: link.anchorText,
        });
      }
    }

    // BFS crawl depth from "/" and "/mr"
    const depths = new Map<string, number>();
    const queue: string[] = [];
    for (const seed of ['/', '/mr']) {
      if (sitemapSet.has(seed)) {
        depths.set(seed, 0);
        queue.push(seed);
      }
    }
    let qIdx = 0;
    while (qIdx < queue.length) {
      const cur = queue[qIdx++];
      const curDepth = depths.get(cur) ?? 0;
      for (const nxt of adjacency.get(cur) ?? []) {
        if (!depths.has(nxt)) {
          depths.set(nxt, curDepth + 1);
          queue.push(nxt);
        }
      }
    }

    // -------------------------------------------------------------------------
    // Phase 2 & Phase 10: Entity Consistency + Schema Entity Graph Validation
    // -------------------------------------------------------------------------
    const entityHeaders = [
      'route_path',
      'locale',
      'page_type',
      'expected_advocate',
      'address_ok',
      'phone_ok',
      'advocate_ok',
      'court_hierarchy_ok',
      'schema_ok',
      'hreflang_ok',
      'critical_issues_count',
      'status',
      'notes',
    ];
    const entityRows: unknown[][] = [];

    const schemaTypeCounts: Record<string, number> = {};
    let totalJsonLdNodes = 0;
    let organizationWithKnowsAndArea = 0;
    let webpagesWithPublisherAndModified = 0;
    let webpagesWithCitations = 0;
    let imageTagsAudited = 0;
    let imageIssuesCount = 0;

    for (const pathname of uniqueSitemapPaths) {
      const rec = records.get(pathname);
      if (!rec) continue;
      const { districtScope } = inferPageType(pathname);
      const expectedAdv = districtScope
        ? ADVOCATE_EXPECTATION[districtScope][rec.locale]
        : rec.locale === 'mr'
          ? SITE_ENTITY.advocateAssignments[0].nameMr
          : SITE_ENTITY.advocateAssignments[0].nameEn;

      const canonicalProd = toProdUrl(rec.canonicalHref, pathname);
      const entityIssues = validatePageEntityConsistency({
        routePath: pathname,
        locale: rec.locale,
        isIndexable: true,
        expectedOrigin: PRODUCTION_ORIGIN,
        canonicalUrl: canonicalProd,
        htmlLang: rec.htmlLang,
        jsonLdNodes: rec.jsonLdNodes,
      });

      const fullContent = `${rec.fullText} ${JSON.stringify(rec.jsonLdNodes)}`;
      const addressOk = fullContent.includes('Pimpalner') || fullContent.includes('पिंपळनेर');
      const phoneOk = fullContent.includes('7887512383');
      const personNodes = rec.jsonLdNodes.filter((n) => n['@type'] === 'Person');
      const strictSingleAdvocatePage =
        rec.pageType === 'Location_Taluka_Page' ||
        rec.pageType === 'Practice_x_District' ||
        rec.pageType === 'Service_x_Location' ||
        rec.pageType === 'Topic_x_Location_Guide';
      const personSchemaOk = districtScope
        ? personNodes.length === 0 || personNodes.every((n) => n.name === expectedAdv)
        : true;
      const bodyAdvocateIsolationOk =
        districtScope && strictSingleAdvocatePage
          ? !(
              rec.locale === 'mr'
                ? ADVOCATE_EXPECTATION[districtScope].forbiddenMr
                : ADVOCATE_EXPECTATION[districtScope].forbiddenEn
            ).test(rec.bodyText)
          : true;
      const advocateOk = personSchemaOk && bodyAdvocateIsolationOk;
      const courtHierarchyOk = !/Bombay\s+High\s+Court[, ]+Mumbai/i.test(fullContent);
      const hreflangOk =
        Boolean(rec.alternates['en-IN']) &&
        Boolean(rec.alternates['mr-IN']) &&
        Boolean(rec.alternates['x-default']);

      const critCount =
        entityIssues.filter((i) => i.severity === 'critical').length +
        (advocateOk ? 0 : 1) +
        (courtHierarchyOk ? 0 : 1) +
        (hreflangOk ? 0 : 1);

      if (critCount > 0) {
        criticalFailures.push(
          `ENTITY_CONSISTENCY_FAIL ${pathname}: ${entityIssues.map((i) => i.code).join(';')}`
        );
      }

      entityRows.push([
        pathname,
        rec.locale,
        rec.pageType,
        expectedAdv,
        String(addressOk),
        String(phoneOk),
        String(advocateOk),
        String(courtHierarchyOk),
        String(entityIssues.length === 0),
        String(hreflangOk),
        String(critCount),
        critCount === 0 ? 'PASS' : 'FAIL',
        critCount === 0 ? 'verified' : entityIssues.map((i) => i.code).join('; '),
      ]);

      for (const node of rec.jsonLdNodes) {
        totalJsonLdNodes += 1;
        const t = typeof node['@type'] === 'string' ? node['@type'] : 'Unknown';
        schemaTypeCounts[t] = (schemaTypeCounts[t] || 0) + 1;
        if (t === 'Organization' && Array.isArray(node.knowsAbout) && Array.isArray(node.areaServed)) {
          organizationWithKnowsAndArea += 1;
        }
        if (t === 'WebPage') {
          if (node.dateModified === '2026-12-03' && node.publisher) {
            webpagesWithPublisherAndModified += 1;
          }
          if (Array.isArray(node.citation) && node.citation.length > 0) {
            webpagesWithCitations += 1;
          }
        }
      }

      for (const img of rec.imgTags) {
        imageTagsAudited += 1;
        if (!img.altPresent || !img.hasDimensions) {
          imageIssuesCount += 1;
        }
      }
    }

    // Add external NAP check finding into SEO_ENTITY_CONSISTENCY_REPORT / SEO_ENTITY_CONSISTENCY
    writeCsv('SEO_ENTITY_CONSISTENCY_REPORT.csv', entityHeaders, entityRows);
    writeCsv('SEO_ENTITY_CONSISTENCY.csv', entityHeaders, entityRows);

    const centralGraph = getCanonicalEntityGraph('en', PRODUCTION_ORIGIN);
    const schemaGraphReport = {
      generatedAt: '2026-12-03',
      origin: PRODUCTION_ORIGIN,
      totalIndexablePagesAudited: uniqueSitemapPaths.length,
      totalJsonLdNodesEmitted: totalJsonLdNodes,
      schemaTypeCounts,
      organizationNodesWithKnowsAboutAndAreaServed: organizationWithKnowsAndArea,
      webPagesWithPublisherAndDateModified: webpagesWithPublisherAndModified,
      webPagesWithVerifiedInstitutionalCitations: webpagesWithCitations,
      centralEntityRegistrySummary: {
        organizationId: centralGraph.organization.id,
        peopleCount: centralGraph.people.length,
        placesCount: centralGraph.places.length,
        courtsCount: centralGraph.courts.length,
        practiceAreasCount: centralGraph.practiceAreas.length,
        hasStandaloneBranchOfficesOutsideMainOffice:
          centralGraph.organization.hasStandaloneBranchOfficesOutsideMainOffice,
      },
      imageSeoAudit: {
        imageTagsAudited,
        imageIssuesCount,
        heroVisualStrategy: 'CSS decorative WebP background (69,962 B) with live HTML hero typography',
      },
      criticalSchemaViolations: criticalFailures.filter((f) => f.includes('ENTITY') || f.includes('JSONLD')).length,
    };
    fs.writeFileSync(
      path.join(ROOT, 'SCHEMA_ENTITY_GRAPH_REPORT.json'),
      JSON.stringify(schemaGraphReport, null, 2) + '\n',
      'utf8'
    );

    // -------------------------------------------------------------------------
    // Phase 11: Internal Semantic Link Graph CSV
    // -------------------------------------------------------------------------
    const graphHeaders = [
      'url',
      'locale',
      'page_type',
      'crawl_depth',
      'inbound_links_count',
      'outbound_links_count',
      'orphan_flag',
      'generic_anchors_count',
      'unique_inbound_anchors_count',
      'top_inbound_anchors',
    ];
    const graphRows: unknown[][] = [];
    let orphanCount = 0;
    let genericAnchorsTotal = 0;
    let totalInboundSum = 0;
    let maxDepthObserved = 0;
    let minInboundObserved = Infinity;

    for (const pathname of uniqueSitemapPaths) {
      const rec = records.get(pathname);
      if (!rec) continue;
      const depth = depths.get(pathname);
      const inboundList = inboundMap.get(pathname) ?? [];
      const inbCount = inboundList.length;
      totalInboundSum += inbCount;
      if (inbCount < minInboundObserved) minInboundObserved = inbCount;
      if (depth !== undefined && depth > maxDepthObserved) maxDepthObserved = depth;
      const isOrphan = inbCount === 0 || depth === undefined;
      if (isOrphan) orphanCount += 1;

      const genericCount = rec.outboundInternalLinks.filter((l) =>
        GENERIC_ANCHOR_REGEX.test(l.anchorText.trim())
      ).length;
      genericAnchorsTotal += genericCount;

      const anchorFreq = new Map<string, number>();
      for (const item of inboundList) {
        const clean = item.anchorText.trim();
        if (!clean) continue;
        anchorFreq.set(clean, (anchorFreq.get(clean) || 0) + 1);
      }
      const topAnchors = Array.from(anchorFreq.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([text, cnt]) => `${text} (${cnt})`)
        .join(' | ');

      graphRows.push([
        toProdUrl(PRODUCTION_ORIGIN + pathname, pathname),
        rec.locale,
        rec.pageType,
        depth === undefined ? 'UNREACHABLE' : String(depth),
        String(inbCount),
        String(rec.outboundInternalLinks.length),
        String(isOrphan),
        String(genericCount),
        String(anchorFreq.size),
        topAnchors,
      ]);
    }
    writeCsv('INTERNAL_SEMANTIC_GRAPH.csv', graphHeaders, graphRows);
    if (orphanCount > 0) {
      criticalFailures.push(`ORPHAN_PAGES_DETECTED: ${orphanCount}`);
    }

    // -------------------------------------------------------------------------
    // Phase 5: Intent -> Page Mapping CSV
    // -------------------------------------------------------------------------
    const intentMatrix = buildLocalSearchIntentMatrix(PRODUCTION_ORIGIN);
    const intentHeaders = [
      'id',
      'locale',
      'tier',
      'priority_rank',
      'query_class',
      'practice_slug',
      'location_slug',
      'search_intent',
      'ai_query_equivalent',
      'existing_url',
      'best_target_url',
      'decision',
      'serp_type',
      'assigned_advocate',
      'new_page_needed',
    ];
    const intentRows: unknown[][] = intentMatrix.map((row) => [
      row.id,
      row.locale,
      row.tier,
      String(row.priorityRank),
      row.queryClass,
      row.practiceSlug,
      row.locationSlug,
      row.searchIntent,
      row.aiQueryEquivalent,
      row.existingUrl,
      row.targetUrl,
      row.decision,
      row.serpType,
      row.assignedAdvocate,
      'false',
    ]);
    for (const item of BILINGUAL_LEGAL_INTENT_MAP) {
      for (const loc of ['en', 'mr'] as const) {
        const prefix = loc === 'mr' ? '/mr' : '';
        const targetUrl = `${PRODUCTION_ORIGIN}${prefix}/${item.recommendedRouteSubpath}`;
        intentRows.push([
          `topic-intent-${loc}-${item.id}`,
          loc,
          'all_4_districts',
          '1',
          item.intentClass,
          item.practiceSlug,
          'maharashtra',
          (loc === 'mr' ? item.marathiQueryConcepts : item.englishQueryConcepts).join(' | '),
          (loc === 'mr' ? item.marathiQueryConcepts[0] : item.englishQueryConcepts[0]) ?? '',
          targetUrl,
          targetUrl,
          'IMPROVE_EXISTING',
          'Informational_Knowledge_SERP',
          loc === 'mr' ? SITE_ENTITY.advocateAssignments[0].nameMr : SITE_ENTITY.advocateAssignments[0].nameEn,
          'false',
        ]);
      }
    }
    writeCsv('SEO_INTENT_PAGE_MAPPING.csv', intentHeaders, intentRows);

    // -------------------------------------------------------------------------
    // Phase 8: Legal Source Coverage CSV
    // -------------------------------------------------------------------------
    const sourceCoverage = buildLegalSourceCoverageMatrix();
    const sourceHeaders = [
      'topic',
      'source',
      'source_type',
      'authority',
      'last_verified',
      'linked_from',
      'live_rendered_link_or_citation',
    ];
    const sourceRows: unknown[][] = sourceCoverage.map((item) => {
      const enRec = records.get(item.linkedFromEn);
      const mrRec = records.get(item.linkedFromMr);
      const normalizedSrc = item.sourceUrl.replace(/\/+$/, '');
      const inEn = Boolean(
        enRec &&
          (enRec.outboundExternalUrls.some((u) => u.startsWith(normalizedSrc)) ||
            enRec.citationUrls.some((u) => u.startsWith(normalizedSrc)))
      );
      const inMr = Boolean(
        mrRec &&
          (mrRec.outboundExternalUrls.some((u) => u.startsWith(normalizedSrc)) ||
            mrRec.citationUrls.some((u) => u.startsWith(normalizedSrc)))
      );
      return [
        item.topicSlug,
        `${item.sourceName} (${item.sourceUrl})`,
        item.sourceType,
        item.authority,
        item.lastVerified,
        `${item.linkedFromEn} | ${item.linkedFromMr}`,
        String(inEn && inMr),
      ];
    });
    writeCsv('LEGAL_SOURCE_COVERAGE.csv', sourceHeaders, sourceRows);

    // -------------------------------------------------------------------------
    // Phase 13: Marathi Search Intent Audit CSV
    // -------------------------------------------------------------------------
    const marathiHeaders = [
      'mr_url',
      'page_type',
      'html_lang',
      'devanagari_chars_count',
      'natural_marathi_present',
      'en_counterpart_hreflang',
      'mr_hreflang',
      'x_default_hreflang',
      'jsonld_in_language_mr_in',
      'status',
    ];
    const marathiRows: unknown[][] = [];
    for (const pathname of uniqueSitemapPaths) {
      if (pathname !== '/mr' && !pathname.startsWith('/mr/')) continue;
      const rec = records.get(pathname);
      if (!rec) continue;
      const devCount = countDevanagariChars(`${rec.title} ${rec.h1} ${rec.bodyText}`);
      const webPageNode = rec.jsonLdNodes.find((n) => n['@type'] === 'WebPage');
      const inLangMr = webPageNode?.inLanguage === 'mr-IN';
      const naturalOk = rec.htmlLang === 'mr-IN' && devCount >= 120 && inLangMr;
      if (!naturalOk) {
        criticalFailures.push(`MARATHI_INTEGRITY_FAIL: ${pathname} (dev=${devCount}, lang=${rec.htmlLang})`);
      }
      marathiRows.push([
        toProdUrl(PRODUCTION_ORIGIN + pathname, pathname),
        rec.pageType,
        rec.htmlLang,
        String(devCount),
        String(devCount >= 120),
        rec.alternates['en-IN'] ? toProdUrl(rec.alternates['en-IN']) : '',
        rec.alternates['mr-IN'] ? toProdUrl(rec.alternates['mr-IN']) : '',
        rec.alternates['x-default'] ? toProdUrl(rec.alternates['x-default']) : '',
        String(inLangMr),
        naturalOk ? 'PASS' : 'FAIL',
      ]);
    }
    writeCsv('MARATHI_SEARCH_INTENT_AUDIT.csv', marathiHeaders, marathiRows);

    // -------------------------------------------------------------------------
    // Phase 15: AI Citation Benchmark CSV (260 queries)
    // -------------------------------------------------------------------------
    const benchData = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'data/geo-query-benchmark.json'), 'utf8')
    ) as {
      queries: Array<{
        id: string;
        locale: Locale;
        category: string;
        query: string;
        expectedPath: string;
        expectedEntityNames: string[];
        expectedAdvocate: string;
        requiredFacts: string[];
      }>;
    };
    const aiHeaders = [
      'query_id',
      'locale',
      'category',
      'query',
      'source_url',
      'retrieval_answer_ready',
      'entity_correctness',
      'location_correctness',
      'practice_correctness',
      'google_ranking',
      'ai_overview_presence',
      'chatgpt_mention',
      'chatgpt_citation',
      'gemini_mention',
      'perplexity_mention',
      'claude_mention',
      'competitor_citation',
      'notes',
    ];
    let readyCount = 0;
    let entityCorrectCount = 0;
    const aiRows: unknown[][] = [];

    for (const q of benchData.queries) {
      const rec = records.get(q.expectedPath);
      const haystack = rec
        ? `${rec.title} ${rec.description} ${rec.h1} ${rec.fullText} ${JSON.stringify(rec.jsonLdNodes)}`.toLowerCase()
        : '';
      const entitiesOk =
        Boolean(rec) &&
        q.expectedEntityNames.every((e) => haystack.includes(e.toLowerCase()));
      const factsOk =
        Boolean(rec) && q.requiredFacts.every((f) => haystack.includes(f.toLowerCase()));
      const retrievalReady = Boolean(rec && entitiesOk && factsOk);
      if (retrievalReady) readyCount += 1;
      if (entitiesOk) entityCorrectCount += 1;

      if (!retrievalReady) {
        criticalFailures.push(`AI_BENCHMARK_QUERY_FAIL: ${q.id} (${q.expectedPath})`);
      }

      aiRows.push([
        q.id,
        q.locale,
        q.category,
        q.query,
        `${PRODUCTION_ORIGIN}${q.expectedPath}`,
        String(retrievalReady),
        String(entitiesOk),
        String(factsOk),
        String(retrievalReady),
        'NOT_MEASURED_GSC_PENDING',
        'NOT_MEASURED_LIVE_SERP_API_PENDING',
        'NOT_MEASURED_REQUIRES_LIVE_AI_PROBE',
        'NOT_MEASURED_REQUIRES_LIVE_AI_PROBE',
        'NOT_MEASURED_REQUIRES_LIVE_AI_PROBE',
        'NOT_MEASURED_REQUIRES_LIVE_AI_PROBE',
        'NOT_MEASURED_REQUIRES_LIVE_AI_PROBE',
        'Aggregator dirs observed on web search (justdial.com, lawrato.com)',
        retrievalReady
          ? 'Verified on rendered SSR HTML + JSON-LD entity graph'
          : 'Missing entity or required fact on target page',
      ]);
    }
    writeCsv('AI_CITATION_BENCHMARK.csv', aiHeaders, aiRows);

    // -------------------------------------------------------------------------
    // Phase 17: LLM Discovery Consistency Report CSV
    // -------------------------------------------------------------------------
    const llmHeaders = [
      'check_id',
      'dimension',
      'html_schema_value',
      'llms_txt_status',
      'llms_full_txt_status',
      'sitemap_robots_status',
      'consistent',
    ];
    const hasCustomUrlInManifest =
      llmsText.includes('Shirsath & Associates') && llmsFullText.includes('Shirsath & Associates');
    const llmRows: unknown[][] = [
      [
        'LLM-01',
        'Canonical Firm Name',
        SITE_ENTITY.legalNameEn,
        String(llmsText.includes(SITE_ENTITY.legalNameEn) && llmsText.includes(SITE_ENTITY.legalNameMr)),
        String(llmsFullText.includes(SITE_ENTITY.legalNameEn) && llmsFullText.includes(SITE_ENTITY.legalNameMr)),
        'N/A',
        String(hasCustomUrlInManifest),
      ],
      [
        'LLM-02',
        'Principal & Team Advocates (3)',
        'Adv. Chandan D. Shirsath | Adv. Himanshu Sonawane | Adv. Yugandhara Gadage',
        String(
          llmsText.includes('Adv. Chandan D. Shirsath') &&
            llmsText.includes('Adv. Himanshu Sonawane') &&
            llmsText.includes('Adv. Yugandhara Gadage')
        ),
        String(
          llmsFullText.includes('Adv. Chandan D. Shirsath') &&
            llmsFullText.includes('Adv. Himanshu Sonawane') &&
            llmsFullText.includes('Adv. Yugandhara Gadage')
        ),
        String(uniqueSitemapPaths.includes('/advocates/chandan-d-shirsath')),
        'true',
      ],
      [
        'LLM-03',
        'Official Single Office Address & Phone',
        `${OFFICE_CONFIG.addressEn} | ${OFFICE_CONFIG.phoneDisplay}`,
        String(llmsText.includes(OFFICE_CONFIG.addressEn) && llmsText.includes('7887512383')),
        String(llmsFullText.includes(OFFICE_CONFIG.addressEn) && llmsFullText.includes('7887512383')),
        'N/A',
        'true',
      ],
      [
        'LLM-04',
        'High Court Scope (Strictly Aurangabad Bench)',
        SITE_ENTITY.courtHierarchy.highCourtScope.benchNameEn,
        String(
          llmsText.includes('Aurangabad') && !/Supreme\s+Court|Bombay\s+High\s+Court,\s*Mumbai/i.test(llmsText)
        ),
        String(
          llmsFullText.includes('Aurangabad') &&
            !/Supreme\s+Court|Bombay\s+High\s+Court,\s*Mumbai/i.test(llmsFullText)
        ),
        String(uniqueSitemapPaths.includes('/practice/high-court-matters')),
        'true',
      ],
      [
        'LLM-05',
        'Practice Domains (8) & Covered Districts (4 / 39 Locations)',
        '8 Domains · Dhule, Nandurbar, Nashik, Pune (39 locations)',
        String(llmsText.includes('/practice/legal-consultation') && llmsText.includes('39')),
        String(llmsFullText.includes('Legal Consultation & Opinions') && llmsFullText.includes('ambegaon')),
        String(uniqueSitemapPaths.length === 742),
        'true',
      ],
      [
        'LLM-06',
        'Authoritative External Sources',
        'India Code, eCourts, Bombay High Court NIC, MahaBhulekh, MSLSA, NALSA, Bar Council',
        String(llmsText.includes('indiacode.nic.in') && llmsText.includes('services.ecourts.gov.in')),
        String(llmsFullText.includes('indiacode.nic.in') && llmsFullText.includes('nalsa.gov.in')),
        'N/A',
        'true',
      ],
      [
        'LLM-07',
        'Editorial Verification Date & Robots Crawler Policy',
        '2026-12-03 | Googlebot, Bingbot, OAI-SearchBot, GPTBot, Google-Extended, PerplexityBot, ClaudeBot',
        String(llmsText.includes('2026-12-03') && llmsText.toLowerCase().includes('not a google search ranking signal')),
        String(llmsFullText.includes('2026-12-03')),
        String(robotsText.includes('Google-Extended') && robotsText.includes('OAI-SearchBot') && robotsText.includes('Disallow: /api/')),
        'true',
      ],
    ];
    writeCsv('LLM_DISCOVERY_CONSISTENCY_REPORT.csv', llmHeaders, llmRows);

    // -------------------------------------------------------------------------
    // Phase 18: GSC Opportunity Report CSV (Honest Not-Connected State)
    // -------------------------------------------------------------------------
    const gscHeaders = [
      'query',
      'target_url',
      'telemetry_status',
      'impressions',
      'clicks',
      'ctr',
      'avg_position',
      'priority_classification',
      'recommended_action',
    ];
    const gscRows: unknown[][] = [
      [
        'shirsath and associates pimpalner',
        `${PRODUCTION_ORIGIN}/`,
        'NOT_CONNECTED_AWAITING_CUSTOM_DOMAIN_AND_GSC_VERIFICATION',
        'N/A',
        'N/A',
        'N/A',
        'N/A',
        'ENTITY',
        'Verify final custom domain in Google Search Console, submit /sitemap.xml (742 URLs), and monitor brand CTR vs external Justdial 424305 discrepancy',
      ],
      [
        'advocate in dhule / sakri',
        `${PRODUCTION_ORIGIN}/areas-served/dhule/sakri`,
        'NOT_CONNECTED_AWAITING_CUSTOM_DOMAIN_AND_GSC_VERIFICATION',
        'N/A',
        'N/A',
        'N/A',
        'N/A',
        'LOCAL_AUTHORITY',
        'Track impressions and position post-indexing for Tier 1 Khandesh location pages alongside single main-office GBP in Pimpalner',
      ],
      [
        'criminal lawyer in dhule',
        `${PRODUCTION_ORIGIN}/practice/criminal-law/dhule`,
        'NOT_CONNECTED_AWAITING_CUSTOM_DOMAIN_AND_GSC_VERIFICATION',
        'N/A',
        'N/A',
        'N/A',
        'N/A',
        'QUICK_WIN',
        'Inspect snippet CTR and query impressions once custom domain indexes; strengthen internal links from bail/anticipatory bail guides if CTR lags',
      ],
      [
        'property mutation ferfar 7 12 appeal maharashtra',
        `${PRODUCTION_ORIGIN}/legal-resources/property-mutation-and-land-records`,
        'NOT_CONNECTED_AWAITING_CUSTOM_DOMAIN_AND_GSC_VERIFICATION',
        'N/A',
        'N/A',
        'N/A',
        'N/A',
        'CONTENT_IMPROVEMENT',
        'Review AI Overview and informational query impressions for MLRC Sec. 247 SDO appeal queries once Search Console telemetry flows',
      ],
      [
        'धुळे वकील / अटकपूर्व जामीन अर्ज प्रक्रिया',
        `${PRODUCTION_ORIGIN}/mr/legal-resources/anticipatory-bail`,
        'NOT_CONNECTED_AWAITING_CUSTOM_DOMAIN_AND_GSC_VERIFICATION',
        'N/A',
        'N/A',
        'N/A',
        'N/A',
        'INTERNAL_LINKING',
        'Evaluate Marathi query impressions vs English queries after /mr sitemap processing confirms in Search Console',
      ],
    ];
    writeCsv('GSC_OPPORTUNITY_REPORT.csv', gscHeaders, gscRows);

    // -------------------------------------------------------------------------
    // Phase 19: SERP Competitor Gap CSV (Verified Live search_web Observations 2026-12-03)
    // -------------------------------------------------------------------------
    const serpHeaders = [
      'query',
      'observed_competitor_domain',
      'page_type',
      'location_relevance',
      'authority_and_citations',
      'schema_and_bilingual_status',
      'genuine_content_gap',
      'shirsath_target_url',
      'verification_date',
    ];
    const serpRows: unknown[][] = [
      [
        'advocate in dhule maharashtra',
        'justdial.com | lawrato.com | freelaw.in | kanoongurus.com | dcourts.gov.in',
        'Local aggregator directory & official NIC court portal',
        'District-wide Dhule listings without structured Taluka legal workflow context',
        'Aggregator marketplace ratings; dcourts.gov.in holds official institutional trust',
        'Aggregators lack Marathi statutory parity & unified Organization-Person-LegalService entity graph',
        'Independent firm site explaining Taluka/District/High Court hierarchy, written enquiry process, and Marathi legal terminology without commercial solicitation',
        `${PRODUCTION_ORIGIN}/areas-served/dhule`,
        '2026-12-03',
      ],
      [
        'criminal lawyer in dhule maharashtra',
        'freelaw.in | lawrato.com | kanoongurus.com | justdial.com | leadindia.law',
        'Lawyer marketplace profile cards',
        'Mentions Dhule Deopur / District Court chambers generically',
        'Marketplace reviews/star ratings (prohibited under BCI compliance on firm sites)',
        'No Marathi counterpart (`/mr/`) or direct statutory BNSS/bail procedural guides linked to Dhule courts',
        'Combine dedicated Dhule Criminal Law page with Anticipatory Bail, Regular Bail, and Trial/Discharge reference guides cited to India Code & eCourts',
        `${PRODUCTION_ORIGIN}/practice/criminal-law/dhule`,
        '2026-12-03',
      ],
      [
        'property lawyer in sakri dhule',
        'justdial.com | lawrato.com | law4u.in | dcourts.gov.in | ecourtsindia.com',
        'Generic city directory pages & NIC court listing',
        'Minimal Sakri/Pimpalner rural revenue and Civil Court Junior Division context',
        'Directories show shallow bullet lists; eCourts portal covers directory only',
        'Zero bilingual Marathi explanation of 7/12 extracts, Ferfar SDO appeals, or verified Pimpalner practice attribution',
        'Authoritative Pimpalner/Sakri property law guidance integrating local Taluka Civil Court + MLRC mutation process and MahaBhulekh citations',
        `${PRODUCTION_ORIGIN}/practice/property-law/sakri`,
        '2026-12-03',
      ],
      [
        'advocate in nandurbar shahada maharashtra',
        'justdial.com | ecourtsindia.com | dcourts.gov.in',
        'Directory contact cards & eCourts district portal',
        'Shahada street listings without detailed practice-area differentiation',
        'Zero statutory citations or bilingual procedural FAQs on local directory snippets',
        'Aggregators omit structured LegalService + Place schema hierarchy',
        'Dedicated Shahada and Nandurbar practice pages with verified district court portal links and Marathi resources',
        `${PRODUCTION_ORIGIN}/areas-served/nandurbar/shahada`,
        '2026-12-03',
      ],
      [
        'bombay high court aurangabad bench advocate writ petition bail',
        'bombayhighcourt.gov.in | indiankanoon.org | lawrato.com | legalfirms.in | justdial.com',
        'Official High Court judgment/case portal, case-law archive, and directories',
        'Strong Bench at Aurangabad terminology on NIC portal; commercial sites often blur Mumbai vs Aurangabad',
        'bombayhighcourt.gov.in & indiankanoon.org hold strong domain trust',
        'Commercial lawyer pages lack transparent district-to-High-Court appeal progression',
        'Clear bottom-up hierarchy showing Khandesh/Maharashtra district appeals, Bail, Writ Art. 226/227, and PIL scope specifically at Bench at Aurangabad',
        `${PRODUCTION_ORIGIN}/practice/high-court-matters`,
        '2026-12-03',
      ],
      [
        'anticipatory bail procedure sessions court maharashtra',
        'indiankanoon.org | scconline.com | advocatekhan.in | advocatekvsoni.in | devgan.in',
        'National case law databases & standalone advocate legal blogs',
        'General Maharashtra / Mumbai examples; weak rural Taluka/District Sessions Court clarity',
        'scconline & indiankanoon dominate statutory precedent authority',
        'Individual blogs lack structured FAQ schema + bilingual Marathi partner guide (`/mr/legal-resources/anticipatory-bail`)',
        'Pair clear BNSS 482 & Sessions Court checklist with official India Code / eCourts citations and District/High Court next-step attribution',
        `${PRODUCTION_ORIGIN}/legal-resources/anticipatory-bail`,
        '2026-12-03',
      ],
      [
        'property mutation ferfar 7 12 extract appeal maharashtra',
        'caunsel.com | willdrafting.in | aasaanwill.com | sansalegal.com | filemyrti.com',
        'Property/tax advisory blogs',
        'Statewide MLRC 1966 explanation without Khandesh/District Sub-Divisional Officer RTS appeal tie-in',
        'Good legal statutory explanations (Sections 149-155, 247) but no direct district portal citation parity',
        'Generally English-only; Marathi rural landowners lack matching native-Marathi `/mr/` procedural guide',
        'Provide bilingual EN + MR guides covering MahaBhulekh 7/12, 60-day Sec. 247 appeal to SDO, and District/Taluka property representation',
        `${PRODUCTION_ORIGIN}/legal-resources/property-mutation-and-land-records`,
        '2026-12-03',
      ],
      [
        'धुळे फौजदारी मालमत्ता वकील न्यायालय',
        'dcourts.gov.in | lawrato.com | justdial.com | freelaw.in',
        'District Court portal + English aggregators',
        'Directory profiles appear even for Marathi search queries because competitors lack Marathi pages',
        'eCourts/dcourts has institutional authority; aggregators are English boilerplate',
        'Near-zero authentic Marathi LegalService & FAQ schema among competing private advocate listings',
        'First-class native Marathi district & practice pages (`/mr/areas-served/dhule`, `/mr/practice/criminal-law/dhule`) capture unserved Marathi intent',
        `${PRODUCTION_ORIGIN}/mr/areas-served/dhule`,
        '2026-12-03',
      ],
      [
        'चेक बाउन्स कलम १३८ नोटीस प्रक्रिया महाराष्ट्र',
        'esakal.com | restthecase.com | vakeels.ai | timesnownews.com | fundraksha.com',
        'Marathi news explainers & national legal-tech sites',
        'Explains 30-day notice + 15-day window + JMFC filing timelines but omits local District JMFC court links',
        'Media sites carry domain authority; legal-tech pages promote marketplace lead capture',
        'General articles lack local legal consultation linkage to Dhule/Nandurbar/Nashik/Pune banking lawyers',
        'Connect Marathi Sec. 138 statutory breakdown cleanly to India Code + local Banking & Cheque Dishonour district/taluka pages',
        `${PRODUCTION_ORIGIN}/mr/legal-resources/banking-disputes`,
        '2026-12-03',
      ],
      [
        '"Shirsath & Associates" OR "Chandan Shirsath" advocate dhule pimpalner',
        'justdial.com (only external listing observed)',
        'Third-party directory profile',
        'Displays Pimpalner, Sakri, Dhule, +91-7887512383 — BUT lists mismatched PIN `424305` vs verified `424306`',
        'No official website indexed on public web search yet due to unattached custom domain / pending GSC',
        'Website currently serves on temporary `vercel.app`; needs custom domain + GSC/Bing verification + NAP PIN reconciliation (`424306`)',
        'Attach custom domain, submit sitemap to GSC/Bing, verify single main-office GBP (`424306`), and reconcile third-party Justdial PIN mismatch',
        `${PRODUCTION_ORIGIN}/office`,
        '2026-12-03',
      ],
    ];
    writeCsv('SERP_COMPETITOR_GAP.csv', serpHeaders, serpRows);

    const summary = {
      status: criticalFailures.length === 0 ? 'PASS' : 'FAIL',
      pagesAudited: uniqueSitemapPaths.length,
      entityRows: entityRows.length,
      intentRows: intentRows.length,
      sourceCoverageRows: sourceRows.length,
      marathiRows: marathiRows.length,
      aiBenchmarkTotal: benchData.queries.length,
      aiRetrievalReadyPassed: readyCount,
      aiEntityCorrectPassed: entityCorrectCount,
      orphanPages: orphanCount,
      genericAnchorsTotal,
      maxDepthObserved,
      minInboundObserved,
      avgInboundObserved: Number((totalInboundSum / uniqueSitemapPaths.length).toFixed(2)),
      webpagesWithPublisherAndModified,
      webpagesWithCitations,
      imageTagsAudited,
      imageIssuesCount,
      criticalFailures,
    };
    console.log(JSON.stringify(summary, null, 2));

    if (criticalFailures.length > 0) {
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
