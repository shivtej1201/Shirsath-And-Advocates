import { expect, test } from '@playwright/test';

const REPRESENTATIVE_GTM_ROUTES = [
  '/',
  '/about',
  '/advocates/chandan-d-shirsath',
  '/practice',
  '/contact',
  '/areas',
  '/criminal-lawyers-in-dhule',
  '/mr',
  '/mr/about',
  '/mr/criminal-lawyers-in-dhule',
];

test.describe('Google Tag Manager Runtime & DataLayer Validation', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('loads single GTM container without console/hydration errors across EN, MR, and 404 routes', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Run multi-route GTM container crawl once on desktop Chromium project');
    test.setTimeout(90_000);

    const gtmId = process.env.NEXT_PUBLIC_GTM_ID?.trim() || 'GTM-PB95HD25';
    const pageErrors: string[] = [];
    const gtmOrCspConsoleErrors: string[] = [];

    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (/googletagmanager|gtm\.js|content security policy|hydration/i.test(text)) {
          gtmOrCspConsoleErrors.push(text);
        }
      }
    });

    for (const routePath of REPRESENTATIVE_GTM_ROUTES) {
      const response = await page.goto(routePath);
      expect(response?.status(), `HTTP 200 for ${routePath}`).toBe(200);

      const gtmScriptSelector = `script[src*="googletagmanager.com/gtm.js?id=${gtmId}"]`;
      await expect(page.locator(gtmScriptSelector)).toHaveCount(1);

      const hasInitEvent = await page.evaluate(() =>
        Array.isArray(window.dataLayer) &&
        window.dataLayer.some(
          (entry) => entry && entry.event === 'gtm.js' && typeof entry['gtm.start'] === 'number'
        )
      );
      expect(hasInitEvent, `dataLayer initialized on ${routePath}`).toBe(true);

      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    }

    // 404 route inside [locale] layout also preserves GTM container
    const res404 = await page.goto('/nonexistent-gtm-check-route');
    expect(res404?.status()).toBe(404);
    await expect(
      page.locator(`script[src*="googletagmanager.com/gtm.js?id=${gtmId}"]`)
    ).toHaveCount(1);

    expect(pageErrors).toEqual([]);
    expect(gtmOrCspConsoleErrors).toEqual([]);
  });

  test('records non-PII interaction and form events into window.dataLayer without any user PII', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Run dataLayer PII guard test once on desktop project');

    await page.route('**/api/contact**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          message: 'Your enquiry has been received.',
          requestId: 'pw-gtm-test-1',
        }),
      });
    });

    await page.goto('/contact');

    // Trigger floating Call click without navigating away from contact route in Chromium
    await page.evaluate(() => {
      const callAnchor = document.querySelector('a[data-floating-call="true"]');
      callAnchor?.addEventListener('click', (e) => e.preventDefault(), { once: true });
    });
    await page.locator('a[data-floating-call="true"]').click();

    await page.getByLabel(/Full Name/).fill('Nikhil Joshi');
    await page.getByLabel(/Email Address/).fill('nikhil.pii.guard@example.com');
    await page.getByLabel(/Phone Number/).fill('+91 98220 11223');
    await page.getByLabel(/Subject/).fill('Private matter subject');
    await page
      .getByLabel(/Enquiry Message/)
      .fill('Testing that message body and PII never reach dataLayer.');
    await page.getByLabel(/I acknowledge that this website/).check();
    await page.getByRole('button', { name: 'Submit Enquiry' }).click();

    await expect(page.getByRole('heading', { name: 'Enquiry Received' })).toBeVisible();

    const dataLayer = await page.evaluate(() => window.dataLayer ?? []);
    const serialized = JSON.stringify(dataLayer);

    expect(serialized).toContain('"event":"gtm.js"');
    expect(serialized).toContain('"event":"contact_interaction"');
    expect(serialized).toContain('"interaction_type":"call_click"');
    expect(serialized).toContain('"event":"contact_form_submit"');
    expect(serialized).toContain('"event":"email_success"');

    // Strict non-PII guarantees
    expect(serialized).not.toContain('Nikhil Joshi');
    expect(serialized).not.toContain('nikhil.pii.guard@example.com');
    expect(serialized).not.toContain('98220');
    expect(serialized).not.toContain('Private matter subject');
    expect(serialized).not.toContain('Testing that message body');
  });
});
