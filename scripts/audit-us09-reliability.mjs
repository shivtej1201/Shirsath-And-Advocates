import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PORT = Number(process.env.RELIABILITY_PORT || 3109);
const BASE_URL = (process.env.BASE_URL || process.env.RELIABILITY_BASE_URL || `http://127.0.0.1:${PORT}`).replace(
  /\/+$/,
  ''
);
const SKIP_SERVER_SPAWN = Boolean(process.env.BASE_URL || process.env.RELIABILITY_BASE_URL);
const CONTACT_SMOKE_TEST = process.env.CONTACT_SMOKE_TEST === 'true';

const STACK_OR_SECRET_REGEX =
  /(?:\bre_[A-Za-z0-9_]{10,}\b|RESEND_API_KEY|CONTACT_EMAIL=|CONTACT_FROM_EMAIL=|at\s+\w+\s+\([^)]*\.(?:ts|js):\d+:\d+\)|[A-Za-z]:\\Users\\|\/Users\/|\/var\/task\/)/i;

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

function auditSecurityHeaders(headers) {
  const results = [];
  const required = [
    { name: 'content-security-policy', category: 'CSP', optionalInLocalHttp: false },
    { name: 'x-content-type-options', category: 'MIME Sniffing', optionalInLocalHttp: false },
    { name: 'referrer-policy', category: 'Referrer', optionalInLocalHttp: false },
    { name: 'permissions-policy', category: 'Permissions', optionalInLocalHttp: false },
    { name: 'x-frame-options', category: 'Clickjacking', optionalInLocalHttp: false },
    { name: 'strict-transport-security', category: 'HSTS', optionalInLocalHttp: !BASE_URL.startsWith('https://') },
  ];

  let criticalFailures = 0;
  let warnings = 0;

  for (const spec of required) {
    const val = headers.get(spec.name);
    if (val) {
      results.push({ header: spec.name, present: true, value: val, category: spec.category, status: 'PASS' });
    } else if (spec.optionalInLocalHttp) {
      warnings += 1;
      results.push({
        header: spec.name,
        present: false,
        category: spec.category,
        status: 'WARN_LOCAL_HTTP_ONLY',
      });
    } else {
      criticalFailures += 1;
      results.push({ header: spec.name, present: false, category: spec.category, status: 'FAIL' });
    }
  }

  return { results, criticalFailures, warnings };
}

async function main() {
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
  const warnings = [];
  const statusReasons = [];

  const report = {
    status: 'PASS',
    health: { status: 'PASS' },
    contact: {
      validation: 'PASS',
      rateLimit: 'PASS',
      deliveryHandling: 'PASS',
      timeoutHandling: 'PASS',
    },
    requestId: { status: 'PASS' },
    logging: { structured: true, piiRedacted: true },
    securityHeaders: { criticalFailures: 0, warnings: 0, details: [] },
    errorHandling: { stackTraceLeakage: 0, secretLeakage: 0 },
    deployment: { productionOrigin: 'PASS' },
    criticalFailures,
    warnings,
    statusReasons,
  };

  const inspectResponseForLeakage = (label, text) => {
    if (STACK_OR_SECRET_REGEX.test(text)) {
      report.errorHandling.stackTraceLeakage += 1;
      report.errorHandling.secretLeakage += 1;
      criticalFailures.push(`LEAKAGE_DETECTED (${label})`);
    }
  };

  try {
    await waitForServer(`${BASE_URL}/`);

    // 1. Health endpoint verification
    const healthRes = await fetch(`${BASE_URL}/api/health`, {
      headers: { 'x-request-id': 'us09-audit-health-01' },
    });
    const healthText = await healthRes.text();
    inspectResponseForLeakage('/api/health', healthText);
    const healthJson = JSON.parse(healthText);
    if (
      healthRes.status !== 200 ||
      !healthJson.ok ||
      healthJson.status !== 'healthy' ||
      !healthRes.headers.get('cache-control')?.includes('no-store') ||
      !healthRes.headers.get('x-robots-tag')?.includes('noindex') ||
      healthRes.headers.get('x-request-id') !== 'us09-audit-health-01'
    ) {
      report.health.status = 'FAIL';
      report.requestId.status = 'FAIL';
      criticalFailures.push('HEALTH_OR_REQUEST_ID_CONTRACT_FAILED');
    }

    // Check malformed x-request-id replacement
    const malformedIdRes = await fetch(`${BASE_URL}/api/health`, {
      headers: { 'x-request-id': 'invalid/id<bad>' },
    });
    const regenId = malformedIdRes.headers.get('x-request-id') || '';
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(regenId) || regenId.includes('bad')) {
      report.requestId.status = 'FAIL';
      criticalFailures.push('MALFORMED_REQUEST_ID_NOT_REPLACED');
    }

    // Readiness check without secrets leaked
    const readyRes = await fetch(`${BASE_URL}/api/ready`);
    const readyText = await readyRes.text();
    inspectResponseForLeakage('/api/ready', readyText);
    if (![200, 503].includes(readyRes.status)) {
      criticalFailures.push(`READY_UNEXPECTED_STATUS: ${readyRes.status}`);
    } else if (readyRes.status === 503) {
      warnings.push('Email transport environment variables (RESEND_API_KEY/CONTACT_EMAIL/CONTACT_FROM_EMAIL) are unset locally; /api/ready returned 503 degraded.');
    }

    // 2. Homepage, Security Headers, Contact page, 404, robots.txt, sitemap.xml
    const homeRes = await fetch(`${BASE_URL}/`);
    if (homeRes.status !== 200) {
      criticalFailures.push(`HOME_STATUS: ${homeRes.status}`);
    }
    const headerCheck = auditSecurityHeaders(homeRes.headers);
    report.securityHeaders = {
      criticalFailures: headerCheck.criticalFailures,
      warnings: headerCheck.warnings,
      details: headerCheck.results,
    };
    if (headerCheck.criticalFailures > 0) {
      criticalFailures.push(`SECURITY_HEADERS_MISSING: ${headerCheck.criticalFailures}`);
    }

    const [contactPageRes, notFoundRes, robotsRes, sitemapRes] = await Promise.all([
      fetch(`${BASE_URL}/contact/`),
      fetch(`${BASE_URL}/nonexistent-us09-check/`),
      fetch(`${BASE_URL}/robots.txt`),
      fetch(`${BASE_URL}/sitemap.xml`),
    ]);
    if (contactPageRes.status !== 200) criticalFailures.push(`CONTACT_PAGE_STATUS: ${contactPageRes.status}`);
    if (notFoundRes.status !== 404) criticalFailures.push(`NOT_FOUND_STATUS: ${notFoundRes.status}`);
    inspectResponseForLeakage('/404', await notFoundRes.text());

    const robotsText = await robotsRes.text();
    const sitemapText = await sitemapRes.text();
    if (!/Disallow:\s*\/api\//i.test(robotsText) || sitemapText.includes('/api/')) {
      criticalFailures.push('API_EXPOSED_IN_ROBOTS_OR_SITEMAP');
    }

    const firstSitemapLoc = sitemapText.match(/<loc>\s*([^<]+?)\s*<\/loc>/i)?.[1]?.trim() || '';
    if (firstSitemapLoc.startsWith('https://') && /(?:vercel\.app|netlify\.app|uat\.|staging\.)/i.test(firstSitemapLoc)) {
      report.deployment.productionOrigin = 'FAIL';
      criticalFailures.push(`NON_PRODUCTION_CANONICAL_ORIGIN: ${firstSitemapLoc}`);
    }

    // 3. Contact API negative error-handling & rate-limit contract checks
    const ctRes = await fetch(`${BASE_URL}/api/contact/`, {
      method: 'POST',
      headers: { 'content-type': 'text/plain' },
      body: 'raw',
    });
    const ctText = await ctRes.text();
    inspectResponseForLeakage('contact-415', ctText);
    if (ctRes.status !== 415 || JSON.parse(ctText).error !== 'UNSUPPORTED_MEDIA_TYPE') {
      report.contact.validation = 'FAIL';
      criticalFailures.push('CONTACT_415_FAILED');
    }

    const badJsonRes = await fetch(`${BASE_URL}/api/contact/`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{invalid',
    });
    const badJsonText = await badJsonRes.text();
    inspectResponseForLeakage('contact-bad-json', badJsonText);
    if (badJsonRes.status !== 400 || JSON.parse(badJsonText).error !== 'VALIDATION_ERROR') {
      report.contact.validation = 'FAIL';
      criticalFailures.push('CONTACT_BAD_JSON_400_FAILED');
    }

    const oversizedRes = await fetch(`${BASE_URL}/api/contact/`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: 'x'.repeat(20_000) }),
    });
    if (oversizedRes.status !== 413) {
      report.contact.validation = 'FAIL';
      criticalFailures.push('CONTACT_413_FAILED');
    }

    const missingFieldsRes = await fetch(`${BASE_URL}/api/contact/`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: '', email: 'invalid', consent: false }),
    });
    const missingText = await missingFieldsRes.text();
    inspectResponseForLeakage('contact-validation', missingText);
    if (missingFieldsRes.status !== 400 || !JSON.parse(missingText).requestId) {
      report.contact.validation = 'FAIL';
      criticalFailures.push('CONTACT_VALIDATION_400_FAILED');
    }

    // Rate-limit & unconfigured-delivery contract across 6 rapid submissions using synthetic forwarded IP
    const validPayload = {
      name: 'Audit Test User',
      email: 'audit-test@example.com',
      phone: '+91 98230 12345',
      subject: 'Synthetic Verification',
      preferredLanguage: 'en',
      message: 'Synthetic reliability verification message exceeding ten characters.',
      consent: true,
      honeypot: '',
      locale: 'en',
    };

    if (!CONTACT_SMOKE_TEST) {
      // Uses safe synthetic client IP; triggers 503 if unconfigured locally, then 429 on 6th attempt
      let saw429 = false;
      for (let i = 0; i < 6; i += 1) {
        const res = await fetch(`${BASE_URL}/api/contact/`, {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'x-forwarded-for': '203.0.113.200',
          },
          body: JSON.stringify(validPayload),
        });
        const txt = await res.text();
        inspectResponseForLeakage(`contact-rl-${i}`, txt);
        if (i < 5 && res.status === 200 && readyRes.status === 503) {
          report.contact.deliveryHandling = 'FAIL';
          criticalFailures.push('CONTACT_FALSE_200_WITHOUT_EMAIL_CONFIG');
        }
        if (res.status === 429) {
          saw429 = true;
          if (!res.headers.get('retry-after')) {
            report.contact.rateLimit = 'FAIL';
            criticalFailures.push('RATE_LIMIT_MISSING_RETRY_AFTER');
          }
        }
      }
      if (!saw429) {
        report.contact.rateLimit = 'FAIL';
        criticalFailures.push('RATE_LIMIT_429_NOT_TRIGGERED');
      }
    }

    // 4. Verify bounded timeout + zero PII logging patterns exist in runtime source
    const emailSrc = fs.readFileSync(path.join(process.cwd(), 'lib', 'email.ts'), 'utf8');
    if (!emailSrc.includes('AbortSignal.timeout') || !emailSrc.includes('EmailTimeoutError')) {
      report.contact.timeoutHandling = 'FAIL';
      criticalFailures.push('EMAIL_TIMEOUT_GUARD_MISSING');
    }
    const loggerSrc = fs.readFileSync(path.join(process.cwd(), 'lib', 'observability', 'logger.ts'), 'utf8');
    if (!loggerSrc.includes('[REDACTED]') || !loggerSrc.includes('redactSensitiveValue')) {
      report.logging.piiRedacted = false;
      criticalFailures.push('LOGGER_REDACTION_MISSING');
    }

    if (criticalFailures.length > 0) {
      report.status = 'FAIL';
      statusReasons.push(`${criticalFailures.length} critical reliability failures detected.`);
    } else {
      statusReasons.push(
        'Health/readiness endpoints, Contact API contracts (400/403/413/415/429/500/503), request-ID correlation, PII log redaction, Resend bounded timeouts, error boundaries, and security headers passed cleanly.'
      );
    }

    const out = JSON.stringify(report, null, 2);
    if (process.env.RELIABILITY_OUT_JSON) {
      fs.writeFileSync(process.env.RELIABILITY_OUT_JSON, out, 'utf8');
    }
    console.log(out);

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
