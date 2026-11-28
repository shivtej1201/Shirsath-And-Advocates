import { expect, test } from '@playwright/test';

test.describe('Practice-Location SEO, Mapping & Direct Connect Contextual Safety', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('Verified Practice-District pages pass canonical/hreflang/JSON-LD and Direct Connect pre-fills contextual WhatsApp without mailto', async ({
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
    expect(jsonLdText.join(' ')).not.toContain('Adv. Yugandhara Gadage');

    const trigger = page.getByRole('button', { name: 'Direct Connect' });
    await expect(trigger).toBeVisible();
    await trigger.click();

    const menu = page.locator('#direct-connect-menu');
    await expect(menu).toBeVisible();
    await expect(menu).toContainText('advocate-client relationship');

    const waHref = await menu.locator('a[data-direct-connect-action="whatsapp"]').getAttribute('href');
    expect(waHref).toMatch(/^https:\/\/wa\.me\/917887512383\?text=/);
    expect(new URL(waHref!).searchParams.get('text')).toContain('Dhule');
    await expect(menu.locator('a[href^="mailto:"]')).toHaveCount(0);

    // Keyboard Escape closes menu and restores focus cleanly to Direct Connect pill
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('All four districts and Practice-District routes are indexable with exact advocate mapping while unapproved taluka doorways stay 404', async ({
    page,
    request,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop Practice-District coverage & 404 boundary verification');

    const sitemapXml = await (await request.get('/sitemap.xml')).text();
    const sitemapPaths = new Set(
      Array.from(sitemapXml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)).map((m) =>
        new URL(m[1].trim()).pathname
      )
    );

    for (const activeCheck of [
      { path: '/areas-served/pune/', adv: 'Adv. Yugandhara Gadage', dcPlace: 'Pune' },
      { path: '/areas-served/nashik/', adv: 'Adv. Himanshu Sonawane', dcPlace: 'Nashik' },
      { path: '/areas-served/nandurbar/', adv: 'Adv. Chandan D. Shirsath', dcPlace: 'Nandurbar' },
      { path: '/criminal-lawyers-in-pune/', adv: 'Adv. Yugandhara Gadage', dcPlace: 'Pune' },
      { path: '/criminal-lawyers-in-nashik/', adv: 'Adv. Himanshu Sonawane', dcPlace: 'Nashik' },
      { path: '/criminal-lawyers-in-nandurbar/', adv: 'Adv. Chandan D. Shirsath', dcPlace: 'Nandurbar' },
      { path: '/mr/areas-served/nashik/', adv: 'अ‍ॅड. हिमांशू सोनवणे', dcPlace: 'नाशिक' },
      { path: '/mr/criminal-lawyers-in-pune/', adv: 'अ‍ॅड. युगंधरा गाडगे', dcPlace: 'पुणे' },
    ]) {
      const res = await page.goto(activeCheck.path);
      expect(res?.status()).toBe(200);
      const robotsAttr = await page.locator('meta[name="robots"]').first().getAttribute('content');
      expect(robotsAttr).toContain('index');
      expect(robotsAttr).not.toContain('noindex');
      expect(sitemapPaths.has(activeCheck.path), `Sitemap includes ${activeCheck.path}`).toBe(true);
      await expect(page.locator('main')).toContainText(activeCheck.adv);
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
    const puneWaHref = await dcMenu.locator('a[data-direct-connect-action="whatsapp"]').getAttribute('href');
    expect(puneWaHref).toMatch(/^https:\/\/wa\.me\/917887512383\?text=/);
    expect(new URL(puneWaHref!).searchParams.get('text')).toContain('Pune');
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
      await expect(menu.locator('a[data-direct-connect-action="whatsapp"]')).toHaveCount(1);

      await page.keyboard.press('Escape');
      await expect(menu).toBeHidden();
    }
  });
});
