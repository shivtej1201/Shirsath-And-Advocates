import { expect, test } from '@playwright/test';

test.describe('Service × Location Matrix End-to-End Verification', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('Bidirectional internal navigation works across Practice -> District/Location -> Service × Location -> Advocate', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop matrix flow');

    await page.goto('/practice/criminal-law/');
    const targetLink = page.locator('main a[href="/practice/criminal-law/pune/"]');
    await expect(targetLink).toBeVisible();
    await targetLink.click();

    await expect(page).toHaveURL(/\/practice\/criminal-law\/pune\/$/);
    await expect(page.locator('h1')).toContainText('Criminal Law in Pune');
    const mainText = await page.locator('main').innerText();
    expect(mainText).toContain('Adv. Yugandhara Gadage');
    expect(mainText).not.toMatch(/Himanshu\s+Sonawane|Chandan\s+D\.\s+Shirsath/i);

    await page.locator('main a[href="/areas-served/pune/pune/"]').first().click();
    await expect(page).toHaveURL(/\/areas-served\/pune\/pune\/$/);
    await expect(page.locator('main a[href="/practice/civil-law/pune/"]')).toBeVisible();
    await page.locator('main a[href="/practice/civil-law/pune/"]').click();
    await expect(page).toHaveURL(/\/practice\/civil-law\/pune\/$/);
  });

  test('Enforces strict advocate isolation, canonical, hreflang, JSON-LD, and contextual WhatsApp prefill across all districts in EN & MR', async ({
    page,
    request,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop EN/MR SEO & advocate verification');

    const cases = [
      {
        en: '/practice/civil-law/pune/',
        mr: '/mr/practice/civil-law/pune/',
        serviceEn: 'Civil Law',
        placeEn: 'Pune',
        serviceMr: 'दिवाणी कायदा',
        placeMr: 'पुणे',
        advEn: 'Adv. Yugandhara Gadage',
        advMr: 'अ‍ॅड. युगंधरा गाडगे',
        advHrefEn: '/advocates/yugandhara-gadage/',
        forbiddenEn: /Chandan\s+D\.\s+Shirsath|Himanshu\s+Sonawane/i,
      },
      {
        en: '/practice/criminal-law/nashik/',
        mr: '/mr/practice/criminal-law/nashik/',
        serviceEn: 'Criminal Law',
        placeEn: 'Nashik',
        serviceMr: 'फौजदारी कायदा',
        placeMr: 'नाशिक',
        advEn: 'Adv. Himanshu Sonawane',
        advMr: 'अ‍ॅड. हिमांशू सोनवणे',
        advHrefEn: '/advocates/himanshu-sonawane/',
        forbiddenEn: /Chandan\s+D\.\s+Shirsath|Yugandhara\s+Gadage/i,
      },
      {
        en: '/practice/family-law/nashik/',
        mr: '/mr/practice/family-law/nashik/',
        serviceEn: 'Family Law',
        placeEn: 'Nashik',
        serviceMr: 'कौटुंबिक कायदा',
        placeMr: 'नाशिक',
        advEn: 'Adv. Himanshu Sonawane',
        advMr: 'अ‍ॅड. हिमांशू सोनवणे',
        advHrefEn: '/advocates/himanshu-sonawane/',
        forbiddenEn: /Chandan\s+D\.\s+Shirsath|Yugandhara\s+Gadage/i,
      },
      {
        en: '/practice/property-law/dhule/',
        mr: '/mr/practice/property-law/dhule/',
        serviceEn: 'Property Law',
        placeEn: 'Dhule',
        serviceMr: 'मालमत्ता कायदा',
        placeMr: 'धुळे',
        advEn: 'Adv. Chandan D. Shirsath',
        advMr: 'अ‍ॅड. चंदन डी. शिरसाठ',
        advHrefEn: '/advocates/chandan-d-shirsath/',
        forbiddenEn: /Himanshu\s+Sonawane|Yugandhara\s+Gadage/i,
      },
      {
        en: '/practice/legal-drafting/nandurbar/',
        mr: '/mr/practice/legal-drafting/nandurbar/',
        serviceEn: 'Legal Drafting',
        placeEn: 'Nandurbar',
        serviceMr: 'कायदेशीर मसुदा लेखन',
        placeMr: 'नंदुरबार',
        advEn: 'Adv. Chandan D. Shirsath',
        advMr: 'अ‍ॅड. चंदन डी. शिरसाठ',
        advHrefEn: '/advocates/chandan-d-shirsath/',
        forbiddenEn: /Himanshu\s+Sonawane|Yugandhara\s+Gadage/i,
      },
      {
        en: '/practice/banking-finance/pune/',
        mr: '/mr/practice/banking-finance/pune/',
        serviceEn: 'Banking & Finance',
        placeEn: 'Pune',
        serviceMr: 'बँकिंग व वित्त कायदा',
        placeMr: 'पुणे',
        advEn: 'Adv. Yugandhara Gadage',
        advMr: 'अ‍ॅड. युगंधरा गाडगे',
        advHrefEn: '/advocates/yugandhara-gadage/',
        forbiddenEn: /Chandan\s+D\.\s+Shirsath|Himanshu\s+Sonawane/i,
      },
    ];

    for (const item of cases) {
      const enRes = await page.goto(item.en);
      expect(enRes?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en-IN');
      await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /index/);
      const canonicalEn = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(canonicalEn).toMatch(new RegExp(`${item.en.replace(/\//g, '\\/')}$`));
      const hrefMr = await page
        .locator('link[rel="alternate"][hreflang="mr-IN"]')
        .getAttribute('href');
      expect(hrefMr).toMatch(new RegExp(`${item.mr.replace(/\//g, '\\/')}$`));

      const mainTextEn = await page.locator('main').innerText();
      expect(mainTextEn).toContain(item.advEn);
      expect(mainTextEn).not.toMatch(item.forbiddenEn);
      await expect(page.locator(`main a[href="${item.advHrefEn}"]`).first()).toBeVisible();

      const ldEn = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
      expect(ldEn).toContain('"Service"');
      expect(ldEn).toContain('"LegalService"');
      expect(ldEn).toContain(item.advEn);
      expect(ldEn).not.toMatch(item.forbiddenEn);

      // Direct Connect WhatsApp prefill on Service x Location EN
      await page.getByRole('button', { name: 'Direct Connect' }).click();
      const waEn = await page
        .locator('#direct-connect-menu a[data-direct-connect-action="whatsapp"]')
        .getAttribute('href');
      expect(waEn).toMatch(/^https:\/\/wa\.me\/917887512383\?text=/);
      const textEn = new URL(waEn!).searchParams.get('text') || '';
      expect(textEn).toContain(item.serviceEn);
      expect(textEn).toContain(item.placeEn);
      await page.keyboard.press('Escape');

      // MR counterpart
      const mrRes = await page.goto(item.mr);
      expect(mrRes?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', 'mr-IN');
      const mainTextMr = await page.locator('main').innerText();
      expect(mainTextMr).toContain(item.advMr);
      expect(mainTextMr).toMatch(/[\u0900-\u097F]/);

      await page.locator('[data-direct-connect="true"] button').click();
      const waMr = await page
        .locator('#direct-connect-menu a[data-direct-connect-action="whatsapp"]')
        .getAttribute('href');
      const textMr = new URL(waMr!).searchParams.get('text') || '';
      expect(textMr).toContain(item.serviceMr);
      expect(textMr).toContain(item.placeMr);
      await page.keyboard.press('Escape');
    }

    // 1-hop 308 redirect for pune-city alias and 404 boundary for nonexistent locations
    const redirectRes = await request.get('/practice/civil-law/pune-city/', { maxRedirects: 0 });
    expect(redirectRes.status()).toBe(308);
    expect(redirectRes.headers().location).toMatch(/\/practice\/civil-law\/pune\/$/);

    const badRes = await page.goto('/practice/criminal-law/nonexistent-city/');
    expect(badRes?.status()).toBe(404);
  });
});
