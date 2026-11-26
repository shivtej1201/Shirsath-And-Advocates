import { expect, test } from '@playwright/test';

const INDEXABLE_ROUTES = [
  { path: '/en/', altPath: '/mr/', lang: 'en-IN' },
  { path: '/mr/', altPath: '/en/', lang: 'mr-IN' },
  { path: '/en/about/', altPath: '/mr/about/', lang: 'en-IN' },
  { path: '/mr/about/', altPath: '/en/about/', lang: 'mr-IN' },
  { path: '/en/advocate/', altPath: '/mr/advocate/', lang: 'en-IN' },
  { path: '/mr/advocate/', altPath: '/en/advocate/', lang: 'mr-IN' },
  { path: '/en/practice/', altPath: '/mr/practice/', lang: 'en-IN' },
  { path: '/mr/practice/', altPath: '/en/practice/', lang: 'mr-IN' },
  { path: '/en/practice/civil-law/', altPath: '/mr/practice/civil-law/', lang: 'en-IN' },
  { path: '/mr/practice/civil-law/', altPath: '/en/practice/civil-law/', lang: 'mr-IN' },
  { path: '/en/practice/criminal-law/', altPath: '/mr/practice/criminal-law/', lang: 'en-IN' },
  { path: '/mr/practice/criminal-law/', altPath: '/en/practice/criminal-law/', lang: 'mr-IN' },
  { path: '/en/practice/family-law/', altPath: '/mr/practice/family-law/', lang: 'en-IN' },
  { path: '/mr/practice/family-law/', altPath: '/en/practice/family-law/', lang: 'mr-IN' },
  { path: '/en/practice/property-law/', altPath: '/mr/practice/property-law/', lang: 'en-IN' },
  { path: '/mr/practice/property-law/', altPath: '/en/practice/property-law/', lang: 'mr-IN' },
  { path: '/en/practice/legal-drafting/', altPath: '/mr/practice/legal-drafting/', lang: 'en-IN' },
  { path: '/mr/practice/legal-drafting/', altPath: '/en/practice/legal-drafting/', lang: 'mr-IN' },
  { path: '/en/practice/banking-finance/', altPath: '/mr/practice/banking-finance/', lang: 'en-IN' },
  { path: '/mr/practice/banking-finance/', altPath: '/en/practice/banking-finance/', lang: 'mr-IN' },
  { path: '/en/office/', altPath: '/mr/office/', lang: 'en-IN' },
  { path: '/mr/office/', altPath: '/en/office/', lang: 'mr-IN' },
  { path: '/en/contact/', altPath: '/mr/contact/', lang: 'en-IN' },
  { path: '/mr/contact/', altPath: '/en/contact/', lang: 'mr-IN' },
  { path: '/en/declaration/', altPath: '/mr/declaration/', lang: 'en-IN' },
  { path: '/mr/declaration/', altPath: '/en/declaration/', lang: 'mr-IN' },
];

const BREAKPOINTS = [320, 360, 375, 390, 430, 768, 1024, 1280, 1440];

test.describe('Shirsath & Advocates E2E Flows', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });
  test('Test 1: Root redirects cleanly and homepage loads with header, hero, and footer', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await expect(page).toHaveURL(/\/en\/$/);
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('h1')).toContainText('Shirsath & Advocates');
    await expect(page.locator('footer')).toBeVisible();
    await expect(page.locator('footer')).toContainText('Shirsath & Advocates');

    const secondFaqButton = page.getByRole('button', { name: /Where is the chamber office located/ });
    await expect(secondFaqButton).toHaveAttribute('aria-expanded', 'false');
    await secondFaqButton.click();
    await expect(secondFaqButton).toHaveAttribute('aria-expanded', 'true');

    expect(errors).toEqual([]);
  });

  test('Test 2 & 3: Language switching English <-> Marathi preserves route & active nav', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop language switcher tested in desktop project');

    await page.goto('/en/advocate/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-IN');
    await expect(
      page.locator('header nav a[aria-current="page"]')
    ).toHaveAttribute('href', '/en/advocate/');

    await page.getByRole('link', { name: 'मराठी', exact: true }).first().click();
    await expect(page).toHaveURL(/\/mr\/advocate\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'mr-IN');
    await expect(page.locator('h1')).toContainText('अ‍ॅड. चंदन डी. शिरसाठ');

    await page.goto('/en/practice/civil-law/');
    await expect(
      page.locator('header nav a[aria-current="page"]')
    ).toHaveAttribute('href', '/en/practice/');

    await page.getByRole('link', { name: 'मराठी', exact: true }).first().click();
    await expect(page).toHaveURL(/\/mr\/practice\/civil-law\/$/);

    await page.getByRole('link', { name: 'EN', exact: true }).first().click();
    await expect(page).toHaveURL(/\/en\/practice\/civil-law\/$/);
  });

  test('Test 4: Mobile menu opens, locks background scroll, escapes, and navigates cleanly', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'Mobile drawer only visible on small viewports');

    await page.goto('/en/');
    const menuButton = page.getByRole('button', { name: 'Open navigation menu' });
    await expect(menuButton).toBeVisible();

    await menuButton.click();
    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');

    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');

    await menuButton.click();
    await expect(drawer).toBeVisible();
    await drawer.getByRole('link', { name: 'Practice' }).click();
    await expect(page).toHaveURL(/\/en\/practice\/$/);
    await expect(drawer).toBeHidden();
  });

  test('Test 5: Contact form shows validation errors on invalid submission', async ({
    page,
  }) => {
    await page.goto('/en/contact/');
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
    await page.route('**/api/contact/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          message: 'Your enquiry has been received.',
        }),
      });
    });

    await page.goto('/en/contact/');
    await page.getByLabel(/Full Name/).fill('Suhas Patil');
    await page.getByLabel(/Email Address/).fill('suhas.patil@example.com');
    await page.getByLabel(/Phone Number/).fill('+91 98230 55443');
    await page.getByLabel(/Enquiry Message/).fill(
      'Requesting office hours for document review appointment.'
    );
    await page.getByLabel(/I acknowledge that this website/).check();
    await page.getByRole('button', { name: 'Submit Enquiry' }).click();

    await expect(page.getByRole('heading', { name: 'Enquiry Received' })).toBeVisible();
  });

  test('Test 7: Custom 404 renders non-indexable error pages on all invalid route patterns', async ({
    page,
    request,
  }) => {
    const checks = [
      { url: '/random-invalid-path/', text: 'could not be located' },
      { url: '/en/non-existent/', text: 'could not be located' },
      { url: '/en/practice/not-real/', text: 'could not be located' },
      { url: '/mr/non-existent/', text: 'उपलब्ध नाही' },
      { url: '/mr/practice/not-real/', text: 'उपलब्ध नाही' },
    ];

    for (const item of checks) {
      const response = await page.goto(item.url);
      expect(response?.status(), `404 status for ${item.url}`).toBe(404);
      await expect(page.locator('h1')).toContainText(item.text);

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
    test.skip(isMobile, 'Full 8-breakpoint matrix runs once in desktop Chromium project');

    for (const width of BREAKPOINTS) {
      await page.setViewportSize({ width, height: 844 });
      for (const path of ['/en/', '/mr/', '/en/advocate/', '/mr/advocate/', '/en/contact/', '/mr/contact/']) {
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
  test('All 26 indexable routes pass metadata, canonical, reciprocal hreflang, H1, OG, and JSON-LD', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Run full SEO crawl once on desktop project');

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
      expect(canonical, `Canonical on ${route.path}`).toContain(route.path);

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
      expect(enHref).toContain(expectedEn);
      expect(mrHref).toContain(expectedMr);
      expect(xDefaultHref).toContain(expectedEn);

      const ogTitle = await page
        .locator('meta[property="og:title"]')
        .getAttribute('content');
      expect(ogTitle?.trim().length).toBeGreaterThan(0);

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
      for (const raw of ldJsonStrings) {
        expect(() => JSON.parse(raw)).not.toThrow();
        expect(raw).not.toContain('AggregateRating');
      }
    }
  });

  test('Internal link crawl, sitemap.xml, and robots.txt are valid', async ({
    request,
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Run link crawl once on desktop project');

    const sitemapRes = await request.get('/sitemap.xml');
    expect(sitemapRes.status()).toBe(200);
    const sitemapText = await sitemapRes.text();
    expect(sitemapText).toContain('/en/advocate/');
    expect(sitemapText).toContain('/mr/practice/property-law/');
    expect(sitemapText).not.toContain('/api/');

    const robotsRes = await request.get('/robots.txt');
    expect(robotsRes.status()).toBe(200);
    const robotsText = await robotsRes.text();
    expect(robotsText).toContain('Sitemap:');
    expect(robotsText).toContain('Disallow: /api/');

    const discovered = new Set<string>();
    for (const seed of ['/en/', '/mr/', '/en/practice/', '/mr/practice/']) {
      await page.goto(seed);
      const hrefs = await page
        .locator('a[href^="/"]')
        .evaluateAll((els) =>
          els
            .map((el) => el.getAttribute('href'))
            .filter((href): href is string => Boolean(href))
        );
      for (const href of hrefs) {
        const clean = href.split('#')[0];
        if (clean.startsWith('/')) {
          discovered.add(clean);
        }
      }
    }

    for (const path of discovered) {
      const res = await request.get(path);
      expect(res.status(), `Internal link ${path} should resolve 200`).toBe(200);
    }
  });
});
