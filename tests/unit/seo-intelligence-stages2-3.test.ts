import { describe, expect, it } from 'vitest';
import {
  createSignedGscState,
  exchangeGscCodeForTokens,
  fetchGscSearchAnalytics,
  GscApiError,
  GscConfigurationError,
  mapGscRowsToPageObservations,
  mapGscRowsToQueryObservations,
  refreshGscAccessToken,
  runQuotaBoundedUrlInspectionBatch,
  verifySignedGscState,
} from '@/lib/seo-intelligence/providers/gsc';
import {
  BingApiError,
  BingConfigurationError,
  fetchBingCrawlStats,
  fetchBingPageObservations,
  fetchBingQueryObservations,
  getBingConfig,
  parseBingDateString,
} from '@/lib/seo-intelligence/providers/bing';
import { getAllProviderStatuses } from '@/lib/seo-intelligence/providers/status';

describe('Command Center Stages 2 & 3 — Google Search Console & Bing Webmaster Adapters', () => {
  it('reports explicit NOT_CONFIGURED provider states when live env keys are unset (zero fake data)', async () => {
    const oldClient = process.env.GOOGLE_CLIENT_ID;
    const oldSecret = process.env.GOOGLE_CLIENT_SECRET;
    const oldBing = process.env.BING_WEBMASTER_API_KEY;
    delete process.env.GOOGLE_CLIENT_ID;
    delete process.env.GOOGLE_CLIENT_SECRET;
    delete process.env.BING_WEBMASTER_API_KEY;

    try {
      const statuses = await getAllProviderStatuses();
      const gsc = statuses.find((s) => s.providerCode === 'google_search_console');
      const bing = statuses.find((s) => s.providerCode === 'bing_webmaster');
      expect(gsc?.status).toBe('not_configured');
      expect(gsc?.envConfigured).toBe(false);
      expect(gsc?.note).toContain('NOT_CONFIGURED');
      expect(bing?.status).toBe('not_configured');
      expect(bing?.envConfigured).toBe(false);
      expect(bing?.note).toContain('NOT_CONFIGURED');
      expect(() => getBingConfig()).toThrow(BingConfigurationError);
    } finally {
      if (oldClient) process.env.GOOGLE_CLIENT_ID = oldClient;
      if (oldSecret) process.env.GOOGLE_CLIENT_SECRET = oldSecret;
      if (oldBing) process.env.BING_WEBMASTER_API_KEY = oldBing;
    }
  });

  it('signs/verifies OAuth state securely, exchanges/refreshes GSC tokens, paginates Search Analytics, and halts URL inspection on 429 quota backpressure', async () => {
    const secret = 'test-oauth-state-signing-key-32chars!';
    const state = createSignedGscState({ userId: 'admin-1', nowMs: 1_000_000, secret });
    expect(verifySignedGscState({ state, nowMs: 1_005_000, secret })).toEqual({ userId: 'admin-1' });
    expect(() => verifySignedGscState({ state, nowMs: 2_000_000, secret })).toThrow(GscApiError);
    expect(() =>
      verifySignedGscState({ state: `${state}tamper`, nowMs: 1_005_000, secret })
    ).toThrow(GscApiError);

    process.env.GOOGLE_CLIENT_ID = 'mock-gsc-client-id';
    process.env.GOOGLE_CLIENT_SECRET = 'mock-gsc-client-secret';
    try {
      const tokenFetch: typeof fetch = async () =>
        new Response(
          JSON.stringify({
            access_token: 'mock-access-1',
            refresh_token: 'mock-refresh-1',
            expires_in: 3600,
          }),
          { status: 200 }
        );

      const creds = await exchangeGscCodeForTokens({ code: 'auth-code', fetchImpl: tokenFetch });
      expect(creds.accessToken).toBe('mock-access-1');
      expect(creds.refreshToken).toBe('mock-refresh-1');

      const refreshed = await refreshGscAccessToken({
        credentials: creds,
        fetchImpl: async () =>
          new Response(JSON.stringify({ access_token: 'mock-access-2', expires_in: 3600 }), {
            status: 200,
          }),
      });
      expect(refreshed.accessToken).toBe('mock-access-2');
      expect(refreshed.refreshToken).toBe('mock-refresh-1');

      let callNum = 0;
      const analyticsRows = await fetchGscSearchAnalytics({
        accessToken: refreshed.accessToken,
        siteUrl: 'https://shirsath-and-advocates.vercel.app/',
        startDate: '2026-12-01',
        endDate: '2026-12-06',
        dimensions: ['date', 'query', 'page', 'country', 'device', 'searchAppearance'],
        rowLimit: 1,
        maxPages: 2,
        fetchImpl: async () => {
          callNum += 1;
          return new Response(
            JSON.stringify({
              rows: [
                {
                  keys: [
                    '2026-12-05',
                    callNum === 1 ? 'property lawyer dhule' : 'criminal lawyer pune',
                    callNum === 1
                      ? 'https://shirsath-and-advocates.vercel.app/practice/property-law/dhule/'
                      : 'https://shirsath-and-advocates.vercel.app/practice/criminal-law/pune',
                    'ind',
                    'mobile',
                    'standard',
                  ],
                  clicks: 4,
                  impressions: 100,
                  ctr: 0.04,
                  position: 7.2,
                },
              ],
            }),
            { status: 200 }
          );
        },
      });
      expect(analyticsRows).toHaveLength(2);
      const qObs = mapGscRowsToQueryObservations(analyticsRows);
      expect(qObs[0].providerCode).toBe('google_search_console');
      expect(qObs[0].canonicalPath).toBe('/practice/property-law/dhule');

      const pObs = mapGscRowsToPageObservations([
        {
          keys: ['2026-12-05', 'https://shirsath-and-advocates.vercel.app/mr/'],
          clicks: 2,
          impressions: 50,
          ctr: 0.04,
          position: 5.5,
        },
      ]);
      expect(pObs[0].canonicalPath).toBe('/mr');

      let inspectCount = 0;
      const inspection = await runQuotaBoundedUrlInspectionBatch({
        accessToken: refreshed.accessToken,
        siteUrl: 'https://shirsath-and-advocates.vercel.app/',
        canonicalPaths: ['/', '/about', '/advocates'],
        quotaLimit: 3,
        quotaBatchId: 'batch-1',
        fetchImpl: async () => {
          inspectCount += 1;
          if (inspectCount === 2) {
            return new Response('Quota exceeded', { status: 429 });
          }
          return new Response(
            JSON.stringify({
              inspectionResult: {
                indexStatusResult: {
                  verdict: 'PASS',
                  coverageState: 'Submitted and indexed',
                  indexingState: 'INDEXING_ALLOWED',
                },
              },
            }),
            { status: 200 }
          );
        },
      });
      expect(inspection.haltedByQuota).toBe(true);
      expect(inspection.records).toHaveLength(1);
      expect(inspection.records[0].verdict).toBe('PASS');
    } finally {
      delete process.env.GOOGLE_CLIENT_ID;
      delete process.env.GOOGLE_CLIENT_SECRET;
    }

    await expect(
      refreshGscAccessToken({
        credentials: { accessToken: 'x', refreshToken: '', expiresAt: '', scope: '' },
      })
    ).rejects.toThrow(GscApiError);
    expect(GscConfigurationError).toBeDefined();
  });

  it('ingests Bing Webmaster query, page, and crawl stats separately under providerCode bing_webmaster', async () => {
    expect(parseBingDateString('/Date(1796515200000+0000)/')).toBe('2026-12-06');

    const queries = await fetchBingQueryObservations({
      apiKey: 'mock-bing-key',
      siteUrl: 'https://shirsath-and-advocates.vercel.app',
      fetchImpl: async () =>
        new Response(
          JSON.stringify({
            d: [
              {
                Query: 'sakri civil advocate',
                Date: '/Date(1796515200000+0000)/',
                Clicks: 3,
                Impressions: 60,
                AvgImpressionPosition: 6.0,
              },
            ],
          }),
          { status: 200 }
        ),
    });
    expect(queries).toHaveLength(1);
    expect(queries[0].providerCode).toBe('bing_webmaster');
    expect(queries[0].ctr).toBeCloseTo(0.05);

    const pages = await fetchBingPageObservations({
      apiKey: 'mock-bing-key',
      siteUrl: 'https://shirsath-and-advocates.vercel.app',
      fetchImpl: async () =>
        new Response(
          JSON.stringify({
            d: [
              {
                Page: 'https://shirsath-and-advocates.vercel.app/practice/civil-law/sakri/',
                Date: '/Date(1796515200000+0000)/',
                Clicks: 5,
                Impressions: 80,
                AvgImpressionPosition: 4.5,
              },
            ],
          }),
          { status: 200 }
        ),
    });
    expect(pages[0].providerCode).toBe('bing_webmaster');
    expect(pages[0].canonicalPath).toBe('/practice/civil-law/sakri');

    const crawl = await fetchBingCrawlStats({
      apiKey: 'mock-bing-key',
      siteUrl: 'https://shirsath-and-advocates.vercel.app',
      fetchImpl: async () =>
        new Response(
          JSON.stringify({
            d: [{ Date: '/Date(1796515200000+0000)/', CrawledPages: 210, CrawlErrors: 0, InIndex: 200, BlockedByRobotsTxt: 0 }],
          }),
          { status: 200 }
        ),
    });
    expect(crawl[0].inIndex).toBe(200);

    await expect(
      fetchBingQueryObservations({
        apiKey: 'mock-bing-key',
        siteUrl: 'https://shirsath-and-advocates.vercel.app',
        fetchImpl: async () => new Response('Rate limited', { status: 429 }),
      })
    ).rejects.toThrow(BingApiError);
  });
});
