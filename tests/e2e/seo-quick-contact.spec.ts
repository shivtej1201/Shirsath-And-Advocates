import { expect, test } from '@playwright/test';

test.describe('Practice-Location SEO, Pending Approval Gating & Quick Contact', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('Verified Dhule practice-location pages pass canonical/hreflang/JSON-LD and Quick Contact renders without unverified tel/mailto', async ({
    page,
    request,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop SEO + Quick Contact context verification');

    const legacyRes = await request.get('/en/criminal-lawyers-in-dhule/', { maxRedirects: 0 });
    expect(legacyRes.status()).toBe(308);
    expect(legacyRes.headers().location).toMatch(/\/criminal-lawyers-in-dhule\/$/);

    await page.goto('/criminal-lawyers-in-dhule/');
    await expect(page.locator('h1')).toContainText('Criminal Lawyers in Dhule');
    await expect(page.getByText('Adv. Chandan D. Shirsath').first()).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    const jsonLdText = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(jsonLdText.join(' ')).toContain('Dhule');
    expect(jsonLdText.join(' ')).not.toContain('Pune');

    const trigger = page.getByRole('button', { name: 'Quick Contact' });
    await expect(trigger).toBeVisible();
    await trigger.click();

    const modal = page.getByRole('dialog', { name: 'Contact Shirsath & Associates' });
    await expect(modal).toBeVisible();
    await expect(modal).toContainText('Dhule');
    await expect(modal).toContainText('Criminal Law');
    await expect(modal).toContainText('Adv. Chandan D. Shirsath');
    await expect(modal).toContainText('does not create an advocate-client relationship');

    // No tel: or mailto: anchors may render while verified particulars are unconfirmed
    await expect(modal.locator('a[href^="tel:"]')).toHaveCount(0);
    await expect(modal.locator('a[href^="mailto:"]')).toHaveCount(0);

    const contactFormLink = modal.getByRole('link', { name: 'Contact Form' });
    await expect(contactFormLink).toHaveAttribute('href', '/contact/');

    // Keyboard Escape closes modal and restores focus cleanly to Quick Contact pill
    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
    await expect(trigger).toBeFocused();

    // Open again and follow Contact Form link cleanly
    await trigger.click();
    await expect(modal).toBeVisible();
    await contactFormLink.click();
    await expect(page).toHaveURL(/\/contact\/$/);
    await expect(modal).toBeHidden();
  });

  test('Pending-review regional pages remain non-indexable and unapproved taluka doorway URLs return 404', async ({
    page,
    request,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop non-indexable regional approval verification');

    const sitemapXml = await (await request.get('/sitemap.xml')).text();
    const sitemapPaths = new Set(
      Array.from(sitemapXml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)).map((m) =>
        new URL(m[1].trim()).pathname
      )
    );

    for (const pendingPath of [
      '/areas-served/pune/',
      '/areas-served/nashik/',
      '/areas-served/nandurbar/',
      '/criminal-lawyers-in-pune/',
      '/criminal-lawyers-in-nashik/',
      '/criminal-lawyers-in-nandurbar/',
      '/mr/areas-served/nashik/',
      '/mr/criminal-lawyers-in-pune/',
    ]) {
      await page.goto(pendingPath);
      const robotsAttr = await page.locator('meta[name="robots"]').first().getAttribute('content');
      expect(robotsAttr, `noindex required on unapproved route ${pendingPath}`).toContain('noindex');
      expect(sitemapPaths.has(pendingPath), `Pending route excluded from sitemap: ${pendingPath}`).toBe(
        false
      );
    }

    for (const unapprovedTalukaPath of [
      '/criminal-lawyers-in-haveli/',
      '/criminal-lawyers-in-sakri/',
      '/criminal-lawyers-in-malegaon/',
      '/criminal-lawyers-in-shahada/',
      '/mr/criminal-lawyers-in-haveli/',
    ]) {
      const res = await page.goto(unapprovedTalukaPath);
      expect(res?.status(), `Unapproved taluka returns 404: ${unapprovedTalukaPath}`).toBe(404);
      expect(sitemapXml).not.toContain(unapprovedTalukaPath);
    }

    await page.goto('/criminal-lawyers-in-pune/');
    await expect(page.getByRole('button', { name: 'Quick Contact' })).toBeVisible();
    await page.getByRole('button', { name: 'Quick Contact' }).click();
    const modal = page.getByRole('dialog');
    await expect(modal).toContainText(
      'Specific branch counsel and office details for this district are awaiting confirmation.'
    );
  });

  test('Marathi practice-location page and mobile Quick Contact respect 44px targets and zero overflow at 320px/360px/390px', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'Mobile Quick Contact & responsive tests run in mobile project');

    for (const width of [320, 360, 390]) {
      await page.setViewportSize({ width, height: 740 });
      await page.goto('/mr/criminal-lawyers-in-dhule/');
      await expect(page.locator('h1')).toContainText('धुळे येथील फौजदारी विधी कार्यक्षेत्र');

      const pill = page.getByRole('button', { name: 'त्वरित संपर्क' });
      const pillBox = await pill.boundingBox();
      expect(pillBox?.height ?? 0).toBeGreaterThanOrEqual(43.5);
      expect(pillBox?.width ?? 0).toBeGreaterThanOrEqual(43.5);

      const overflowBefore = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflowBefore, `No horizontal overflow before opening Quick Contact at ${width}px`).toBe(false);

      await pill.click();
      const modal = page.getByRole('dialog');
      await expect(modal).toBeVisible();
      await expect(modal).toContainText('धुळे');
      await expect(modal).toContainText('फौजदारी कायदा');

      const contactFormLink = modal.getByRole('link', { name: 'संपर्क अर्ज' });
      const linkBox = await contactFormLink.boundingBox();
      expect(linkBox?.height ?? 0).toBeGreaterThanOrEqual(43.5);

      await page.keyboard.press('Escape');
      await expect(modal).toBeHidden();
    }
  });
});
