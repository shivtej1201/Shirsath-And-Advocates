import { expect, test } from '@playwright/test';

test.describe('US-06 Compliance, Professional Identity & Content QA', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('Public EN & MR pages maintain factual identity, zero promotional claims, and zero unverified tel/mailto links', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Run compliance content check once on desktop project');

    for (const check of [
      { path: '/', lang: 'en-IN', firm: 'Shirsath & Advocates', adv: 'Adv. Chandan D. Shirsath' },
      { path: '/advocate/', lang: 'en-IN', firm: 'Shirsath & Advocates', adv: 'Adv. Chandan D. Shirsath' },
      { path: '/office/', lang: 'en-IN', firm: 'Shirsath & Advocates', adv: 'Adv. Chandan D. Shirsath' },
      { path: '/contact/', lang: 'en-IN', firm: 'Shirsath & Advocates', adv: 'Adv. Chandan D. Shirsath' },
      { path: '/declaration/', lang: 'en-IN', firm: 'Shirsath & Advocates', adv: 'Adv. Chandan D. Shirsath' },
      { path: '/criminal-lawyers-in-dhule/', lang: 'en-IN', firm: 'Shirsath & Advocates', adv: 'Adv. Chandan D. Shirsath' },
      { path: '/mr/', lang: 'mr-IN', firm: 'शिरसाठ अँड अ‍ॅडव्होकेट्स', adv: 'अ‍ॅड. चंदन डी. शिरसाठ' },
      { path: '/mr/advocate/', lang: 'mr-IN', firm: 'शिरसाठ अँड अ‍ॅडव्होकेट्स', adv: 'अ‍ॅड. चंदन डी. शिरसाठ' },
      { path: '/mr/criminal-lawyers-in-dhule/', lang: 'mr-IN', firm: 'शिरसाठ अँड अ‍ॅडव्होकेट्स', adv: 'अ‍ॅड. चंदन डी. शिरसाठ' },
    ]) {
      const res = await page.goto(check.path);
      expect(res?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', check.lang);

      const footer = page.locator('footer');
      await expect(footer).toContainText(check.firm);
      await expect(footer).toContainText(check.adv);

      await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
      await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);

      const ldRaw = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
      expect(ldRaw).not.toMatch(/AggregateRating|"Review"|"@type":\s*"Award"|"telephone"|"email"/i);

      const visibleText = await page.locator('body').innerText();
      expect(visibleText).not.toMatch(/\b(best lawyer|top lawyer|no\.?\s*1 advocate|free consultation|hire now|100% success|client testimonial|5-star)\b/i);
    }
  });

  test('Advocate & Office pending particulars clearly disclose verification status without fabricated credentials', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop credential & office verification check');

    await page.goto('/advocate/');
    const advocateMain = await page.locator('main').innerText();
    expect(advocateMain).toMatch(/pending final chamber verification/i);
    expect(advocateMain).toMatch(/Compliance Note:/i);

    await page.goto('/office/');
    const officeMain = await page.locator('main').innerText();
    expect(officeMain).toMatch(/marked for verification/i);
    expect(officeMain).toMatch(/Placeholder Notice:/i);
    expect(officeMain).toMatch(/to be updated/i);
  });

  test('Contact form disclosures and Quick Contact contextual isolation comply on mobile & desktop', async ({
    page,
  }) => {
    await page.goto('/contact/');
    const contactMain = await page.locator('main').innerText();
    expect(contactMain).toContain('does not create an advocate-client relationship');
    expect(contactMain).toContain('Do not include confidential legal information');

    await page.goto('/mr/contact/');
    const mrContactMain = await page.locator('main').innerText();
    expect(mrContactMain).toContain('वकील-पक्षकार संबंध प्रस्थापित होत नाही');

    await page.goto('/areas-served/pune/');
    const puneRobots = await page.locator('meta[name="robots"]').first().getAttribute('content');
    expect(puneRobots).toContain('noindex');
    const puneLd = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
    expect(puneLd).not.toContain('LegalService');
  });
});
