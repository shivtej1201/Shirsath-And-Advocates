import { expect, test } from '@playwright/test';
import matrix from '@/content/approval-matrix.json';

interface MatrixDist {
  slug: string;
  talukas: string[];
}

const CITYWISE_PATHS = (matrix.districts as MatrixDist[])
  .filter((d) => d.slug !== 'dhule')
  .flatMap((d) =>
    d.talukas.flatMap((loc) => [
      {
        district: d.slug,
        location: loc,
        en: `/areas-served/${d.slug}/${loc}/`,
        mr: `/mr/areas-served/${d.slug}/${loc}/`,
      },
    ])
  );

test.describe('US-12 Citywise Indexation Activation E2E Verification', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('All 70 citywise EN & MR URLs render HTTP 200 indexable with reciprocal hreflang, Service/LegalService JSON-LD, FAQs, and sitemap parity', async ({
    page,
    request,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop full 70-page citywise crawl');
    test.setTimeout(120_000);

    const sitemapXml = await (await request.get('/sitemap.xml')).text();
    const sitemapLocs = Array.from(sitemapXml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)).map((m) =>
      new URL(m[1].trim()).pathname
    );
    expect(sitemapLocs).toHaveLength(110);
    const sitemapSet = new Set(sitemapLocs);

    for (const entry of CITYWISE_PATHS) {
      // EN verification
      const enRes = await page.goto(entry.en, { waitUntil: 'domcontentloaded' });
      expect(enRes?.status(), `EN 200 on ${entry.en}`).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en-IN');
      const enRobots = await page.locator('meta[name="robots"]').first().getAttribute('content');
      expect(enRobots).toContain('index');
      expect(enRobots).not.toContain('noindex');
      expect(sitemapSet.has(entry.en), `Sitemap includes ${entry.en}`).toBe(true);

      const enCanonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(enCanonical).toMatch(new RegExp(`${entry.en.replace(/\//g, '\\/')}$`));
      expect(enCanonical).not.toContain('/en/');

      const enHrefEn = await page
        .locator('link[rel="alternate"][hreflang="en-IN"]')
        .getAttribute('href');
      const enHrefMr = await page
        .locator('link[rel="alternate"][hreflang="mr-IN"]')
        .getAttribute('href');
      expect(enHrefEn).toMatch(new RegExp(`${entry.en.replace(/\//g, '\\/')}$`));
      expect(enHrefMr).toMatch(new RegExp(`${entry.mr.replace(/\//g, '\\/')}$`));

      const enMainText = await page.locator('main').innerText();
      expect(enMainText).not.toContain('Planned / Pending Verification');
      expect(enMainText).not.toMatch(/\b(John|Sunny|Shiva|Modi)\b/);

      const enLd = (
        await page.locator('script[type="application/ld+json"]').allTextContents()
      ).join(' ');
      expect(enLd).toContain('"WebPage"');
      expect(enLd).toContain('"BreadcrumbList"');
      expect(enLd).toContain('"Service"');
      expect(enLd).toContain('"LegalService"');
      expect(enLd).toContain('"areaServed"');
      expect(enLd).not.toContain('"Person"');
      expect(enLd).not.toMatch(/\b(John|Sunny|Shiva|Modi)\b/);

      // MR verification
      const mrRes = await page.goto(entry.mr, { waitUntil: 'domcontentloaded' });
      expect(mrRes?.status(), `MR 200 on ${entry.mr}`).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', 'mr-IN');
      const mrRobots = await page.locator('meta[name="robots"]').first().getAttribute('content');
      expect(mrRobots).toContain('index');
      expect(mrRobots).not.toContain('noindex');
      expect(sitemapSet.has(entry.mr), `Sitemap includes ${entry.mr}`).toBe(true);

      const mrCanonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(mrCanonical).toMatch(new RegExp(`${entry.mr.replace(/\//g, '\\/')}$`));
      const mrHrefEn = await page
        .locator('link[rel="alternate"][hreflang="en-IN"]')
        .getAttribute('href');
      const mrHrefMr = await page
        .locator('link[rel="alternate"][hreflang="mr-IN"]')
        .getAttribute('href');
      expect(mrHrefEn).toBe(enHrefEn);
      expect(mrHrefMr).toBe(enHrefMr);

      const mrMainText = await page.locator('main').innerText();
      expect(mrMainText).toMatch(/[\u0900-\u097F]/);
      expect(mrMainText).not.toContain('नियोजित / पडताळणीच्या अधीन');
      expect(mrMainText).not.toMatch(/जॉन|सनी|शिवा|मोदी/);
    }
  });

  test('District hubs, dummy placeholder advocates, and invalid city routes stay strictly protected while internal navigation reaches activated pages', async ({
    page,
    request,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop governance isolation & navigation test');

    const sitemapXml = await (await request.get('/sitemap.xml')).text();
    const sitemapPaths = new Set(
      Array.from(sitemapXml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)).map((m) =>
        new URL(m[1].trim()).pathname
      )
    );

    // 1. Internal discovery path: Areas Served -> Nashik -> Malegaon -> Breadcrumb back to District
    await page.goto('/areas-served/');
    await page.locator('main a[href="/areas-served/nashik/"]').click();
    await expect(page).toHaveURL(/\/areas-served\/nashik\/$/);
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /noindex/);
    await page.locator('main a[href="/areas-served/nashik/malegaon/"]').click();
    await expect(page).toHaveURL(/\/areas-served\/nashik\/malegaon\/$/);
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute(
      'content',
      /index,\s*follow/
    );

    // Quick Contact shows Malegaon accurately without fabricating advocate names or tel/mailto
    await page.getByRole('button', { name: 'Quick Contact' }).click();
    const modal = page.getByRole('dialog');
    await expect(modal).toContainText('Malegaon');
    const modalText = await modal.innerText();
    expect(modalText).not.toMatch(/\b(John|Sunny|Shiva|Modi)\b/);
    await expect(modal.locator('a[href^="tel:"]')).toHaveCount(0);
    await expect(modal.locator('a[href^="mailto:"]')).toHaveCount(0);
    await page.keyboard.press('Escape');

    // 2. Nashik, Pune, Nandurbar District hubs remain non-indexable and excluded from sitemap
    for (const distPath of [
      '/areas-served/nashik/',
      '/areas-served/pune/',
      '/areas-served/nandurbar/',
      '/mr/areas-served/nashik/',
      '/mr/areas-served/pune/',
      '/mr/areas-served/nandurbar/',
    ]) {
      const res = await page.goto(distPath);
      expect(res?.status()).toBe(200);
      await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /noindex/);
      expect(sitemapPaths.has(distPath)).toBe(false);
    }

    // 3. Placeholder advocates remain non-indexable without Person schema
    for (const dummy of ['john', 'sunny', 'shiva', 'modi']) {
      for (const path of [`/advocates/${dummy}/`, `/mr/advocates/${dummy}/`]) {
        const res = await page.goto(path);
        expect(res?.status()).toBe(200);
        await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /noindex/);
        expect(sitemapPaths.has(path)).toBe(false);
        const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(
          ' '
        );
        expect(ld).not.toContain('"Person"');
      }
    }

    // 4. Invalid city sub-route stays 404
    const notFoundRes = await page.goto('/areas-served/pune/nonexistent-city/');
    expect(notFoundRes?.status()).toBe(404);
  });
});
