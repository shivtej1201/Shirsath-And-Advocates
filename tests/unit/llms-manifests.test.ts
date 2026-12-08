import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  LlmsManifestOriginError,
  generateLlmsManifests,
  inspectPublicLlmsOriginConflicts,
  resolveProductionLlmsOrigin,
} from '@/lib/seo/llms-manifests';

const PROD_ORIGIN = 'https://shirsathassociates.in';

describe('Phase 15 — LLM Manifest Origin Governance & Parity', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('fails closed in local development and rejects legacy Vercel, HTTP, preview, or typo hosts', () => {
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

    process.env.NEXT_PUBLIC_SITE_URL = 'http://shirsathassociates.in';
    expect(() => resolveProductionLlmsOrigin()).toThrow(LlmsManifestOriginError);

    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsath-and-advocates.vercel.app';
    expect(() => resolveProductionLlmsOrigin()).toThrow(LlmsManifestOriginError);

    process.env.NEXT_PUBLIC_SITE_URL = 'https://preview-branch.vercel.app';
    expect(() => resolveProductionLlmsOrigin()).toThrow(LlmsManifestOriginError);

    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsathadvocates.in';
    expect(() => resolveProductionLlmsOrigin()).toThrow(LlmsManifestOriginError);

    process.env.NEXT_PUBLIC_SITE_URL = PROD_ORIGIN;
    process.env.VERCEL_ENV = 'preview';
    expect(() => resolveProductionLlmsOrigin()).toThrow(LlmsManifestOriginError);

    process.env.VERCEL_ENV = 'production';
    process.env.NEXT_PUBLIC_ALLOW_INDEXING = 'false';
    expect(() => resolveProductionLlmsOrigin()).toThrow(LlmsManifestOriginError);
  });

  it('resolves canonical origin exclusively from centralized getSiteUrl() configuration', () => {
    process.env.VERCEL_ENV = 'production';
    delete process.env.NEXT_PUBLIC_ALLOW_INDEXING;
    process.env.NEXT_PUBLIC_SITE_URL = `${PROD_ORIGIN}/`;
    expect(resolveProductionLlmsOrigin()).toBe(PROD_ORIGIN);

    delete process.env.NEXT_PUBLIC_SITE_URL;
    process.env.VERCEL_PROJECT_PRODUCTION_URL = 'shirsathassociates.in';
    expect(resolveProductionLlmsOrigin()).toBe(PROD_ORIGIN);
  });

  it('keeps committed public/llms.txt and public/llms-full.txt identical to centralized generator output with zero old-host leakage', () => {
    process.env.NEXT_PUBLIC_SITE_URL = PROD_ORIGIN;
    process.env.VERCEL_ENV = 'production';
    delete process.env.NEXT_PUBLIC_ALLOW_INDEXING;

    const generated = generateLlmsManifests({ writeFiles: false });
    expect(generated.origin).toBe(PROD_ORIGIN);

    const diskLlms = fs.readFileSync(path.join(process.cwd(), 'public', 'llms.txt'), 'utf8');
    const diskLlmsFull = fs.readFileSync(path.join(process.cwd(), 'public', 'llms-full.txt'), 'utf8');

    expect(diskLlms).toBe(generated.llmsTxt);
    expect(diskLlmsFull).toBe(generated.llmsFullTxt);
    expect(inspectPublicLlmsOriginConflicts()).toEqual([]);

    for (const content of [diskLlms, diskLlmsFull]) {
      expect(content).toContain(`${PROD_ORIGIN}/sitemap.xml`);
      expect(content).toContain(`${PROD_ORIGIN}/robots.txt`);
      expect(content).not.toMatch(/vercel\.app|localhost|127\.0\.0\.1|shirsathadvocates\.in/i);
      // Preserves official judicial/statutory external references untouched
      expect(content).toContain('https://bombayhighcourt.nic.in');
      expect(content).toContain('https://dhule.dcourts.gov.in');
      expect(content).toContain('https://www.indiacode.nic.in');
      expect(content).toContain('https://bhulekh.mahabhumi.gov.in');
    }
  });
});
