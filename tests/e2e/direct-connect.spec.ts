import { expect, test } from '@playwright/test';

const RESPONSIVE_WIDTHS = [320, 360, 375, 390, 414, 768, 1024, 1280, 1440] as const;

test.describe('Direct Connect Control Accessibility, Safety & Responsive Coverage', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('Direct Connect replaces Quick Contact completely, opens/closes via click, outside click, and Escape cleanly', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop Direct Connect interaction & removal verification');

    await page.goto('/');

    // Zero Quick Contact / Quick Connect leftovers and exactly one Direct Connect control
    await expect(page.locator('[data-quick-contact]')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Quick Contact|Quick Connect/i })).toHaveCount(0);
    await expect(page.locator('[data-direct-connect="true"]')).toHaveCount(1);

    const trigger = page.locator('[data-direct-connect="true"] button');
    await expect(trigger).toBeVisible();
    await expect(trigger).toContainText('Direct Connect');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toHaveAttribute('aria-controls', 'direct-connect-menu');

    const pillBox = await trigger.boundingBox();
    expect(pillBox?.height ?? 0).toBeGreaterThanOrEqual(43.5);
    expect(pillBox?.width ?? 0).toBeGreaterThanOrEqual(43.5);

    // Focus indicator + Enter activation
    await trigger.focus();
    await expect(trigger).toHaveCSS('outline-style', /solid/);
    await page.keyboard.press('Enter');

    const menu = page.locator('#direct-connect-menu');
    await expect(menu).toBeVisible();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(menu).toContainText('does not by itself create an advocate-client relationship');

    // Owner-verified WhatsApp channel renders contextual link without disclosing unverified Email
    const waLink = menu.locator('a[data-direct-connect-action="whatsapp"]');
    await expect(waLink).toHaveCount(1);
    const waHref = await waLink.getAttribute('href');
    expect(waHref).toMatch(/^https:\/\/wa\.me\/917887512383\?text=/);
    expect(new URL(waHref!).searchParams.get('text')).toContain('enquire regarding a legal matter');
    await expect(menu.locator('a[data-direct-connect-action="email"]')).toHaveCount(0);
    await expect(menu.locator('a[href^="mailto:"]')).toHaveCount(0);

    // Escape closes menu and restores focus to trigger
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toBeFocused();

    // Space key opens again and outside click closes cleanly
    await page.keyboard.press('Space');
    await expect(menu).toBeVisible();
    await page.locator('h1').click({ position: { x: 10, y: 10 } });
    await expect(menu).toBeHidden();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  test('Direct Connect stays inside viewport, avoids overlap across 320px-1440px, and preserves Marathi localization', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Full 9-breakpoint matrix runs once in desktop Chromium project');
    test.setTimeout(90_000);

    for (const width of RESPONSIVE_WIDTHS) {
      await page.setViewportSize({ width, height: 844 });
      for (const path of ['/', '/contact/', '/mr/']) {
        await page.goto(path);

        const trigger = page.locator('[data-direct-connect="true"] button');
        await expect(trigger).toBeVisible();

        const triggerBox = await trigger.boundingBox();
        expect(triggerBox?.height ?? 0).toBeGreaterThanOrEqual(43.5);
        expect((triggerBox?.x ?? 0) + (triggerBox?.width ?? 0)).toBeLessThanOrEqual(width + 1);

        // Open menu and verify panel stays inside viewport without horizontal overflow
        await trigger.click();
        const menu = page.locator('#direct-connect-menu');
        await expect(menu).toBeVisible();

        const metrics = await page.evaluate(() => {
          const panel = document.getElementById('direct-connect-menu');
          const panelRect = panel?.getBoundingClientRect();
          const submitBtn = document.querySelector('#contact-submit, button[type="submit"]');
          const submitRect = submitBtn?.getBoundingClientRect();
          const dcRect = document
            .querySelector('[data-direct-connect="true"]')
            ?.getBoundingClientRect();
          return {
            overflow: document.documentElement.scrollWidth > window.innerWidth,
            panelLeft: panelRect ? panelRect.left : 0,
            panelRight: panelRect ? panelRect.right : 0,
            viewportWidth: window.innerWidth,
            submitOverlapsPill: Boolean(
              submitRect &&
                dcRect &&
                !(
                  submitRect.bottom <= dcRect.top ||
                  submitRect.top >= dcRect.bottom ||
                  submitRect.right <= dcRect.left ||
                  submitRect.left >= dcRect.right
                )
            ),
          };
        });

        expect(metrics.overflow, `Zero overflow at ${width}px (${path})`).toBe(false);
        expect(metrics.panelLeft, `Menu stays inside left bound at ${width}px (${path})`).toBeGreaterThanOrEqual(0);
        expect(metrics.panelRight, `Menu stays inside right bound at ${width}px (${path})`).toBeLessThanOrEqual(
          width + 1
        );
        expect(metrics.submitOverlapsPill, `Direct Connect does not cover form submit at ${width}px`).toBe(
          false
        );

        await page.keyboard.press('Escape');
      }
    }

    // Marathi page verification
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/mr/');
    const mrTrigger = page.locator('[data-direct-connect="true"] button');
    await expect(mrTrigger).toContainText('थेट संपर्क');
    await mrTrigger.click();
    await expect(page.locator('#direct-connect-menu')).toContainText('वकील-पक्षकार संबंध प्रस्थापित होत नाही');
  });

  test('Mobile Direct Connect renders cleanly without overflow or footer collision', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'Mobile device Direct Connect verification');

    await page.goto('/contact/');
    const trigger = page.locator('[data-direct-connect="true"] button');
    await expect(trigger).toBeVisible();

    await trigger.tap();
    const menu = page.locator('#direct-connect-menu');
    await expect(menu).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);

    // Verify /contact/ page functionality remains intact after closing menu
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(page.locator('form button[type="submit"]')).toBeVisible();
  });
});
