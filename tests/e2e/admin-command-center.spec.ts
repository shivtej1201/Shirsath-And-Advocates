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
