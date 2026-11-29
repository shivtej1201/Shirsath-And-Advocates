import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';

function srgbChannelToLinear(value: number): number {
  const srgb = value / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (
    0.2126 * srgbChannelToLinear(r) +
    0.7152 * srgbChannelToLinear(g) +
    0.0722 * srgbChannelToLinear(b)
  );
}

function contrastRatio(hexA: string, hexB: string): number {
  const lA = relativeLuminance(hexA);
  const lB = relativeLuminance(hexB);
  const lighter = Math.max(lA, lB);
  const darker = Math.min(lA, lB);
  return (lighter + 0.05) / (darker + 0.05);
}

function walkUiFiles(dirPath: string, files: string[] = []): string[] {
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      walkUiFiles(full, files);
    } else if (/\.(ts|tsx|css)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

describe('US-08 Accessibility & UX static quality invariants', () => {
  it('enforces WCAG AA contrast ratios across primary charcoal/ivory/gold/muted token pairs', () => {
    const charcoal = '#171717';
    const ivory = '#F7F3EA';
    const white = '#FFFFFF';
    const goldAccessible = '#7D5F32';
    const goldOnDark = '#B08D57';
    const muted = '#6F6A62';

    expect(contrastRatio(charcoal, ivory)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(charcoal, white)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(goldAccessible, ivory)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(goldAccessible, white)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(goldOnDark, charcoal)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(muted, ivory)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(muted, white)).toBeGreaterThanOrEqual(4.5);
  });

  it('prevents bare focus:outline-none suppression and guarantees reduced-motion CSS support', () => {
    const globalsCss = fs.readFileSync(path.join(process.cwd(), 'app', 'globals.css'), 'utf8');
    expect(globalsCss).toContain(':focus-visible');
    expect(globalsCss).toContain('@media (prefers-reduced-motion: reduce)');

    const files = [
      ...walkUiFiles(path.join(process.cwd(), 'components')),
      ...walkUiFiles(path.join(process.cwd(), 'app')),
    ];

    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      const rel = path.relative(process.cwd(), file).replace(/\\/g, '/');
      expect(
        content,
        `Avoid focus:outline-none without explicit replacement in ${rel}`
      ).not.toMatch(/focus:outline-none/);
    }
  });

  it('provides non-empty bilingual EN/MR accessibility labels and descriptive non-generic alt text', () => {
    for (const locale of ['en', 'mr'] as const) {
      const c = getContent(locale);
      expect(c.brand.skipToContent.trim().length).toBeGreaterThan(3);
      expect(c.brand.openMenuLabel.trim().length).toBeGreaterThan(3);
      expect(c.brand.closeMenuLabel.trim().length).toBeGreaterThan(3);
      expect(c.brand.switchLanguageLabel.trim().length).toBeGreaterThan(3);
      expect(c.brand.callAriaLabel.trim().length).toBeGreaterThan(3);
      expect(c.brand.whatsappAriaLabel.trim().length).toBeGreaterThan(3);
      expect(c.breadcrumbs.ariaLabel.trim().length).toBeGreaterThan(3);
      expect(c.entryDisclaimer.validationError.trim().length).toBeGreaterThan(10);

      for (const altText of [c.advocate.portraitAlt, c.office.imageAlt]) {
        const lower = altText.trim().toLowerCase();
        expect(lower.length).toBeGreaterThan(15);
        expect(['image', 'photo', 'photo1', 'banner', 'advocate image']).not.toContain(lower);
      }
    }
  });

  it('disambiguates desktop vs mobile navigation landmarks and backs modal/drawer with inert background handling', () => {
    const headerSrc = fs.readFileSync(
      path.join(process.cwd(), 'components', 'layout', 'Header.tsx'),
      'utf8'
    );
    const mobileMenuSrc = fs.readFileSync(
      path.join(process.cwd(), 'components', 'layout', 'MobileMenu.tsx'),
      'utf8'
    );
    const floatingContactSrc = fs.readFileSync(
      path.join(process.cwd(), 'components', 'contact', 'FloatingContact.tsx'),
      'utf8'
    );

    expect(headerSrc).toContain('primary navigation');
    expect(headerSrc).toContain('aria-label={brand.name}');
    expect(headerSrc).not.toContain('HeaderContactControls');
    expect(mobileMenuSrc).toContain('mobile navigation');
    expect(mobileMenuSrc).toContain('.inert = true');
    expect(mobileMenuSrc).toContain('[data-header-inert="true"]');
    expect(mobileMenuSrc).toContain('[data-floating-inert="true"]');
    expect(floatingContactSrc).toContain('aria-label={callAriaLabel}');
    expect(floatingContactSrc).toContain('aria-label={whatsappAriaLabel}');
    expect(floatingContactSrc).toContain('buildContextualWhatsAppHref');
    expect(floatingContactSrc).toContain('data-floating-controls="true"');
    expect(floatingContactSrc).toContain('data-floating-call="true"');
    expect(floatingContactSrc).toContain('data-floating-whatsapp="true"');
  });
});
