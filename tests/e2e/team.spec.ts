import { expect, test } from '@playwright/test';

test.describe('US-10A & US-11 Team Architecture, Dummy Placeholders, Profile Routing & Redirects', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('Team directory (/advocates/ and /mr/advocates/) presents Principal Advocate and 4 dummy placeholder slots without invented credentials', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop team directory verification');

    const resEn = await page.goto('/advocates/');
    expect(resEn?.status()).toBe(200);
    await expect(page.locator('h1')).toContainText('Advocates & Professional Team');
    await expect(page.locator('main')).toContainText('Adv. Chandan D. Shirsath');
    for (const dummyName of ['John', 'Sunny', 'Shiva', 'Modi']) {
      await expect(page.locator('main')).toContainText(dummyName);
      await expect(
        page.locator(`main a[href="/advocates/${dummyName.toLowerCase()}/"]`)
      ).toBeVisible();
    }
    await expect(page.locator('main')).toContainText('Development Placeholder — Pending Verification');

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
    await expect(page.locator('main')).toContainText('विकास प्लेसहोल्डर — पडताळणी प्रलंबित');
  });

  test('Dummy placeholder profiles (/advocates/john..modi/ EN & MR) render 200 noindex without Person JSON-LD and stay out of sitemap', async ({
    page,
    request,
    isMobile,
  }) => {
    test.skip(isMobile, 'Placeholder profile governance verification');

    const sitemapXml = await (await request.get('/sitemap.xml')).text();

    for (const dummy of [
      { slug: 'john', nameEn: 'John', nameMr: 'जॉन' },
      { slug: 'sunny', nameEn: 'Sunny', nameMr: 'सनी' },
      { slug: 'shiva', nameEn: 'Shiva', nameMr: 'शिवा' },
      { slug: 'modi', nameEn: 'Modi', nameMr: 'मोदी' },
    ]) {
      const enPath = `/advocates/${dummy.slug}/`;
      const mrPath = `/mr/advocates/${dummy.slug}/`;

      const enRes = await page.goto(enPath);
      expect(enRes?.status()).toBe(200);
      await expect(page.locator('h1')).toContainText(dummy.nameEn);
      await expect(page.locator('main')).toContainText('Development Placeholder');
      await expect(page.locator('main')).toContainText(
        'Credentials & Enrolment: Pending Verification'
      );
      await expect(page.locator('main')).toContainText(
        'Profile details pending final owner confirmation.'
      );
      const enRobots = await page.locator('meta[name="robots"]').first().getAttribute('content');
      expect(enRobots).toContain('noindex');
      const enLd = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(
        ' '
      );
      expect(enLd).toContain('WebPage');
      expect(enLd).not.toContain('"Person"');

      const mrRes = await page.goto(mrPath);
      expect(mrRes?.status()).toBe(200);
      await expect(page.locator('h1')).toContainText(dummy.nameMr);
      await expect(page.locator('main')).toContainText('विकास प्लेसहोल्डर');
      const mrRobots = await page.locator('meta[name="robots"]').first().getAttribute('content');
      expect(mrRobots).toContain('noindex');
      const mrLd = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(
        ' '
      );
      expect(mrLd).not.toContain('"Person"');

      expect(sitemapXml).not.toContain(enPath);
      expect(sitemapXml).not.toContain(mrPath);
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

  test('Team, verified profile, and placeholder pages fit cleanly at 320px and 1280px without horizontal overflow', async ({
    page,
  }) => {
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      for (const route of [
        '/advocates/',
        '/mr/advocates/',
        '/advocates/chandan-shirsath/',
        '/mr/advocates/chandan-shirsath/',
        '/advocates/john/',
        '/mr/advocates/modi/',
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
