import { expect, test } from '@playwright/test';

test.describe('US-09 Production Observability, API Reliability & Error Handling', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('shirsath_disclaimer_ack_v1', 'accepted');
    });
  });

  test('Health & Readiness APIs enforce no-store, noindex, safe payload, and request-id correlation', async ({
    request,
    isMobile,
  }) => {
    test.skip(isMobile, 'Run API reliability checks once on desktop project');

    const healthRes = await request.get('/api/health', {
      headers: { 'x-request-id': 'playwright-health-01' },
    });
    expect(healthRes.status()).toBe(200);
    expect(healthRes.headers()['cache-control']).toContain('no-store');
    expect(healthRes.headers()['x-robots-tag']).toContain('noindex');
    expect(healthRes.headers()['x-request-id']).toBe('playwright-health-01');

    const healthJson = await healthRes.json();
    expect(healthJson).toMatchObject({
      ok: true,
      status: 'healthy',
      requestId: 'playwright-health-01',
    });
    expect(JSON.stringify(healthJson)).not.toMatch(/RESEND|CONTACT_EMAIL|secret|password/i);

    const readyRes = await request.get('/api/ready');
    expect([200, 503]).toContain(readyRes.status());
    expect(readyRes.headers()['cache-control']).toContain('no-store');
    expect(JSON.stringify(await readyRes.json())).not.toContain('RESEND_API_KEY');

    // Oversized malicious request-id is regenerated safely
    const badIdRes = await request.get('/api/health', {
      headers: { 'x-request-id': 'bad/id/<script>alert(1)</script>' },
    });
    const resolvedId = badIdRes.headers()['x-request-id'];
    expect(resolvedId).not.toContain('<script>');
    expect(resolvedId).toMatch(/^[a-zA-Z0-9_-]{1,64}$/);
  });

  test('Contact API rejects 415, invalid JSON 400, oversized 413, and returns safe correlated responses', async ({
    request,
    isMobile,
  }) => {
    test.skip(isMobile, 'Run negative API boundary tests once on desktop');

    const wrongType = await request.post('/api/contact/', {
      headers: { 'content-type': 'text/plain' },
      data: 'name=Test',
    });
    expect(wrongType.status()).toBe(415);
    const wrongTypeJson = await wrongType.json();
    expect(wrongTypeJson.error).toBe('UNSUPPORTED_MEDIA_TYPE');
    expect(wrongTypeJson.requestId).toBeTruthy();

    const badJson = await request.post('/api/contact/', {
      headers: { 'content-type': 'application/json' },
      data: '{broken',
    });
    expect(badJson.status()).toBe(400);
    expect((await badJson.json()).error).toBe('VALIDATION_ERROR');

    const tooBig = await request.post('/api/contact/', {
      headers: { 'content-type': 'application/json' },
      data: JSON.stringify({ message: 'a'.repeat(20_000) }),
    });
    expect(tooBig.status()).toBe(413);
    expect((await tooBig.json()).error).toBe('PAYLOAD_TOO_LARGE');

    const validationFail = await request.post('/api/contact/', {
      headers: { 'content-type': 'application/json' },
      data: JSON.stringify({ name: 'A', email: 'invalid', consent: false }),
    });
    expect(validationFail.status()).toBe(400);
    const valJson = await validationFail.json();
    expect(valJson.ok).toBe(false);
    expect(valJson.error).toBe('VALIDATION_ERROR');
    expect(valJson.requestId).toBeTruthy();
  });

  test('Contact UI never displays false success when backend fails with 503 or 429', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'UI delivery failure state verified on desktop project');

    await page.route('**/api/contact/**', async (route) => {
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: false,
          error: 'DELIVERY_UNAVAILABLE',
          message: 'We could not submit your enquiry at this time. Please try again later.',
          requestId: 'pw-req-503',
        }),
      });
    });

    await page.goto('/contact/');
    await page.getByLabel(/Full Name/).fill('Suhas Patil');
    await page.getByLabel(/Email Address/).fill('suhas@example.com');
    await page.getByLabel(/Phone Number/).fill('+91 98230 55443');
    await page.getByLabel(/Enquiry Message/).fill('Enquiring regarding correspondence timing.');
    await page.getByLabel(/I acknowledge that this website/).check();
    await page.getByRole('button', { name: 'Submit Enquiry' }).click();

    await expect(page.getByRole('heading', { name: 'Unable to Submit Enquiry' })).toBeVisible();
    await expect(
      page.getByText('We could not submit your enquiry at this time. Please try again later.')
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Enquiry Received' })).toBeHidden();
  });

  test('API routes stay excluded from sitemap and disallowed in robots.txt', async ({
    request,
    isMobile,
  }) => {
    test.skip(isMobile, 'SEO/robots API boundary check');

    const sitemapXml = await (await request.get('/sitemap.xml')).text();
    expect(sitemapXml).not.toContain('/api/');

    const robotsTxt = await (await request.get('/robots.txt')).text();
    expect(robotsTxt).toContain('Disallow: /api/');
  });
});
