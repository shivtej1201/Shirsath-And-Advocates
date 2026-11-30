import AxeBuilder from '@axe-core/playwright';
import { chromium } from '@playwright/test';
import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';

const PORT = Number(process.env.A11Y_PORT || 3108);
const BASE_URL = process.env.A11Y_BASE_URL?.replace(/\/+$/, '') || `http://127.0.0.1:${PORT}`;
const SKIP_SERVER_SPAWN = Boolean(process.env.A11Y_BASE_URL);
const ACK_STORAGE_KEY = 'shirsath_disclaimer_ack_v1';

const GENERIC_IMAGE_ALTS = new Set(['image', 'photo', 'photo1', 'banner', 'advocate image']);
const MOBILE_WIDTHS = [320, 360, 375, 390, 414];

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
    // ignore cleanup failures
  }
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
  const exceptions = [];

  const counts = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
  const checks = {
    keyboard: { pass: true },
    focus: { pass: true },
    forms: { pass: true },
    mobile: { pass: true },
    zoom: { pass: true },
    motion: { pass: true },
    language: { pass: true },
    contrast: { pass: true },
    aria: { pass: true },
  };

  try {
    await waitForServer(`${BASE_URL}/`);

    const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`);
    const sitemapXml = await sitemapRes.text();
    const indexablePaths = Array.from(sitemapXml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)).map(
      (m) => new URL(m[1].trim()).pathname
    );

    const routesToAudit = indexablePaths;

    const browser = await chromium.launch({ headless: true });
    const desktopCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await desktopCtx.addInitScript((key) => {
      window.localStorage.setItem(key, 'accepted');
    }, ACK_STORAGE_KEY);

    // 1. Audit all indexable pages via axe-core & structural DOM checks (4-worker pool)
    let routeCursor = 0;
    const WORKERS = 4;
    await Promise.all(
      Array.from({ length: WORKERS }, async () => {
        const workerPage = await desktopCtx.newPage();
        while (routeCursor < routesToAudit.length) {
          const routePath = routesToAudit[routeCursor];
          routeCursor += 1;
          if (!routePath) continue;

          const expectedLang = routePath === '/mr' || routePath.startsWith('/mr/') ? 'mr-IN' : 'en-IN';
          const res = await workerPage.goto(`${BASE_URL}${routePath}`, { waitUntil: 'domcontentloaded' });
          const status = res?.status() ?? 0;

          if (status !== 200) {
            counts.critical += 1;
            criticalFailures.push(`HTTP_${status}: ${routePath}`);
            continue;
          }

          const axeResult = await new AxeBuilder({ page: workerPage })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze();

          for (const violation of axeResult.violations) {
            const impact = violation.impact || 'minor';
            if (impact === 'critical') {
              counts.critical += violation.nodes.length;
              criticalFailures.push(`AXE_CRITICAL (${routePath}): ${violation.id} (${violation.nodes.length} nodes)`);
              if (violation.id === 'color-contrast') checks.contrast.pass = false;
              if (violation.id.startsWith('aria')) checks.aria.pass = false;
            } else if (impact === 'serious') {
              counts.high += violation.nodes.length;
              criticalFailures.push(`AXE_SERIOUS (${routePath}): ${violation.id} (${violation.nodes.length} nodes)`);
              if (violation.id === 'color-contrast') checks.contrast.pass = false;
              if (violation.id.startsWith('aria')) checks.aria.pass = false;
            } else if (impact === 'moderate') {
              counts.medium += violation.nodes.length;
              warnings.push(`AXE_MODERATE (${routePath}): ${violation.id}`);
            } else {
              counts.low += violation.nodes.length;
              warnings.push(`AXE_MINOR (${routePath}): ${violation.id}`);
            }
          }

          const domAudit = await workerPage.evaluate(() => {
            const htmlLang = document.documentElement.getAttribute('lang') || '';
            const hasMain = document.querySelectorAll('main#main-content').length === 1;
            const hasHeader = document.querySelectorAll('header').length === 1;
            const hasFooter = document.querySelectorAll('footer').length === 1;
            const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6')).map(
              (el) => Number(el.tagName[1])
            );
            const h1Count = headings.filter((h) => h === 1).length;
            const navLabels = Array.from(document.querySelectorAll('nav')).map((nav) =>
              (nav.getAttribute('aria-label') || nav.getAttribute('aria-labelledby') || '').trim()
            );
            const badImages = Array.from(document.querySelectorAll('img')).filter((img) => {
              const alt = img.getAttribute('alt');
              if (alt === null) return true;
              const trimmed = alt.trim().toLowerCase();
              if (trimmed && ['image', 'photo', 'photo1', 'banner', 'advocate image'].includes(trimmed)) {
                return true;
              }
              return false;
            });

            return {
              htmlLang,
              hasMain,
              hasHeader,
              hasFooter,
              h1Count,
              headings,
              navLabels,
              badImageCount: badImages.length,
            };
          });

          if (domAudit.htmlLang !== expectedLang) {
            counts.high += 1;
            checks.language.pass = false;
            criticalFailures.push(`HTML_LANG_MISMATCH (${routePath}): got "${domAudit.htmlLang}"`);
          }
          if (!domAudit.hasMain || !domAudit.hasHeader || !domAudit.hasFooter) {
            counts.high += 1;
            checks.aria.pass = false;
            criticalFailures.push(`LANDMARK_ERROR (${routePath}): missing unique header/main/footer`);
          }
          if (domAudit.h1Count !== 1) {
            counts.high += 1;
            criticalFailures.push(`H1_COUNT (${routePath}): expected 1 H1, got ${domAudit.h1Count}`);
          }
          for (let i = 1; i < domAudit.headings.length; i += 1) {
            if (domAudit.headings[i] > domAudit.headings[i - 1] + 1) {
              counts.medium += 1;
              warnings.push(`HEADING_SKIP (${routePath}): h${domAudit.headings[i - 1]} -> h${domAudit.headings[i]}`);
            }
          }
          const uniqueNavs = new Set(domAudit.navLabels.filter(Boolean));
          if (domAudit.navLabels.some((l) => !l) || uniqueNavs.size !== domAudit.navLabels.length) {
            counts.medium += 1;
            warnings.push(`NAV_LABEL_AMBIGUOUS (${routePath}): ${domAudit.navLabels.join(', ')}`);
          }
          if (domAudit.badImageCount > 0 || GENERIC_IMAGE_ALTS.size === 0) {
            counts.high += 1;
            criticalFailures.push(`BAD_IMAGE_ALT (${routePath}): ${domAudit.badImageCount} issues`);
          }
        }
        await workerPage.close();
      })
    );
    const page = await desktopCtx.newPage();

    // 2. Audit 404 route UX & accessibility
    const notFoundRes = await page.goto(`${BASE_URL}/nonexistent-a11y-check/`, {
      waitUntil: 'domcontentloaded',
    });
    if ((notFoundRes?.status() ?? 0) !== 404) {
      counts.high += 1;
      criticalFailures.push(`NOT_FOUND_STATUS: expected 404, got ${notFoundRes?.status() ?? 0}`);
    } else {
      const nfAxe = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      for (const v of nfAxe.violations) {
        if (v.impact === 'critical' || v.impact === 'serious') {
          counts.high += v.nodes.length;
          criticalFailures.push(`NOT_FOUND_AXE: ${v.id}`);
        }
      }
    }

    // 3. Keyboard, Skip Link, Focus Visibility, Forms & Modal checks
    await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
    await page.keyboard.press('Tab');
    const skipFocused = await page.evaluate(
      () => document.activeElement?.getAttribute('href') === '#main-content'
    );
    if (!skipFocused) {
      counts.high += 1;
      checks.keyboard.pass = false;
      criticalFailures.push('SKIP_LINK_NOT_FIRST_TAB');
    }
    await page.keyboard.press('Enter');
    const landedMain = await page.evaluate(() => document.activeElement?.id === 'main-content');
    if (!landedMain) {
      counts.high += 1;
      checks.keyboard.pass = false;
      criticalFailures.push('SKIP_LINK_DID_NOT_FOCUS_MAIN');
    }

    await page.goto(`${BASE_URL}/contact`, { waitUntil: 'domcontentloaded' });
    await page.locator('#contact-name').focus();
    const inputOutline = await page.evaluate(
      () => getComputedStyle(document.activeElement).outlineStyle
    );
    if (!inputOutline || inputOutline === 'none') {
      counts.high += 1;
      checks.focus.pass = false;
      criticalFailures.push('FORM_INPUT_MISSING_FOCUS_OUTLINE');
    }
    await page.getByRole('button', { name: 'Submit Enquiry' }).click();
    await wait(150);
    const invalidOk = await page.evaluate(
      () =>
        document.querySelector('#contact-name')?.getAttribute('aria-invalid') === 'true' &&
        document.activeElement?.id === 'contact-name'
    );
    if (!invalidOk) {
      counts.high += 1;
      checks.forms.pass = false;
      criticalFailures.push('CONTACT_FORM_VALIDATION_FOCUS_OR_ARIA_FAILED');
    }

    // Header clean (zero header contact buttons / Direct Connect) + Floating Call & WhatsApp accessible labels, focus, and hit targets
    const obsoleteCount = await page
      .locator('[data-direct-connect], header [data-header-contact], header a[href^="tel:"], header a[href*="wa.me"]')
      .count();
    const floatingControlsMetrics = await page.evaluate(() => {
      const group = document.querySelector('[data-floating-controls="true"]');
      const call = document.querySelector('a[data-floating-call="true"]');
      const wa = document.querySelector('a[data-floating-whatsapp="true"]');
      const callRect = call?.getBoundingClientRect();
      const waRect = wa?.getBoundingClientRect();
      const style = group ? getComputedStyle(group) : null;
      return {
        hasCall: Boolean(call && call.getAttribute('aria-label')),
        hasWa: Boolean(wa && wa.getAttribute('aria-label')),
        isFixed: style?.position === 'fixed',
        callOkSize: Boolean(callRect && callRect.width >= 43.5 && callRect.height >= 43.5),
        waOkSize: Boolean(waRect && waRect.width >= 43.5 && waRect.height >= 43.5),
      };
    });
    if (
      obsoleteCount > 0 ||
      !floatingControlsMetrics.hasCall ||
      !floatingControlsMetrics.hasWa ||
      !floatingControlsMetrics.isFixed ||
      !floatingControlsMetrics.callOkSize ||
      !floatingControlsMetrics.waOkSize
    ) {
      counts.high += 1;
      checks.aria.pass = false;
      criticalFailures.push('FLOATING_CONTROLS_A11Y_OR_HEADER_CLEANUP_FAILED');
    }

    // 4. 200% Zoom reflow check (640px CSS width from 1280px)
    await page.setViewportSize({ width: 640, height: 400 });
    for (const zoomRoute of ['/', '/mr', '/contact', '/mr/contact']) {
      await page.goto(`${BASE_URL}${zoomRoute}`, { waitUntil: 'domcontentloaded' });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      if (overflow) {
        counts.high += 1;
        checks.zoom.pass = false;
        criticalFailures.push(`ZOOM_200_OVERFLOW: ${zoomRoute}`);
      }
    }

    // 5. Reduced-motion check
    const reducedCtx = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      reducedMotion: 'reduce',
    });
    const reducedPage = await reducedCtx.newPage();
    await reducedPage.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
    const reducedDur = await reducedPage.evaluate(() => {
      const heroHeading = document.querySelector('.hero-rise');
      return heroHeading ? getComputedStyle(heroHeading).animationDuration : '0s';
    });
    if (!['0s', '0.01ms', '1e-05s'].includes(reducedDur)) {
      counts.high += 1;
      checks.motion.pass = false;
      criticalFailures.push(`REDUCED_MOTION_ANIM_ACTIVE: ${reducedDur}`);
    }
    await reducedCtx.close();

    // 6. Mobile responsiveness & mobile drawer checks across 320..414px
    const mobileCtx = await browser.newContext({
      viewport: { width: 320, height: 800 },
      hasTouch: true,
      isMobile: true,
    });
    await mobileCtx.addInitScript((key) => {
      window.localStorage.setItem(key, 'accepted');
    }, ACK_STORAGE_KEY);
    const mobilePage = await mobileCtx.newPage();

    for (const width of MOBILE_WIDTHS) {
      await mobilePage.setViewportSize({ width, height: 800 });
      for (const mRoute of ['/', '/mr', '/contact', '/mr/criminal-lawyers-in-dhule']) {
        await mobilePage.goto(`${BASE_URL}${mRoute}`, { waitUntil: 'domcontentloaded' });
        const overflow = await mobilePage.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        if (overflow) {
          counts.high += 1;
          checks.mobile.pass = false;
          criticalFailures.push(`MOBILE_OVERFLOW (${width}px): ${mRoute}`);
        }
      }
    }

    await mobilePage.setViewportSize({ width: 320, height: 800 });
    await mobilePage.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
    const mobileBtn = mobilePage.getByRole('button', { name: 'Open navigation menu' });
    await mobileBtn.click();
    await wait(200);
    const drawerState = await mobilePage.evaluate(() => ({
      open: Boolean(document.querySelector('#mobile-navigation-drawer[role="dialog"]')),
      mainInert: Boolean(document.querySelector('#main-content')?.inert),
      brandInert: Boolean(document.querySelector('a[data-header-brand="true"]')?.inert),
    }));
    if (!drawerState.open || !drawerState.mainInert || !drawerState.brandInert) {
      counts.high += 1;
      checks.mobile.pass = false;
      checks.aria.pass = false;
      criticalFailures.push('MOBILE_DRAWER_INERT_FAILURE');
    }
    await mobilePage.keyboard.press('Escape');
    await wait(200);
    const mobileRestored = await mobilePage.evaluate(
      () =>
        document.activeElement?.getAttribute('aria-controls') === 'mobile-navigation-drawer' &&
        !document.querySelector('#main-content')?.inert
    );
    if (!mobileRestored) {
      counts.high += 1;
      checks.focus.pass = false;
      criticalFailures.push('MOBILE_DRAWER_FOCUS_RESTORE_FAILURE');
    }

    await mobileCtx.close();
    await browser.close();

    const report = {
      status: counts.critical === 0 && counts.high === 0 && criticalFailures.length === 0 ? 'PASS' : 'FAIL',
      pagesAudited: routesToAudit.length + 1,
      ...counts,
      ...checks,
      criticalFailures,
      warnings,
      exceptions,
    };

    const json = JSON.stringify(report, null, 2);
    if (process.env.A11Y_OUT_JSON) {
      fs.writeFileSync(process.env.A11Y_OUT_JSON, json, 'utf8');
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
