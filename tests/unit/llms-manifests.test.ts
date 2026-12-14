import { afterEach, describe, expect, it } from 'vitest';
import { GET as getLlmsTxt } from '@/app/llms.txt/route';
import { GET as getLlmsFullTxt } from '@/app/llms-full.txt/route';
import { CURRENT_DEPLOYED_PRODUCTION_ORIGIN } from '@/lib/constants';
import {
  LlmsManifestOriginError,
  generateLlmsManifests,
  inspectPublicLlmsOriginConflicts,
  resolveProductionLlmsOrigin,
} from '@/lib/seo/llms-manifests';

const ACTIVE_PROD_ORIGIN = CURRENT_DEPLOYED_PRODUCTION_ORIGIN;
const FUTURE_CUSTOM_ORIGIN = 'https://shirsathassociates.in';

describe('Phase 15 & Phase 4 — Dynamic LLM Manifest Origin Governance & Parity', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('fails closed in local development and rejects preview Vercel URLs, HTTP, preview mode, or typo hosts', () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    delete process.env.VERCEL_ENV;
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    delete process.env.VERCEL_URL;
    delete process.env.NEXT_PUBLIC_VERCEL_URL;
    delete process.env.NEXT_PUBLIC_ALLOW_INDEXING;

    // Fallback localhost:3000 must fail closed
    expect(() => resolveProductionLlmsOrigin()).toThrow(LlmsManifestOriginError);

    process.env.NEXT_PUBLIC_SITE_URL = 'http://localhost:3000';
    expect(() => resolveProductionLlmsOrigin()).toThrow(LlmsManifestOriginError);

    process.env.NEXT_PUBLIC_SITE_URL = 'http://shirsath-and-advocates.vercel.app';
    expect(() => resolveProductionLlmsOrigin()).toThrow(LlmsManifestOriginError);

    process.env.NEXT_PUBLIC_SITE_URL = 'https://preview-branch.vercel.app';
    expect(() => resolveProductionLlmsOrigin()).toThrow(LlmsManifestOriginError);

    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsath-git-feat.vercel.app';
    expect(() => resolveProductionLlmsOrigin()).toThrow(LlmsManifestOriginError);

    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsathadvocates.in';
    expect(() => resolveProductionLlmsOrigin()).toThrow(LlmsManifestOriginError);

    process.env.NEXT_PUBLIC_SITE_URL = ACTIVE_PROD_ORIGIN;
    process.env.VERCEL_ENV = 'preview';
    expect(() => resolveProductionLlmsOrigin()).toThrow(LlmsManifestOriginError);

    process.env.VERCEL_ENV = 'production';
    process.env.NEXT_PUBLIC_ALLOW_INDEXING = 'false';
    expect(() => resolveProductionLlmsOrigin()).toThrow(LlmsManifestOriginError);
  });

  it('resolves active deployed production domain now and future custom domain transparently from getSiteUrl()', () => {
    process.env.VERCEL_ENV = 'production';
    delete process.env.NEXT_PUBLIC_ALLOW_INDEXING;
    process.env.NEXT_PUBLIC_SITE_URL = `${ACTIVE_PROD_ORIGIN}/`;
    expect(resolveProductionLlmsOrigin()).toBe(ACTIVE_PROD_ORIGIN);

    delete process.env.NEXT_PUBLIC_SITE_URL;
    process.env.VERCEL_PROJECT_PRODUCTION_URL = 'shirsath-and-advocates.vercel.app';
    expect(resolveProductionLlmsOrigin()).toBe(ACTIVE_PROD_ORIGIN);

    // Future custom-domain portability
    process.env.NEXT_PUBLIC_SITE_URL = `${FUTURE_CUSTOM_ORIGIN}/`;
    expect(resolveProductionLlmsOrigin()).toBe(FUTURE_CUSTOM_ORIGIN);
  });

  it('serves dynamic /llms.txt and /llms-full.txt matching active origin cleanly and returns 404 noindex on previews', async () => {
    process.env.NEXT_PUBLIC_SITE_URL = ACTIVE_PROD_ORIGIN;
    process.env.VERCEL_ENV = 'production';
    delete process.env.NEXT_PUBLIC_ALLOW_INDEXING;

    const generated = generateLlmsManifests({ writeFiles: false });
    expect(generated.origin).toBe(ACTIVE_PROD_ORIGIN);
    expect(inspectPublicLlmsOriginConflicts(process.cwd(), ACTIVE_PROD_ORIGIN)).toEqual([]);

    const summaryRes = getLlmsTxt();
    const fullRes = getLlmsFullTxt();
    expect(summaryRes.status).toBe(200);
    expect(fullRes.status).toBe(200);
    expect(summaryRes.headers.get('content-type')).toContain('text/plain');

    const servedLlms = await summaryRes.text();
    const servedLlmsFull = await fullRes.text();
    expect(servedLlms).toBe(generated.llmsTxt);
    expect(servedLlmsFull).toBe(generated.llmsFullTxt);

    for (const content of [servedLlms, servedLlmsFull]) {
      expect(content).toContain(`${ACTIVE_PROD_ORIGIN}/sitemap.xml`);
      expect(content).toContain(`${ACTIVE_PROD_ORIGIN}/robots.txt`);
      expect(content).not.toMatch(/localhost|127\.0\.0\.1|shirsathadvocates\.in|shirsathassociates\.in/i);
      expect(content).toContain('https://bombayhighcourt.nic.in');
      expect(content).toContain('https://dhule.dcourts.gov.in');
      expect(content).toContain('https://www.indiacode.nic.in');
      expect(content).toContain('https://bhulekh.mahabhumi.gov.in');
    }

    // Preview deployments must suppress manifests with 404 + noindex
    process.env.VERCEL_ENV = 'preview';
    const previewSummaryRes = getLlmsTxt();
    const previewFullRes = getLlmsFullTxt();
    expect(previewSummaryRes.status).toBe(404);
    expect(previewFullRes.status).toBe(404);
    expect(previewSummaryRes.headers.get('x-robots-tag')).toBe('noindex, nofollow');
  });
});
