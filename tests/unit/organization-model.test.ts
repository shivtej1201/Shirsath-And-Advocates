import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { SITE_CONFIG } from '@/lib/constants';
import { buildCanonicalEntityModel } from '@/lib/entities/canonical-entities';
import { classifyEntityNameVariant } from '@/lib/entities/entity-consistency';
import { buildLegalServiceEntity, buildOrganizationEntity } from '@/lib/entities/entity-jsonld';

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
    expect(en.navigation.map((item) => item.label)).toEqual([
      'About',
      'Advocates',
      'Practices',
      'Office',
      'Contact',
    ]);
    expect(en.navigation.some((item) => /Areas/i.test(item.label))).toBe(false);
    expect(en.footer.areasLinkLabel).toBe('Areas');
    expect(en.breadcrumbs.areas).toBe('Areas');
    expect(en.brand.callAriaLabel).toBe('Call Shirsath & Associates');
    expect(en.brand.whatsappAriaLabel).toBe('WhatsApp Shirsath & Associates');
    expect(en.office.phoneValue).toBe('+91 7887512383');
    expect(en.office.emailValue).toBe('shirsathassociates@gmail.com');
    expect(mr.office.emailValue).toBe('shirsathassociates@gmail.com');
    expect(en.office.timingsValue).toBe('08:00 AM – 7:00 PM, All days');
    expect(en.office.languagesValue).toBe('English, Hindi and Marathi');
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
    expect(orgEn.email).toBe('shirsathassociates@gmail.com');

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

  it('enforces Maharashtra-wide client positioning, High Court Aurangabad coverage, zero district/team counts, and no Pimpalner in Home About', () => {
    const en = getContent('en');
    const mr = getContent('mr');

    expect(en.home.eyebrow).toBe('Serving Legal Needs Across Maharashtra.');
    expect(mr.home.eyebrow).toBe('महाराष्ट्रभर विधी सेवांसाठी कार्यरत.');

    const enHomeIntro = en.home.introBody.join(' ');
    expect(enHomeIntro).toContain(
      'Our team is engaged in a range of legal matters encompassing Civil and Criminal Law, with professional practice extending across various Taluka and District Courts in Maharashtra.'
    );
    expect(enHomeIntro).not.toMatch(/Pimpalner/i);
    expect(JSON.stringify(en.home.particulars)).not.toMatch(/Pimpalner/i);

    expect(en.about.lead).toContain(
      'Shirsath & Associates is a legal practice based in Maharashtra, comprising a professional legal team engaged in civil and criminal matters'
    );
    expect(en.about.lead).not.toBe(en.home.introBody[0]);

    const enSerialized = JSON.stringify(en);
    const mrSerialized = JSON.stringify(mr);
    expect(enSerialized).not.toMatch(/4 Districts|Four-District|4–5 Advocate|Legal Practice · Maharashtra/i);
    expect(mrSerialized).not.toMatch(/चार-जिल्हा|तीन अधिवक्ते|विधी सेवा · महाराष्ट्र/);

    const legalServiceEn = buildLegalServiceEntity('en');
    const areaServedStr = JSON.stringify(legalServiceEn.areaServed ?? []);
    expect(areaServedStr).toContain('Aurangabad');
    expect(areaServedStr).toContain('Chhatrapati Sambhajinagar');
    expect(JSON.stringify(legalServiceEn.address)).toContain('Pimpalner');

    // Enforce bottom-up court hierarchy: Taluka Courts -> District Courts -> High Court
    const enHierarchyBlocks = [
      en.home.factualDescription,
      en.home.serviceScopeLabel,
      ...en.home.introBody,
      en.home.coverageHeading,
      en.home.coverageSummary,
      en.about.lead,
      ...en.about.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
    ];
    expect(enHierarchyBlocks.join('\n')).toContain('Taluka and District Courts');
    for (const block of enHierarchyBlocks) {
      expect(block).not.toMatch(/High Court[^.\n]*(?:District|Taluka)/i);
      expect(block).not.toMatch(/District\s*(?:&|and|,)\s*Taluka/i);
    }

    const mrHierarchyBlocks = [
      mr.home.factualDescription,
      mr.home.serviceScopeLabel,
      ...mr.home.introBody,
      mr.home.coverageHeading,
      mr.home.coverageSummary,
      mr.about.lead,
      ...mr.about.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
    ];
    expect(mrHierarchyBlocks.join('\n')).toContain('तालुका व जिल्हा न्यायालये');
    for (const block of mrHierarchyBlocks) {
      expect(block).not.toMatch(/उच्च\s+न्यायाल[याये][^.\n]*(?:जिल्हा|तालुका)/u);
      expect(block).not.toMatch(/जिल्हा\s*(?:व|आणि)\s*तालुका/u);
    }
  });
});
