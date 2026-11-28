import { chromium } from '@playwright/test';
import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PORT = Number(process.env.PERF_PORT || 3105);
const BASE_URL = process.env.PERF_BASE_URL?.replace(/\/+$/, '') || `http://127.0.0.1:${PORT}`;
const SKIP_SERVER_SPAWN = Boolean(process.env.PERF_BASE_URL);
const ACK_STORAGE_KEY = 'shirsath_disclaimer_ack_v1';

const ROUTE_SPECS = [
  { path: '/', category: 'Homepage', locale: 'en' },
  { path: '/mr/', category: 'Homepage', locale: 'mr' },
  { path: '/about/', category: 'About', locale: 'en' },
  { path: '/advocates/', category: 'Team', locale: 'en' },
  { path: '/advocates/chandan-d-shirsath/', category: 'Advocate Profile', locale: 'en' },
  { path: '/areas-served/pune/pune/', category: 'City Location', locale: 'en' },
  { path: '/practice/', category: 'Practice', locale: 'en' },
  { path: '/practice/criminal-law/', category: 'Practice Detail', locale: 'en' },
  { path: '/criminal-lawyers-in-dhule/', category: 'Practice Location', locale: 'en' },
  { path: '/mr/criminal-lawyers-in-dhule/', category: 'Practice Location', locale: 'mr' },
  { path: '/areas-served/dhule/', category: 'District', locale: 'en' },
  { path: '/office/', category: 'Office', locale: 'en' },
  { path: '/contact/', category: 'Contact', locale: 'en' },
  { path: '/declaration/', category: 'Declaration', locale: 'en' },
];

const VIEWPORT_CHECK_WIDTHS = [320, 360, 375, 390, 414, 768, 1024, 1280, 1440];
const RESPONSIVE_SAMPLE_ROUTES = ['/', '/mr/', '/practice/criminal-law/', '/criminal-lawyers-in-dhule/', '/office/', '/contact/'];

async function waitForServer(url, timeoutMs = 45_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url, { redirect: 'manual' });
      if (res.status < 500) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  throw new Error(`Server readiness timeout for ${url}`);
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

function inspectBuildChunks() {
  const staticDir = path.join(process.cwd(), '.next', 'static');
  if (!fs.existsSync(staticDir)) {
    return { jsFiles: [], cssFiles: [], fontFiles: [], totalJsBytes: 0, totalCssBytes: 0, totalFontBytes: 0 };
  }
  const files = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else {
        files.push({
          file: path.relative(staticDir, full).replace(/\\/g, '/'),
          bytes: fs.statSync(full).size,
        });
      }
    }
  };
  walk(staticDir);

  const jsFiles = files.filter((f) => f.file.endsWith('.js')).sort((a, b) => b.bytes - a.bytes);
  const cssFiles = files.filter((f) => f.file.endsWith('.css')).sort((a, b) => b.bytes - a.bytes);
  const fontFiles = files.filter((f) => /\.(woff2?|ttf|otf)$/i.test(f.file)).sort((a, b) => b.bytes - a.bytes);

  return {
    jsFiles,
    cssFiles,
    fontFiles,
    totalJsBytes: jsFiles.reduce((s, f) => s + f.bytes, 0),
    totalCssBytes: cssFiles.reduce((s, f) => s + f.bytes, 0),
    totalFontBytes: fontFiles.reduce((s, f) => s + f.bytes, 0),
  };
}

function evaluateCwfThresholds(entry) {
  const warnings = [];
  const failures = [];
  if (entry.lcpMs > 4000) failures.push(`LCP > 4000ms (${entry.lcpMs}ms) on ${entry.url} [${entry.viewport}]`);
  else if (entry.lcpMs > 2500) warnings.push(`LCP > 2500ms (${entry.lcpMs}ms) on ${entry.url} [${entry.viewport}]`);

  if (entry.inpMs > 500) failures.push(`INP > 500ms (${entry.inpMs}ms) on ${entry.url} [${entry.viewport}]`);
  else if (entry.inpMs > 200) warnings.push(`INP > 200ms (${entry.inpMs}ms) on ${entry.url} [${entry.viewport}]`);

  if (entry.cls > 0.25) failures.push(`CLS > 0.25 (${entry.cls}) on ${entry.url} [${entry.viewport}]`);
  else if (entry.cls > 0.1) warnings.push(`CLS > 0.1 (${entry.cls}) on ${entry.url} [${entry.viewport}]`);

  return { warnings, failures };
}

async function measureRoute(browser, spec, viewportConfig, throttled) {
  const context = await browser.newContext({
    viewport: { width: viewportConfig.width, height: viewportConfig.height },
    isMobile: viewportConfig.isMobile,
    hasTouch: viewportConfig.hasTouch,
  });

  await context.addInitScript((key) => {
    window.localStorage.setItem(key, 'accepted');
    window.__perf = {
      lcpMs: 0,
      lcpElement: '',
      cls: 0,
      inpMs: 0,
      longTasks: [],
    };
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          window.__perf.lcpMs = Math.round(entry.startTime);
          const el = entry.element;
          if (el) {
            const tag = el.tagName?.toLowerCase() || '';
            const src = el.getAttribute?.('src') || '';
            const text = (el.textContent || '').trim().slice(0, 48);
            window.__perf.lcpElement = src ? `${tag}[src="${src}"]` : `${tag}("${text}")`;
          }
        }
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    } catch {
      // ignore unsupported observer
    }
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) {
            window.__perf.cls += entry.value;
          }
        }
      }).observe({ type: 'layout-shift', buffered: true });
    } catch {
      // ignore
    }
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.duration > window.__perf.inpMs) {
            window.__perf.inpMs = Math.round(entry.duration);
          }
        }
      }).observe({ type: 'event', durationThreshold: 16, buffered: true });
    } catch {
      // ignore
    }
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          window.__perf.longTasks.push(Math.round(entry.duration));
        }
      }).observe({ type: 'longtask', buffered: true });
    } catch {
      // ignore
    }
  }, ACK_STORAGE_KEY);

  const page = await context.newPage();

  if (throttled) {
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    // Fast 3G / slower mobile representative profile (~1.6 Mbps down, 750 Kbps up, 100ms RTT)
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      downloadThroughput: (1.6 * 1024 * 1024) / 8,
      uploadThroughput: (750 * 1024) / 8,
      latency: 100,
    });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  }

  const origin = new URL(BASE_URL).origin;
  const networkResponses = [];
  page.on('response', async (res) => {
    const reqUrl = res.url();
    const resOrigin = new URL(reqUrl).origin;
    const headers = res.headers();
    const resourceType = res.request().resourceType();
    let transferBytes = Number(headers['content-length'] || 0);
    let bodyBytes = transferBytes;
    if (!transferBytes) {
      try {
        const buf = await res.body();
        bodyBytes = buf.byteLength;
        transferBytes = bodyBytes;
      } catch {
        // ignore preflight/opaque body
      }
    }
    networkResponses.push({
      url: reqUrl,
      isThirdParty: resOrigin !== origin && !reqUrl.startsWith('data:'),
      resourceType,
      status: res.status(),
      contentEncoding: headers['content-encoding'] || '',
      cacheControl: headers['cache-control'] || '',
      transferBytes,
      bodyBytes,
    });
  });

  const navStart = performance.now();
  const response = await page.goto(`${BASE_URL}${spec.path}`, { waitUntil: 'networkidle' });
  const navStatus = response?.status() ?? 0;

  // Trigger real UI interaction (Direct Connect open + Escape, or FAQ button on home) to measure INP cleanly
  const faqBtn = page.locator('button[id^="practice-faq-trigger-"]').first();
  if ((await faqBtn.count()) > 0 && (await faqBtn.isVisible())) {
    await faqBtn.click();
  } else {
    const dcBtn = page.locator('[data-direct-connect="true"] button');
    if ((await dcBtn.count()) > 0) {
      await dcBtn.click();
      await page.keyboard.press('Escape');
    }
  }
  await page.waitForTimeout(250);
  const interactionElapsed = Math.round(performance.now() - navStart);

  const perfMetrics = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const paintEntries = performance.getEntriesByType('paint');
    const fcpEntry = paintEntries.find((p) => p.name === 'first-contentful-paint');
    const resources = performance.getEntriesByType('resource');

    let resJs = 0;
    let resCss = 0;
    let resImg = 0;
    let resFont = 0;
    let resTotal = 0;

    for (const r of resources) {
      const size = r.transferSize || r.encodedBodySize || 0;
      resTotal += size;
      if (r.initiatorType === 'script' || /\.js(\?|$)/.test(r.name)) resJs += size;
      else if (r.initiatorType === 'link' && /\.css(\?|$)/.test(r.name)) resCss += size;
      else if (r.initiatorType === 'css' || /\.(woff2?|ttf)(\?|$)/.test(r.name)) resFont += size;
      else if (r.initiatorType === 'img' || /\.(png|jpe?g|webp|avif|svg|ico)(\?|$)/.test(r.name)) resImg += size;
    }

    const docSize = nav ? nav.transferSize || nav.encodedBodySize || 0 : 0;
    resTotal += docSize;

    const longTasks = window.__perf?.longTasks || [];
    const totalBlockingMs = longTasks.reduce((sum, d) => sum + Math.max(0, d - 50), 0);

    return {
      ttfbMs: nav ? Math.round(nav.responseStart - nav.requestStart) : 0,
      fcpMs: fcpEntry ? Math.round(fcpEntry.startTime) : 0,
      lcpMs: window.__perf?.lcpMs || 0,
      lcpElement: window.__perf?.lcpElement || 'unknown',
      cls: Number((window.__perf?.cls || 0).toFixed(4)),
      inpMs: window.__perf?.inpMs || 0,
      domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd - nav.startTime) : 0,
      loadMs: nav ? Math.round(nav.loadEventEnd - nav.startTime) : 0,
      hydrationDeltaMs: nav ? Math.round((nav.domInteractive - nav.responseEnd)) : 0,
      longTasksCount: longTasks.length,
      longTasksMaxMs: longTasks.length > 0 ? Math.max(...longTasks) : 0,
      totalBlockingMs,
      resourceTransfer: {
        jsBytes: resJs,
        cssBytes: resCss,
        imageBytes: resImg,
        fontBytes: resFont,
        documentBytes: docSize,
        totalBytes: resTotal,
        requestCount: resources.length + 1,
      },
    };
  });

  const thirdPartyRequests = networkResponses.filter((r) => r.isThirdParty);

  const entry = {
    url: spec.path,
    category: spec.category,
    viewport: viewportConfig.label,
    throttled,
    status: navStatus,
    ttfbMs: perfMetrics.ttfbMs,
    fcpMs: perfMetrics.fcpMs,
    lcpMs: perfMetrics.lcpMs,
    lcpElement: perfMetrics.lcpElement,
    inpMs: perfMetrics.inpMs,
    cls: perfMetrics.cls,
    domContentLoadedMs: perfMetrics.domContentLoadedMs,
    loadMs: perfMetrics.loadMs,
    hydrationDeltaMs: perfMetrics.hydrationDeltaMs,
    jsTransferBytes: perfMetrics.resourceTransfer.jsBytes,
    cssTransferBytes: perfMetrics.resourceTransfer.cssBytes,
    imageTransferBytes: perfMetrics.resourceTransfer.imageBytes,
    fontTransferBytes: perfMetrics.resourceTransfer.fontBytes,
    documentTransferBytes: perfMetrics.resourceTransfer.documentBytes,
    totalTransferBytes: perfMetrics.resourceTransfer.totalBytes,
    requestCount: perfMetrics.resourceTransfer.requestCount,
    thirdPartyCount: thirdPartyRequests.length,
    longTasksCount: perfMetrics.longTasksCount,
    longTasksMaxMs: perfMetrics.longTasksMaxMs,
    totalBlockingMs: perfMetrics.totalBlockingMs,
    interactionProbeMs: interactionElapsed,
  };

  const { warnings, failures } = evaluateCwfThresholds(entry);
  entry.warnings = warnings;
  entry.failures = failures;

  await context.close();
  return entry;
}

async function auditCompression(baseUrl) {
  const targets = [
    { path: '/', kind: 'HTML' },
    { path: '/sitemap.xml', kind: 'XML' },
    { path: '/robots.txt', kind: 'TEXT' },
    { path: '/logo/sa-monogram.svg', kind: 'SVG' },
  ];
  const results = [];
  for (const t of targets) {
    const res = await fetch(`${baseUrl}${t.path}`, {
      headers: { 'Accept-Encoding': 'gzip, deflate, br' },
    });
    results.push({
      path: t.path,
      kind: t.kind,
      status: res.status,
      contentEncoding: res.headers.get('content-encoding') || 'none',
      cacheControl: res.headers.get('cache-control') || 'none',
    });
  }
  return results;
}

async function auditImagesAndFonts(browser, baseUrl) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript((key) => window.localStorage.setItem(key, 'accepted'), ACK_STORAGE_KEY);
  const page = await ctx.newPage();

  const imageReport = [];
  const fontUrlsLoaded = new Set();
  page.on('response', (res) => {
    if (/\.(woff2?|ttf|otf)(\?|$)/i.test(res.url())) {
      fontUrlsLoaded.add(new URL(res.url()).pathname);
    }
  });

  for (const route of ['/', '/advocates/', '/advocates/chandan-d-shirsath/', '/office/']) {
    await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      window.scrollTo(0, document.body.scrollHeight);
      await Promise.all(
        Array.from(document.querySelectorAll('img')).map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise((resolve) => {
                img.addEventListener('load', resolve, { once: true });
                img.addEventListener('error', resolve, { once: true });
                setTimeout(resolve, 1500);
              })
        )
      );
    });
    const imgs = await page.evaluate(() =>
      Array.from(document.querySelectorAll('img')).map((img) => ({
        src: img.getAttribute('src') || '',
        alt: img.getAttribute('alt'),
        widthAttr: img.getAttribute('width'),
        heightAttr: img.getAttribute('height'),
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
        loading: img.getAttribute('loading') || 'eager',
        fetchPriority: img.getAttribute('fetchpriority') || 'auto',
      }))
    );
    imageReport.push({ route, imgs });
  }

  await ctx.close();
  return { imageReport, fontFilesLoadedOnDesktopEn: Array.from(fontUrlsLoaded) };
}

async function auditResponsiveAndInteractions(browser, baseUrl) {
  const issues = [];
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.addInitScript((key) => window.localStorage.setItem(key, 'accepted'), ACK_STORAGE_KEY);
  const page = await ctx.newPage();

  for (const width of VIEWPORT_CHECK_WIDTHS) {
    await page.setViewportSize({ width, height: 844 });
    for (const route of RESPONSIVE_SAMPLE_ROUTES) {
      await page.goto(`${baseUrl}${route}`, { waitUntil: 'domcontentloaded' });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      if (overflow) {
        issues.push(`Horizontal overflow at ${width}px on ${route}`);
      }
    }
    if (width <= 414) {
      await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
      const menuBtn = page.locator('header button[aria-controls="mobile-navigation-drawer"]');
      await menuBtn.click();
      const drawerVisible = await page.locator('#mobile-navigation-drawer').isVisible();
      if (!drawerVisible) issues.push(`Mobile drawer failed to open at ${width}px`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(250);
    }
  }

  await ctx.close();
  return { issues };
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

  try {
    await waitForServer(`${BASE_URL}/`);

    const buildChunks = inspectBuildChunks();
    const compressionAudit = await auditCompression(BASE_URL);

    // Check active regional indexable route + unmapped 404 route gate
    const activeRes = await fetch(`${BASE_URL}/areas-served/pune/`);
    const activeHtml = await activeRes.text();
    const puneActiveIndexable =
      activeRes.status === 200 &&
      /name="robots"[^>]*index/i.test(activeHtml) &&
      !/name="robots"[^>]*noindex/i.test(activeHtml);
    const invalidRes = await fetch(`${BASE_URL}/areas-served/pune/nonexistent-city/`);
    const invalidStaysNoindex =
      invalidRes.status === 404 && /name="robots"[^>]*noindex/i.test(await invalidRes.text());
    const pendingStaysNoindex = puneActiveIndexable && invalidStaysNoindex;

    const browser = await chromium.launch({ headless: true });

    const desktopRoutes = [];
    for (const spec of ROUTE_SPECS) {
      desktopRoutes.push(
        await measureRoute(
          browser,
          spec,
          { label: 'desktop-1280', width: 1280, height: 800, isMobile: false, hasTouch: false },
          false
        )
      );
    }

    const mobileThrottledRoutes = [];
    for (const spec of ROUTE_SPECS) {
      mobileThrottledRoutes.push(
        await measureRoute(
          browser,
          spec,
          { label: 'mobile-390-throttled', width: 390, height: 844, isMobile: true, hasTouch: true },
          true
        )
      );
    }

    const mediaAudit = await auditImagesAndFonts(browser, BASE_URL);
    const responsiveAudit = await auditResponsiveAndInteractions(browser, BASE_URL);

    await browser.close();

    const allMeasurements = [...desktopRoutes, ...mobileThrottledRoutes];
    const warnings = allMeasurements.flatMap((m) => m.warnings);
    const failures = [
      ...allMeasurements.flatMap((m) => m.failures),
      ...responsiveAudit.issues,
    ];
    if (!pendingStaysNoindex) {
      failures.push('Pending regional route /areas-served/pune/ lost noindex directive');
    }

    const report = {
      timestamp: new Date().toISOString(),
      buildChunks: {
        totalJsBytes: buildChunks.totalJsBytes,
        totalCssBytes: buildChunks.totalCssBytes,
        totalFontBytes: buildChunks.totalFontBytes,
        topJsChunks: buildChunks.jsFiles.slice(0, 10),
        cssFiles: buildChunks.cssFiles,
        fontCount: buildChunks.fontFiles.length,
      },
      compressionAudit,
      mediaAudit,
      pendingStaysNoindex,
      desktopRoutes,
      mobileThrottledRoutes,
      responsiveIssues: responsiveAudit.issues,
      warnings,
      failures,
    };

    const outputPath = process.env.PERF_OUT_JSON?.trim();
    if (outputPath) {
      fs.mkdirSync(path.dirname(outputPath), { recursive: true });
      fs.writeFileSync(outputPath, JSON.stringify(report, null, 2));
    }

    console.log(JSON.stringify(report, null, 2));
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
