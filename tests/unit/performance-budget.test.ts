import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();

function collectSourceFiles(dirs: string[]): string[] {
  const files: string[] = [];
  const walk = (dir: string) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (/\.(ts|tsx)$/.test(entry.name)) {
        files.push(full);
      }
    }
  };
  for (const dir of dirs) walk(path.join(ROOT, dir));
  return files;
}

describe('US-05 deterministic performance & bundle regression guards', () => {
  it('keeps "use client" boundaries strictly scoped and excludes heavy animation runtimes', () => {
    const files = collectSourceFiles(['app', 'components', 'lib']);
    const publicUiClientFiles: string[] = [];
    const adminUiClientFiles: string[] = [];
    const errorBoundaryClientFiles: string[] = [];

    for (const file of files) {
      const rel = path.relative(ROOT, file).replace(/\\/g, '/');
      const content = fs.readFileSync(file, 'utf8');

      if (/^['"]use client['"];?/m.test(content)) {
        expect(rel, 'Pages and layouts must remain Server Components').not.toMatch(
          /\/(page|layout)\.tsx$/
        );
        if (/^app\/(?:[^/]+\/)?(?:global-)?error\.tsx$/.test(rel)) {
          errorBoundaryClientFiles.push(rel);
        } else if (rel.startsWith('components/admin/')) {
          adminUiClientFiles.push(rel);
        } else {
          publicUiClientFiles.push(rel);
        }
      }

      expect(
        content,
        `Heavy client animation runtime prohibited in ${rel}`
      ).not.toMatch(/from\s+['"](?:framer-motion|gsap|lottie-web|three)['"]/);
    }

    expect(publicUiClientFiles.length).toBeLessThanOrEqual(9);
    expect(adminUiClientFiles.length).toBeLessThanOrEqual(10);
    expect(errorBoundaryClientFiles.length).toBeLessThanOrEqual(2);
  });

  it('keeps floating WhatsApp free of bloated menu runtimes and respects compact UI client file cap', () => {
    const floatingSource = fs.readFileSync(
      path.join(ROOT, 'components', 'contact', 'FloatingContact.tsx'),
      'utf8'
    );
    expect(floatingSource).toContain('buildContextualWhatsAppHref');
    expect(floatingSource).not.toContain('DirectConnect');
    expect(fs.existsSync(path.join(ROOT, 'components', 'layout', 'HeaderContactControls.tsx'))).toBe(false);
  });

  it('keeps public image/logo assets compact and enforces priority + explicit dimensions on LCP candidates', () => {
    const publicDir = path.join(ROOT, 'public');
    const checkAssetDir = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          checkAssetDir(full);
        } else {
          const size = fs.statSync(full).size;
          const rel = path.relative(ROOT, full).replace(/\\/g, '/');
          if (/\.svg$/i.test(entry.name)) {
            expect(size, `SVG ${rel} exceeds 10 KB`).toBeLessThanOrEqual(10 * 1024);
          } else {
            expect(size, `Raster image ${rel} exceeds 100 KB`).toBeLessThanOrEqual(100 * 1024);
          }
        }
      }
    };
    checkAssetDir(publicDir);

    const advocateProfile = fs.readFileSync(
      path.join(ROOT, 'components', 'advocate', 'AdvocateProfile.tsx'),
      'utf8'
    );
    expect(advocateProfile).toContain('priority');
    expect(advocateProfile).toMatch(/width=\{512\}/);
    expect(advocateProfile).toMatch(/height=\{640\}/);

    const officePage = fs.readFileSync(
      path.join(ROOT, 'app', '[locale]', 'office', 'page.tsx'),
      'utf8'
    );
    expect(officePage).toContain('priority');
    expect(officePage).toMatch(/width=\{614\}/);
    expect(officePage).toMatch(/height=\{409\}/);
  });

  it('prunes unused font weights/styles and scopes Devanagari fonts to Marathi routes', () => {
    const layoutSource = fs.readFileSync(
      path.join(ROOT, 'app', '[locale]', 'layout.tsx'),
      'utf8'
    );
    expect(layoutSource).not.toContain("'700'");
    expect(layoutSource).not.toContain("'italic'");
    expect(layoutSource).toContain("display: 'swap'");
    expect(layoutSource).toContain("locale === 'mr'");
  });

  it('excludes static assets from proxy execution and configures asset & API cache rules', () => {
    const proxySource = fs.readFileSync(path.join(ROOT, 'proxy.ts'), 'utf8');
    expect(proxySource).toContain('_next/static');
    expect(proxySource).toContain('_next/image');
    expect(proxySource).toContain('images');
    expect(proxySource).toContain('favicon');
    expect(proxySource).toContain('robots');
    expect(proxySource).toContain('sitemap');

    const nextConfigSource = fs.readFileSync(path.join(ROOT, 'next.config.ts'), 'utf8');
    expect(nextConfigSource).toContain('/images/:path*');
    expect(nextConfigSource).toContain('/api/:path*');
    expect(nextConfigSource).toContain('no-store');
  });

  it('prevents 404 bundle bloat, preserves admin Suspense fallback, and keeps framer-motion removed', () => {
    const notFoundSource = fs.readFileSync(
      path.join(ROOT, 'components', 'common', 'NotFoundView.tsx'),
      'utf8'
    );
    expect(notFoundSource).not.toContain("from '@/content'");
    expect(notFoundSource).toContain('NOT_FOUND_COPY');

    const adminLoadingSource = fs.readFileSync(
      path.join(ROOT, 'app', 'admin', 'seo', 'loading.tsx'),
      'utf8'
    );
    expect(adminLoadingSource).not.toContain("'use client'");
    expect(adminLoadingSource).toContain('role="status"');
    expect(adminLoadingSource).toContain('aria-busy="true"');

    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    expect(pkg.dependencies?.['framer-motion']).toBeUndefined();
    expect(pkg.devDependencies?.['framer-motion']).toBeUndefined();

    const footerSource = fs.readFileSync(
      path.join(ROOT, 'components', 'layout', 'Footer.tsx'),
      'utf8'
    );
    expect(footerSource).toContain('loading="eager"');

    const homePageSource = fs.readFileSync(
      path.join(ROOT, 'app', '[locale]', 'page.tsx'),
      'utf8'
    );
    expect(homePageSource).toContain("preload('/images/hero-emblem-bg.webp'");
    expect(homePageSource).toContain("fetchPriority: 'high'");
  });
});
