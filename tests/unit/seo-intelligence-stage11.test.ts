import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { GET as exportGet } from '@/app/api/seo/reports/export/route';
import { GET as overviewGet } from '@/app/api/seo/overview/route';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';

function collectTsFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectTsFiles(full));
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
      files.push(full);
    }
  }
  return files;
}

describe('Command Center Stage 11 — Security, Robots, Sitemap & Enquiry Isolation Gate', () => {
  it('excludes /admin/* and /api/seo/* from robots.txt and keeps sitemap.xml purely at 742 canonical public URLs', () => {
    const robotsConfig = robots();
    const rules = Array.isArray(robotsConfig.rules) ? robotsConfig.rules : [robotsConfig.rules];
    const disallowed = rules.flatMap((r) =>
      Array.isArray(r.disallow) ? r.disallow : r.disallow ? [r.disallow] : []
    );

    expect(disallowed).toContain('/admin/');
    expect(disallowed).toContain('/api/');

    const entries = sitemap();
    expect(entries.length).toBe(742);
    expect(entries.some((e) => e.url.includes('/admin') || e.url.includes('/api/seo'))).toBe(
      false
    );
  });

  it('fails closed on unauthenticated API & report export calls with X-Robots-Tag: noindex, nofollow', async () => {
    const overviewRes = await overviewGet(
      new Request('https://shirsath-and-advocates.vercel.app/api/seo/overview')
    );
    expect([401, 503]).toContain(overviewRes.status);
    expect(overviewRes.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');

    const exportRes = await exportGet(
      new Request('https://shirsath-and-advocates.vercel.app/api/seo/reports/export?format=xlsx&scope=all')
    );
    expect([401, 503]).toContain(exportRes.status);
    expect(exportRes.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    expect(exportRes.headers.get('Cache-Control')).toContain('no-store');
  });

  it('enforces zero client enquiry PII coupling inside SEO Command Center server modules and API routes', () => {
    const seoModuleFiles = [
      ...collectTsFiles(path.join(process.cwd(), 'lib', 'seo-intelligence')),
      ...collectTsFiles(path.join(process.cwd(), 'app', 'api', 'seo')),
      ...collectTsFiles(path.join(process.cwd(), 'app', 'admin')),
    ];

    expect(seoModuleFiles.length).toBeGreaterThan(20);

    const forbiddenTableRefs = [
      /from\(\s*['"`]clients['"`]\s*\)/,
      /from\(\s*['"`]enquiries['"`]\s*\)/,
      /from\(\s*['"`]consent_events['"`]\s*\)/,
    ];

    for (const filePath of seoModuleFiles) {
      const source = fs.readFileSync(filePath, 'utf8');
      for (const rx of forbiddenTableRefs) {
        expect(source).not.toMatch(rx);
      }
      // Also ensure zero public self-signup calls in admin code
      expect(source).not.toMatch(/auth\.signUp\s*\(/);
    }
  });
});
