import { expect, test } from '@playwright/test';

test.describe('US-06 Compliance, Professional Identity & Content QA', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('Public EN & MR pages maintain factual identity, zero promotional claims, owner contact compliance, and zero unverified mailto links', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Run compliance content check once on desktop project');

    for (const check of [
      { path: '/', lang: 'en-IN', firm: 'Shirsath & Associates', adv: 'Adv. Chandan D. Shirsath' },
      { path: '/advocates', lang: 'en-IN', firm: 'Shirsath & Associates', adv: 'Adv. Himanshu Sonawane' },
      { path: '/advocates/chandan-d-shirsath', lang: 'en-IN', firm: 'Shirsath & Associates', adv: 'Adv. Chandan D. Shirsath' },
      { path: '/advocates/himanshu-sonawane', lang: 'en-IN', firm: 'Shirsath & Associates', adv: 'Adv. Himanshu Sonawane' },
      { path: '/advocates/yugandhara-gadage', lang: 'en-IN', firm: 'Shirsath & Associates', adv: 'Adv. Yugandhara Gadage' },
      { path: '/office', lang: 'en-IN', firm: 'Shirsath & Associates' },
      { path: '/contact', lang: 'en-IN', firm: 'Shirsath & Associates' },
      { path: '/declaration', lang: 'en-IN', firm: 'Shirsath & Associates' },
      { path: '/criminal-lawyers-in-dhule', lang: 'en-IN', firm: 'Shirsath & Associates', adv: 'Adv. Chandan D. Shirsath' },
      { path: '/criminal-lawyers-in-pune', lang: 'en-IN', firm: 'Shirsath & Associates', adv: 'Adv. Yugandhara Gadage' },
      { path: '/mr', lang: 'mr-IN', firm: 'शिरसाठ अँड असोसिएट्स', adv: 'अ‍ॅड. चंदन डी. शिरसाठ' },
      { path: '/mr/advocates', lang: 'mr-IN', firm: 'शिरसाठ अँड असोसिएट्स', adv: 'अ‍ॅड. युगंधरा गाडगे' },
      { path: '/mr/advocates/chandan-d-shirsath', lang: 'mr-IN', firm: 'शिरसाठ अँड असोसिएट्स', adv: 'अ‍ॅड. चंदन डी. शिरसाठ' },
      { path: '/mr/criminal-lawyers-in-dhule', lang: 'mr-IN', firm: 'शिरसाठ अँड असोसिएट्स', adv: 'अ‍ॅड. चंदन डी. शिरसाठ' },
    ]) {
      const res = await page.goto(check.path);
      expect(res?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', check.lang);

      const footer = page.locator('footer');
      await expect(footer).toContainText(check.firm);
      if (check.adv) {
        await expect(page.locator('body')).toContainText(check.adv);
      }

      const telHrefs = await page
        .locator('a[href^="tel:"]')
        .evaluateAll((els) => els.map((e) => e.getAttribute('href')));
      for (const href of telHrefs) {
        expect(href).toBe('tel:+917887512383');
      }
      await expect(page.locator('header a[href^="mailto:"]')).toHaveCount(0);
      const mailtoHrefs = await page
        .locator('a[href^="mailto:"]')
        .evaluateAll((els) => els.map((e) => e.getAttribute('href')));
      expect(mailtoHrefs.length).toBeGreaterThanOrEqual(1);
      for (const href of mailtoHrefs) {
        expect(href).toBe('mailto:shirsathassociates@gmail.com');
      }

      const ldRaw = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
      expect(ldRaw).not.toMatch(/AggregateRating|"Review"|"@type":\s*"Award"|"hasCredential"/i);
      expect(ldRaw).not.toMatch(/sonawaneshivtej/i);
      const ldEmails = Array.from(ldRaw.matchAll(/"email"\s*:\s*"([^"]*)"/gi)).map((m) => m[1]);
      for (const emailVal of ldEmails) {
        expect(emailVal).toBe('shirsathassociates@gmail.com');
      }

      const visibleText = await page.locator('body').innerText();
      expect(visibleText).not.toMatch(
        /\b(best lawyer|top lawyer|no\.?\s*1 advocate|free consultation|hire now|100% success|client testimonial|5-star|office available 24\/7)\b/i
      );
      expect(visibleText).not.toMatch(/\b(John|Sunny|Shiva|Modi)\b/);
    }
  });

  test('Advocate & Office particulars accurately reflect verified owner data without fabricated credentials or email', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop credential & office verification check');

    await page.goto('/advocates/chandan-d-shirsath');
    const advocateMain = await page.locator('main').innerText();
    expect(advocateMain).toMatch(/Disclosure Note:/i);
    expect(advocateMain).toContain('Bar Council enrolment numbers and undisclosed particulars are intentionally omitted');
    expect(advocateMain).toContain('B.A. LL.B. | D.T.L. | LL.M.');
    expect(advocateMain).toContain('Principal Advocate');
    expect(advocateMain).toContain('Dhule (including Sakri) and Nandurbar Districts');
    expect(advocateMain).toContain('subordinate courts');
    expect(advocateMain).not.toContain('lowers courts');
    expect(advocateMain).toContain('Khandesh');
    expect(advocateMain).toContain('Pimpalner, Tal. Sakri, Dist. Dhule 424306');
    expect(advocateMain).toContain('7887512383');

    await page.goto('/office');
    const officeMain = await page.locator('main').innerText();
    expect(officeMain).toContain('Pimpalner, Tal. Sakri, Dist. Dhule 424306');
    expect(officeMain).toContain('+91 7887512383');
    expect(officeMain).toContain('shirsathassociates@gmail.com');
    await expect(page.locator('a[href="mailto:shirsathassociates@gmail.com"]').first()).toBeVisible();
    expect(officeMain).toContain('English, Hindi and Marathi');
    expect(officeMain).toMatch(/Office Hours/i);
    expect(officeMain).toMatch(/08:00 AM\s*[–-]\s*7:00 PM/i);
    expect(officeMain).not.toMatch(/Office available 24\/7/i);

    await page.goto('/mr/office');
    await expect(page.locator('main')).toContainText('shirsathassociates@gmail.com');
    await expect(page.locator('a[href="mailto:shirsathassociates@gmail.com"]').first()).toBeVisible();
  });

  test('Contact form disclosures, Pune regional attribution, and Header Phone/WhatsApp prefill comply on mobile & desktop', async ({
    page,
  }) => {
    await page.goto('/contact');
    const contactMain = await page.locator('main').innerText();
    expect(contactMain).toContain('does not create an advocate-client relationship');
    expect(contactMain).toMatch(/do not include confidential or highly sensitive information/i);
    expect(contactMain).toContain('+91 7887512383');
    expect(contactMain).toContain('shirsathassociates@gmail.com');
    expect(contactMain).toContain('English, Hindi and Marathi');

    await page.goto('/mr/contact');
    const mrContactMain = await page.locator('main').innerText();
    expect(mrContactMain).toContain('वकील-पक्षकार संबंध प्रस्थापित होत नाही');
    expect(mrContactMain).toContain('shirsathassociates@gmail.com');

    await page.goto('/areas');
    expect(await page.locator('main').innerText()).not.toContain('coordinated with the Pimpalner office');

    await page.goto('/areas-served/pune');
    expect(await page.locator('main').innerText()).not.toContain('coordinated with the Pimpalner office');
    const puneRobots = await page.locator('meta[name="robots"]').first().getAttribute('content');
    expect(puneRobots).toContain('index');
    expect(puneRobots).not.toContain('noindex');
    const puneLd = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
    expect(puneLd).toContain('LegalService');
    expect(puneLd).toContain('Adv. Yugandhara Gadage');
  });

  test('Home & About reflect Maharashtra tagline, High Court Aurangabad, zero counts, logo visibility, and no Pimpalner in Home About', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/');
    await expect(page.locator('header img[src*="shirsath-associates-logo"]')).toBeVisible();
    await expect(page.locator('footer img[src*="shirsath-associates-logo"]')).toBeVisible();
    if (isMobile) {
      await page.locator('header button[aria-controls="mobile-navigation-drawer"]').click();
      await expect(page.locator('#mobile-navigation-drawer img[src*="shirsath-associates-logo"]')).toBeVisible();
      await page.keyboard.press('Escape');
    }
    await expect(page.locator('body')).toContainText('Serving Legal Needs Across Maharashtra.');
    await expect(page.locator('body')).toContainText('High Court, Aurangabad (Chhatrapati Sambhajinagar)');

    const heroSection = page.locator('main section').first();
    const introSection = page.locator('main section').nth(1);
    expect(await heroSection.innerText()).not.toMatch(/Pimpalner/i);
    expect(await introSection.innerText()).not.toMatch(/Pimpalner/i);
    expect(await introSection.innerText()).toContain(
      'Our team is engaged in a range of legal matters encompassing Civil and Criminal Law'
    );

    await page.goto('/about');
    const aboutMain = await page.locator('main').innerText();
    expect(aboutMain).toContain(
      'Shirsath & Associates is a legal practice based in Maharashtra, comprising a professional legal team engaged in civil and criminal matters'
    );
    expect(aboutMain).not.toMatch(/4 Districts|Four-District|4–5 Advocate/i);
  });
});
