import { expect, test } from '@playwright/test';

const INDEXABLE_ROUTES = [
  { path: '/', altPath: '/mr', lang: 'en-IN' },
  { path: '/mr', altPath: '/', lang: 'mr-IN' },
  { path: '/about', altPath: '/mr/about', lang: 'en-IN' },
  { path: '/mr/about', altPath: '/about', lang: 'mr-IN' },
  { path: '/advocates', altPath: '/mr/advocates', lang: 'en-IN' },
  { path: '/mr/advocates', altPath: '/advocates', lang: 'mr-IN' },
  { path: '/advocates/chandan-d-shirsath', altPath: '/mr/advocates/chandan-d-shirsath', lang: 'en-IN' },
  { path: '/mr/advocates/chandan-d-shirsath', altPath: '/advocates/chandan-d-shirsath', lang: 'mr-IN' },
  { path: '/advocates/himanshu-sonawane', altPath: '/mr/advocates/himanshu-sonawane', lang: 'en-IN' },
  { path: '/mr/advocates/himanshu-sonawane', altPath: '/advocates/himanshu-sonawane', lang: 'mr-IN' },
  { path: '/advocates/yugandhara-gadage', altPath: '/mr/advocates/yugandhara-gadage', lang: 'en-IN' },
  { path: '/mr/advocates/yugandhara-gadage', altPath: '/advocates/yugandhara-gadage', lang: 'mr-IN' },
  { path: '/practice', altPath: '/mr/practice', lang: 'en-IN' },
  { path: '/mr/practice', altPath: '/practice', lang: 'mr-IN' },
  { path: '/practice/civil-law', altPath: '/mr/practice/civil-law', lang: 'en-IN' },
  { path: '/mr/practice/civil-law', altPath: '/practice/civil-law', lang: 'mr-IN' },
  { path: '/practice/criminal-law', altPath: '/mr/practice/criminal-law', lang: 'en-IN' },
  { path: '/mr/practice/criminal-law', altPath: '/practice/criminal-law', lang: 'mr-IN' },
  { path: '/practice/family-law', altPath: '/mr/practice/family-law', lang: 'en-IN' },
  { path: '/mr/practice/family-law', altPath: '/practice/family-law', lang: 'mr-IN' },
  { path: '/practice/property-law', altPath: '/mr/practice/property-law', lang: 'en-IN' },
  { path: '/mr/practice/property-law', altPath: '/practice/property-law', lang: 'mr-IN' },
  { path: '/practice/legal-drafting', altPath: '/mr/practice/legal-drafting', lang: 'en-IN' },
  { path: '/mr/practice/legal-drafting', altPath: '/practice/legal-drafting', lang: 'mr-IN' },
  { path: '/practice/banking-finance', altPath: '/mr/practice/banking-finance', lang: 'en-IN' },
  { path: '/mr/practice/banking-finance', altPath: '/practice/banking-finance', lang: 'mr-IN' },
  { path: '/office', altPath: '/mr/office', lang: 'en-IN' },
  { path: '/mr/office', altPath: '/office', lang: 'mr-IN' },
  { path: '/contact', altPath: '/mr/contact', lang: 'en-IN' },
  { path: '/mr/contact', altPath: '/contact', lang: 'mr-IN' },
  { path: '/declaration', altPath: '/mr/declaration', lang: 'en-IN' },
  { path: '/mr/declaration', altPath: '/declaration', lang: 'mr-IN' },
  { path: '/areas', altPath: '/mr/areas', lang: 'en-IN' },
  { path: '/mr/areas', altPath: '/areas', lang: 'mr-IN' },
  { path: '/areas-served/dhule', altPath: '/mr/areas-served/dhule', lang: 'en-IN' },
  { path: '/mr/areas-served/dhule', altPath: '/areas-served/dhule', lang: 'mr-IN' },
  { path: '/areas-served/nashik', altPath: '/mr/areas-served/nashik', lang: 'en-IN' },
  { path: '/mr/areas-served/nashik', altPath: '/areas-served/nashik', lang: 'mr-IN' },
  { path: '/areas-served/pune', altPath: '/mr/areas-served/pune', lang: 'en-IN' },
  { path: '/mr/areas-served/pune', altPath: '/areas-served/pune', lang: 'mr-IN' },
  { path: '/areas-served/nandurbar', altPath: '/mr/areas-served/nandurbar', lang: 'en-IN' },
  { path: '/mr/areas-served/nandurbar', altPath: '/areas-served/nandurbar', lang: 'mr-IN' },
  { path: '/areas-served/dhule/sakri', altPath: '/mr/areas-served/dhule/sakri', lang: 'en-IN' },
  { path: '/mr/areas-served/dhule/sakri', altPath: '/areas-served/dhule/sakri', lang: 'mr-IN' },
  { path: '/areas-served/nashik/nashik', altPath: '/mr/areas-served/nashik/nashik', lang: 'en-IN' },
  { path: '/mr/areas-served/nashik/nashik', altPath: '/areas-served/nashik/nashik', lang: 'mr-IN' },
  { path: '/areas-served/pune/pune', altPath: '/mr/areas-served/pune/pune', lang: 'en-IN' },
  { path: '/mr/areas-served/pune/pune', altPath: '/areas-served/pune/pune', lang: 'mr-IN' },
  { path: '/areas-served/nandurbar/nandurbar', altPath: '/mr/areas-served/nandurbar/nandurbar', lang: 'en-IN' },
  { path: '/mr/areas-served/nandurbar/nandurbar', altPath: '/areas-served/nandurbar/nandurbar', lang: 'mr-IN' },
  { path: '/criminal-lawyers-in-dhule', altPath: '/mr/criminal-lawyers-in-dhule', lang: 'en-IN' },
  { path: '/mr/criminal-lawyers-in-dhule', altPath: '/criminal-lawyers-in-dhule', lang: 'mr-IN' },
  { path: '/civil-lawyers-in-dhule', altPath: '/mr/civil-lawyers-in-dhule', lang: 'en-IN' },
  { path: '/mr/civil-lawyers-in-dhule', altPath: '/civil-lawyers-in-dhule', lang: 'mr-IN' },
  { path: '/family-lawyers-in-dhule', altPath: '/mr/family-lawyers-in-dhule', lang: 'en-IN' },
  { path: '/mr/family-lawyers-in-dhule', altPath: '/family-lawyers-in-dhule', lang: 'mr-IN' },
  { path: '/property-lawyers-in-dhule', altPath: '/mr/property-lawyers-in-dhule', lang: 'en-IN' },
  { path: '/mr/property-lawyers-in-dhule', altPath: '/property-lawyers-in-dhule', lang: 'mr-IN' },
  { path: '/criminal-lawyers-in-pune', altPath: '/mr/criminal-lawyers-in-pune', lang: 'en-IN' },
  { path: '/mr/criminal-lawyers-in-pune', altPath: '/criminal-lawyers-in-pune', lang: 'mr-IN' },
  { path: '/criminal-lawyers-in-nashik', altPath: '/mr/criminal-lawyers-in-nashik', lang: 'en-IN' },
  { path: '/mr/criminal-lawyers-in-nashik', altPath: '/criminal-lawyers-in-nashik', lang: 'mr-IN' },
  { path: '/criminal-lawyers-in-nandurbar', altPath: '/mr/criminal-lawyers-in-nandurbar', lang: 'en-IN' },
  { path: '/mr/criminal-lawyers-in-nandurbar', altPath: '/criminal-lawyers-in-nandurbar', lang: 'mr-IN' },
];

const BREAKPOINTS = [320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440];

test.describe('Shirsath & Associates E2E Flows', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('Test 1: English default locale serves at root without /en/ prefix and FAQ accordion toggles cleanly', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    const res = await page.goto('/');
    expect(res?.status()).toBe(200);
    await expect(page).toHaveURL(/\/$/);
    expect(page.url()).not.toContain('/en/');

    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('header')).toContainText('Practices');
    await expect(page.locator('header')).not.toContainText('Areas Served');
    await expect(page.locator('header')).not.toContainText('Practice Areas');
    await expect(page.locator('header')).not.toContainText('Direct Connect');
    await expect(page.locator('header [data-header-contact]')).toHaveCount(0);
    await expect(page.locator('header [data-direct-connect]')).toHaveCount(0);
    await expect(page.locator('header a[href^="tel:"]')).toHaveCount(0);
    await expect(page.locator('header a[href*="wa.me"]')).toHaveCount(0);
    await expect(page.locator('[data-floating-controls="true"]')).toHaveCount(1);
    await expect(page.locator('a[data-floating-call="true"]')).toBeVisible();
    await expect(page.locator('a[data-floating-call="true"]')).toHaveAttribute('href', 'tel:+917887512383');
    await expect(page.locator('a[data-floating-whatsapp="true"]')).toBeVisible();
    await expect(page.locator('a[data-floating-whatsapp="true"]')).toHaveAttribute(
      'href',
      /^https:\/\/wa\.me\/917887512383\?text=/
    );
    await expect(page.locator('h1')).toContainText('Shirsath & Associates');
    await expect(page.locator('footer')).toBeVisible();
    await expect(page.locator('footer')).toContainText('Shirsath & Associates');
    await expect(page.locator('footer a[href="/areas"]')).toHaveText('Areas');

    const secondFaqButton = page.getByRole('button', { name: /Where are office details and consultation timings listed/i });
    await expect(secondFaqButton).toHaveAttribute('aria-expanded', 'false');
    await secondFaqButton.click();
    await expect(secondFaqButton).toHaveAttribute('aria-expanded', 'true');

    expect(errors).toEqual([]);
  });

  test('Test 2 & 3: Language switching English <-> Marathi preserves unprefixed EN / /mr routes & active nav', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop language switcher tested in desktop project');

    await page.goto('/advocates');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-IN');
    await expect(
      page.locator('header nav a[aria-current="page"]')
    ).toHaveAttribute('href', '/advocates');

    await page.getByRole('link', { name: 'मराठी', exact: true }).first().click();
    await expect(page).toHaveURL(/\/mr\/advocates$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'mr-IN');
    await expect(page.locator('h1')).toContainText('अधिवक्ते व प्रादेशिक कार्यक्षेत्र');

    await page.goto('/practice/civil-law');
    await expect(
      page.locator('header nav a[aria-current="page"]')
    ).toHaveAttribute('href', '/practice');

    await page.getByRole('link', { name: 'मराठी', exact: true }).first().click();
    await expect(page).toHaveURL(/\/mr\/practice\/civil-law$/);

    await page.getByRole('link', { name: 'EN', exact: true }).first().click();
    await expect(page).toHaveURL(/\/practice\/civil-law$/);
    expect(page.url()).not.toContain('/en/');
  });

  test('Test 4: Mobile header fits 320-414px EN/MR without clipping, omits contact icons, traps drawer focus, and keeps floating WhatsApp clear', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'Mobile drawer only visible on small viewports');

    for (const width of [320, 360, 375, 390, 414]) {
      for (const path of ['/', '/mr']) {
        await page.setViewportSize({ width, height: 680 });
        await page.goto(path);
        await expect(page.locator('header [data-language-switcher]')).toHaveCount(0);

        const headerState = await page.evaluate(() => {
          const header = document.querySelector('header');
          const brandTitle = header?.querySelector(
            'a[href="/"][data-header-brand="true"] span, a[href="/mr"][data-header-brand="true"] span'
          );
          const menuBtn = header?.querySelector('button');
          const floatingGroup = document.querySelector('[data-floating-controls="true"]');
          const floatingCall = document.querySelector('a[data-floating-call="true"]');
          const floatingWa = document.querySelector('a[data-floating-whatsapp="true"]');
          const floatingStyle = floatingGroup ? getComputedStyle(floatingGroup) : null;
          const callRect = floatingCall ? floatingCall.getBoundingClientRect() : null;
          const waRect = floatingWa ? floatingWa.getBoundingClientRect() : null;

          return {
            overflow: document.documentElement.scrollWidth > window.innerWidth,
            brandClipped: brandTitle ? brandTitle.scrollWidth > brandTitle.clientWidth + 1 : true,
            headerHeight: header ? Math.round(header.getBoundingClientRect().height) : 0,
            headerSwitcherCount: header
              ? header.querySelectorAll('[data-language-switcher], [role="group"]').length
              : 0,
            menuRect: menuBtn ? menuBtn.getBoundingClientRect() : null,
            callRect,
            floatingRect: waRect,
            floatingGap: callRect && waRect ? Math.round(waRect.left - callRect.right) : 0,
            floatingPosition: floatingStyle?.position ?? null,
            headerContactCount:
              document.querySelectorAll('header [data-header-contact], header a[href^="tel:"], header a[href*="wa.me"]').length,
            directConnectCount: document.querySelectorAll('[data-direct-connect]').length,
          };
        });

        expect(headerState.overflow, `No header overflow at ${width}px (${path})`).toBe(false);
        expect(headerState.brandClipped, `No brand clipping at ${width}px (${path})`).toBe(false);
        expect(headerState.headerHeight, `Single-row mobile header at ${width}px (${path})`).toBeLessThanOrEqual(84);
        expect(
          headerState.headerSwitcherCount,
          `Zero duplicate language switcher in/below mobile header at ${width}px (${path})`
        ).toBe(0);
        expect(headerState.headerContactCount, `Zero contact buttons in header at ${width}px (${path})`).toBe(0);
        expect(headerState.directConnectCount, `No floating Direct Connect at ${width}px (${path})`).toBe(0);
        expect(headerState.floatingPosition).toBe('fixed');
        expect(headerState.menuRect?.width ?? 0).toBeGreaterThanOrEqual(44);
        expect(headerState.menuRect?.height ?? 0).toBeGreaterThanOrEqual(44);
        expect(headerState.callRect?.width ?? 0).toBeGreaterThanOrEqual(44);
        expect(headerState.callRect?.height ?? 0).toBeGreaterThanOrEqual(44);
        expect(headerState.floatingRect?.width ?? 0).toBeGreaterThanOrEqual(44);
        expect(headerState.floatingRect?.height ?? 0).toBeGreaterThanOrEqual(44);
        expect(headerState.floatingGap).toBeGreaterThanOrEqual(8);
      }
    }

    await page.setViewportSize({ width: 320, height: 680 });
    await page.goto('/practice/civil-law');
    const menuButton = page.getByRole('button', { name: 'Open navigation menu' });
    await expect(menuButton).toBeVisible();

    await menuButton.click();
    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');

    // Drawer covers full viewport height (not trapped in 80px header container)
    const drawerMetrics = await drawer.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { height: Math.round(r.height), viewportHeight: window.innerHeight };
    });
    expect(drawerMetrics.height).toBeGreaterThanOrEqual(drawerMetrics.viewportHeight - 2);

    // Nested /practice/civil-law highlights Practice inside mobile drawer
    await expect(drawer.locator('a[aria-current="page"]')).toHaveAttribute('href', '/practice');

    // Focus stays trapped strictly inside open drawer across Tab and Shift+Tab
    for (let i = 0; i < 12; i += 1) {
      await page.keyboard.press('Tab');
      const insideDrawer = await drawer.evaluate((el) => el.contains(document.activeElement));
      expect(insideDrawer, `Tab stop ${i + 1} remains inside mobile drawer`).toBe(true);
    }

    // Escape closes drawer and returns focus cleanly to trigger button
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await expect(menuButton).toBeFocused();
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');

    // Language switcher inside drawer is the single active DOM instance, switches EN <-> MR, and closes drawer
    await menuButton.click();
    await expect(drawer).toBeVisible();
    await expect(page.locator('[data-language-switcher]')).toHaveCount(1);
    await expect(drawer.locator('[data-language-switcher]')).toHaveCount(1);
    await drawer.getByRole('link', { name: 'मराठी', exact: true }).click();
    await expect(page).toHaveURL(/\/mr\/practice\/civil-law$/);
    await expect(drawer).toBeHidden();

    // Navigation click closes drawer cleanly
    await page.getByRole('button', { name: 'नेव्हिगेशन मेनू उघडा' }).click();
    await expect(drawer).toBeVisible();
    await drawer.getByRole('link', { name: 'कार्यालय' }).click();
    await expect(page).toHaveURL(/\/mr\/office$/);
    await expect(drawer).toBeHidden();
  });

  test('Test 5: Contact form shows validation errors on invalid submission', async ({
    page,
  }) => {
    await page.goto('/contact');
    await page.getByRole('button', { name: 'Submit Enquiry' }).click();

    await expect(
      page.getByText('Please enter your full name (at least 2 characters).')
    ).toBeVisible();
    await expect(
      page.getByText('Please enter your email address.')
    ).toBeVisible();
    await expect(
      page.getByText('Please confirm acknowledgement of the informational notice before submitting.')
    ).toBeVisible();
  });

  test('Test 6: Contact form displays success state on valid submission', async ({
    page,
  }) => {
    await page.route('**/api/contact**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          success: true,
          reference: 'ENQ-2026-000123',
          message: 'Your enquiry has been received.',
        }),
      });
    });

    await page.goto('/contact');
    await page.getByLabel(/Full Name/).fill('Suhas Patil');
    await page.getByLabel(/Email Address/).fill('suhas.patil@example.com');
    await page.getByLabel(/Phone Number/).fill('+91 98230 55443');
    await page.getByLabel(/Enquiry Message/).fill(
      'Requesting office hours for document review appointment.'
    );
    await page.getByLabel(/I acknowledge that this website/).check();
    await page.getByRole('button', { name: 'Submit Enquiry' }).click();

    await expect(page.getByRole('heading', { name: 'Enquiry Received' })).toBeVisible();
    await expect(page.getByTestId('enquiry-reference')).toContainText('ENQ-2026-000123');

    const pushedEvents = await page.evaluate(
      () => (window as Window & { dataLayer?: Array<Record<string, unknown>> }).dataLayer ?? []
    );
    const serializedDataLayer = JSON.stringify(pushedEvents);
    expect(serializedDataLayer).toContain('email_success');
    expect(serializedDataLayer).not.toContain('Suhas Patil');
    expect(serializedDataLayer).not.toContain('suhas.patil@example.com');
    expect(serializedDataLayer).not.toContain('98230');
  });

  test('Test 7: Legacy /en/, URL normalization redirects cleanly in 1 hop, and custom 404 renders noindex without canonical', async ({
    page,
    request,
  }) => {
    for (const redirectCheck of [
      { from: '/en/', target: /\/$/ },
      { from: '/about/', target: /\/about$/ },
      { from: '/mr/', target: /\/mr$/ },
      { from: '/advocate/', target: /\/advocates\/chandan-d-shirsath$/ },
      { from: '/mr/advocate/', target: /\/mr\/advocates\/chandan-d-shirsath$/ },
      { from: '/en/advocate/', target: /\/advocates\/chandan-d-shirsath$/ },
      { from: '/advocates/chandan-shirsath/', target: /\/advocates\/chandan-d-shirsath$/ },
      { from: '/mr/advocates/chandan-shirsath/', target: /\/mr\/advocates\/chandan-d-shirsath$/ },
      { from: '/areas-served', target: /\/areas$/ },
      { from: '/areas-served/', target: /\/areas$/ },
      { from: '/mr/areas-served/', target: /\/mr\/areas$/ },
      { from: '/areas-served/pune/pune-city/', target: /\/areas-served\/pune\/pune$/ },
      { from: '/mr/areas-served/pune/pune-city/', target: /\/mr\/areas-served\/pune\/pune$/ },
      { from: '/EN/About', target: /\/about$/ },
      { from: '/en/about/', target: /\/about$/ },
      { from: '/About', target: /\/about$/ },
    ]) {
      const redirectRes = await request.get(redirectCheck.from, { maxRedirects: 0 });
      expect(redirectRes.status(), `1-hop 308 for ${redirectCheck.from}`).toBe(308);
      expect(redirectRes.headers().location).toMatch(redirectCheck.target);
    }

    // Query params do not alter canonical URL
    const utmRes = await page.goto('/about/?utm_source=test&page=1');
    expect(utmRes?.status()).toBe(200);
    const utmCanonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(utmCanonical).toMatch(/\/about$/);
    expect(utmCanonical).not.toContain('?');

    const checks = [
      { url: '/random-invalid-path', text: 'could not be located', titleToken: '404' },
      { url: '/non-existent', text: 'could not be located', titleToken: '404' },
      { url: '/criminal-lawyers-in-haveli', text: 'could not be located', titleToken: '404' },
      { url: '/practice/not-real', text: 'could not be located', titleToken: '404' },
      { url: '/mr/non-existent', text: 'उपलब्ध नाही', titleToken: '४०४' },
      { url: '/mr/practice/not-real', text: 'उपलब्ध नाही', titleToken: '४०४' },
    ];

    for (const item of checks) {
      const response = await page.goto(item.url);
      expect(response?.status(), `404 status for ${item.url}`).toBe(404);
      await expect(page.locator('h1')).toContainText(item.text);
      expect(await page.title()).toContain(item.titleToken);
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);

      const robotsAttr = await page
        .locator('meta[name="robots"]')
        .first()
        .getAttribute('content');
      expect(robotsAttr, `noindex on ${item.url}`).toContain('noindex');
    }

    const apiMissingRes = await request.get('/api/non-existent/');
    expect(apiMissingRes.status()).toBe(404);
  });

  test('Test 8: No horizontal overflow across 320px to 1440px viewports in EN and MR', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Full 9-breakpoint matrix runs once in desktop Chromium project');
    test.setTimeout(90_000);

    for (const width of BREAKPOINTS) {
      await page.setViewportSize({ width, height: 844 });
      for (const path of [
        '/',
        '/mr',
        '/advocates',
        '/mr/advocates',
        '/advocates/chandan-d-shirsath',
        '/mr/advocates/chandan-d-shirsath',
        '/advocates/himanshu-sonawane',
        '/advocates/yugandhara-gadage',
        '/contact',
        '/mr/contact',
        '/areas-served/dhule',
        '/criminal-lawyers-in-dhule',
        '/mr/criminal-lawyers-in-dhule',
      ]) {
        await page.goto(path);
        const hasOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        expect(hasOverflow, `No horizontal overflow at ${width}px on ${path}`).toBe(false);
      }
    }
  });
});

test.describe('Technical SEO, Security Headers & Internal Link Verification', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('All 40 indexable routes pass metadata, self-canonical (no /en/), reciprocal hreflang, H1, heading order, and JSON-LD', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Run full SEO crawl once on desktop project');
    test.setTimeout(90_000);

    for (const route of INDEXABLE_ROUTES) {
      const response = await page.goto(route.path);
      expect(response?.status(), `HTTP 200 for ${route.path}`).toBe(200);

      const headers = response?.headers() ?? {};
      expect(headers['x-content-type-options']).toBe('nosniff');
      expect(headers['x-frame-options']).toBe('DENY');
      expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
      expect(headers['content-security-policy']).toContain("default-src 'self'");

      await expect(page.locator('html')).toHaveAttribute('lang', route.lang);

      const title = await page.title();
      expect(title.trim().length, `Title non-empty on ${route.path}`).toBeGreaterThan(0);

      const description = await page
        .locator('meta[name="description"]')
        .getAttribute('content');
      expect(description?.trim().length, `Meta description on ${route.path}`).toBeGreaterThan(0);

      const canonical = await page
        .locator('link[rel="canonical"]')
        .getAttribute('href');
      expect(canonical, `Self canonical on ${route.path}`).toBeTruthy();
      const canonicalPath = new URL(canonical!).pathname;
      expect(canonicalPath, `Canonical path on ${route.path}`).toBe(route.path);
      expect(canonicalPath === '/' || !canonicalPath.endsWith('/'), `No trailing slash canonical on ${route.path}`).toBe(true);
      expect(canonical, `Canonical must not include /en/`).not.toContain('/en/');

      const enHref = await page
        .locator('link[rel="alternate"][hreflang="en-IN"]')
        .getAttribute('href');
      const mrHref = await page
        .locator('link[rel="alternate"][hreflang="mr-IN"]')
        .getAttribute('href');
      const xDefaultHref = await page
        .locator('link[rel="alternate"][hreflang="x-default"]')
        .getAttribute('href');

      const expectedEn = route.lang === 'en-IN' ? route.path : route.altPath;
      const expectedMr = route.lang === 'mr-IN' ? route.path : route.altPath;
      expect(new URL(enHref!).pathname).toBe(expectedEn);
      expect(enHref).not.toContain('/en/');
      expect(new URL(mrHref!).pathname).toBe(expectedMr);
      expect(new URL(xDefaultHref!).pathname).toBe(expectedEn);

      const ogTitle = await page
        .locator('meta[property="og:title"]')
        .getAttribute('content');
      const ogDescription = await page
        .locator('meta[property="og:description"]')
        .getAttribute('content');
      const ogType = await page
        .locator('meta[property="og:type"]')
        .getAttribute('content');
      const ogUrl = await page
        .locator('meta[property="og:url"]')
        .getAttribute('content');
      const ogImage = await page
        .locator('meta[property="og:image"]')
        .getAttribute('content');
      expect(ogTitle?.trim().length).toBeGreaterThan(0);
      expect(ogDescription?.trim().length).toBeGreaterThan(0);
      expect(ogType?.trim().length).toBeGreaterThan(0);
      expect(ogUrl).toBe(canonical);
      expect(ogImage?.trim().length).toBeGreaterThan(0);

      await expect(page.locator('h1'), `Single H1 on ${route.path}`).toHaveCount(1);

      const headingLevels = await page
        .locator('h1, h2, h3, h4, h5, h6')
        .evaluateAll((els) => els.map((el) => Number(el.tagName[1])));
      for (let i = 1; i < headingLevels.length; i += 1) {
        expect(
          headingLevels[i],
          `No skipped heading level on ${route.path}`
        ).toBeLessThanOrEqual(headingLevels[i - 1] + 1);
      }

      const robotsMeta = await page
        .locator('meta[name="robots"]')
        .getAttribute('content');
      expect(robotsMeta).not.toContain('noindex');

      const ldJsonStrings = await page
        .locator('script[type="application/ld+json"]')
        .allTextContents();
      expect(ldJsonStrings.length, `JSON-LD present on ${route.path}`).toBeGreaterThan(0);

      const schemaTypes = new Set<string>();
      for (const raw of ldJsonStrings) {
        let parsed: unknown;
        expect(() => {
          parsed = JSON.parse(raw);
        }).not.toThrow();
        expect(raw).not.toContain('AggregateRating');

        const items = Array.isArray(parsed) ? parsed : [parsed];
        for (const item of items) {
          if (item && typeof item === 'object') {
            const typeVal = (item as Record<string, unknown>)['@type'];
            if (typeof typeVal === 'string') {
              schemaTypes.add(typeVal);
            } else if (Array.isArray(typeVal)) {
              for (const t of typeVal) {
                if (typeof t === 'string') schemaTypes.add(t);
              }
            }
          }
        }
      }

      expect(schemaTypes.has('WebPage'), `WebPage JSON-LD present on ${route.path}`).toBe(true);
      if (route.path !== '/' && route.path !== '/mr') {
        expect(
          schemaTypes.has('BreadcrumbList'),
          `BreadcrumbList JSON-LD present on subpage ${route.path}`
        ).toBe(true);
      }

      const imageMeta = await page.locator('img').evaluateAll((imgs) =>
        imgs.map((img) => ({
          src: img.getAttribute('src') ?? '',
          alt: img.getAttribute('alt'),
          ariaHidden: img.getAttribute('aria-hidden'),
        }))
      );
      for (const img of imageMeta) {
        expect(img.alt, `Image ${img.src} has alt attribute on ${route.path}`).not.toBeNull();
        if (img.ariaHidden !== 'true' && !img.src.includes('shirsath-associates-logo')) {
          expect(
            img.alt?.trim().length,
            `Meaningful image ${img.src} has non-empty alt on ${route.path}`
          ).toBeGreaterThan(0);
        }
      }
    }
  });

  test('Internal link crawl, sitemap.xml (approved+published only), and robots.txt are valid', async ({
    request,
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Run link crawl once on desktop project');
    test.setTimeout(90_000);

    const sitemapRes = await request.get('/sitemap.xml');
    expect(sitemapRes.status()).toBe(200);
    const sitemapText = await sitemapRes.text();
    expect(sitemapText).toContain('/advocates');
    expect(sitemapText).toContain('/advocates/chandan-d-shirsath');
    expect(sitemapText).toContain('/mr/advocates/chandan-d-shirsath');
    expect(sitemapText).toContain('/advocates/himanshu-sonawane');
    expect(sitemapText).toContain('/advocates/yugandhara-gadage');
    expect(sitemapText).toContain('/mr/practice/property-law');
    expect(sitemapText).toContain('/criminal-lawyers-in-dhule');
    expect(sitemapText).toContain('/criminal-lawyers-in-pune');
    expect(sitemapText).toContain('/areas');
    expect(sitemapText).toContain('/mr/areas');
    expect(sitemapText).not.toMatch(/<loc>https?:\/\/[^<]+\/areas-served\/?<\/loc>/i);
    expect(sitemapText).not.toMatch(/<loc>https?:\/\/[^<]+\/mr\/areas-served\/?<\/loc>/i);
    expect(sitemapText).toContain('/areas-served/dhule/sakri');
    expect(sitemapText).toContain('/mr/areas-served/dhule');
    expect(sitemapText).toContain('hreflang="en-IN"');
    expect(sitemapText).toContain('hreflang="mr-IN"');
    expect(sitemapText).toContain('hreflang="x-default"');
    expect(sitemapText).not.toContain('/en/');
    expect(sitemapText).not.toContain('/advocates/john');
    expect(sitemapText).not.toContain('/api/');
    const locUrls = Array.from(sitemapText.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)).map((m) =>
      m[1].trim()
    );
    expect(locUrls.length).toBe(742);
    for (const loc of locUrls) {
      const p = new URL(loc).pathname;
      expect(p === '/' || !p.endsWith('/'), `Sitemap URL has no trailing slash: ${loc}`).toBe(true);
    }

    const robotsRes = await request.get('/robots.txt');
    expect(robotsRes.status()).toBe(200);
    const robotsText = await robotsRes.text();
    expect(robotsText).toContain('Allow: /');
    expect(robotsText).toContain('Sitemap:');
    expect(robotsText).toContain('Disallow: /api/');
    expect(robotsText).not.toMatch(/^Disallow:\s*\/\s*$/im);

    const incomingLinks = new Map<string, number>(
      INDEXABLE_ROUTES.map((route) => [route.path, 0])
    );
    const discovered = new Set<string>();

    for (const seedRoute of INDEXABLE_ROUTES) {
      await page.goto(seedRoute.path, { waitUntil: 'domcontentloaded' });
      const hrefs = await page
        .locator('a[href^="/"]')
        .evaluateAll((els) =>
          els
            .map((el) => el.getAttribute('href'))
            .filter((href): href is string => Boolean(href))
        );
      for (const href of hrefs) {
        const clean = href.split('#')[0].split('?')[0];
        if (!clean.startsWith('/')) {
          continue;
        }
        expect(
          clean === '/' || !clean.endsWith('/'),
          `Internal link must not use trailing slash: ${href}`
        ).toBe(true);
        const normalized = clean === '/' ? '/' : clean.replace(/\/+$/, '') || '/';
        discovered.add(normalized);
        if (normalized !== seedRoute.path && incomingLinks.has(normalized)) {
          incomingLinks.set(normalized, (incomingLinks.get(normalized) ?? 0) + 1);
        }
      }
    }

    for (const route of INDEXABLE_ROUTES) {
      expect(
        incomingLinks.get(route.path) ?? 0,
        `Zero orphan pages: ${route.path} has incoming internal link(s)`
      ).toBeGreaterThan(0);
    }

    for (const path of discovered) {
      expect(path.startsWith('/en/'), `No internal links use /en/: ${path}`).toBe(false);
      const res = await request.get(path);
      expect(res.status(), `Internal link ${path} should resolve 200`).toBe(200);
    }
  });
});
