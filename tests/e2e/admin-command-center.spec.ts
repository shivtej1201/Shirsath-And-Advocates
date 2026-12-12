import { expect, test } from '@playwright/test';

test.describe('Admin SEO Command Center Security & Access Control', () => {
  test('unauthenticated requests to /admin/seo redirect cleanly to /admin/login with noindex headers', async ({
    page,
  }) => {
    const response = await page.goto('/admin/seo', { waitUntil: 'domcontentloaded' });
    expect(response).not.toBeNull();
    expect(page.url()).toContain('/admin/login');

    const robotsMeta = await page.locator('meta[name="robots"]').getAttribute('content');
    expect(robotsMeta?.toLowerCase()).toContain('noindex');
    expect(robotsMeta?.toLowerCase()).toContain('nofollow');

    // No public signup UI exists on login page
    await expect(page.getByRole('heading', { name: /SEO Command Center/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /sign up|register|create account/i })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /sign up|register|create account/i })).toHaveCount(
      0
    );
  });

  test('/admin/seo/* sub-routes do not get rewritten to /en/* and fail closed when unauthenticated', async ({
    request,
  }) => {
    for (const protectedRoute of [
      '/admin/seo/pages',
      '/admin/seo/queries',
      '/admin/seo/opportunities',
      '/admin/seo/impact',
      '/admin/seo/authority',
    ]) {
      const res = await request.get(protectedRoute, { maxRedirects: 0 });
      expect([307, 303, 302]).toContain(res.status());
      const location = res.headers()['location'] ?? '';
      expect(location).toContain('/admin/login');
      expect(location).not.toContain('/en/');
      expect(res.headers()['x-robots-tag']).toBe('noindex, nofollow');
      expect(res.headers()['cache-control'] ?? '').toContain('no-store');
      const rawBody = await res.text();
      expect(rawBody).not.toMatch(/Supabase Host:|ExpansionReviewClient|__next_error__/i);
    }

    // Spoofed auth cookie must still fail closed on server without leaking held drafts or DB metadata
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
      expect([307, 303, 302]).toContain(spoofedRes.status());
      expect(spoofedRes.headers()['location'] ?? '').toContain('/admin/login');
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

  test('/robots.txt blocks search indexing of /admin/ and /api/', async ({ request }) => {
    const res = await request.get('/robots.txt');
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toContain('/admin/');
    expect(body).toContain('/api/');
  });
});
