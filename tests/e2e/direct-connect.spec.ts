import { expect, test } from '@playwright/test';

const RESPONSIVE_WIDTHS = [320, 360, 375, 390, 414, 768, 1024, 1280, 1440] as const;

test.describe('Header Cleanliness & Floating Call + WhatsApp Accessibility, Safety & Responsive Coverage', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('Header omits phone/WhatsApp/Direct Connect controls and Floating Call + WhatsApp render together cleanly across EN and MR', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop header cleanliness & floating controls verification');

    await page.goto('/');

    // Zero Direct Connect or Header phone/WhatsApp controls anywhere
    await expect(page.locator('[data-quick-contact]')).toHaveCount(0);
    await expect(page.locator('[data-direct-connect]')).toHaveCount(0);
    await expect(page.locator('[data-header-contact]')).toHaveCount(0);
    await expect(page.locator('header a[href^="tel:"]')).toHaveCount(0);
    await expect(page.locator('header a[href*="wa.me"]')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Quick Contact|Quick Connect|Direct Connect/i })).toHaveCount(0);

    // Header navigation preserves exact 5 items + single EN | मराठी + logo brand link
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

    // Bottom-right single floating group containing Call + contextual WhatsApp
    const floatingGroup = page.locator('[data-floating-controls="true"]');
    const floatingCall = page.locator('a[data-floating-call="true"]');
    const floatingWa = page.locator('a[data-floating-whatsapp="true"]');
    await expect(floatingGroup).toHaveCount(1);
    await expect(floatingCall).toHaveCount(1);
    await expect(floatingWa).toHaveCount(1);
    await expect(floatingCall).toBeVisible();
    await expect(floatingWa).toBeVisible();
    await expect(floatingGroup).toHaveCSS('position', 'fixed');
    await expect(floatingCall).toHaveAttribute('aria-label', 'Call Shirsath & Associates');
    await expect(floatingCall).toHaveAttribute('href', 'tel:+917887512383');
    await expect(floatingWa).toHaveAttribute('aria-label', 'WhatsApp Shirsath & Associates');

    const waHref = await floatingWa.getAttribute('href');
    expect(waHref).toMatch(/^https:\/\/wa\.me\/917887512383\?text=/);
    expect(new URL(waHref!).searchParams.get('text')).toContain('enquire regarding a legal matter');

    const callBox = await floatingCall.boundingBox();
    const waBox = await floatingWa.boundingBox();
    expect(callBox?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(callBox?.height ?? 0).toBeGreaterThanOrEqual(44);
    expect(waBox?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(waBox?.height ?? 0).toBeGreaterThanOrEqual(44);
    expect(Math.round(callBox?.width ?? 0)).toBe(Math.round(waBox?.width ?? 0));
    expect(Math.round(callBox?.height ?? 0)).toBe(Math.round(waBox?.height ?? 0));
    expect((waBox?.x ?? 0) - ((callBox?.x ?? 0) + (callBox?.width ?? 0))).toBeGreaterThanOrEqual(8);

    // Independent focus states + solid visible outlines
    await floatingCall.focus();
    await expect(floatingCall).toBeFocused();
    await expect(floatingCall).toHaveCSS('outline-style', /solid/);
    await floatingWa.focus();
    await expect(floatingWa).toBeFocused();
    await expect(floatingWa).toHaveCSS('outline-style', /solid/);

    // Footer includes Areas link to /areas/
    await expect(page.locator('footer a[href="/areas/"]')).toHaveText('Areas');
  });

  test('Floating Call + WhatsApp stay bottom-right with equal sizing, zero overflow, and Marathi localization across 320px-1440px', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Full 9-breakpoint matrix runs once in desktop Chromium project');
    test.setTimeout(90_000);

    for (const width of RESPONSIVE_WIDTHS) {
      await page.setViewportSize({ width, height: 844 });
      for (const path of ['/', '/contact/', '/mr/']) {
        await page.goto(path);

        await expect(page.locator('[data-floating-controls="true"]')).toHaveCount(1);
        await expect(page.locator('a[data-floating-call="true"]')).toBeVisible();
        await expect(page.locator('a[data-floating-whatsapp="true"]')).toBeVisible();
        await expect(page.locator('header [data-header-contact]')).toHaveCount(0);

        const metrics = await page.evaluate(() => {
          const groupEl = document.querySelector('[data-floating-controls="true"]');
          const callEl = document.querySelector('a[data-floating-call="true"]');
          const waEl = document.querySelector('a[data-floating-whatsapp="true"]');
          const groupRect = groupEl?.getBoundingClientRect();
          const callRect = callEl?.getBoundingClientRect();
          const waRect = waEl?.getBoundingClientRect();
          const submitBtn = document.querySelector('#contact-submit, button[type="submit"]');
          const submitRect = submitBtn?.getBoundingClientRect();
          const style = groupEl ? getComputedStyle(groupEl) : null;
          return {
            overflow: document.documentElement.scrollWidth > window.innerWidth,
            position: style?.position ?? null,
            groupLeft: groupRect ? groupRect.left : 0,
            groupRight: groupRect ? groupRect.right : 0,
            groupTop: groupRect ? groupRect.top : 0,
            groupBottom: groupRect ? groupRect.bottom : 0,
            callWidth: callRect ? Math.round(callRect.width) : 0,
            callHeight: callRect ? Math.round(callRect.height) : 0,
            waWidth: waRect ? Math.round(waRect.width) : 0,
            waHeight: waRect ? Math.round(waRect.height) : 0,
            gap: callRect && waRect ? Math.round(waRect.left - callRect.right) : 0,
            viewportWidth: window.innerWidth,
            viewportHeight: window.innerHeight,
            overlapsSubmit: Boolean(
              submitRect &&
                groupRect &&
                !(
                  submitRect.bottom <= groupRect.top ||
                  submitRect.top >= groupRect.bottom ||
                  submitRect.right <= groupRect.left ||
                  submitRect.left >= groupRect.right
                )
            ),
          };
        });

        expect(metrics.overflow, `Zero overflow at ${width}px (${path})`).toBe(false);
        expect(metrics.position).toBe('fixed');
        expect(metrics.groupLeft, `Positioned in right half at ${width}px (${path})`).toBeGreaterThan(
          metrics.viewportWidth / 2
        );
        expect(metrics.groupTop, `Positioned in lower half at ${width}px (${path})`).toBeGreaterThan(
          metrics.viewportHeight / 2
        );
        expect(metrics.groupRight, `Fits within viewport width at ${width}px (${path})`).toBeLessThanOrEqual(
          width + 1
        );
        expect(metrics.groupBottom, `Fits within viewport height at ${width}px (${path})`).toBeLessThanOrEqual(
          metrics.viewportHeight + 1
        );
        expect(metrics.callWidth).toBeGreaterThanOrEqual(44);
        expect(metrics.callHeight).toBeGreaterThanOrEqual(44);
        expect(metrics.waWidth).toBe(metrics.callWidth);
        expect(metrics.waHeight).toBe(metrics.callHeight);
        expect(metrics.gap).toBeGreaterThanOrEqual(8);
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
    await expect(page.locator('a[data-floating-call="true"]')).toHaveAttribute(
      'aria-label',
      'शिरसाठ अँड असोसिएट्सला कॉल करा'
    );
    await expect(page.locator('a[data-floating-whatsapp="true"]')).toHaveAttribute(
      'aria-label',
      'शिरसाठ अँड असोसिएट्सशी व्हॉट्सअ‍ॅप संपर्क'
    );
    await expect(page.locator('footer a[href="/mr/areas/"]')).toHaveText('सेवा क्षेत्रे');
  });

  test('Mobile Floating Call + WhatsApp and single-row clean Header render without overflow, collision, or duplicate switcher', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'Mobile device floating controls verification');

    await page.goto('/contact/');
    await expect(page.locator('[data-direct-connect]')).toHaveCount(0);
    await expect(page.locator('header [data-header-contact]')).toHaveCount(0);
    await expect(page.locator('header a[href^="tel:"]')).toHaveCount(0);
    await expect(page.locator('header a[href*="wa.me"]')).toHaveCount(0);
    await expect(page.locator('header [data-language-switcher]')).toHaveCount(0);
    await expect(page.locator('[data-language-switcher]')).toHaveCount(0);
    await expect(page.locator('[data-floating-controls="true"]')).toHaveCount(1);
    await expect(page.locator('a[data-floating-call="true"]')).toBeVisible();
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
