import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const REPRESENTATIVE_A11Y_ROUTES = [
  '/',
  '/about',
  '/advocates',
  '/advocates/chandan-d-shirsath',
  '/advocates/himanshu-sonawane',
  '/advocates/yugandhara-gadage',
  '/practice',
  '/practice/civil-law',
  '/areas',
  '/areas-served/dhule',
  '/areas-served/pune/pune',
  '/contact',
  '/office',
  '/declaration',
  '/criminal-lawyers-in-dhule',
  '/mr',
  '/mr/contact',
  '/mr/advocates',
  '/mr/advocates/chandan-d-shirsath',
  '/mr/criminal-lawyers-in-dhule',
];

test.describe('US-08 Accessibility & UX Quality Verification', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('Representative EN & MR routes pass axe-core WCAG 2.2 AA scan with clean landmarks and skip link', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Run full multi-route axe-core scan once on desktop project');
    test.setTimeout(90_000);

    for (const route of REPRESENTATIVE_A11Y_ROUTES) {
      const res = await page.goto(route);
      expect(res?.status()).toBe(200);

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();

      const blocking = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious'
      );
      expect(
        blocking,
        `Zero critical/serious axe violations on ${route}: ${blocking.map((b) => `${b.id}(${b.nodes.length})`).join(', ')}`
      ).toEqual([]);
    }

    // Verify skip navigation link jumps keyboard focus into #main-content
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skipLink = page.locator('a[href="#main-content"]');
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main-content')).toBeFocused();
  });

  test('Floating Call and WhatsApp controls support independent keyboard focus, aria-labels, 44px hit targets, and pass axe-core without header contact controls', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop floating contact accessibility flow');

    await page.goto('/criminal-lawyers-in-dhule');
    await expect(page.locator('[data-direct-connect]')).toHaveCount(0);
    await expect(page.locator('header [data-header-contact]')).toHaveCount(0);
    await expect(page.locator('header a[href^="tel:"]')).toHaveCount(0);
    await expect(page.locator('header a[href*="wa.me"]')).toHaveCount(0);

    const callLink = page.getByRole('link', { name: 'Call Shirsath & Associates' });
    const whatsappLink = page.getByRole('link', { name: 'WhatsApp Shirsath & Associates' });

    await expect(callLink).toBeVisible();
    await expect(whatsappLink).toBeVisible();

    await callLink.focus();
    await expect(callLink).toBeFocused();
    await expect(callLink).toHaveCSS('outline-style', /solid/);

    await whatsappLink.focus();
    await expect(whatsappLink).toBeFocused();
    await expect(whatsappLink).toHaveCSS('outline-style', /solid/);

    const callBox = await callLink.boundingBox();
    const waBox = await whatsappLink.boundingBox();
    expect(callBox?.width ?? 0).toBeGreaterThanOrEqual(43.5);
    expect(callBox?.height ?? 0).toBeGreaterThanOrEqual(43.5);
    expect(waBox?.width ?? 0).toBeGreaterThanOrEqual(43.5);
    expect(waBox?.height ?? 0).toBeGreaterThanOrEqual(43.5);

    const surfaceAxe = await new AxeBuilder({ page })
      .include('header')
      .include('[data-floating-controls="true"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const blocking = surfaceAxe.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    );
    expect(blocking).toEqual([]);
  });

  test('Mobile navigation drawer traps focus, isolates background, passes 320px/414px overflow, and restores focus', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'Mobile drawer accessibility runs on mobile project');

    for (const width of [320, 360, 375, 390, 414]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/mr');
      const menuBtn = page.getByRole('button', { name: 'नेव्हिगेशन मेनू उघडा' });
      await expect(menuBtn).toHaveAttribute('aria-expanded', 'false');
      await expect(menuBtn).toHaveAttribute('aria-controls', 'mobile-navigation-drawer');

      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(hasOverflow, `Zero overflow at ${width}px on /mr/`).toBe(false);
    }

    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/');
    const openBtn = page.locator('button[aria-controls="mobile-navigation-drawer"]');
    await expect(openBtn).toHaveAttribute('aria-label', 'Open navigation menu');
    await openBtn.click();

    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();
    await expect(openBtn).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#main-content')).toHaveAttribute('inert', '');
    await expect(page.locator('a[data-header-brand="true"][href="/"]')).toHaveAttribute('inert', '');

    const drawerAxe = await new AxeBuilder({ page })
      .include('#mobile-navigation-drawer')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(
      drawerAxe.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious')
    ).toEqual([]);

    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await expect(page.locator('#main-content')).not.toHaveAttribute('inert', '');
    await expect(openBtn).toBeFocused();
  });

  test('Contact forms expose visible focus, aria-invalid/describedby errors, success status, and 200% zoom resilience', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop form & zoom verification');

    await page.route('**/api/contact**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true }),
      });
    });

    await page.goto('/contact');
    const nameInput = page.locator('#contact-name');
    await nameInput.focus();
    const outlineStyle = await nameInput.evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(outlineStyle).not.toBe('none');

    await page.getByRole('button', { name: 'Submit Enquiry' }).click();
    await expect(nameInput).toHaveAttribute('aria-invalid', 'true');
    await expect(nameInput).toHaveAttribute('aria-describedby', 'contact-name-error');
    await expect(nameInput).toBeFocused();

    await nameInput.fill('Suhas Patil');
    await page.locator('#contact-email').fill('suhas@example.com');
    await page.locator('#contact-phone').fill('+91 98230 55443');
    await page.locator('#contact-message').fill('Requesting office correspondence appointment timings.');
    await page.locator('#contact-consent').check();
    await page.getByRole('button', { name: 'Submit Enquiry' }).click();
    await expect(page.locator('[role="status"]')).toContainText('Enquiry Received');

    // Simulate 200% zoom reflow via 640px CSS viewport on 1280px logical baseline
    await page.setViewportSize({ width: 640, height: 400 });
    await page.goto('/mr/contact');
    const reflowOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(reflowOverflow).toBe(false);
    await expect(page.locator('#contact-name')).toBeVisible();
  });

  test('Phase 11 regression: Marathi district touch targets >=44px, mobile hero clears floating CTAs, and /admin/login returns 404 without keys', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'Mobile touch target & hero clearance regression runs in mobile project');

    await page.goto('/mr');
    const districtLinks = page.locator('a[href^="/mr/areas-served/"]');
    const count = await districtLinks.count();
    expect(count).toBeGreaterThanOrEqual(4);
    for (let i = 0; i < count; i += 1) {
      const box = await districtLinks.nth(i).boundingBox();
      expect(box).not.toBeNull();
      expect(box!.width).toBeGreaterThanOrEqual(44);
      expect(box!.height).toBeGreaterThanOrEqual(44);
    }

    const ctaBox = await page
      .locator('#main-content section')
      .first()
      .locator('a[href="/mr/practice"]')
      .boundingBox();
    const callBox = await page.locator('a[data-floating-call="true"]').boundingBox();
    expect(ctaBox).not.toBeNull();
    expect(callBox).not.toBeNull();
    // Hero CTA row must sit above or outside floating Call button bounds without vertical overlap at top fold
    const overlapsHorizontally =
      ctaBox!.x < callBox!.x + callBox!.width && ctaBox!.x + ctaBox!.width > callBox!.x;
    const overlapsVertically =
      ctaBox!.y < callBox!.y + callBox!.height && ctaBox!.y + ctaBox!.height > callBox!.y;
    expect(overlapsHorizontally && overlapsVertically).toBe(false);

    const removedLoginRes = await page.goto('/admin/login');
    expect(removedLoginRes?.status()).toBe(404);
    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toContain('SUPABASE_SERVICE_ROLE_KEY');
    expect(bodyText).not.toContain('SEO Command Center');
  });
});
