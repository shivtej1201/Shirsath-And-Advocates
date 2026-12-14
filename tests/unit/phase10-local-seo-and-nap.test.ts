import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { getAdvocateForDistrict, getAdvocateForLocation } from '@/lib/advocate-mapping';
import { formatEnquiryAvailabilityDisplay } from '@/lib/contact-directory';
import { SITE_CONFIG } from '@/lib/constants';
import { getSourcesForDistrict } from '@/lib/content-sources';
import {
  buildLegalServiceEntity,
  buildOrganizationEntity,
  buildServiceLocationEntityGraph,
} from '@/lib/entities/entity-jsonld';
import {
  getAllDistrictRecords,
  getAllServiceLocations,
  getPublishedServiceLocations,
  getServiceLocationBySlug,
} from '@/lib/location-directory';
import { getOfficeSnapshot, OFFICE_CONFIG } from '@/lib/office';

const REPO = path.resolve(__dirname, '..', '..');

describe('Phase 10 — Local SEO, Geographic Relevance & NAP Entity Consistency', () => {
  it('enforces single Pimpalner physical office NAP across OFFICE_CONFIG, SITE_CONFIG, and JSON-LD builders', () => {
    expect(SITE_CONFIG.siteName).toBe('Shirsath & Associates');
    expect(SITE_CONFIG.officeAddress).toBe('Pimpalner, Tal. Sakri, Dist. Dhule 424306');
    expect(OFFICE_CONFIG.postalCode).toBe('424306');
    expect(OFFICE_CONFIG.phoneDisplay).toBe('+91 7887512383');
    expect(OFFICE_CONFIG.email).toBe('shirsathassociates@gmail.com');
    expect(OFFICE_CONFIG.hasStandaloneBranchOfficesOutsideMainOffice).toBe(false);

    const enSnapshot = getOfficeSnapshot('en');
    const mrSnapshot = getOfficeSnapshot('mr');
    expect(enSnapshot.address).toContain('Pimpalner');
    expect(enSnapshot.address).toContain('424306');
    expect(enSnapshot.officeHours).toBe('08:00 AM – 7:00 PM, All days');
    expect(enSnapshot.languages).toBe('English, Hindi and Marathi');
    expect(mrSnapshot.address).toContain('पिंपळनेर');
    expect(mrSnapshot.address).toContain('४२४३०६');

    for (const entity of [
      buildOrganizationEntity('en'),
      buildOrganizationEntity('mr'),
      buildLegalServiceEntity('en'),
      buildLegalServiceEntity('mr'),
    ]) {
      const address = entity.address as Record<string, unknown>;
      const json = JSON.stringify(entity);
      expect(address.addressLocality).toBe('Pimpalner');
      expect(address.addressRegion).toBe('Maharashtra');
      expect(address.postalCode).toBe('424306');
      expect(address.addressCountry).toBe('IN');
      expect(json).not.toMatch(/424305|424001/);
      expect(json).not.toMatch(/Shirsath\s*&\s*Advocates/i);
    }
  });

  it('qualifies 24/7 enquiry availability separately from office hours and physical advocate presence on all 4 UI surfaces', () => {
    const enDisplay = formatEnquiryAvailabilityDisplay('en');
    const mrDisplay = formatEnquiryAvailabilityDisplay('mr');

    expect(enDisplay).toContain('24/7');
    expect(enDisplay.toLowerCase()).toContain('enquiry intake only');
    expect(enDisplay.toLowerCase()).toContain('appointment via pimpalner office');
    expect(mrDisplay).toContain('२४/७');
    expect(mrDisplay).toContain('फक्त चौकशी समन्वय');
    expect(mrDisplay).toContain('पिंपळनेर कार्यालयात');

    const uiSurfaces = [
      'components/contact/ContactDetails.tsx',
      'app/[locale]/office/page.tsx',
      'components/home/OfficePreview.tsx',
      'components/advocate/AdvocateProfile.tsx',
    ];
    for (const rel of uiSurfaces) {
      const src = fs.readFileSync(path.join(REPO, rel), 'utf8');
      expect(src).toContain('formatEnquiryAvailabilityDisplay(');
    }
  });

  it('keeps outstation location JSON-LD anchored strictly to Pimpalner headquarters with zero fake branch offices', () => {
    const remoteSamples = [
      { district: 'pune' as const, location: 'pune' },
      { district: 'nashik' as const, location: 'nashik' },
      { district: 'nandurbar' as const, location: 'shahada' },
    ];

    for (const sample of remoteSamples) {
      const loc = getServiceLocationBySlug(sample.district, sample.location)!;
      const nodes = buildServiceLocationEntityGraph({
        locale: 'en',
        location: loc,
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: loc.name, path: loc.enHref },
        ],
      });
      const legalServices = nodes.filter((node) => node['@type'] === 'LegalService');
      expect(legalServices.length).toBeGreaterThan(0);
      for (const ls of legalServices) {
        const address = ls.address as Record<string, unknown>;
        expect(address.addressLocality).toBe('Pimpalner');
        expect(address.postalCode).toBe('424306');
      }
    }
  });

  it('validates the exact 39-location 4-district breakdown, excluded sub-localities, advocate assignment, and court sources', () => {
    const districts = getAllDistrictRecords();
    expect(districts.map((d) => d.slug).sort()).toEqual(['dhule', 'nandurbar', 'nashik', 'pune']);

    const publishedLocations = getPublishedServiceLocations();
    const allLocations = getAllServiceLocations();
    expect(publishedLocations).toHaveLength(39);
    expect(allLocations).toHaveLength(39);

    const byDistrict = publishedLocations.reduce<Record<string, number>>((acc, loc) => {
      acc[loc.districtId] = (acc[loc.districtId] ?? 0) + 1;
      return acc;
    }, {});
    expect(byDistrict).toEqual({
      dhule: 4,
      nandurbar: 6,
      nashik: 15,
      pune: 14,
    });

    for (const loc of publishedLocations) {
      expect(loc.districtRelationshipNote.en.toLowerCase()).not.toMatch(
        /\b(?:our\s+branch\s+office|branch\s+in|separate\s+office\s+in|chamber\s+in)\b/i
      );
      expect(loc.description.en.toLowerCase()).not.toMatch(
        /\b(?:our\s+branch\s+office|four\s+offices|4\s+offices)\b/i
      );
      const assigned = getAdvocateForLocation(loc.slug);
      if (loc.districtId === 'dhule' || loc.districtId === 'nandurbar') {
        expect(assigned.slug).toBe('chandan-d-shirsath');
      } else if (loc.districtId === 'nashik') {
        expect(assigned.slug).toBe('himanshu-sonawane');
      } else {
        expect(assigned.slug).toBe('yugandhara-gadage');
      }
    }

    expect(getAdvocateForDistrict('dhule').slug).toBe('chandan-d-shirsath');
    expect(getAdvocateForDistrict('nandurbar').slug).toBe('chandan-d-shirsath');
    expect(getAdvocateForDistrict('nashik').slug).toBe('himanshu-sonawane');
    expect(getAdvocateForDistrict('pune').slug).toBe('yugandhara-gadage');

    const excludedSlugs = ['pimpri-chinchwad', 'manmad', 'dondaicha', 'deopur', 'lasalgaon', 'chakan'];
    const publishedSlugSet = new Set(publishedLocations.map((l) => l.slug));
    const sitemapUrls = sitemap().map((u) => u.url);
    for (const slug of excludedSlugs) {
      expect(publishedSlugSet.has(slug)).toBe(false);
      expect(sitemapUrls.some((u) => u.includes(`/${slug}`))).toBe(false);
    }

    expect(getSourcesForDistrict('dhule', 'en').some((s) => s.url.includes('dhule.dcourts.gov.in'))).toBe(true);
    expect(getSourcesForDistrict('nandurbar', 'en').some((s) => s.url.includes('nandurbar.dcourts.gov.in'))).toBe(true);
    expect(getSourcesForDistrict('nashik', 'en').some((s) => s.url.includes('nashik.dcourts.gov.in'))).toBe(true);
    expect(getSourcesForDistrict('pune', 'en').some((s) => s.url.includes('pune.dcourts.gov.in'))).toBe(true);
  });
});
