import { expect, test } from '@playwright/test';

test.describe('US-10A Team Architecture, Profile Routing & Redirects', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('Team directory (/advocates/ and /mr/advocates/) presents Principal Advocate and 4 pending associate slots without invented credentials', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop team directory verification');

    const resEn = await page.goto('/advocates/');
    expect(resEn?.status()).toBe(200);
    await expect(page.locator('h1')).toContainText('Advocates & Professional Team');
    await expect(page.locator('main')).toContainText('Adv. Chandan D. Shirsath');
    await expect(page.locator('main')).toContainText('Associate Advocate (Position 2 — Pending Verification)');
    await expect(page.locator('main')).toContainText('Associate Advocate (Position 3 — Pending Verification)');
    await expect(page.locator('main')).toContainText('Associate Advocate (Position 4 — Pending Verification)');
    await expect(page.locator('main')).toContainText('Additional Advocate (Position 5 — Pending Verification)');

    const profileLink = page.locator('main a[href="/advocates/chandan-shirsath/"]');
    await expect(profileLink).toBeVisible();
    await profileLink.click();
    await expect(page).toHaveURL(/\/advocates\/chandan-shirsath\/$/);
    await expect(page.locator('h1')).toContainText('Adv. Chandan D. Shirsath');
    await expect(page.locator('main')).toContainText('Shirsath & Associates');

    await page.getByRole('link', { name: 'मराठी', exact: true }).first().click();
    await expect(page).toHaveURL(/\/mr\/advocates\/chandan-shirsath\/$/);
    await expect(page.locator('h1')).toContainText('अ‍ॅड. चंदन डी. शिरसाठ');

    await page.goto('/mr/advocates/');
    await expect(page.locator('h1')).toContainText('अधिवक्ते व विधी पथक');
    await expect(page.locator('main')).toContainText('अ‍ॅड. चंदन डी. शिरसाठ');
    await expect(page.locator('main a[href="/mr/advocates/chandan-shirsath/"]')).toBeVisible();
  });

  test('Legacy /advocate/ paths redirect 1-hop 308 to canonical profile and unapproved associate profile slugs return 404', async ({
    request,
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Redirect & 404 verification runs once on desktop project');

    for (const check of [
      { from: '/advocate/', target: /\/advocates\/chandan-shirsath\/$/ },
      { from: '/mr/advocate/', target: /\/mr\/advocates\/chandan-shirsath\/$/ },
      { from: '/en/advocate/', target: /\/advocates\/chandan-shirsath\/$/ },
    ]) {
      const res = await request.get(check.from, { maxRedirects: 0 });
      expect(res.status(), `1-hop 308 for ${check.from}`).toBe(308);
      expect(res.headers().location).toMatch(check.target);
    }

    for (const invalidProfile of ['/advocates/associate-2/', '/advocates/nonexistent/', '/mr/advocates/nonexistent/']) {
      const res = await page.goto(invalidProfile);
      expect(res?.status()).toBe(404);
      const robots = await page.locator('meta[name="robots"]').first().getAttribute('content');
      expect(robots).toContain('noindex');
    }
  });

  test('Team and advocate pages fit cleanly at 320px and 1280px without horizontal overflow', async ({
    page,
  }) => {
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      for (const route of [
        '/advocates/',
        '/mr/advocates/',
        '/advocates/chandan-shirsath/',
        '/mr/advocates/chandan-shirsath/',
      ]) {
        const res = await page.goto(route);
        expect(res?.status()).toBe(200);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        expect(overflow, `No overflow on ${route} at ${width}px`).toBe(false);
      }
    }
  });
});
