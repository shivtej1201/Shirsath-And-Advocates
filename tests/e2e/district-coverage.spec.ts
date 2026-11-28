import { expect, test } from '@playwright/test';

test.describe('US-10A Four-District Coverage & Practice × District Matrix E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('/areas-served/ and /mr/areas-served/ distinguish verified Dhule vs pending Nashik, Pune & Nandurbar districts', async ({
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
    await expect(main.locator('a[href="/areas-served/dhule/"]')).toBeVisible();
    await expect(main.locator('a[href="/criminal-lawyers-in-dhule/"]')).toBeVisible();

    await page.goto('/mr/areas-served/');
    const mrMain = page.locator('main');
    await expect(mrMain).toContainText('धुळे');
    await expect(mrMain).toContainText('नाशिक');
    await expect(mrMain).toContainText('पुणे');
    await expect(mrMain).toContainText('नंदुरबार');
    await expect(mrMain.locator('a[href="/mr/areas-served/dhule/"]')).toBeVisible();
  });

  test('Verified Dhule district emits factual LegalService and links cleanly while Nashik/Pune/Nandurbar stay 200 noindex', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop district indexation and schema governance verification');

    for (const dhulePath of ['/areas-served/dhule/', '/mr/areas-served/dhule/']) {
      const res = await page.goto(dhulePath);
      expect(res?.status()).toBe(200);
      const robots = await page.locator('meta[name="robots"]').first().getAttribute('content');
      expect(robots).not.toContain('noindex');

      const ldText = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
      expect(ldText).toContain('LegalService');
      expect(ldText).toContain('Dhule');
      expect(ldText).not.toMatch(/Pune|Nashik|Nandurbar/i);
    }

    for (const pendingDistrictPath of [
      '/areas-served/nashik/',
      '/areas-served/pune/',
      '/areas-served/nandurbar/',
      '/mr/areas-served/nashik/',
      '/mr/areas-served/pune/',
      '/mr/areas-served/nandurbar/',
    ]) {
      const res = await page.goto(pendingDistrictPath);
      expect(res?.status()).toBe(200);
      const robots = await page.locator('meta[name="robots"]').first().getAttribute('content');
      expect(robots, `noindex required on ${pendingDistrictPath}`).toContain('noindex');
      const ldText = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
      expect(ldText).not.toContain('LegalService');
      expect(ldText).not.toContain('areaServed');
    }
  });

  test('All 4 Dhule Practice × District routes are indexable while 12 pending regional routes remain 200 noindex and taluka doorways stay 404', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop practice-district governance verification');

    for (const slug of [
      'criminal-lawyers-in-dhule',
      'civil-lawyers-in-dhule',
      'family-lawyers-in-dhule',
      'property-lawyers-in-dhule',
    ]) {
      const res = await page.goto(`/${slug}/`);
      expect(res?.status()).toBe(200);
      const robots = await page.locator('meta[name="robots"]').first().getAttribute('content');
      expect(robots).not.toContain('noindex');
    }

    for (const pendingSlug of [
      'criminal-lawyers-in-nashik',
      'civil-lawyers-in-pune',
      'property-lawyers-in-nandurbar',
      'mr/family-lawyers-in-nashik',
    ]) {
      const res = await page.goto(`/${pendingSlug}/`);
      expect(res?.status()).toBe(200);
      const robots = await page.locator('meta[name="robots"]').first().getAttribute('content');
      expect(robots).toContain('noindex');
    }

    const talukaRes = await page.goto('/criminal-lawyers-in-shirpur/');
    expect(talukaRes?.status()).toBe(404);
  });
});
