import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockAuthState = vi.hoisted(() => ({
  authenticatedOwner: false,
}));

vi.mock('@/lib/supabase/server', () => ({
  isSupabaseConfigured: () => true,
  createClient: async () => ({
    auth: {
      getUser: async () => ({
        data: {
          user: mockAuthState.authenticatedOwner
            ? {
                id: 'auth-owner-1',
                email: 'owner@shirsathassociates.in',
                is_anonymous: false,
                email_confirmed_at: '2026-12-01T00:00:00.000Z',
              }
            : null,
        },
        error: null,
      }),
    },
  }),
  createSupabaseServiceClient: () => ({
    from: (table: string) => {
      if (table === 'seo_admin_users') {
        return {
          select: () => ({
            or: () => ({
              limit: async () => ({
                data: mockAuthState.authenticatedOwner
                  ? [
                      {
                        id: 'admin-row-1',
                        auth_user_id: 'auth-owner-1',
                        email: 'owner@shirsathassociates.in',
                        display_name: 'Owner',
                        role: 'owner',
                        active: true,
                      },
                    ]
                  : [],
                error: null,
              }),
            }),
          }),
          update: () => ({
            eq: async () => ({ error: null }),
          }),
        };
      }
      throw new Error(`Unexpected DB call while Admin UI APIs are disabled: ${table}`);
    },
  }),
}));

import { GET as overviewGet } from '@/app/api/seo/overview/route';
import { GET as pagesGet } from '@/app/api/seo/pages/route';
import { GET as pageDetailGet } from '@/app/api/seo/pages/[id]/route';
import { GET as queriesGet } from '@/app/api/seo/queries/route';
import { GET as technicalGet } from '@/app/api/seo/technical/route';
import { GET as localGet } from '@/app/api/seo/local/route';
import { GET as contentGapsGet } from '@/app/api/seo/content-gaps/route';
import { GET as cannibalizationGet } from '@/app/api/seo/cannibalization/route';
import { GET as monitoringGet } from '@/app/api/seo/monitoring/route';
import { GET as providersGet } from '@/app/api/seo/providers/route';
import { GET as exportGet } from '@/app/api/seo/reports/export/route';
import { GET as geoGet, POST as geoPost } from '@/app/api/seo/geo-observations/route';
import { GET as growthOppGet } from '@/app/api/seo/growth/opportunities/route';
import { GET as growthImpactGet } from '@/app/api/seo/growth/impact/route';
import { GET as competitorsGet, POST as competitorsPost } from '@/app/api/seo/growth/competitors/route';
import { GET as linksGet, PATCH as linksPatch } from '@/app/api/seo/growth/links/route';
import { GET as recsGet, PATCH as recsPatch } from '@/app/api/seo/recommendations/route';
import { POST as recsGenPost } from '@/app/api/seo/recommendations/generate/route';
import { GET as entityGet } from '@/app/api/seo/authority/entity/route';
import { POST as gscConnectPost } from '@/app/api/seo/providers/gsc/connect/route';
import { GET as gscCallbackGet } from '@/app/api/seo/providers/gsc/callback/route';
import { POST as gscDisconnectPost } from '@/app/api/seo/providers/gsc/disconnect/route';
import { GET as gscPropsGet, POST as gscPropsPost } from '@/app/api/seo/providers/gsc/properties/route';
import { POST as bingConnectPost } from '@/app/api/seo/providers/bing/connect/route';
import { POST as bingDisconnectPost } from '@/app/api/seo/providers/bing/disconnect/route';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import { isAdminPanelEnabled } from '@/lib/seo-intelligence/auth';
import { proxy } from '@/proxy';

const ROOT = process.cwd();

describe('Temporarily Removed Admin Panel — UI Removal, API Disablement & Security Regression', () => {
  beforeEach(() => {
    mockAuthState.authenticatedOwner = false;
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example-project.supabase.co');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test_key');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('removes all app/admin pages, components/admin modules, DraftBilingualPreview, and public /admin links', () => {
    expect(fs.existsSync(path.join(ROOT, 'app', 'admin'))).toBe(false);
    expect(fs.existsSync(path.join(ROOT, 'components', 'admin'))).toBe(false);
    expect(fs.existsSync(path.join(ROOT, 'components', 'seo', 'DraftBilingualPreview.tsx'))).toBe(
      false
    );
    expect(isAdminPanelEnabled()).toBe(false);

    for (const publicFile of [
      'components/layout/Header.tsx',
      'components/layout/Footer.tsx',
      'components/layout/DesktopNav.tsx',
      'components/layout/MobileMenu.tsx',
    ]) {
      const src = fs.readFileSync(path.join(ROOT, publicFile), 'utf8');
      expect(src).not.toContain('/admin');
    }

    const sitemapEntries = sitemap();
    expect(sitemapEntries).toHaveLength(742);
    expect(sitemapEntries.some((entry) => entry.url.includes('/admin'))).toBe(false);

    const robotsRules = robots();
    const rulesList = Array.isArray(robotsRules.rules) ? robotsRules.rules : [robotsRules.rules];
    expect(rulesList.some((r) => Array.isArray(r.disallow) && r.disallow.includes('/admin/'))).toBe(
      true
    );
  });

  it('returns consistent non-indexable 404 from proxy across /admin variants regardless of forged cookies', async () => {
    for (const candidate of [
      '/admin',
      '/Admin',
      '/admin/',
      '/admin/login',
      '/admin/seo',
      '/Admin/seo',
      '/admin//seo/',
      '/admin/seo/drafts',
      '/admin/seo/drafts/P9_2-DRAFT-WILLS-SUCCESSION',
      '/admin/seo/operations',
    ]) {
      for (const headers of [
        {},
        { cookie: 'sb-pdsszcbepiqfhdpdjzln-auth-token=forged-token' },
        { cookie: '__Host-sb-auth-token=forged; __Secure-sb-refresh-token=bad' },
      ] as Array<Record<string, string>>) {
        const res = proxy(new NextRequest(new URL(`https://shirsathassociates.in${candidate}`), { headers }));
        expect(res.status, `${candidate}`).toBe(404);
        expect(res.headers.get('location')).toBeNull();
        expect(res.headers.get('x-robots-tag')).toBe('noindex, nofollow');
        expect(res.headers.get('cache-control')).toBe('no-store, max-age=0');
        const body = await res.text();
        expect(body).toContain('noindex, nofollow');
        expect(body).not.toContain('/admin/login');
      }
    }
  });

  it('keeps Admin UI-only & Admin OAuth endpoints fail-closed unauthenticated and 503 ADMIN_PANEL_DISABLED even when authenticated as owner', async () => {
    const getHandlers: Array<[string, (req: Request) => Promise<Response>]> = [
      ['/api/seo/overview', overviewGet],
      ['/api/seo/pages', pagesGet],
      ['/api/seo/queries', queriesGet],
      ['/api/seo/technical', technicalGet],
      ['/api/seo/local', localGet],
      ['/api/seo/content-gaps', contentGapsGet],
      ['/api/seo/cannibalization', cannibalizationGet],
      ['/api/seo/monitoring', monitoringGet],
      ['/api/seo/providers', providersGet],
      ['/api/seo/reports/export', exportGet],
      ['/api/seo/geo-observations', geoGet],
      ['/api/seo/growth/opportunities', growthOppGet],
      ['/api/seo/growth/impact', growthImpactGet],
      ['/api/seo/growth/competitors', competitorsGet],
      ['/api/seo/growth/links', linksGet],
      ['/api/seo/recommendations', recsGet],
      ['/api/seo/authority/entity', entityGet],
      ['/api/seo/providers/gsc/callback?code=fake&state=fake', gscCallbackGet],
      ['/api/seo/providers/gsc/properties', gscPropsGet],
    ];

    const mutateHandlers: Array<[string, 'POST' | 'PATCH', (req: Request) => Promise<Response>]> = [
      ['/api/seo/geo-observations', 'POST', geoPost],
      ['/api/seo/growth/competitors', 'POST', competitorsPost],
      ['/api/seo/growth/links', 'PATCH', linksPatch],
      ['/api/seo/recommendations', 'PATCH', recsPatch],
      ['/api/seo/recommendations/generate', 'POST', recsGenPost],
      ['/api/seo/providers/gsc/connect', 'POST', gscConnectPost],
      ['/api/seo/providers/gsc/disconnect', 'POST', gscDisconnectPost],
      ['/api/seo/providers/gsc/properties', 'POST', gscPropsPost],
      ['/api/seo/providers/bing/connect', 'POST', bingConnectPost],
      ['/api/seo/providers/bing/disconnect', 'POST', bingDisconnectPost],
    ];

    // Unauthenticated callers are rejected at auth boundary (401) with zero panel state leakage
    for (const [urlPath, handler] of getHandlers) {
      const res = await handler(new Request(`https://shirsathassociates.in${urlPath}`));
      expect(res.status, `unauth GET ${urlPath}`).toBe(401);
      expect(res.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
      expect(res.headers.get('Cache-Control')).toContain('no-store');
    }

    const unauthPageDetail = await pageDetailGet(
      new Request('https://shirsathassociates.in/api/seo/pages/root'),
      { params: Promise.resolve({ id: 'root' }) }
    );
    expect(unauthPageDetail.status).toBe(401);

    // Cross-origin CSRF still rejected 403 first
    for (const [urlPath, method, handler] of mutateHandlers) {
      const csrfRes = await handler(
        new Request(`https://shirsathassociates.in${urlPath}`, {
          method,
          headers: { origin: 'https://evil.example', 'content-type': 'application/json' },
          body: '{}',
        })
      );
      expect(csrfRes.status, `csrf ${method} ${urlPath}`).toBe(403);
    }

    // Even when authenticated as active owner, Admin UI-only & Admin OAuth APIs fail closed with 503 ADMIN_PANEL_DISABLED
    mockAuthState.authenticatedOwner = true;

    for (const [urlPath, handler] of getHandlers) {
      const res = await handler(new Request(`https://shirsathassociates.in${urlPath}`));
      expect(res.status, `owner GET ${urlPath}`).toBe(503);
      const json = (await res.json()) as { ok: boolean; errorCode?: string };
      expect(json.ok).toBe(false);
      expect(json.errorCode).toBe('ADMIN_PANEL_DISABLED');
      expect(res.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
      expect(res.headers.get('Cache-Control')).toContain('no-store');
    }

    const authPageDetail = await pageDetailGet(
      new Request('https://shirsathassociates.in/api/seo/pages/root'),
      { params: Promise.resolve({ id: 'root' }) }
    );
    expect(authPageDetail.status).toBe(503);
    expect(((await authPageDetail.json()) as { errorCode: string }).errorCode).toBe(
      'ADMIN_PANEL_DISABLED'
    );

    for (const [urlPath, method, handler] of mutateHandlers) {
      const res = await handler(
        new Request(`https://shirsathassociates.in${urlPath}`, {
          method,
          headers: {
            host: 'shirsathassociates.in',
            origin: 'https://shirsathassociates.in',
            'content-type': 'application/json',
          },
          body: '{}',
        })
      );
      expect(res.status, `owner ${method} ${urlPath}`).toBe(503);
      const json = (await res.json()) as { ok: boolean; errorCode?: string };
      expect(json.ok).toBe(false);
      expect(json.errorCode).toBe('ADMIN_PANEL_DISABLED');
      expect(res.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    }
  });
});
