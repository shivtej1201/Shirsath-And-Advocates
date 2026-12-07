import { describe, expect, it, vi } from 'vitest';
import { GET as monitoringGet } from '@/app/api/seo/monitoring/route';
import {
  GET as gscPropertiesGet,
  POST as gscPropertiesPost,
} from '@/app/api/seo/providers/gsc/properties/route';
import { GET as readyGet } from '@/app/api/ready/route';
import { GET as healthGet } from '@/app/api/health/route';
import { fetchBingSitemapInfo } from '@/lib/seo-intelligence/providers/bing';
import {
  fetchGscSearchAnalytics,
  fetchGscVerifiedSites,
  mapGscRowsToQueryObservations,
  refreshGscAccessToken,
} from '@/lib/seo-intelligence/providers/gsc';
import {
  resolveAuthorizedAdminRecord,
} from '@/lib/seo-intelligence/auth';
import {
  buildPhase9ProductionMonitoringSnapshot,
  buildPhase9SearchIntelligenceBaseline,
  evaluatePhase9ApprovalBlockers,
  getCanonical742Summary,
  inspectPhase9EnvironmentAndMigrationStatus,
} from '@/lib/seo/phase9-production-readiness';

describe('Phase 9 Production Readiness, Provider Integration & Monitoring', () => {
  it('verifies exact 742 canonical EN/MR routes, ordered RLS migrations, and fail-closed env checks', async () => {
    const baseline = getCanonical742Summary();
    expect(baseline.totalIndexableCanonical).toBe(742);
    expect(baseline.enCanonicalCount).toBe(371);
    expect(baseline.mrCanonicalCount).toBe(371);

    const envAudit = inspectPhase9EnvironmentAndMigrationStatus();
    expect(envAudit.migrations).toHaveLength(5);
    expect(envAudit.migrations.map((m) => m.filename)).toEqual([
      '202612010001_contact_enquiry_consent.sql',
      '202612060001_seo_command_center.sql',
      '202612060002_seo_growth_engine.sql',
      '202612060003_seo_digital_authority.sql',
      '202612070001_search_research_expansion.sql',
    ]);
    expect(envAudit.migrations.every((m) => m.hasRlsEnabled && m.revokesPublicAccess)).toBe(true);

    const healthRes = await healthGet(new Request('http://localhost/api/health'));
    expect(healthRes.status).toBe(200);
    expect(healthRes.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');

    const readyRes = await readyGet(new Request('http://localhost/api/ready'));
    expect(readyRes.status).toBe(envAudit.supabaseServiceRoleConfigured ? 200 : 503);
    expect(readyRes.headers.get('Cache-Control')).toContain('no-store');
  });

  it('lists GSC verified sites, segmented analytics, and Bing sitemap info cleanly (mocked provider fetch)', async () => {
    const originalClientId = process.env.GOOGLE_CLIENT_ID;
    const originalClientSecret = process.env.GOOGLE_CLIENT_SECRET;
    process.env.GOOGLE_CLIENT_ID = 'mock-client-id';
    process.env.GOOGLE_CLIENT_SECRET = 'mock-client-secret';

    try {
      const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.endsWith('/sites')) {
          return new Response(
            JSON.stringify({
              siteEntry: [
                { siteUrl: 'sc-domain:shirsathassociates.in', permissionLevel: 'siteOwner' },
                { siteUrl: 'https://unverified.example/', permissionLevel: 'siteUnverifiedUser' },
              ],
            }),
            { status: 200 }
          );
        }
        if (url.includes('oauth2.googleapis.com/token')) {
          return new Response(
            JSON.stringify({ access_token: 'fresh-access-token', expires_in: 3600 }),
            { status: 200 }
          );
        }
        if (url.includes('searchAnalytics/query')) {
          return new Response(
            JSON.stringify({
              rows: [
                {
                  keys: ['2026-12-07', 'anticipatory bail dhule', 'https://shirsathassociates.in/practice/criminal-law/dhule', 'ind', 'MOBILE', 'WEB'],
                  clicks: 4,
                  impressions: 80,
                  ctr: 0.05,
                  position: 7.4,
                },
              ],
            }),
            { status: 200 }
          );
        }
        if (url.includes('GetFeeds')) {
          return new Response(
            JSON.stringify({
              d: [
                {
                  Url: 'https://shirsathassociates.in/sitemap.xml',
                  Status: 'Success',
                  UrlCount: 742,
                  LastCrawled: '/Date(1765065600000)/',
                  Submitted: '/Date(1764979200000)/',
                },
              ],
            }),
            { status: 200 }
          );
        }
        return new Response('Not found', { status: 404 });
      }) as unknown as typeof fetch;

      const sites = await fetchGscVerifiedSites({ accessToken: 'tok', fetchImpl: mockFetch });
      expect(sites).toHaveLength(2);
      expect(sites[0].verified).toBe(true);
      expect(sites[1].verified).toBe(false);

      const refreshed = await refreshGscAccessToken({
        credentials: {
          accessToken: 'old',
          refreshToken: 'ref-tok',
          expiresAt: new Date().toISOString(),
          scope: 'https://www.googleapis.com/auth/webmasters.readonly',
        },
        fetchImpl: mockFetch,
      });
      expect(refreshed.accessToken).toBe('fresh-access-token');

      const rawAnalytics = await fetchGscSearchAnalytics({
        accessToken: refreshed.accessToken,
        siteUrl: 'sc-domain:shirsathassociates.in',
        startDate: '2026-11-01',
        endDate: '2026-12-07',
        dimensions: ['date', 'query', 'page', 'country', 'device', 'searchAppearance'],
        fetchImpl: mockFetch,
      });
      const mapped = mapGscRowsToQueryObservations(rawAnalytics);
      expect(mapped[0]).toMatchObject({
        providerCode: 'google_search_console',
        canonicalPath: '/practice/criminal-law/dhule',
        country: 'ind',
        device: 'mobile',
        clicks: 4,
        impressions: 80,
      });

      const bingSitemaps = await fetchBingSitemapInfo({
        apiKey: 'mock-bing-key',
        siteUrl: 'https://shirsathassociates.in',
        fetchImpl: mockFetch,
      });
      expect(bingSitemaps).toHaveLength(1);
      expect(bingSitemaps[0].sitemapUrl).toBe('https://shirsathassociates.in/sitemap.xml');
      expect(bingSitemaps[0].urlCount).toBe(742);
    } finally {
      process.env.GOOGLE_CLIENT_ID = originalClientId;
      process.env.GOOGLE_CLIENT_SECRET = originalClientSecret;
    }
  });

  it('tracks all Stage 6 approval blockers honestly and maintains null search metrics when unconfigured', () => {
    const blockers = evaluatePhase9ApprovalBlockers();
    const ids = blockers.map((b) => b.blockerId);

    expect(ids).toContain('ST11-DRAFT-WILLS-SUCCESSION');
    expect(ids).toContain('CLU-HOLD-RERA-SOCIETY-TENANCY');
    expect(ids).toContain('SCOPE-HOLD-SPECIAL-POCSO-NDPS');
    expect(ids).toContain('LOC-VERIFY-DONDAICHA');
    expect(ids).toContain('LOC-VERIFY-MANMAD');
    expect(ids).toContain('LOC-VERIFY-PIMPRI-CHINCHWAD');
    expect(ids).toContain('OBS-JUSTDIAL-PIN-424305');
    expect(blockers.filter((b) => b.category === 'existing_page_enrichment')).toHaveLength(6);
    expect(blockers.filter((b) => b.category === 'legal_review_cluster' || b.category === 'unconfirmed_practice_scope')).toHaveLength(5);

    for (const blocker of blockers) {
      expect(blocker.ownerApproved).toBe(false);
      expect(blocker.autoPublicationAllowed).toBe(false);
    }

    const intel = buildPhase9SearchIntelligenceBaseline();
    expect(intel).toHaveLength(11);
    for (const row of intel) {
      expect(row.providerDataStatus).toBe('NOT_CONFIGURED');
      expect(row.clicks).toBeNull();
      expect(row.impressions).toBeNull();
      expect(row.ctr).toBeNull();
      expect(row.avgPosition).toBeNull();
    }
  });

  it('monitors all 8 production conditions and fails closed on unauthenticated or unauthorized requests', async () => {
    const monitors = buildPhase9ProductionMonitoringSnapshot();
    expect(monitors).toHaveLength(8);
    expect(monitors.every((m) => m.recoveryAction.length > 10)).toBe(true);

    const monRes = await monitoringGet(new Request('http://localhost/api/seo/monitoring'));
    expect([401, 503]).toContain(monRes.status);
    expect(monRes.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    expect(monRes.headers.get('Cache-Control')).toContain('no-store');

    const gscGetRes = await gscPropertiesGet(
      new Request('http://localhost/api/seo/providers/gsc/properties')
    );
    expect([401, 503]).toContain(gscGetRes.status);

    const csrfPostRes = await gscPropertiesPost(
      new Request('http://localhost/api/seo/providers/gsc/properties', {
        method: 'POST',
        headers: { origin: 'https://evil.example.com' },
        body: JSON.stringify({ siteUrl: 'sc-domain:shirsathassociates.in' }),
      })
    );
    expect(csrfPostRes.status).toBe(403);

    const analystCheck = resolveAuthorizedAdminRecord({
      record: {
        id: 'u-1',
        auth_user_id: 'a-1',
        email: 'analyst@example.com',
        display_name: 'Analyst',
        role: 'analyst',
        active: true,
      },
      requiredPermission: 'canManageProviders',
    });
    expect(analystCheck.ok).toBe(false);
    if (!analystCheck.ok) expect(analystCheck.status).toBe(403);
  });
});
