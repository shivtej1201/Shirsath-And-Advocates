import { expect, test } from '@playwright/test';

const RESPONSIVE_WIDTHS = [320, 360, 375, 390, 414, 768, 1024, 1280, 1440] as const;

test.describe('Header Cleanliness & Floating WhatsApp Accessibility, Safety & Responsive Coverage', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('Header omits phone/WhatsApp/Direct Connect controls and Floating WhatsApp uses contextual URL across EN and MR', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop header cleanliness & floating WhatsApp verification');

    await page.goto('/');

    // Zero Direct Connect or Header phone/WhatsApp controls anywhere
    await expect(page.locator('[data-quick-contact]')).toHaveCount(0);
    await expect(page.locator('[data-direct-connect]')).toHaveCount(0);
    await expect(page.locator('[data-header-contact]')).toHaveCount(0);
    await expect(page.locator('header a[href^="tel:"]')).toHaveCount(0);
    await expect(page.locator('header a[href*="wa.me"]')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Quick Contact|Quick Connect|Direct Connect/i })).toHaveCount(0);

    // Header navigation preserves exact 5 items + EN | मराठी and logo brand link
    const desktopLinks = await page.locator('header nav a').allTextContents();
    expect(desktopLinks).toEqual(['About', 'Advocates', 'Practices', 'Office', 'Contact']);
    await expect(page.locator('header a[href="/"][data-header-brand="true"]')).toHaveAttribute(
      'aria-label',
      'Shirsath & Associates'
    );
    await expect(page.locator('header img[src*="shirsath-associates-logo"]')).toBeVisible();
    await expect(page.locator('[data-language-switcher]')).toHaveCount(1);
    await expect(page.locator('header [data-language-switcher]')).toHaveCount(1);
    await expect(page.locator('header a[href="/mr/"]')).toHaveText('मराठी');

    // Bottom-right floating WhatsApp link exists, is fixed bottom-right, accessible, and contextual
    const floatingWa = page.locator('a[data-floating-whatsapp="true"]');
    await expect(floatingWa).toHaveCount(1);
    await expect(floatingWa).toBeVisible();
    await expect(floatingWa).toHaveAttribute('aria-label', 'WhatsApp Shirsath & Associates');
    await expect(floatingWa).toHaveCSS('position', 'fixed');

    const waHref = await floatingWa.getAttribute('href');
    expect(waHref).toMatch(/^https:\/\/wa\.me\/917887512383\?text=/);
    expect(new URL(waHref!).searchParams.get('text')).toContain('enquire regarding a legal matter');

    const waBox = await floatingWa.boundingBox();
    expect(waBox?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(waBox?.height ?? 0).toBeGreaterThanOrEqual(44);

    await floatingWa.focus();
    await expect(floatingWa).toBeFocused();
    await expect(floatingWa).toHaveCSS('outline-style', /solid/);

    // Footer includes Areas link to /areas/
    await expect(page.locator('footer a[href="/areas/"]')).toHaveText('Areas');
  });

  test('Floating WhatsApp stays bottom-right without overflow or overlap across 320px-1440px and preserves Marathi localization', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Full 9-breakpoint matrix runs once in desktop Chromium project');
    test.setTimeout(90_000);

    for (const width of RESPONSIVE_WIDTHS) {
      await page.setViewportSize({ width, height: 844 });
      for (const path of ['/', '/contact/', '/mr/']) {
        await page.goto(path);

        const floatingWa = page.locator('a[data-floating-whatsapp="true"]');
        await expect(floatingWa).toBeVisible();
        await expect(page.locator('header [data-header-contact]')).toHaveCount(0);

        const metrics = await page.evaluate(() => {
          const waEl = document.querySelector('a[data-floating-whatsapp="true"]');
          const rect = waEl?.getBoundingClientRect();
          const submitBtn = document.querySelector('#contact-submit, button[type="submit"]');
          const submitRect = submitBtn?.getBoundingClientRect();
          const style = waEl ? getComputedStyle(waEl) : null;
          return {
            overflow: document.documentElement.scrollWidth > window.innerWidth,
            position: style?.position ?? null,
            left: rect ? rect.left : 0,
            right: rect ? rect.right : 0,
            top: rect ? rect.top : 0,
            bottom: rect ? rect.bottom : 0,
            height: rect ? rect.height : 0,
            width: rect ? rect.width : 0,
            viewportWidth: window.innerWidth,
            viewportHeight: window.innerHeight,
            overlapsSubmit: Boolean(
              submitRect &&
                rect &&
                !(
                  submitRect.bottom <= rect.top ||
                  submitRect.top >= rect.bottom ||
                  submitRect.right <= rect.left ||
                  submitRect.left >= rect.right
                )
            ),
          };
        });

        expect(metrics.overflow, `Zero overflow at ${width}px (${path})`).toBe(false);
        expect(metrics.position).toBe('fixed');
        expect(metrics.left, `Positioned in right half at ${width}px (${path})`).toBeGreaterThan(
          metrics.viewportWidth / 2
        );
        expect(metrics.top, `Positioned in lower half at ${width}px (${path})`).toBeGreaterThan(
          metrics.viewportHeight / 2
        );
        expect(metrics.right, `Fits within viewport width at ${width}px (${path})`).toBeLessThanOrEqual(
          width + 1
        );
        expect(metrics.bottom, `Fits within viewport height at ${width}px (${path})`).toBeLessThanOrEqual(
          metrics.viewportHeight + 1
        );
        expect(metrics.width, `Minimum 44px width at ${width}px`).toBeGreaterThanOrEqual(44);
        expect(metrics.height, `Minimum 44px height at ${width}px`).toBeGreaterThanOrEqual(44);
        expect(metrics.overlapsSubmit, `Does not cover contact submit at ${width}px (${path})`).toBe(false);
      }
    }

    // Mobile header at 390px renders strictly Logo + Menu button without duplicate switcher row below
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/mr/');
    await expect(page.locator('header [data-header-contact]')).toHaveCount(0);
    await expect(page.locator('header [data-language-switcher]')).toHaveCount(0);
    const mobileHeaderHeight = await page
      .locator('header')
      .evaluate((el) => Math.round(el.getBoundingClientRect().height));
    expect(mobileHeaderHeight).toBeLessThanOrEqual(84);
    await expect(page.locator('a[data-floating-whatsapp="true"]')).toHaveAttribute(
      'aria-label',
      'शिरसाठ अँड असोसिएट्सशी व्हॉट्सअ‍ॅप संपर्क'
    );
    await expect(page.locator('footer a[href="/mr/areas/"]')).toHaveText('सेवा क्षेत्रे');
  });

  test('Mobile Floating WhatsApp and single-row clean Header render without overflow, collision, or duplicate switcher', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'Mobile device floating WhatsApp verification');

    await page.goto('/contact/');
    await expect(page.locator('[data-direct-connect]')).toHaveCount(0);
    await expect(page.locator('header [data-header-contact]')).toHaveCount(0);
    await expect(page.locator('header a[href^="tel:"]')).toHaveCount(0);
    await expect(page.locator('header a[href*="wa.me"]')).toHaveCount(0);
    await expect(page.locator('header [data-language-switcher]')).toHaveCount(0);
    await expect(page.locator('[data-language-switcher]')).toHaveCount(0);
    await expect(page.locator('a[data-floating-whatsapp="true"]')).toBeVisible();

    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    await expect(page.locator('#mobile-navigation-drawer')).toBeVisible();
    await expect(page.locator('[data-language-switcher]')).toHaveCount(1);
    await expect(page.locator('#mobile-navigation-drawer [data-language-switcher]')).toHaveCount(1);
    await page.keyboard.press('Escape');

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
    await expect(page.locator('form button[type="submit"]')).toBeVisible();
  });
});
