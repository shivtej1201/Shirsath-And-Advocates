import { expect, test } from '@playwright/test';

test.describe('US-07 GEO / Entity / Knowledge-Graph JSON-LD Verification', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('EN & MR homepages resolve to unified canonical entity @ids and valid publisher/knowsAbout links', async ({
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
    const mrNodes = await extractNodes('/mr/');

    const enSite = enNodes.find((n) => n['@type'] === 'WebSite');
    const mrSite = mrNodes.find((n) => n['@type'] === 'WebSite');
    const enOrg = enNodes.find((n) => n['@type'] === 'Organization');
    const mrOrg = mrNodes.find((n) => n['@type'] === 'Organization');
    const enPerson = enNodes.find((n) => n['@type'] === 'Person');
    const mrPerson = mrNodes.find((n) => n['@type'] === 'Person');
    const enService = enNodes.find((n) => n['@type'] === 'LegalService');

    expect(enSite?.['@id']).toBeTruthy();
    expect(enSite?.['@id']).toBe(mrSite?.['@id']);
    expect(enSite?.publisher?.['@id']).toBe(enOrg?.['@id']);

    expect(enOrg?.['@id']).toBe(mrOrg?.['@id']);
    expect(enPerson?.['@id']).toBe(mrPerson?.['@id']);
    expect(enPerson?.worksFor?.['@id']).toBe(enOrg?.['@id']);
    expect(Array.isArray(enPerson?.knowsAbout)).toBe(true);
    expect(enPerson?.knowsAbout).toHaveLength(6);

    const enServiceSerialized = JSON.stringify(enService);
    expect(enServiceSerialized).toContain('Dhule');
    expect(enServiceSerialized).not.toMatch(/Pune|Nashik|Nandurbar|AggregateRating|telephone|email|sameAs/i);
  });

  test('Key entity pages link WebPage about/mainEntity semantically without pending-location or credential leakage', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop per-route semantic graph verification');

    await page.goto('/advocates/chandan-shirsath/');
    const advNodes = (
      await page.locator('script[type="application/ld+json"]').allTextContents()
    ).flatMap((r) => JSON.parse(r));
    const advWebPage = advNodes.find((n: Record<string, unknown>) => n['@type'] === 'WebPage');
    const advPerson = advNodes.find((n: Record<string, unknown>) => n['@type'] === 'Person');
    expect(advWebPage?.about?.['@id']).toBe(advPerson?.['@id']);
    expect(advPerson).not.toHaveProperty('hasCredential');

    await page.goto('/contact/');
    const contactNodes = (
      await page.locator('script[type="application/ld+json"]').allTextContents()
    ).flatMap((r) => JSON.parse(r));
    const contactPoint = contactNodes.find((n: Record<string, unknown>) => n['@type'] === 'ContactPoint');
    expect(contactPoint?.url).toContain('/contact/');
    expect(JSON.stringify(contactNodes)).not.toMatch(/"telephone"|"email"|"sameAs"/i);

    await page.goto('/areas-served/pune/');
    const puneText = (
      await page.locator('script[type="application/ld+json"]').allTextContents()
    ).join(' ');
    expect(puneText).not.toContain('LegalService');
    expect(puneText).not.toContain('areaServed');
  });
});
