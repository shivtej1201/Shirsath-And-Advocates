import { expect, test } from '@playwright/test';

test.describe('US-07 GEO / Entity / Knowledge-Graph JSON-LD Verification', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('EN & MR homepages resolve to unified canonical entity @ids across 3 advocates, 4 districts, and verified office details', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop entity graph verification');

    const extractNodes = async (urlPath: string) => {
      await page.goto(urlPath);
      const rawBlocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      return rawBlocks.flatMap((raw) => {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [parsed];
      });
    };

    const enNodes = await extractNodes('/');
    const mrNodes = await extractNodes('/mr');

    const enSite = enNodes.find((n) => n['@type'] === 'WebSite');
    const mrSite = mrNodes.find((n) => n['@type'] === 'WebSite');
    const enOrg = enNodes.find((n) => n['@type'] === 'Organization');
    const mrOrg = mrNodes.find((n) => n['@type'] === 'Organization');
    const enPersons = enNodes.filter((n) => n['@type'] === 'Person');
    const mrPersons = mrNodes.filter((n) => n['@type'] === 'Person');
    const enService = enNodes.find((n) => n['@type'] === 'LegalService');

    expect(enSite?.['@id']).toBeTruthy();
    expect(enSite?.['@id']).toBe(mrSite?.['@id']);
    expect(enSite?.publisher?.['@id']).toBe(enOrg?.['@id']);

    expect(enOrg?.['@id']).toBe(mrOrg?.['@id']);
    expect(enPersons).toHaveLength(3);
    expect(mrPersons).toHaveLength(3);
    for (let i = 0; i < 3; i += 1) {
      expect(enPersons[i]?.['@id']).toBe(mrPersons[i]?.['@id']);
      expect(enPersons[i]?.worksFor?.['@id']).toBe(enOrg?.['@id']);
      expect(Array.isArray(enPersons[i]?.knowsAbout)).toBe(true);
      expect(enPersons[i]?.knowsAbout).toHaveLength(i === 0 ? 8 : 7);
      expect(enPersons[i]).not.toHaveProperty('hasCredential');
    }

    const enServiceSerialized = JSON.stringify(enService);
    expect(enServiceSerialized).toContain('Dhule');
    expect(enServiceSerialized).toContain('Nandurbar');
    expect(enServiceSerialized).toContain('Nashik');
    expect(enServiceSerialized).toContain('Pune');
    expect(enServiceSerialized).toContain('7887512383');
    expect(enServiceSerialized).toContain('shirsathassociates@gmail.com');
    expect(enServiceSerialized).toContain('424306');
    expect(enServiceSerialized).not.toMatch(/AggregateRating|sameAs/i);
    expect(enOrg?.email).toBe('shirsathassociates@gmail.com');
    expect(mrOrg?.email).toBe('shirsathassociates@gmail.com');
    for (const p of enPersons) {
      expect(p).not.toHaveProperty('email');
    }
  });

  test('Advocate, Contact, and District graphs link WebPage about/mainEntity semantically and assign the right provider', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop per-route semantic graph verification');

    for (const advPath of [
      '/advocates/chandan-d-shirsath',
      '/advocates/himanshu-sonawane',
      '/advocates/yugandhara-gadage',
    ]) {
      await page.goto(advPath);
      const advNodes = (
        await page.locator('script[type="application/ld+json"]').allTextContents()
      ).flatMap((r) => JSON.parse(r));
      const advWebPage = advNodes.find((n: Record<string, unknown>) => n['@type'] === 'WebPage');
      const advPerson = advNodes.find((n: Record<string, unknown>) => n['@type'] === 'Person');
      expect(advWebPage?.about?.['@id']).toBe(advPerson?.['@id']);
      expect(advPerson).not.toHaveProperty('hasCredential');
    }

    await page.goto('/contact');
    const contactNodes = (
      await page.locator('script[type="application/ld+json"]').allTextContents()
    ).flatMap((r) => JSON.parse(r));
    const contactPoint = contactNodes.find((n: Record<string, unknown>) => n['@type'] === 'ContactPoint');
    expect(contactPoint?.url).toMatch(/\/contact$/);
    expect(contactPoint?.telephone).toBe('7887512383');
    expect(contactPoint?.email).toBe('shirsathassociates@gmail.com');
    expect(JSON.stringify(contactNodes)).not.toMatch(/sameAs/i);

    await page.goto('/areas-served/pune');
    const puneText = (
      await page.locator('script[type="application/ld+json"]').allTextContents()
    ).join(' ');
    expect(puneText).toContain('LegalService');
    expect(puneText).toContain('areaServed');
    expect(puneText).toContain('Adv. Yugandhara Gadage');
    expect(puneText).not.toContain('Adv. Himanshu Sonawane');

    await page.goto('/areas-served/nashik');
    const nashikText = (
      await page.locator('script[type="application/ld+json"]').allTextContents()
    ).join(' ');
    expect(nashikText).toContain('LegalService');
    expect(nashikText).toContain('Adv. Himanshu Sonawane');
    expect(nashikText).not.toContain('Adv. Yugandhara Gadage');
  });
});
