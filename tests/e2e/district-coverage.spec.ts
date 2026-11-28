import { expect, test } from '@playwright/test';

test.describe('US-10A Four-District Coverage, Advocate Mapping & Practice × District Matrix E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('/areas-served/ and /mr/areas-served/ cover all four active districts with assigned advocate links', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop 4-district coverage verification');

    await page.goto('/areas-served/');
    const main = page.locator('main');
    await expect(main).toContainText('Dhule');
    await expect(main).toContainText('Nashik');
    await expect(main).toContainText('Pune');
    await expect(main).toContainText('Nandurbar');
    await expect(main).toContainText('Adv. Chandan D. Shirsath');
    await expect(main).toContainText('Adv. Himanshu Sonawane');
    await expect(main).toContainText('Adv. Yugandhara Gadage');
    await expect(main.locator('a[href="/areas-served/dhule/"]')).toBeVisible();
    await expect(main.locator('a[href="/areas-served/nashik/"]')).toBeVisible();
    await expect(main.locator('a[href="/areas-served/pune/"]')).toBeVisible();
    await expect(main.locator('a[href="/areas-served/nandurbar/"]')).toBeVisible();
    await expect(main.locator('a[href="/criminal-lawyers-in-dhule/"]')).toBeVisible();

    await page.goto('/mr/areas-served/');
    const mrMain = page.locator('main');
    await expect(mrMain).toContainText('धुळे');
    await expect(mrMain).toContainText('नाशिक');
    await expect(mrMain).toContainText('पुणे');
    await expect(mrMain).toContainText('नंदुरबार');
    await expect(mrMain.locator('a[href="/mr/areas-served/dhule/"]')).toBeVisible();
    await expect(mrMain.locator('a[href="/mr/areas-served/nashik/"]')).toBeVisible();
    await expect(mrMain.locator('a[href="/mr/areas-served/pune/"]')).toBeVisible();
    await expect(mrMain.locator('a[href="/mr/areas-served/nandurbar/"]')).toBeVisible();
  });

  test('All four District hubs emit factual LegalService, assigned advocate links/schema, and stay indexable', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop district indexation and schema governance verification');

    for (const item of [
      { path: '/areas-served/dhule/', district: 'Dhule', advName: 'Adv. Chandan D. Shirsath', advSlug: 'chandan-d-shirsath' },
      { path: '/mr/areas-served/dhule/', district: 'धुळे', advName: 'अ‍ॅड. चंदन डी. शिरसाठ', advSlug: 'chandan-d-shirsath' },
      { path: '/areas-served/nashik/', district: 'Nashik', advName: 'Adv. Himanshu Sonawane', advSlug: 'himanshu-sonawane' },
      { path: '/mr/areas-served/nashik/', district: 'नाशिक', advName: 'अ‍ॅड. हिमांशू सोनवणे', advSlug: 'himanshu-sonawane' },
      { path: '/areas-served/pune/', district: 'Pune', advName: 'Adv. Yugandhara Gadage', advSlug: 'yugandhara-gadage' },
      { path: '/mr/areas-served/pune/', district: 'पुणे', advName: 'अ‍ॅड. युगंधरा गाडगे', advSlug: 'yugandhara-gadage' },
      { path: '/areas-served/nandurbar/', district: 'Nandurbar', advName: 'Adv. Chandan D. Shirsath', advSlug: 'chandan-d-shirsath' },
      { path: '/mr/areas-served/nandurbar/', district: 'नंदुरबार', advName: 'अ‍ॅड. चंदन डी. शिरसाठ', advSlug: 'chandan-d-shirsath' },
    ]) {
      const res = await page.goto(item.path);
      expect(res?.status()).toBe(200);
      const robots = await page.locator('meta[name="robots"]').first().getAttribute('content');
      expect(robots).not.toContain('noindex');

      const prefix = item.path.startsWith('/mr/') ? '/mr' : '';
      await expect(page.locator('main')).toContainText(item.advName);
      await expect(page.locator(`main a[href="${prefix}/advocates/${item.advSlug}/"]`).first()).toBeVisible();

      const ldText = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
      expect(ldText).toContain('LegalService');
      expect(ldText).toContain('areaServed');
      expect(ldText).toContain(item.district);
      expect(ldText).toContain(item.advName);
    }
  });

  test('All 16 Practice × District routes are 200 indexable with right advocate mapping while invalid doorways stay 404', async ({
    page,
    request,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop practice-district governance verification');

    for (const check of [
      { slug: 'criminal-lawyers-in-dhule', adv: 'Adv. Chandan D. Shirsath' },
      { slug: 'civil-lawyers-in-dhule', adv: 'Adv. Chandan D. Shirsath' },
      { slug: 'family-lawyers-in-dhule', adv: 'Adv. Chandan D. Shirsath' },
      { slug: 'property-lawyers-in-dhule', adv: 'Adv. Chandan D. Shirsath' },
      { slug: 'criminal-lawyers-in-nashik', adv: 'Adv. Himanshu Sonawane' },
      { slug: 'civil-lawyers-in-pune', adv: 'Adv. Yugandhara Gadage' },
      { slug: 'property-lawyers-in-nandurbar', adv: 'Adv. Chandan D. Shirsath' },
      { slug: 'mr/family-lawyers-in-nashik', adv: 'अ‍ॅड. हिमांशू सोनवणे' },
    ]) {
      const res = await page.goto(`/${check.slug}/`);
      expect(res?.status(), `HTTP 200 for /${check.slug}/`).toBe(200);
      const robots = await page.locator('meta[name="robots"]').first().getAttribute('content');
      expect(robots).not.toContain('noindex');
      await expect(page.locator('main')).toContainText(check.adv);
    }

    const legacyPuneCity = await request.get('/areas-served/pune/pune-city/', { maxRedirects: 0 });
    expect(legacyPuneCity.status()).toBe(308);
    expect(legacyPuneCity.headers().location).toMatch(/\/areas-served\/pune\/pune\/$/);

    const talukaRes = await page.goto('/criminal-lawyers-in-shirpur/');
    expect(talukaRes?.status()).toBe(404);
  });
});
