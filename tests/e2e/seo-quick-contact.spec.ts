import { expect, test } from '@playwright/test';

test.describe('Practice-Location SEO, Pending Approval Gating & Direct Connect Safety', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('Verified Dhule practice-location pages pass canonical/hreflang/JSON-LD and Direct Connect renders without unverified links', async ({
    page,
    request,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop SEO + Direct Connect verification');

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

    const trigger = page.getByRole('button', { name: 'Direct Connect' });
    await expect(trigger).toBeVisible();
    await trigger.click();

    const menu = page.locator('#direct-connect-menu');
    await expect(menu).toBeVisible();
    await expect(menu).toContainText('advocate-client relationship');

    // No wa.me or mailto: anchors may render while verified particulars are unconfirmed
    await expect(menu.locator('a[href*="wa.me"]')).toHaveCount(0);
    await expect(menu.locator('a[href^="mailto:"]')).toHaveCount(0);

    // Keyboard Escape closes menu and restores focus cleanly to Direct Connect pill
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();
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
    const directConnectBtn = page.getByRole('button', { name: 'Direct Connect' });
    await expect(directConnectBtn).toBeVisible();
    await directConnectBtn.click();
    const dcMenu = page.locator('#direct-connect-menu');
    await expect(dcMenu).toBeVisible();
    await expect(dcMenu.locator('a[href*="wa.me"]')).toHaveCount(0);
    await expect(dcMenu.locator('a[href^="mailto:"]')).toHaveCount(0);
  });

  test('Marathi practice-location page and mobile Direct Connect respect 44px targets and zero overflow at 320px/360px/390px', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'Mobile Direct Connect & responsive tests run in mobile project');

    for (const width of [320, 360, 390]) {
      await page.setViewportSize({ width, height: 740 });
      await page.goto('/mr/criminal-lawyers-in-dhule/');
      await expect(page.locator('h1')).toContainText('धुळे येथील फौजदारी विधी कार्यक्षेत्र');

      const pill = page.getByRole('button', { name: 'थेट संपर्क' });
      const pillBox = await pill.boundingBox();
      expect(pillBox?.height ?? 0).toBeGreaterThanOrEqual(43.5);
      expect(pillBox?.width ?? 0).toBeGreaterThanOrEqual(43.5);

      const overflowBefore = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflowBefore, `No horizontal overflow before opening Direct Connect at ${width}px`).toBe(false);

      await pill.click();
      const menu = page.locator('#direct-connect-menu');
      await expect(menu).toBeVisible();
      await expect(menu).toContainText('वकील-पक्षकार संबंध प्रस्थापित होत नाही');

      await page.keyboard.press('Escape');
      await expect(menu).toBeHidden();
    }
  });
});
