import { chromium } from '@playwright/test';
import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PORT = Number(process.env.COMPLIANCE_PORT || 3106);
const BASE_URL = process.env.COMPLIANCE_BASE_URL?.replace(/\/+$/, '') || `http://127.0.0.1:${PORT}`;
const SKIP_SERVER_SPAWN = Boolean(process.env.COMPLIANCE_BASE_URL);
const ACK_STORAGE_KEY = 'shirsath_disclaimer_ack_v1';

const PROHIBITED_PROMO_RULES = [
  { id: 'superlative-best', regex: /\b(best|topmost|top\s+(?:lawyer|advocate|law\s+firm))\b/gi, category: 'Promotional Superlative' },
  { id: 'superlative-rank', regex: /\b(no\.?\s*1|number\s+one|#1|highest\s+rated|ranked)\b/gi, category: 'Ranking Claim' },
  { id: 'superlative-leading', regex: /\bleading\s+(?:lawyer|advocate|firm|counsel|chamber|attorney)\b/gi, category: 'Promotional Claim' },
  { id: 'superiority', regex: /\b(trusted\s+(?:advocate|lawyer|firm)|expert\s+(?:lawyer|advocate)|specialist)\b/gi, category: 'Superiority Claim' },
  { id: 'guarantee', regex: /\b(100%\s+(?:success|win)|guaranteed\s+(?:win|bail|relief|settlement|recovery|results?|outcome)|sure\s+win)\b/gi, category: 'Outcome Guarantee' },
  { id: 'price-bait', regex: /\b(cheapest|lowest\s+fees?|free\s+(?:legal\s+)?(?:consultation|advice|case\s+evaluation)|limited\s+offer|special\s+offer)\b/gi, category: 'Commercial Lead-Gen' },
  { id: 'aggressive-cta', regex: /\b(hire\s+now|hire\s+us|act\s+now|call\s+now|book\s+now|claim\s+your)\b/gi, category: 'Aggressive CTA' },
  { id: 'review-bait', regex: /(★★★★★|5-star|google\s+rating|client\s+testimonials?|happy\s+clients?|cases?\s+won)/gi, category: 'Testimonial / Case Result' },
];

const PENDING_NON_INDEXABLE_ROUTES = [];

function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitForServer(url, timeoutMs = 45_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url, { redirect: 'manual' });
      if (res.status < 500) return;
    } catch {
      // wait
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
    // ignore cleanup failures
  }
}

function isNegatedSafeContext(text, matchIndex) {
  const windowBefore = text.slice(Math.max(0, matchIndex - 45), matchIndex).toLowerCase();
  return /\b(without|no|not|never|avoid|prohibited|do not|non-)\b/.test(windowBefore);
}

function scanTextForClaims({ url, language, source, text, findings }) {
  for (const rule of PROHIBITED_PROMO_RULES) {
    rule.regex.lastIndex = 0;
    let match;
    while ((match = rule.regex.exec(text)) !== null) {
      const safe = isNegatedSafeContext(text, match.index);
      findings.push({
        url,
        language,
        claim: match[0],
        category: rule.category,
        severity: safe ? 'INFO' : 'CRITICAL',
        source,
        status: safe ? 'SAFE_CONTEXT' : 'VIOLATION',
      });
    }
  }
}

function scanClientSourceForLeaks(findings) {
  const clientDirs = ['app/[locale]', 'components', 'content'];
  const secretPatterns = [
    { name: 'Resend API Key', regex: /\bre_[A-Za-z0-9_]{12,}\b/g },
    { name: 'Private Env Secret Reference', regex: /\bprocess\.env\.(RESEND_API_KEY|CONTACT_EMAIL|CONTACT_FROM_EMAIL)\b/g },
    { name: 'Deployment/UAT Host', regex: /\bhttps?:\/\/(?:[a-z0-9-]+\.(?:vercel|netlify)\.app|(?:qa|uat|stage|staging|dev)\.[a-z0-9.-]+)\b/gi },
  ];

  const walk = (dirPath) => {
    for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
      const full = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (/\.(ts|tsx|json)$/.test(entry.name)) {
        const raw = fs.readFileSync(full, 'utf8');
        const rel = path.relative(process.cwd(), full).replace(/\\/g, '/');
        for (const p of secretPatterns) {
          p.regex.lastIndex = 0;
          let m;
          while ((m = p.regex.exec(raw)) !== null) {
            findings.push({
              url: rel,
              language: 'source',
              claim: m[0],
              category: p.name,
              severity: 'CRITICAL',
              source: 'client-source',
              status: 'VIOLATION',
            });
          }
        }
      }
    }
  };

  for (const dir of clientDirs) {
    const abs = path.join(process.cwd(), dir);
    if (fs.existsSync(abs)) walk(abs);
  }
}

async function main() {
  const findings = [];
  let server = null;
  if (!SKIP_SERVER_SPAWN) {
    const isWin = process.platform === 'win32';
    server = spawn(
      isWin ? 'cmd.exe' : 'npx',
      isWin ? ['/c', 'npx', 'next', 'start', '-p', String(PORT)] : ['next', 'start', '-p', String(PORT)],
      { cwd: process.cwd(), stdio: 'pipe' }
    );
  }

  try {
    await waitForServer(`${BASE_URL}/`);

    // 1. Verify authoritative approval-matrix.json boundary states
    const matrix = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), 'content', 'approval-matrix.json'), 'utf8')
    );
    const locationToDistrict = new Map();
    for (const d of matrix.districts || []) {
      for (const t of d.talukas || []) {
        locationToDistrict.set(t, d.slug);
      }
    }
    const matrixViolations = [];
    for (const dist of matrix.districts) {
      if (!dist.approved || dist.editorialStatus !== 'published') {
        matrixViolations.push(`District ${dist.slug} unexpected approval state`);
      }
    }
    for (const locPage of matrix.practiceLocationPages) {
      if (!locPage.approved) {
        matrixViolations.push(`Location page ${locPage.slug} not approved`);
      }
    }
    for (const msg of matrixViolations) {
      findings.push({
        url: 'content/approval-matrix.json',
        language: 'matrix',
        claim: msg,
        category: 'Regional Coverage Gate',
        severity: 'CRITICAL',
        source: 'approval-matrix',
        status: 'VIOLATION',
      });
    }

    scanClientSourceForLeaks(findings);

    // 2. Discover all 40 indexable URLs from sitemap.xml
    const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`);
    const sitemapXml = await sitemapRes.text();
    const indexableUrls = Array.from(sitemapXml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)).map(
      (m) => new URL(m[1].trim()).pathname
    );

    const browser = await chromium.launch({ headless: true });
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx.addInitScript((key) => {
      window.localStorage.setItem(key, 'accepted');
    }, ACK_STORAGE_KEY);
    const page = await ctx.newPage();

    // Audit every indexable route
    for (const routePath of indexableUrls) {
      const lang = routePath === '/mr' || routePath.startsWith('/mr/') ? 'mr-IN' : 'en-IN';
      const res = await page.goto(`${BASE_URL}${routePath}`, { waitUntil: 'domcontentloaded' });
      const status = res?.status() ?? 0;
      if (status !== 200) {
        findings.push({
          url: routePath,
          language: lang,
          claim: `HTTP ${status}`,
          category: 'Indexable Route Availability',
          severity: 'CRITICAL',
          source: 'http-status',
          status: 'VIOLATION',
        });
        continue;
      }

      const snap = await page.evaluate(() => {
        const title = document.title || '';
        const desc =
          document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
        const ogTitle =
          document.querySelector('meta[property="og:title"]')?.getAttribute('content') || '';
        const ogDesc =
          document.querySelector('meta[property="og:description"]')?.getAttribute('content') || '';
        const htmlLang = document.documentElement.getAttribute('lang') || '';
        const bodyText = (document.body.innerText || '').trim();
        const headerText = (document.querySelector('header')?.innerText || '').trim();
        const footerText = (document.querySelector('footer')?.innerText || '').trim();
        const ctaLabels = Array.from(document.querySelectorAll('a, button'))
          .map((el) => (el.textContent || '').trim())
          .filter(Boolean);
        const telLinks = Array.from(document.querySelectorAll('a[href^="tel:"]')).map(
          (a) => a.getAttribute('href') || ''
        );
        const mailtoLinks = Array.from(document.querySelectorAll('a[href^="mailto:"]')).map(
          (a) => a.getAttribute('href') || ''
        );
        const jsonLdRaw = Array.from(
          document.querySelectorAll('script[type="application/ld+json"]')
        ).map((s) => s.textContent || '');
        const imgAlts = Array.from(document.querySelectorAll('img')).map((i) => i.getAttribute('alt') || '');
        return {
          title,
          desc,
          ogTitle,
          ogDesc,
          htmlLang,
          bodyText,
          headerText,
          footerText,
          ctaLabels,
          telLinks,
          mailtoLinks,
          jsonLdRaw,
          imgAlts,
        };
      });

      // Scan metadata, body, header, footer, CTAs, alts, JSON-LD for prohibited claims
      scanTextForClaims({
        url: routePath,
        language: lang,
        source: 'rendered-metadata',
        text: `${snap.title} | ${snap.desc} | ${snap.ogTitle} | ${snap.ogDesc} | ${snap.imgAlts.join(' ')}`,
        findings,
      });
      scanTextForClaims({
        url: routePath,
        language: lang,
        source: 'rendered-body',
        text: snap.bodyText,
        findings,
      });
      scanTextForClaims({
        url: routePath,
        language: lang,
        source: 'cta-labels',
        text: snap.ctaLabels.join(' | '),
        findings,
      });

      // Check language integrity
      if (snap.htmlLang !== lang) {
        findings.push({
          url: routePath,
          language: lang,
          claim: `html lang="${snap.htmlLang}" mismatch`,
          category: 'Language Integrity',
          severity: 'HIGH',
          source: 'dom',
          status: 'VIOLATION',
        });
      }
      if (lang === 'mr-IN' && !/[\u0900-\u097F]/.test(snap.bodyText)) {
        findings.push({
          url: routePath,
          language: lang,
          claim: 'Missing Marathi Devanagari body content',
          category: 'Translation Integrity',
          severity: 'HIGH',
          source: 'dom',
          status: 'VIOLATION',
        });
      }

      // Check phone links match owner-verified 7887512383 and unverified mailto links remain absent
      const unexpectedTel = snap.telLinks.filter((href) => href !== 'tel:+917887512383');
      if (unexpectedTel.length > 0) {
        findings.push({
          url: routePath,
          language: lang,
          claim: `Unexpected tel link emitted: ${unexpectedTel.join(', ')}`,
          category: 'Unverified Contact Channel',
          severity: 'CRITICAL',
          source: 'dom',
          status: 'VIOLATION',
        });
      }
      const unexpectedMailto = snap.mailtoLinks.filter(
        (href) => href !== 'mailto:shirsathassociates@gmail.com'
      );
      if (unexpectedMailto.length > 0) {
        findings.push({
          url: routePath,
          language: lang,
          claim: `Unverified mailto link emitted: ${unexpectedMailto.join(', ')}`,
          category: 'Unverified Contact Channel',
          severity: 'CRITICAL',
          source: 'dom',
          status: 'VIOLATION',
        });
      }

      // Check JSON-LD strict compliance
      const expectedAdvByDistrict = {
        dhule: lang === 'mr-IN' ? 'अ‍ॅड. चंदन डी. शिरसाठ' : 'Adv. Chandan D. Shirsath',
        nandurbar: lang === 'mr-IN' ? 'अ‍ॅड. चंदन डी. शिरसाठ' : 'Adv. Chandan D. Shirsath',
        nashik: lang === 'mr-IN' ? 'अ‍ॅड. हिमांशू सोनवणे' : 'Adv. Himanshu Sonawane',
        pune: lang === 'mr-IN' ? 'अ‍ॅड. युगंधरा गाडगे' : 'Adv. Yugandhara Gadage',
      };
      const verifiedAdvNames = new Set([
        'Adv. Chandan D. Shirsath',
        'अ‍ॅड. चंदन डी. शिरसाठ',
        'Adv. Himanshu Sonawane',
        'अ‍ॅड. हिमांशू सोनवणे',
        'Adv. Yugandhara Gadage',
        'अ‍ॅड. युगंधरा गाडगे',
      ]);
      const distMatch = routePath.match(/(?:areas-served\/|-in-)(dhule|nashik|pune|nandurbar)(?:\/|$)/);
      const svcLocMatch = routePath.match(
        /^\/(?:mr\/)?practice\/(?:civil-law|criminal-law|family-law|property-law|legal-drafting|banking-finance)\/([^/]+)\/$/
      );
      const topicLocMatch = routePath.match(
        /^\/(?:mr\/)?legal-resources\/([^/]+)\/([^/]+)\/$/
      );
      const resolvedDistrictSlug = distMatch
        ? distMatch[1]
        : svcLocMatch
          ? locationToDistrict.get(svcLocMatch[1]) || null
          : topicLocMatch
            ? locationToDistrict.get(topicLocMatch[2]) || null
            : null;
      const expectedAdvName = resolvedDistrictSlug ? expectedAdvByDistrict[resolvedDistrictSlug] : null;
      const expectedFirmName = lang === 'mr-IN' ? 'शिरसाठ अँड असोसिएट्स' : 'Shirsath & Associates';
      for (const raw of snap.jsonLdRaw) {
        const unexpectedEmailInLd = Array.from(raw.matchAll(/"email"\s*:\s*"([^"]*)"/gi)).some(
          (m) => m[1] !== 'shirsathassociates@gmail.com'
        );
        if (
          /AggregateRating|"Review"|"@type":\s*"Award"|"@type":\s*"Rating"|"hasCredential"/i.test(raw) ||
          unexpectedEmailInLd
        ) {
          findings.push({
            url: routePath,
            language: lang,
            claim: 'Disallowed rating/review/award or unverified contact property in JSON-LD',
            category: 'Structured Data Compliance',
            severity: 'CRITICAL',
            source: 'json-ld',
            status: 'VIOLATION',
          });
        }
        if (/"@type":\s*"Person"/.test(raw)) {
          const parsedPerson = JSON.parse(raw);
          const pName = parsedPerson?.name;
          if ((pName && !verifiedAdvNames.has(pName)) || (expectedAdvName && !raw.includes(expectedAdvName))) {
            findings.push({
              url: routePath,
              language: lang,
              claim: `Person JSON-LD identity mismatch on ${routePath}`,
              category: 'Entity Consistency',
              severity: 'HIGH',
              source: 'json-ld',
              status: 'VIOLATION',
            });
          }
        }
        if (/"@type":\s*"Organization"/.test(raw) && !raw.includes(expectedFirmName)) {
          findings.push({
            url: routePath,
            language: lang,
            claim: `Organization JSON-LD missing expected organization name "${expectedFirmName}"`,
            category: 'Entity Consistency',
            severity: 'HIGH',
            source: 'json-ld',
            status: 'VIOLATION',
          });
        }
      }

      // Footer consistent organization identity check
      if (!snap.footerText.includes(expectedFirmName)) {
        findings.push({
          url: routePath,
          language: lang,
          claim: 'Footer missing consistent organization identity',
          category: 'Identity Consistency',
          severity: 'HIGH',
          source: 'footer',
          status: 'VIOLATION',
        });
      }
    }

    // 3. Audit pending non-indexable regional routes stay gated + no false office/advocate claims
    for (const pendingPath of PENDING_NON_INDEXABLE_ROUTES) {
      await page.goto(`${BASE_URL}${pendingPath}`, { waitUntil: 'domcontentloaded' });
      const pendingCheck = await page.evaluate(() => {
        const robots = Array.from(document.querySelectorAll('meta[name="robots"]')).map(
          (m) => m.getAttribute('content') || ''
        );
        const ld = Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map(
          (s) => s.textContent || ''
        );
        return { robots: robots.join(','), ld: ld.join(' ') };
      });
      if (!pendingCheck.robots.includes('noindex')) {
        findings.push({
          url: pendingPath,
          language: pendingPath.startsWith('/mr/') ? 'mr-IN' : 'en-IN',
          claim: 'Pending regional page missing noindex',
          category: 'Regional Indexation Gate',
          severity: 'CRITICAL',
          source: 'robots-meta',
          status: 'VIOLATION',
        });
      }
      if (pendingCheck.ld.includes('LegalService')) {
        findings.push({
          url: pendingPath,
          language: pendingPath.startsWith('/mr/') ? 'mr-IN' : 'en-IN',
          claim: 'Pending regional page emitted active LegalService JSON-LD',
          category: 'Structured Data Compliance',
          severity: 'CRITICAL',
          source: 'json-ld',
          status: 'VIOLATION',
        });
      }
    }

    // 4. Audit Contact disclosure & Direct Connect non-relationship disclaimer + channel safety
    await page.goto(`${BASE_URL}/contact`, { waitUntil: 'domcontentloaded' });
    const contactText = await page.locator('main').innerText();
    if (!/does not by itself create an advocate-client relationship/i.test(contactText)) {
      findings.push({
        url: '/contact',
        language: 'en-IN',
        claim: 'Missing advocate-client non-relationship notice on /contact',
        category: 'Contact Form Disclosure',
        severity: 'HIGH',
        source: 'dom',
        status: 'VIOLATION',
      });
    }

    await page.goto(`${BASE_URL}/criminal-lawyers-in-dhule`, { waitUntil: 'domcontentloaded' });
    const obsoleteHeaderControls = await page
      .locator('[data-direct-connect], header [data-header-contact], header a[href^="tel:"], header a[href*="wa.me"]')
      .count();
    const callHref = await page.locator('a[data-floating-call="true"]').getAttribute('href');
    const waHref = await page.locator('a[data-floating-whatsapp="true"]').getAttribute('href');
    const validCall = callHref === 'tel:+917887512383';
    const validWa = Boolean(
      waHref &&
        waHref.startsWith('https://wa.me/917887512383?text=') &&
        (new URL(waHref).searchParams.get('text') || '').includes('Dhule')
    );
    const hasHeaderEmail = (await page.locator('header a[href^="mailto:"]').count()) > 0;
    if (obsoleteHeaderControls > 0 || !validCall || !validWa || hasHeaderEmail) {
      findings.push({
        url: '/criminal-lawyers-in-dhule/',
        language: 'en-IN',
        claim: 'Floating WhatsApp invalid, deprecated header/Direct Connect controls still mounted, or unexpected header Email link',
        category: 'Floating Contact Compliance',
        severity: 'CRITICAL',
        source: 'floating-contact',
        status: 'VIOLATION',
      });
    }

    // Informational warnings tracking genuinely withheld owner particulars
    const warnings = [
      { item: 'Advocate enrolment number, Bar Council particulars & associate undisclosed degrees (intentionally omitted)', status: 'WITHHELD' },
      { item: 'Google Maps URL (intentionally omitted unless configured)', status: 'WITHHELD' },
      { item: 'Individual advocate portraits & office photography (shared brand visuals active)', status: 'WITHHELD' },
    ];

    await ctx.close();
    await browser.close();

    const violations = findings.filter((f) => f.status === 'VIOLATION');
    const summaryCounts = {
      CRITICAL: violations.filter((v) => v.severity === 'CRITICAL').length,
      HIGH: violations.filter((v) => v.severity === 'HIGH').length,
      MEDIUM: violations.filter((v) => v.severity === 'MEDIUM').length,
      LOW: violations.filter((v) => v.severity === 'LOW').length,
      INFO: findings.filter((f) => f.status === 'SAFE_CONTEXT').length,
    };

    const report = {
      timestamp: new Date().toISOString(),
      auditedIndexableCount: indexableUrls.length,
      auditedPendingRegionalCount: PENDING_NON_INDEXABLE_ROUTES.length,
      summaryCounts,
      warningsCount: warnings.length,
      warnings,
      violations,
      findings,
    };

    const outJson = process.env.COMPLIANCE_OUT_JSON?.trim();
    if (outJson) {
      fs.mkdirSync(path.dirname(outJson), { recursive: true });
      fs.writeFileSync(outJson, JSON.stringify(report, null, 2));
    }

    console.log(JSON.stringify(report, null, 2));
    if (summaryCounts.CRITICAL > 0 || summaryCounts.HIGH > 0) {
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
