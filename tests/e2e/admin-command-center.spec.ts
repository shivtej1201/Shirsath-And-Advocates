import { expect, test } from '@playwright/test';

test.describe('Admin Panel Removal & Residual Security Regression', () => {
  test('all removed /admin routes return non-indexable 404 without login forms or redirects', async ({
    page,
    request,
  }) => {
    const res = await page.goto('/admin/seo', { waitUntil: 'domcontentloaded' });
    expect(res).not.toBeNull();
    expect(res?.status()).toBe(404);
    expect(page.url()).not.toContain('/admin/login');

    const robotsMeta = await page.locator('meta[name="robots"]').getAttribute('content');
    expect(robotsMeta?.toLowerCase()).toContain('noindex');
    expect(robotsMeta?.toLowerCase()).toContain('nofollow');
    await expect(page.locator('input[type="password"]')).toHaveCount(0);

    for (const removedRoute of [
      '/admin',
      '/Admin',
      '/admin/login',
      '/admin/seo/pages',
      '/admin/seo/queries',
      '/admin/seo/opportunities',
      '/admin/seo/impact',
      '/admin/seo/authority',
    ]) {
      const routeRes = await request.get(removedRoute, { maxRedirects: 0 });
      expect(routeRes.status()).toBe(404);
      expect(routeRes.headers()['location']).toBeUndefined();
      expect(routeRes.headers()['x-robots-tag']).toBe('noindex, nofollow');
      expect(routeRes.headers()['cache-control'] ?? '').toContain('no-store');
      const rawBody = await routeRes.text();
      expect(rawBody).not.toMatch(/Supabase Host:|ExpansionReviewClient|AdminLoginClient|Sign In/i);
    }

    // Spoofed auth cookies must also receive non-indexable 404 with zero held draft or DB disclosures
    for (const sensitiveRoute of [
      '/admin/seo/drafts',
      '/admin/seo/drafts/P9_2-DRAFT-WILLS-SUCCESSION',
      '/admin/seo/drafts/P9_2-EXP-MARATHI-GLOSSARY',
      '/admin/seo/operations',
      '/admin/seo/queries',
    ]) {
      const spoofedRes = await request.get(sensitiveRoute, {
        maxRedirects: 0,
        headers: { cookie: 'sb-pdsszcbepiqfhdpdjzln-auth-token=forged-spoofed-token' },
      });
      expect(spoofedRes.status()).toBe(404);
      expect(spoofedRes.headers()['location']).toBeUndefined();
      expect(spoofedRes.headers()['x-robots-tag']).toBe('noindex, nofollow');
      expect(spoofedRes.headers()['cache-control'] ?? '').toContain('no-store');
      const spoofedBody = await spoofedRes.text();
      expect(spoofedBody).not.toMatch(
        /Section 63|Indian Succession Act|statutoryFramework|P16-LEG-001|Supabase Host:|pdsszcbepiqfhdpdjzln\.supabase\.co|DraftBilingualPreview|ExpansionReviewClient|LegalFindingAdjudicationPanel/i
      );
      if (sensitiveRoute === '/admin/seo/drafts') {
        expect(spoofedBody).not.toContain('P9_2-DRAFT-WILLS-SUCCESSION');
      }
    }

    for (const apiPath of [
      '/api/seo/overview',
      '/api/seo/expansion',
      '/api/seo/reports/export?format=xlsx&scope=all',
      '/api/seo/growth/diffs',
      '/api/seo/authority/entity',
      '/api/seo/providers/gsc/callback?code=fake&state=fake',
    ]) {
      const apiRes = await request.get(apiPath);
      expect([401, 503]).toContain(apiRes.status());
      expect(apiRes.headers()['x-robots-tag']).toBe('noindex, nofollow');
    }

    const methodCheck = await request.put('/api/seo/expansion');
    expect(methodCheck.status()).toBe(405);
    expect(methodCheck.headers()['allow']).toBe('GET, POST, PATCH');
    expect(methodCheck.headers()['x-robots-tag']).toBe('noindex, nofollow');
  });

  test('/robots.txt blocks search indexing of /admin/ and /api/ and public pages omit admin links', async ({
    page,
    request,
  }) => {
    const res = await request.get('/robots.txt');
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toContain('/admin/');
    expect(body).toContain('/api/');

    for (const pubPath of ['/', '/mr']) {
      await page.goto(pubPath, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('a[href*="/admin"]')).toHaveCount(0);
    }
  });
});
