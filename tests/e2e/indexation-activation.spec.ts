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
    en: `/areas-served/${d.slug}/${loc}`,
    mr: `/mr/areas-served/${d.slug}/${loc}`,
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
    expect(sitemapLocs).toHaveLength(742);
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

    // 1. Internal discovery path: Areas -> Nashik -> Malegaon
    await page.goto('/areas');
    await page.locator('main a[href="/areas-served/nashik"]').click();
    await expect(page).toHaveURL(/\/areas-served\/nashik$/);
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /index,\s*follow/);
    await page.locator('main a[href="/areas-served/nashik/malegaon"]').click();
    await expect(page).toHaveURL(/\/areas-served\/nashik\/malegaon$/);
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute(
      'content',
      /index,\s*follow/
    );

    // Floating WhatsApp provides contextual Malegaon link while header remains free of Direct Connect / contact controls
    await expect(page.locator('[data-direct-connect]')).toHaveCount(0);
    await expect(page.locator('header [data-header-contact]')).toHaveCount(0);
    await expect(page.locator('header a[href^="tel:"]')).toHaveCount(0);
    const waHref = await page.locator('a[data-floating-whatsapp="true"]').getAttribute('href');
    expect(waHref).toMatch(/^https:\/\/wa\.me\/917887512383\?text=/);
    expect(new URL(waHref!).searchParams.get('text')).toContain('Malegaon');
    await expect(page.locator('header a[href^="mailto:"]')).toHaveCount(0);

    // 2. All 4 District hubs are 200 indexable and in sitemap
    for (const distPath of [
      '/areas-served/dhule',
      '/areas-served/nashik',
      '/areas-served/pune',
      '/areas-served/nandurbar',
      '/mr/areas-served/dhule',
      '/mr/areas-served/nashik',
      '/mr/areas-served/pune',
      '/mr/areas-served/nandurbar',
    ]) {
      const res = await page.goto(distPath);
      expect(res?.status()).toBe(200);
      await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /index,\s*follow/);
      expect(sitemapPaths.has(distPath)).toBe(true);
    }

    // 3. Removed dummy advocate routes strictly return 404 and stay excluded from sitemap
    for (const dummy of ['john', 'sunny', 'shiva', 'modi']) {
      for (const path of [`/advocates/${dummy}`, `/mr/advocates/${dummy}`]) {
        const res = await page.goto(path);
        expect(res?.status()).toBe(404);
        await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /noindex/);
        expect(sitemapPaths.has(path)).toBe(false);
      }
    }

    // 4. Invalid city sub-route stays 404
    const notFoundRes = await page.goto('/areas-served/pune/nonexistent-city');
    expect(notFoundRes?.status()).toBe(404);
  });

  test('Phase 13: live /sitemap.xml returns HTTP 200 XML covering all eligible EN/MR categories cleanly', async ({
    request,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop live /sitemap.xml E2E protocol verification');

    const res = await request.get('/sitemap.xml');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type'] ?? '').toMatch(/xml/);

    const xml = await res.text();
    expect(xml).toContain('<urlset');
    const locs = Array.from(xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)).map((m) =>
      new URL(m[1].trim()).pathname
    );
    expect(locs.length).toBeGreaterThan(0);
    expect(new Set(locs).size).toBe(locs.length);

    const enLocs = locs.filter((p) => p !== '/mr' && !p.startsWith('/mr/'));
    const mrLocs = locs.filter((p) => p === '/mr' || p.startsWith('/mr/'));
    expect(enLocs.length).toBe(mrLocs.length);

    const locSet = new Set(locs);
    for (const p of [
      '/',
      '/mr',
      '/areas',
      '/mr/areas',
      '/legal-resources',
      '/mr/legal-resources',
      '/practice/property-law',
      '/mr/practice/property-law',
      '/criminal-lawyers-in-dhule',
      '/mr/criminal-lawyers-in-dhule',
      '/practice/civil-law/pune',
      '/mr/practice/civil-law/pune',
      '/legal-resources/property-disputes',
      '/mr/legal-resources/property-disputes',
    ]) {
      expect(locSet.has(p)).toBe(true);
    }

    for (const excluded of [
      '/admin/login',
      '/admin/seo',
      '/api/health',
      '/en',
      '/en/about',
      '/advocate',
      '/legal-resources/wills-succession-and-legal-heir-procedure-maharashtra',
      '/legal-resources/marriage-registration-and-conjugal-rights',
      '/areas-served/pune/pimpri-chinchwad',
    ]) {
      expect(locSet.has(excluded)).toBe(false);
    }

    const robotsRes = await request.get('/robots.txt');
    expect(robotsRes.status()).toBe(200);
    const robotsTxt = await robotsRes.text();
    expect(robotsTxt).toMatch(/Sitemap:\s*https?:\/\/[^\s]+\/sitemap\.xml/i);
  });

  test('Phase 15: live /llms.txt and /llms-full.txt align cleanly with canonical sitemap origin', async ({
    request,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop live /llms.txt and /llms-full.txt verification');

    const sitemapXml = await (await request.get('/sitemap.xml')).text();
    const firstLoc = sitemapXml.match(/<loc>\s*([^<]+?)\s*<\/loc>/i)?.[1]?.trim();
    expect(firstLoc).toBeTruthy();
    const activeOrigin = new URL(firstLoc!).origin;

    for (const manifestPath of ['/llms.txt', '/llms-full.txt']) {
      const res = await request.get(manifestPath);
      expect(res.status()).toBe(200);
      const body = await res.text();
      expect(body).toContain(`${activeOrigin}/sitemap.xml`);
      expect(body).toContain(`${activeOrigin}/robots.txt`);
      expect(body).not.toMatch(/shirsathadvocates\.in/i);
    }

    for (const adminDraftPath of [
      '/admin/seo/drafts',
      '/admin/seo/drafts/P9_2-DRAFT-WILLS-SUCCESSION',
      '/admin/seo/drafts/P9_2-EXP-ANCESTRAL-PARTITION',
    ]) {
      const res = await request.get(adminDraftPath, { maxRedirects: 0 });
      expect(res.status()).toBe(404);
      expect(res.headers()['location']).toBeUndefined();
      expect(res.headers()['x-robots-tag'] ?? '').toMatch(/noindex,\s*nofollow/i);
      const rawBody = await res.text();
      expect(rawBody).not.toMatch(
        /Section 63|Indian Succession Act|statutoryFramework|P16-LEG-001|DraftBilingualPreview|P9_2-DRAFT-WILLS-SUCCESSION|P9_2-EXP-ANCESTRAL-PARTITION/i
      );
    }

    // Phase 17: adjudication API must fail closed when unauthenticated with noindex + no-store headers
    const adjGet = await request.get('/api/seo/expansion/adjudication');
    expect([401, 503]).toContain(adjGet.status());
    expect(adjGet.headers()['x-robots-tag'] ?? '').toMatch(/noindex,\s*nofollow/i);
    expect(adjGet.headers()['cache-control'] ?? '').toContain('no-store');

    const adjPatch = await request.patch('/api/seo/expansion/adjudication', {
      data: { action: 'adjudicate_finding' },
    });
    expect([401, 403, 503]).toContain(adjPatch.status());
    expect(adjPatch.headers()['x-robots-tag'] ?? '').toMatch(/noindex,\s*nofollow/i);

    const adjPost = await request.post('/api/seo/expansion/adjudication');
    expect(adjPost.status()).toBe(405);
    expect(adjPost.headers()['allow'] ?? '').toBe('GET, PATCH');
  });
});
