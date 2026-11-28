import { expect, test } from '@playwright/test';

const REPRESENTATIVE_CITYWISE_ROUTES = [
  { en: '/areas-served/nashik/nashik/', mr: '/mr/areas-served/nashik/nashik/', district: 'Nashik', nameEn: 'Nashik', nameMr: 'नाशिक' },
  { en: '/areas-served/nashik/malegaon/', mr: '/mr/areas-served/nashik/malegaon/', district: 'Nashik', nameEn: 'Malegaon', nameMr: 'मालेगाव' },
  { en: '/areas-served/nashik/trimbakeshwar/', mr: '/mr/areas-served/nashik/trimbakeshwar/', district: 'Nashik', nameEn: 'Trimbakeshwar', nameMr: 'त्र्यंबकेश्वर' },
  { en: '/areas-served/pune/pune/', mr: '/mr/areas-served/pune/pune/', district: 'Pune', nameEn: 'Pune', nameMr: 'पुणे' },
  { en: '/areas-served/pune/haveli/', mr: '/mr/areas-served/pune/haveli/', district: 'Pune', nameEn: 'Haveli', nameMr: 'हवेली' },
  { en: '/areas-served/pune/baramati/', mr: '/mr/areas-served/pune/baramati/', district: 'Pune', nameEn: 'Baramati', nameMr: 'बारामती' },
  { en: '/areas-served/nandurbar/nandurbar/', mr: '/mr/areas-served/nandurbar/nandurbar/', district: 'Nandurbar', nameEn: 'Nandurbar', nameMr: 'नंदुरबार' },
  { en: '/areas-served/nandurbar/shahada/', mr: '/mr/areas-served/nandurbar/shahada/', district: 'Nandurbar', nameEn: 'Shahada', nameMr: 'शहादा' },
  { en: '/areas-served/nandurbar/akrani/', mr: '/mr/areas-served/nandurbar/akrani/', district: 'Nandurbar', nameEn: 'Akrani', nameMr: 'अक्राणी' },
];

test.describe('US-11 City/Taluka-Wise Location Pages & Internal Hierarchy', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('Areas Served -> District Hub -> City/Taluka internal linking hierarchy covers all 35 non-Dhule locations cleanly', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop internal link hierarchy verification');

    await page.goto('/areas-served/');
    await expect(page.locator('main a[href="/areas-served/nashik/"]')).toBeVisible();
    await expect(page.locator('main a[href="/areas-served/pune/"]')).toBeVisible();
    await expect(page.locator('main a[href="/areas-served/nandurbar/"]')).toBeVisible();

    await page.goto('/areas-served/nashik/');
    expect(
      await page.locator('main a[href^="/areas-served/nashik/"]').count()
    ).toBe(15);

    await page.goto('/areas-served/pune/');
    expect(
      await page.locator('main a[href^="/areas-served/pune/"]').count()
    ).toBe(14);

    await page.goto('/areas-served/nandurbar/');
    expect(
      await page.locator('main a[href^="/areas-served/nandurbar/"]').count()
    ).toBe(6);
  });

  test('Representative EN & MR city/taluka pages pass 200 status, indexability, sitemap inclusion, breadcrumbs, Service/LegalService JSON-LD, and Quick Contact isolation', async ({
    page,
    request,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop citywise page validation');

    const sitemapXml = await (await request.get('/sitemap.xml')).text();

    for (const item of REPRESENTATIVE_CITYWISE_ROUTES) {
      const enRes = await page.goto(item.en);
      expect(enRes?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en-IN');
      await expect(page.locator('h1')).toContainText(item.nameEn);
      await expect(page.locator('main')).toContainText('Verified Location Coverage');
      await expect(page.locator('main a[href="/practice/criminal-law/"]')).toBeVisible();
      await expect(page.locator('main nav[aria-label="Breadcrumb"]')).toContainText(item.district);

      const enRobots = await page.locator('meta[name="robots"]').first().getAttribute('content');
      expect(enRobots).toContain('index');
      expect(enRobots).not.toContain('noindex');
      const enCanonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(enCanonical).toMatch(new RegExp(`${item.en.replace(/\//g, '\\/')}$`));
      expect(enCanonical).not.toContain('/en/');

      const enLd = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(
        ' '
      );
      expect(enLd).toContain('WebPage');
      expect(enLd).toContain('Service');
      expect(enLd).toContain('LegalService');
      expect(enLd).toContain('areaServed');
      expect(enLd).not.toContain('"Person"');
      expect(sitemapXml).toContain(item.en);

      const mrRes = await page.goto(item.mr);
      expect(mrRes?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', 'mr-IN');
      await expect(page.locator('h1')).toContainText(item.nameMr);
      await expect(page.locator('main')).toContainText('सक्रिय कायदेशीर कार्यक्षेत्र नोंद');
      const mrRobots = await page.locator('meta[name="robots"]').first().getAttribute('content');
      expect(mrRobots).toContain('index');
      expect(mrRobots).not.toContain('noindex');
      expect(sitemapXml).toContain(item.mr);
    }

    // Direct Connect on activated location keeps unverified links disabled cleanly
    await page.goto('/areas-served/nashik/malegaon/');
    await page.getByRole('button', { name: 'Direct Connect' }).click();
    const dcMenu = page.locator('#direct-connect-menu');
    await expect(dcMenu).toBeVisible();
    await expect(dcMenu).toContainText('does not by itself create an advocate-client relationship');
    await expect(dcMenu.locator('a[href*="wa.me"]')).toHaveCount(0);
    await expect(dcMenu.locator('a[href^="mailto:"]')).toHaveCount(0);
    await page.keyboard.press('Escape');

    // Invalid sub-routes return 404
    const badSubRoute = await page.goto('/areas-served/nashik/unknown-place/');
    expect(badSubRoute?.status()).toBe(404);
  });
});
