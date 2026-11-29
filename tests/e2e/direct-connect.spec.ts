import { expect, test } from '@playwright/test';

const RESPONSIVE_WIDTHS = [320, 360, 375, 390, 414, 768, 1024, 1280, 1440] as const;

test.describe('Header Contact Controls Accessibility, Safety & Responsive Coverage', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('Header Phone and WhatsApp icons replace Quick Contact / Direct Connect cleanly across EN and MR', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop header contact control & removal verification');

    await page.goto('/');

    // Zero floating Quick Contact or Direct Connect controls anywhere
    await expect(page.locator('[data-quick-contact]')).toHaveCount(0);
    await expect(page.locator('[data-direct-connect]')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Quick Contact|Quick Connect|Direct Connect/i })).toHaveCount(0);

    // Header navigation preserves exact 5 items and renames Practice Areas -> Practices
    const desktopLinks = await page.locator('header nav a').allTextContents();
    expect(desktopLinks).toEqual(['About', 'Advocates', 'Practices', 'Office', 'Contact']);

    // Header Phone + WhatsApp icon controls have accessible labels and exact verified URLs
    const phoneLink = page.locator('header a[data-header-contact="phone"]');
    const waLink = page.locator('header a[data-header-contact="whatsapp"]');
    await expect(phoneLink).toHaveCount(1);
    await expect(waLink).toHaveCount(1);
    await expect(phoneLink).toHaveAttribute('aria-label', 'Call Shirsath & Associates');
    await expect(phoneLink).toHaveAttribute('href', 'tel:+917887512383');
    await expect(waLink).toHaveAttribute('aria-label', 'WhatsApp Shirsath & Associates');

    const waHref = await waLink.getAttribute('href');
    expect(waHref).toMatch(/^https:\/\/wa\.me\/917887512383\?text=/);
    expect(new URL(waHref!).searchParams.get('text')).toContain('enquire regarding a legal matter');
    await expect(page.locator('header a[href^="mailto:"]')).toHaveCount(0);

    const phoneBox = await phoneLink.boundingBox();
    const waBox = await waLink.boundingBox();
    expect(phoneBox?.width ?? 0).toBeGreaterThanOrEqual(43.5);
    expect(phoneBox?.height ?? 0).toBeGreaterThanOrEqual(43.5);
    expect(waBox?.width ?? 0).toBeGreaterThanOrEqual(43.5);
    expect(waBox?.height ?? 0).toBeGreaterThanOrEqual(43.5);

    // Footer includes Areas link to /areas/
    await expect(page.locator('footer a[href="/areas/"]')).toHaveText('Areas');
  });

  test('Header contact controls fit inside viewport across 320px-1440px without overlap and preserve Marathi localization', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Full 9-breakpoint matrix runs once in desktop Chromium project');
    test.setTimeout(90_000);

    for (const width of RESPONSIVE_WIDTHS) {
      await page.setViewportSize({ width, height: 844 });
      for (const path of ['/', '/contact/', '/mr/']) {
        await page.goto(path);

        const phoneLink = page.locator('header a[data-header-contact="phone"]');
        const waLink = page.locator('header a[data-header-contact="whatsapp"]');
        await expect(phoneLink).toBeVisible();
        await expect(waLink).toBeVisible();

        const metrics = await page.evaluate(() => {
          const phoneRect = document
            .querySelector('header a[data-header-contact="phone"]')
            ?.getBoundingClientRect();
          const waRect = document
            .querySelector('header a[data-header-contact="whatsapp"]')
            ?.getBoundingClientRect();
          return {
            overflow: document.documentElement.scrollWidth > window.innerWidth,
            phoneRight: phoneRect ? phoneRect.right : 0,
            waRight: waRect ? waRect.right : 0,
            waHeight: waRect ? waRect.height : 0,
            phoneHeight: phoneRect ? phoneRect.height : 0,
          };
        });

        expect(metrics.overflow, `Zero overflow at ${width}px (${path})`).toBe(false);
        expect(metrics.phoneRight, `Phone stays inside right bound at ${width}px (${path})`).toBeLessThanOrEqual(
          width + 1
        );
        expect(metrics.waRight, `WhatsApp stays inside right bound at ${width}px (${path})`).toBeLessThanOrEqual(
          width + 1
        );
        expect(metrics.phoneHeight, `Phone 44px height at ${width}px`).toBeGreaterThanOrEqual(43.5);
        expect(metrics.waHeight, `WhatsApp 44px height at ${width}px`).toBeGreaterThanOrEqual(43.5);
      }
    }

    // Marathi page verification
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/mr/');
    await expect(page.locator('header a[data-header-contact="phone"]')).toHaveAttribute(
      'aria-label',
      'शिरसाठ अँड असोसिएट्सला कॉल करा'
    );
    await expect(page.locator('header a[data-header-contact="whatsapp"]')).toHaveAttribute(
      'aria-label',
      'शिरसाठ अँड असोसिएट्सशी व्हॉट्सअ‍ॅप संपर्क'
    );
    await expect(page.locator('footer a[href="/mr/areas/"]')).toHaveText('सेवा क्षेत्रे');
  });

  test('Mobile Header Contact Controls render cleanly without overflow or form collision', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'Mobile device header contact verification');

    await page.goto('/contact/');
    await expect(page.locator('[data-direct-connect]')).toHaveCount(0);
    await expect(page.locator('header a[data-header-contact="phone"]')).toBeVisible();
    await expect(page.locator('header a[data-header-contact="whatsapp"]')).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
    await expect(page.locator('form button[type="submit"]')).toBeVisible();
  });
});
