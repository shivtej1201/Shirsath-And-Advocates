import { expect, test } from '@playwright/test';

test.describe('US-10A & Final Quality Pass: Team Directory, Profile Routing & Dummy Removal', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('Team directory (/advocates/ and /mr/advocates/) presents Principal Advocate and 4 neutral position slots without dummy person names', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop team directory verification');

    const resEn = await page.goto('/advocates/');
    expect(resEn?.status()).toBe(200);
    await expect(page.locator('h1')).toContainText('Advocates & Professional Team');
    await expect(page.locator('main')).toContainText('Adv. Chandan D. Shirsath');
    const enMain = await page.locator('main').innerText();
    expect(enMain).not.toMatch(/\b(John|Sunny|Shiva|Modi)\b/);
    expect(enMain).not.toContain('Development Placeholder');
    await expect(page.locator('main')).toContainText('Associate Advocate — Position 1');
    await expect(page.locator('main')).toContainText('Additional Advocate — Position 4');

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
    const mrMain = await page.locator('main').innerText();
    expect(mrMain).not.toMatch(/(?:^|[^\u0900-\u097F])(?:जॉन|सनी|शिवा|मोदी)(?=$|[^\u0900-\u097F])|विकास प्लेसहोल्डर/);
    await expect(page.locator('main')).toContainText('सहयोगी अधिवक्ता — पद १');
  });

  test('Removed dummy advocate profile paths (/advocates/john..modi/ EN & MR) strictly return 404 and stay out of sitemap', async ({
    page,
    request,
    isMobile,
  }) => {
    test.skip(isMobile, 'Dummy advocate route removal verification');

    const sitemapXml = await (await request.get('/sitemap.xml')).text();

    for (const dummySlug of ['john', 'sunny', 'shiva', 'modi']) {
      for (const path of [`/advocates/${dummySlug}/`, `/mr/advocates/${dummySlug}/`]) {
        const res = await page.goto(path);
        expect(res?.status(), `Expected 404 for removed dummy route ${path}`).toBe(404);
        const robots = await page.locator('meta[name="robots"]').first().getAttribute('content');
        expect(robots).toContain('noindex');
        expect(sitemapXml).not.toContain(path);
      }
    }
  });

  test('Legacy /advocate/ paths redirect 1-hop 308 to canonical profile and unmapped associate profile slugs return 404', async ({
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

    for (const invalidProfile of [
      '/advocates/associate-99/',
      '/advocates/nonexistent/',
      '/mr/advocates/nonexistent/',
    ]) {
      const res = await page.goto(invalidProfile);
      expect(res?.status()).toBe(404);
      const robots = await page.locator('meta[name="robots"]').first().getAttribute('content');
      expect(robots).toContain('noindex');
    }
  });

  test('Team and verified profile pages fit cleanly at 320px and 1280px without horizontal overflow', async ({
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
