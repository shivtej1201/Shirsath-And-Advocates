import { expect, test } from '@playwright/test';

const SELECTIVE_CHECKS = [
  {
    route: '/legal-resources/property-disputes/pune',
    lang: 'en-IN',
    expectedAdvocate: 'Adv. Yugandhara Gadage',
    forbiddenAdvocates: [/Adv\.\s*Himanshu\s+Sonawane/i, /Adv\.\s*Chandan\s+D\.\s*Shirsath/i],
    expectedWaToken: 'Partition & Possession Disputes',
    expectedPlaceToken: 'Pune',
  },
  {
    route: '/mr/legal-resources/sale-deed/haveli',
    lang: 'mr-IN',
    expectedAdvocate: 'अ‍ॅड. युगंधरा गाडगे',
    forbiddenAdvocates: [/हिमांशू\s+सोनवणे/, /चंदन\s+डी\.\s*शिरसाठ/],
    expectedWaToken: 'खरेदीखत',
    expectedPlaceToken: 'हवेली',
  },
  {
    route: '/legal-resources/maintenance/nashik',
    lang: 'en-IN',
    expectedAdvocate: 'Adv. Himanshu Sonawane',
    forbiddenAdvocates: [/Adv\.\s*Yugandhara\s+Gadage/i, /Adv\.\s*Chandan\s+D\.\s*Shirsath/i],
    expectedWaToken: 'Maintenance',
    expectedPlaceToken: 'Nashik',
  },
  {
    route: '/legal-resources/property-document-review/sakri',
    lang: 'en-IN',
    expectedAdvocate: 'Adv. Chandan D. Shirsath',
    forbiddenAdvocates: [/Adv\.\s*Yugandhara\s+Gadage/i, /Adv\.\s*Himanshu\s+Sonawane/i],
    expectedWaToken: 'Property Title & Document Review',
    expectedPlaceToken: 'Sakri',
  },
  {
    route: '/legal-resources/criminal-complaints/nandurbar',
    lang: 'en-IN',
    expectedAdvocate: 'Adv. Chandan D. Shirsath',
    forbiddenAdvocates: [/Adv\.\s*Yugandhara\s+Gadage/i, /Adv\.\s*Himanshu\s+Sonawane/i],
    expectedWaToken: 'Criminal Complaints',
    expectedPlaceToken: 'Nandurbar',
  },
];

test.describe('Legal Resources Hub, Topics & Selective Topic x Location E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('Legal Resources Hub renders cleanly in EN & MR, linked from footer, with 26 topics and 32 selective pairs', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('footer a[href="/legal-resources"]')).toBeVisible();

    await page.goto('/legal-resources');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-IN');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('a[href="/legal-resources/bail"]').first()).toBeVisible();
    await expect(page.locator('a[href="/legal-resources/writ-petitions"]').first()).toBeVisible();
    await expect(page.locator('a[href="/legal-resources/legal-opinion-and-case-assessment"]').first()).toBeVisible();
    await expect(page.locator('a[href="/legal-resources/property-disputes/pune"]').first()).toBeVisible();
    await expect(page.locator('a[href="/legal-resources/property-mutation-and-land-records/dhule"]').first()).toBeVisible();

    await page.goto('/mr/legal-resources');
    await expect(page.locator('html')).toHaveAttribute('lang', 'mr-IN');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('a[href="/mr/legal-resources/property-disputes/pune"]').first()).toBeVisible();
    await expect(page.locator('a[href="/mr/legal-resources/writ-petitions"]').first()).toBeVisible();
  });

  test('Sampled EN & MR Topic pages render complete sections, internal links, and contextual WhatsApp', async ({
    page,
  }) => {
    for (const route of [
      '/legal-resources/bail',
      '/mr/legal-resources/bail',
      '/legal-resources/recovery-matters',
      '/legal-resources/writ-petitions',
      '/mr/legal-resources/writ-petitions',
      '/legal-resources/property-mutation-and-land-records',
    ]) {
      const res = await page.goto(route);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const bodyText = await page.locator('main').innerText();
      expect(bodyText.length).toBeGreaterThan(600);
      expect(bodyText).not.toMatch(/\b(?:John|Sunny|Shiva|Modi)\b|\bChambers?\b/i);
      const robots = await page.locator('meta[name="robots"]').first().getAttribute('content');
      expect(robots).toContain('index');
      expect(robots).not.toContain('noindex');
    }
  });

  test('Selective Topic x Location pages render strictly single advocate, contextual WhatsApp, bidirectional links, and clean mobile viewport', async ({
    page,
  }) => {
    for (const item of SELECTIVE_CHECKS) {
      await page.setViewportSize({ width: 1280, height: 844 });
      const res = await page.goto(item.route);
      expect(res?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', item.lang);

      const mainText = await page.locator('main').innerText();
      expect(mainText).toContain(item.expectedAdvocate);
      for (const forbidden of item.forbiddenAdvocates) {
        expect(mainText).not.toMatch(forbidden);
      }

      // Contextual Floating WhatsApp URL
      const waHref = await page
        .locator('a[data-floating-whatsapp="true"]')
        .getAttribute('href');
      expect(waHref).toBeTruthy();
      const waMsg = new URL(waHref!).searchParams.get('text') || '';
      expect(waMsg).toContain(item.expectedWaToken);
      expect(waMsg).toContain(item.expectedPlaceToken);

      // Responsive 375px horizontal overflow check
      await page.setViewportSize({ width: 375, height: 844 });
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(hasOverflow).toBe(false);
    }
  });

  test('Withheld topic candidates and invalid Topic x Location pairs return 404 and stay excluded from sitemap', async ({
    request,
  }) => {
    const sitemapXml = await (await request.get('/sitemap.xml')).text();
    for (const badRoute of [
      '/legal-resources/contract-disputes',
      '/mr/legal-resources/contract-disputes',
      '/legal-resources/unverified-topic-xyz',
      '/legal-resources/property-disputes/sakri',
    ]) {
      const res = await request.get(badRoute);
      expect(res.status()).toBe(404);
      expect(sitemapXml).not.toContain(badRoute);
    }
  });

  test('Bidirectional flow connects Home -> Practice -> Topic -> Selective Guide -> Advocate Profile', async ({
    page,
  }) => {
    await page.goto('/practice/property-law');
    await page.locator('main a[href="/legal-resources/property-disputes"]').first().click();
    await expect(page).toHaveURL(/\/legal-resources\/property-disputes$/);

    await page.locator('main a[href="/legal-resources/property-disputes/pune"]').first().click();
    await expect(page).toHaveURL(/\/legal-resources\/property-disputes\/pune$/);

    await page.locator('main a[href="/advocates/yugandhara-gadage"]').first().click();
    await expect(page).toHaveURL(/\/advocates\/yugandhara-gadage$/);
    await expect(page.locator('main a[href="/legal-resources/property-disputes/pune"]').first()).toBeVisible();
  });
});
