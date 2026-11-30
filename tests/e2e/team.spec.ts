import { expect, test } from '@playwright/test';

test.describe('US-10A & Master Task: Team Directory, Profile Routing & Dummy Removal', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('Team directory (/advocates/ and /mr/advocates/) presents all 3 advocates without placeholder slots or dummy names', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop team directory verification');

    const resEn = await page.goto('/advocates/');
    expect(resEn?.status()).toBe(200);
    await expect(page.locator('h1')).toContainText('Advocates & Regional Coverage');
    const enMain = await page.locator('main').innerText();
    expect(enMain).toContain('Adv. Chandan D. Shirsath');
    expect(enMain).toContain('B.A. LL.B. | D.T.L. | LL.M.');
    expect(enMain).toContain('Principal Advocate');
    expect(enMain).toContain('Dhule (including Sakri) and Nandurbar Districts');
    expect(enMain).toContain('subordinate courts');
    expect(enMain).not.toContain('lowers courts');
    expect(enMain).toContain('Adv. Himanshu Sonawane');
    expect(enMain).toContain('Adv. Yugandhara Gadage');
    expect(enMain).not.toMatch(/\b(John|Sunny|Shiva|Modi)\b/);
    expect(enMain).not.toMatch(/Position\s+[1-4]|Development Placeholder/i);

    for (const prof of [
      {
        href: '/advocates/chandan-d-shirsath/',
        nameEn: 'Adv. Chandan D. Shirsath',
        mrHref: '/mr/advocates/chandan-d-shirsath/',
        nameMr: 'अ‍ॅड. चंदन डी. शिरसाठ',
      },
      {
        href: '/advocates/himanshu-sonawane/',
        nameEn: 'Adv. Himanshu Sonawane',
        mrHref: '/mr/advocates/himanshu-sonawane/',
        nameMr: 'अ‍ॅड. हिमांशू सोनवणे',
      },
      {
        href: '/advocates/yugandhara-gadage/',
        nameEn: 'Adv. Yugandhara Gadage',
        mrHref: '/mr/advocates/yugandhara-gadage/',
        nameMr: 'अ‍ॅड. युगंधरा गाडगे',
      },
    ]) {
      await page.goto('/advocates/');
      const profileLink = page.locator(`main a[href="${prof.href}"]`).first();
      await expect(profileLink).toBeVisible();
      await profileLink.click();
      await expect(page).toHaveURL(new RegExp(`${prof.href.replace(/\//g, '\\/')}$`));
      await expect(page.locator('h1')).toContainText(prof.nameEn);
      await expect(page.locator('main')).toContainText('Shirsath & Associates');

      await page.getByRole('link', { name: 'मराठी', exact: true }).first().click();
      await expect(page).toHaveURL(new RegExp(`${prof.mrHref.replace(/\//g, '\\/')}$`));
      await expect(page.locator('h1')).toContainText(prof.nameMr);
    }

    await page.goto('/mr/advocates/');
    await expect(page.locator('h1')).toContainText('अधिवक्ते व प्रादेशिक कार्यक्षेत्र');
    const mrMain = await page.locator('main').innerText();
    expect(mrMain).toContain('अ‍ॅड. चंदन डी. शिरसाठ');
    expect(mrMain).toContain('अ‍ॅड. हिमांशू सोनवणे');
    expect(mrMain).toContain('अ‍ॅड. युगंधरा गाडगे');
    expect(mrMain).not.toMatch(/(?:^|[^\u0900-\u097F])(?:जॉन|सनी|शिवा|मोदी)(?=$|[^\u0900-\u097F])|विकास प्लेसहोल्डर|पद\s+[१-४]/);
  });

  test('Removed dummy advocate profile paths (/advocates/john..modi/ EN & MR) strictly return 404 and stay out of sitemap', async ({
    page,
    request,
    isMobile,
  }) => {
    test.skip(isMobile, 'Dummy advocate route removal verification');

    const sitemapXml = await (await request.get('/sitemap.xml')).text();

    for (const dummySlug of ['john', 'sunny', 'shiva', 'modi']) {
      for (const path of [`/advocates/${dummySlug}/`, `/mr/advocates/${dummySlug}/`]) {
        const res = await page.goto(path);
        expect(res?.status(), `Expected 404 for removed dummy route ${path}`).toBe(404);
        const robots = await page.locator('meta[name="robots"]').first().getAttribute('content');
        expect(robots).toContain('noindex');
        expect(sitemapXml).not.toContain(path);
      }
    }
  });

  test('Legacy /advocate/ and /advocates/chandan-shirsath/ paths redirect 1-hop 308 to /advocates/chandan-d-shirsath/ and invalid profile slugs return 404', async ({
    request,
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Redirect & 404 verification runs once on desktop project');

    for (const check of [
      { from: '/advocate/', target: /\/advocates\/chandan-d-shirsath\/$/ },
      { from: '/mr/advocate/', target: /\/mr\/advocates\/chandan-d-shirsath\/$/ },
      { from: '/en/advocate/', target: /\/advocates\/chandan-d-shirsath\/$/ },
      { from: '/advocates/chandan-shirsath/', target: /\/advocates\/chandan-d-shirsath\/$/ },
      { from: '/mr/advocates/chandan-shirsath/', target: /\/mr\/advocates\/chandan-d-shirsath\/$/ },
    ]) {
      const res = await request.get(check.from, { maxRedirects: 0 });
      expect(res.status(), `1-hop 308 for ${check.from}`).toBe(308);
      expect(res.headers().location).toMatch(check.target);
    }

    for (const invalidProfile of [
      '/advocates/associate-99/',
      '/advocates/nonexistent/',
      '/mr/advocates/nonexistent/',
    ]) {
      const res = await page.goto(invalidProfile);
      expect(res?.status()).toBe(404);
      const robots = await page.locator('meta[name="robots"]').first().getAttribute('content');
      expect(robots).toContain('noindex');
    }
  });

  test('Team and all 3 advocate profile pages fit cleanly at 320px and 1280px without horizontal overflow', async ({
    page,
  }) => {
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      for (const route of [
        '/advocates/',
        '/mr/advocates/',
        '/advocates/chandan-d-shirsath/',
        '/mr/advocates/chandan-d-shirsath/',
        '/advocates/himanshu-sonawane/',
        '/advocates/yugandhara-gadage/',
      ]) {
        const res = await page.goto(route);
        expect(res?.status()).toBe(200);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        expect(overflow, `No overflow on ${route} at ${width}px`).toBe(false);
      }
    }

    await page.goto('/advocates/chandan-d-shirsath/');
    const chandanText = await page.locator('main').innerText();
    expect(chandanText).toContain('Adv. Chandan D. Shirsath');
    expect(chandanText).toContain('B.A. LL.B. | D.T.L. | LL.M.');
    expect(chandanText).toContain('Principal Advocate at Shirsath & Associates');
    expect(chandanText).toContain('civil and criminal law');
    expect(chandanText).toContain('Dhule (including Sakri) and Nandurbar Districts');
    expect(chandanText).toContain('Khandesh');
    expect(chandanText).not.toContain('lowers courts');
    const ldRaw = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
    expect(ldRaw).not.toMatch(/hasCredential/i);
  });
});
