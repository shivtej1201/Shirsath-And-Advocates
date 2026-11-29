import { expect, test } from '@playwright/test';
import matrix from '@/content/approval-matrix.json';

interface MatrixDist {
  slug: string;
  talukas: string[];
}

const CITYWISE_PATHS = (matrix.districts as MatrixDist[]).flatMap((d) =>
  d.talukas.map((loc) => ({
    district: d.slug,
    location: loc,
    en: `/areas-served/${d.slug}/${loc}/`,
    mr: `/mr/areas-served/${d.slug}/${loc}/`,
  }))
);

const DISTRICT_ADVOCATE_MAP: Record<
  string,
  { en: string; mr: string; slug: string }
> = {
  dhule: {
    en: 'Adv. Chandan D. Shirsath',
    mr: 'अ‍ॅड. चंदन डी. शिरसाठ',
    slug: 'chandan-d-shirsath',
  },
  nandurbar: {
    en: 'Adv. Chandan D. Shirsath',
    mr: 'अ‍ॅड. चंदन डी. शिरसाठ',
    slug: 'chandan-d-shirsath',
  },
  nashik: {
    en: 'Adv. Himanshu Sonawane',
    mr: 'अ‍ॅड. हिमांशू सोनवणे',
    slug: 'himanshu-sonawane',
  },
  pune: {
    en: 'Adv. Yugandhara Gadage',
    mr: 'अ‍ॅड. युगंधरा गाडगे',
    slug: 'yugandhara-gadage',
  },
};

test.describe('Master Task & US-12 Full Indexation & Advocate Mapping Verification', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('All 78 citywise EN & MR URLs (39 locations x 2) render HTTP 200 indexable with reciprocal hreflang, LegalService JSON-LD, right advocate mapping, and sitemap parity', async ({
    page,
    request,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop full 78-page citywise crawl');
    test.setTimeout(150_000);

    const sitemapXml = await (await request.get('/sitemap.xml')).text();
    const sitemapLocs = Array.from(sitemapXml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)).map((m) =>
      new URL(m[1].trim()).pathname
    );
    expect(sitemapLocs).toHaveLength(694);
    const sitemapSet = new Set(sitemapLocs);

    for (const entry of CITYWISE_PATHS) {
      const adv = DISTRICT_ADVOCATE_MAP[entry.district];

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
      expect(enMainText).toContain(adv.en);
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
      expect(enLd).toContain(adv.en);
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
      expect(mrMainText).toContain(adv.mr);
      expect(mrMainText).not.toContain('नियोजित / पडताळणीच्या अधीन');
      expect(mrMainText).not.toMatch(/(?:^|[^\u0900-\u097F])(?:जॉन|सनी|शिवा|मोदी)(?=$|[^\u0900-\u097F])/);
    }
  });

  test('All four district hubs are indexable with advocate discovery, Direct Connect WhatsApp works contextually, and removed dummy routes return 404', async ({
    page,
    request,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop discovery, WhatsApp Direct Connect, and 404 boundary test');

    const sitemapXml = await (await request.get('/sitemap.xml')).text();
    const sitemapPaths = new Set(
      Array.from(sitemapXml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)).map((m) =>
        new URL(m[1].trim()).pathname
      )
    );

    // 1. Internal discovery path: Areas Served -> Nashik -> Malegaon
    await page.goto('/areas-served/');
    await page.locator('main a[href="/areas-served/nashik/"]').click();
    await expect(page).toHaveURL(/\/areas-served\/nashik\/$/);
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /index,\s*follow/);
    await page.locator('main a[href="/areas-served/nashik/malegaon/"]').click();
    await expect(page).toHaveURL(/\/areas-served\/nashik\/malegaon\/$/);
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute(
      'content',
      /index,\s*follow/
    );

    // Direct Connect opens cleanly with contextual Malegaon WhatsApp link and zero unverified Email links
    await page.getByRole('button', { name: 'Direct Connect' }).click();
    const dcMenu = page.locator('#direct-connect-menu');
    await expect(dcMenu).toBeVisible();
    const dcText = await dcMenu.innerText();
    expect(dcText).not.toMatch(/\b(John|Sunny|Shiva|Modi)\b/);
    const waHref = await dcMenu.locator('a[data-direct-connect-action="whatsapp"]').getAttribute('href');
    expect(waHref).toMatch(/^https:\/\/wa\.me\/917887512383\?text=/);
    expect(new URL(waHref!).searchParams.get('text')).toContain('Malegaon');
    await expect(dcMenu.locator('a[href^="mailto:"]')).toHaveCount(0);
    await page.keyboard.press('Escape');

    // 2. All 4 District hubs are 200 indexable and in sitemap
    for (const distPath of [
      '/areas-served/dhule/',
      '/areas-served/nashik/',
      '/areas-served/pune/',
      '/areas-served/nandurbar/',
      '/mr/areas-served/dhule/',
      '/mr/areas-served/nashik/',
      '/mr/areas-served/pune/',
      '/mr/areas-served/nandurbar/',
    ]) {
      const res = await page.goto(distPath);
      expect(res?.status()).toBe(200);
      await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /index,\s*follow/);
      expect(sitemapPaths.has(distPath)).toBe(true);
    }

    // 3. Removed dummy advocate routes strictly return 404 and stay excluded from sitemap
    for (const dummy of ['john', 'sunny', 'shiva', 'modi']) {
      for (const path of [`/advocates/${dummy}/`, `/mr/advocates/${dummy}/`]) {
        const res = await page.goto(path);
        expect(res?.status()).toBe(404);
        await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /noindex/);
        expect(sitemapPaths.has(path)).toBe(false);
      }
    }

    // 4. Invalid city sub-route stays 404
    const notFoundRes = await page.goto('/areas-served/pune/nonexistent-city/');
    expect(notFoundRes?.status()).toBe(404);
  });
});
