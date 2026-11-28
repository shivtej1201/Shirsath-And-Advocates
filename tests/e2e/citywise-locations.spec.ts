import { expect, test } from '@playwright/test';

const REPRESENTATIVE_CITYWISE_ROUTES = [
  {
    en: '/areas-served/dhule/sakri/',
    mr: '/mr/areas-served/dhule/sakri/',
    district: 'Dhule',
    nameEn: 'Sakri',
    nameMr: 'साक्री',
    advEn: 'Adv. Chandan D. Shirsath',
    advMr: 'अ‍ॅड. चंदन डी. शिरसाठ',
    advSlug: 'chandan-d-shirsath',
  },
  {
    en: '/areas-served/nashik/nashik/',
    mr: '/mr/areas-served/nashik/nashik/',
    district: 'Nashik',
    nameEn: 'Nashik',
    nameMr: 'नाशिक',
    advEn: 'Adv. Himanshu Sonawane',
    advMr: 'अ‍ॅड. हिमांशू सोनवणे',
    advSlug: 'himanshu-sonawane',
  },
  {
    en: '/areas-served/nashik/malegaon/',
    mr: '/mr/areas-served/nashik/malegaon/',
    district: 'Nashik',
    nameEn: 'Malegaon',
    nameMr: 'मालेगाव',
    advEn: 'Adv. Himanshu Sonawane',
    advMr: 'अ‍ॅड. हिमांशू सोनवणे',
    advSlug: 'himanshu-sonawane',
  },
  {
    en: '/areas-served/nashik/trimbakeshwar/',
    mr: '/mr/areas-served/nashik/trimbakeshwar/',
    district: 'Nashik',
    nameEn: 'Trimbakeshwar',
    nameMr: 'त्र्यंबकेश्वर',
    advEn: 'Adv. Himanshu Sonawane',
    advMr: 'अ‍ॅड. हिमांशू सोनवणे',
    advSlug: 'himanshu-sonawane',
  },
  {
    en: '/areas-served/pune/pune/',
    mr: '/mr/areas-served/pune/pune/',
    district: 'Pune',
    nameEn: 'Pune',
    nameMr: 'पुणे',
    advEn: 'Adv. Yugandhara Gadage',
    advMr: 'अ‍ॅड. युगंधरा गाडगे',
    advSlug: 'yugandhara-gadage',
  },
  {
    en: '/areas-served/pune/haveli/',
    mr: '/mr/areas-served/pune/haveli/',
    district: 'Pune',
    nameEn: 'Haveli',
    nameMr: 'हवेली',
    advEn: 'Adv. Yugandhara Gadage',
    advMr: 'अ‍ॅड. युगंधरा गाडगे',
    advSlug: 'yugandhara-gadage',
  },
  {
    en: '/areas-served/pune/baramati/',
    mr: '/mr/areas-served/pune/baramati/',
    district: 'Pune',
    nameEn: 'Baramati',
    nameMr: 'बारामती',
    advEn: 'Adv. Yugandhara Gadage',
    advMr: 'अ‍ॅड. युगंधरा गाडगे',
    advSlug: 'yugandhara-gadage',
  },
  {
    en: '/areas-served/nandurbar/nandurbar/',
    mr: '/mr/areas-served/nandurbar/nandurbar/',
    district: 'Nandurbar',
    nameEn: 'Nandurbar',
    nameMr: 'नंदुरबार',
    advEn: 'Adv. Chandan D. Shirsath',
    advMr: 'अ‍ॅड. चंदन डी. शिरसाठ',
    advSlug: 'chandan-d-shirsath',
  },
  {
    en: '/areas-served/nandurbar/shahada/',
    mr: '/mr/areas-served/nandurbar/shahada/',
    district: 'Nandurbar',
    nameEn: 'Shahada',
    nameMr: 'शहादा',
    advEn: 'Adv. Chandan D. Shirsath',
    advMr: 'अ‍ॅड. चंदन डी. शिरसाठ',
    advSlug: 'chandan-d-shirsath',
  },
  {
    en: '/areas-served/nandurbar/akrani/',
    mr: '/mr/areas-served/nandurbar/akrani/',
    district: 'Nandurbar',
    nameEn: 'Akrani',
    nameMr: 'अक्राणी',
    advEn: 'Adv. Chandan D. Shirsath',
    advMr: 'अ‍ॅड. चंदन डी. शिरसाठ',
    advSlug: 'chandan-d-shirsath',
  },
];

test.describe('US-11 City/Taluka-Wise Location Pages & Internal Hierarchy', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('Areas Served -> District Hub -> City/Taluka internal linking hierarchy covers all 39 locations across 4 districts cleanly', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop internal link hierarchy verification');

    await page.goto('/areas-served/');
    await expect(page.locator('main a[href="/areas-served/dhule/"]')).toBeVisible();
    await expect(page.locator('main a[href="/areas-served/nashik/"]')).toBeVisible();
    await expect(page.locator('main a[href="/areas-served/pune/"]')).toBeVisible();
    await expect(page.locator('main a[href="/areas-served/nandurbar/"]')).toBeVisible();

    await page.goto('/areas-served/dhule/');
    expect(
      await page.locator('main a[href^="/areas-served/dhule/"]').count()
    ).toBe(4);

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

  test('Representative EN & MR city/taluka pages pass 200 status, indexability, sitemap inclusion, advocate mapping, JSON-LD, and contextual Direct Connect', async ({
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
      await expect(page.locator('main')).toContainText(item.advEn);
      await expect(page.locator(`main a[href="/advocates/${item.advSlug}/"]`).first()).toBeVisible();
      await expect(page.locator('main a[href="/practice/criminal-law/"]').first()).toBeVisible();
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
      expect(enLd).toContain('LegalService');
      expect(enLd).toContain('areaServed');
      expect(enLd).toContain(item.advEn);
      expect(enLd).not.toMatch(/\b(John|Sunny|Shiva|Modi)\b/);
      expect(sitemapXml).toContain(item.en);

      const mrRes = await page.goto(item.mr);
      expect(mrRes?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', 'mr-IN');
      await expect(page.locator('h1')).toContainText(item.nameMr);
      await expect(page.locator('main')).toContainText(item.advMr);
      await expect(page.locator(`main a[href="/mr/advocates/${item.advSlug}/"]`).first()).toBeVisible();
      const mrRobots = await page.locator('meta[name="robots"]').first().getAttribute('content');
      expect(mrRobots).toContain('index');
      expect(mrRobots).not.toContain('noindex');
      expect(sitemapXml).toContain(item.mr);
    }

    // Direct Connect on city/taluka page pre-fills contextual neutral message for that location
    await page.goto('/areas-served/nashik/malegaon/');
    await page.getByRole('button', { name: 'Direct Connect' }).click();
    const dcMenu = page.locator('#direct-connect-menu');
    await expect(dcMenu).toBeVisible();
    await expect(dcMenu).toContainText('does not by itself create an advocate-client relationship');
    const waHref = await dcMenu.locator('a[data-direct-connect-action="whatsapp"]').getAttribute('href');
    expect(waHref).toMatch(/^https:\/\/wa\.me\/917887512383\?text=/);
    expect(new URL(waHref!).searchParams.get('text')).toContain('Malegaon');
    await expect(dcMenu.locator('a[href^="mailto:"]')).toHaveCount(0);
    await page.keyboard.press('Escape');

    // Invalid sub-routes return 404
    const badSubRoute = await page.goto('/areas-served/nashik/unknown-place/');
    expect(badSubRoute?.status()).toBe(404);
  });
});
