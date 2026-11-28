import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { SITE_CONFIG } from '@/lib/constants';
import { buildCanonicalEntityModel } from '@/lib/entities/canonical-entities';
import { classifyEntityNameVariant } from '@/lib/entities/entity-consistency';
import { buildOrganizationEntity } from '@/lib/entities/entity-jsonld';

const PRODUCTION_SCAN_DIRS = ['app', 'components', 'content', 'emails', 'public/logo'];
const OBSOLETE_BRAND_REGEX = /Shirsath\s*(?:&|and)\s*Advocates|Shirsath\s+Advocates|शिरसाठ\s+अँड\s+अ‍?ॅडव्होकेट्स/gi;
const CHAMBER_TERM_REGEX = /\bchambers?\b|चेंबर/gi;

function collectFiles(dirPath: string, files: string[] = []): string[] {
  if (!fs.existsSync(dirPath)) return files;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      collectFiles(full, files);
    } else if (/\.(ts|tsx|json|svg)$/i.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

describe('US-10A Shirsath & Associates Organization Model & Rebrand', () => {
  it('uses Shirsath & Associates consistently across config and EN/MR dictionaries', () => {
    const en = getContent('en');
    const mr = getContent('mr');

    expect(SITE_CONFIG.siteName).toBe('Shirsath & Associates');
    expect(SITE_CONFIG.siteNameMr).toBe('शिरसाठ अँड असोसिएट्स');
    expect(SITE_CONFIG.region).toBe('Maharashtra');
    expect(SITE_CONFIG.regionMr).toBe('महाराष्ट्र');

    expect(en.brand.name).toBe('Shirsath & Associates');
    expect(mr.brand.name).toBe('शिरसाठ अँड असोसिएट्स');
    expect(en.brand.location).toContain('Pimpalner');
    expect(mr.brand.location).toContain('पिंपळनेर');

    expect(en.footer.organizationName).toBe('Shirsath & Associates');
    expect(mr.footer.organizationName).toBe('शिरसाठ अँड असोसिएट्स');
    expect(en.footer.location).toBe('Pimpalner, Tal. Sakri, Dist. Dhule 424306');
    expect(mr.footer.location).toBe('पिंपळनेर, ता. साक्री, जि. धुळे ४२४३०६');
    expect(en.directConnect.pillLabel).toBe('Direct Connect');
    expect(en.directConnect.emailAriaLabel).toBe('Email Shirsath & Associates');
  });

  it('models Organization as multi-district legal practice without Dhule-only default identity', () => {
    const enModel = buildCanonicalEntityModel('en');
    const mrModel = buildCanonicalEntityModel('mr');
    const orgEn = buildOrganizationEntity('en');
    const orgMr = buildOrganizationEntity('mr');

    expect(enModel.organization.name).toBe('Shirsath & Associates');
    expect(mrModel.organization.name).toBe('शिरसाठ अँड असोसिएट्स');
    expect(enModel.organization.practiceStructure).toBe('multi_district_legal_practice');
    expect(enModel.teamSlotsTotal).toBe(3);

    expect(orgEn['@type']).toBe('Organization');
    expect(orgEn.name).toBe('Shirsath & Associates');
    expect(orgMr.name).toBe('शिरसाठ अँड असोसिएट्स');

    expect(JSON.stringify(orgEn.address)).toContain('Maharashtra');
    expect(JSON.stringify(orgEn.address)).toContain('Pimpalner');
    expect(JSON.stringify(orgEn.address)).toContain('424306');
    expect(orgEn.telephone).toBe('7887512383');

    expect(classifyEntityNameVariant('Shirsath & Associates')).toBe('canonical');
    expect(classifyEntityNameVariant('शिरसाठ अँड असोसिएट्स')).toBe('canonical');
    expect(classifyEntityNameVariant('Shirsath & Advocates')).toBe('needs_correction');
    expect(classifyEntityNameVariant('Shirsath Advocates')).toBe('needs_correction');
  });

  it('contains zero obsolete brand names or chamber terminology across public production assets', () => {
    const findings: string[] = [];

    for (const relDir of PRODUCTION_SCAN_DIRS) {
      const files = collectFiles(path.join(process.cwd(), relDir));
      for (const file of files) {
        const text = fs.readFileSync(file, 'utf8');
        const rel = path.relative(process.cwd(), file).replace(/\\/g, '/');

        const brandMatches = text.match(OBSOLETE_BRAND_REGEX);
        if (brandMatches) {
          findings.push(`${rel}: obsolete brand match (${brandMatches.join(', ')})`);
        }

        const chamberMatches = text.match(CHAMBER_TERM_REGEX);
        if (chamberMatches) {
          findings.push(`${rel}: obsolete chamber match (${chamberMatches.join(', ')})`);
        }
      }
    }

    expect(findings).toEqual([]);
  });
});
