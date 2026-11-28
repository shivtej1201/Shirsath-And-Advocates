import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { PRACTICE_SLUGS } from '@/lib/constants';
import {
  buildCanonicalEntityModel,
  getApprovedSameAsProfiles,
  getEntityIds,
} from '@/lib/entities/canonical-entities';
import {
  classifyEntityNameVariant,
  validatePageEntityConsistency,
} from '@/lib/entities/entity-consistency';
import {
  buildAreasServedDistrictEntityGraph,
  buildBreadcrumbEntity,
  buildContactPageEntityGraph,
  buildHomeEntityGraph,
  buildOrganizationEntity,
  buildPersonEntity,
  buildPracticeLocationEntityGraph,
  buildServiceEntity,
  buildVerifiedPlaceEntity,
  buildWebsiteEntity,
} from '@/lib/entities/entity-jsonld';
import { getDistrictBySlug } from '@/lib/location-directory';
import { getPracticeLocationEntry } from '@/lib/practice-directory';

describe('US-07 GEO / Entity / Knowledge-Graph readiness', () => {
  const originalEnv = {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    VERCEL_ENV: process.env.VERCEL_ENV,
    NEXT_PUBLIC_VERIFIED_CHAMBER_PHONE: process.env.NEXT_PUBLIC_VERIFIED_CHAMBER_PHONE,
    NEXT_PUBLIC_VERIFIED_CHAMBER_EMAIL: process.env.NEXT_PUBLIC_VERIFIED_CHAMBER_EMAIL,
    NEXT_PUBLIC_VERIFIED_SAME_AS: process.env.NEXT_PUBLIC_VERIFIED_SAME_AS,
  };

  beforeEach(() => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsathadvocates.in';
    process.env.VERCEL_ENV = 'production';
    delete process.env.NEXT_PUBLIC_VERIFIED_CHAMBER_PHONE;
    delete process.env.NEXT_PUBLIC_VERIFIED_CHAMBER_EMAIL;
    delete process.env.NEXT_PUBLIC_VERIFIED_SAME_AS;
  });

  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_URL = originalEnv.NEXT_PUBLIC_SITE_URL;
    process.env.VERCEL_ENV = originalEnv.VERCEL_ENV;
    process.env.NEXT_PUBLIC_VERIFIED_CHAMBER_PHONE = originalEnv.NEXT_PUBLIC_VERIFIED_CHAMBER_PHONE;
    process.env.NEXT_PUBLIC_VERIFIED_CHAMBER_EMAIL = originalEnv.NEXT_PUBLIC_VERIFIED_CHAMBER_EMAIL;
    process.env.NEXT_PUBLIC_VERIFIED_SAME_AS = originalEnv.NEXT_PUBLIC_VERIFIED_SAME_AS;
  });

  it('produces identical deterministic canonical entity @ids across English and Marathi without /en/ or localhost', () => {
    const enIds = getEntityIds('https://shirsathadvocates.in');
    const mrModel = buildCanonicalEntityModel('mr');
    const enModel = buildCanonicalEntityModel('en');

    expect(enIds.website).toBe('https://shirsathadvocates.in/#website');
    expect(enIds.organization).toBe('https://shirsathadvocates.in/#organization');
    expect(enIds.legalService).toBe('https://shirsathadvocates.in/#legal-service');
    expect(enIds.person).toBe('https://shirsathadvocates.in/#principal-advocate');
    expect(enIds.location('dhule')).toBe('https://shirsathadvocates.in/#place-dhule');

    expect(enModel.ids.person).toBe(mrModel.ids.person);
    expect(enModel.ids.organization).toBe(mrModel.ids.organization);
    expect(enModel.ids.website).toBe(mrModel.ids.website);
    expect(enModel.ids.legalService).toBe(mrModel.ids.legalService);

    const serializedBoth = JSON.stringify([
      buildWebsiteEntity('en'),
      buildWebsiteEntity('mr'),
      buildOrganizationEntity('en'),
      buildOrganizationEntity('mr'),
      buildPersonEntity('en'),
      buildPersonEntity('mr'),
    ]);
    expect(serializedBoth).not.toMatch(/localhost|127\.0\.0\.1|vercel\.app|\/en\//i);
  });

  it('keeps Advocate Person factual, omits pending credentials/phone/email, and resolves 6 verified practice areas only', () => {
    const personEn = buildPersonEntity('en');
    const enContent = getContent('en');

    expect(personEn.name).toBe('Adv. Chandan D. Shirsath');
    expect(personEn.alternateName).toBe('अ‍ॅड. चंदन डी. शिरसाठ');
    expect(personEn.knowsAbout).toEqual(enContent.practice.areas.map((a) => a.title));
    expect(personEn.knowsAbout).toHaveLength(PRACTICE_SLUGS.length);
    expect(personEn).not.toHaveProperty('hasCredential');
    expect(personEn).not.toHaveProperty('telephone');
    expect(personEn).not.toHaveProperty('email');
    expect(personEn).not.toHaveProperty('sameAs');
  });

  it('permits Dhule geographic entities only and blocks pending Pune, Nashik, and Nandurbar from LegalService and areaServed', () => {
    expect(buildVerifiedPlaceEntity('en', 'dhule')).not.toBeNull();
    expect(buildVerifiedPlaceEntity('en', 'pune')).toBeNull();
    expect(buildVerifiedPlaceEntity('en', 'nashik')).toBeNull();
    expect(buildVerifiedPlaceEntity('en', 'nandurbar')).toBeNull();

    const dhuleDistrict = getDistrictBySlug('en', 'dhule')!;
    const puneDistrict = getDistrictBySlug('en', 'pune')!;

    const dhuleGraph = buildAreasServedDistrictEntityGraph({
      locale: 'en',
      district: dhuleDistrict,
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Areas Served', path: '/areas-served/' },
        { name: 'Dhule', path: '/areas-served/dhule/' },
      ],
    });
    expect(dhuleGraph.some((n) => n['@type'] === 'LegalService')).toBe(true);
    expect(JSON.stringify(dhuleGraph)).toContain('Dhule');
    expect(JSON.stringify(dhuleGraph)).not.toMatch(/Pune|Nashik|Nandurbar/i);

    const puneGraph = buildAreasServedDistrictEntityGraph({
      locale: 'en',
      district: puneDistrict,
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Areas Served', path: '/areas-served/' },
        { name: 'Pune', path: '/areas-served/pune/' },
      ],
    });
    expect(puneGraph.some((n) => n['@type'] === 'LegalService')).toBe(false);
    expect(puneGraph.map((n) => n['@type'])).toEqual(['WebPage', 'BreadcrumbList']);
    expect(JSON.stringify(puneGraph)).not.toContain('areaServed');
  });

  it('enforces sameAs governance, rejects placeholder contact data, and suppresses LegalService on pending practice-location routes', () => {
    expect(getApprovedSameAsProfiles(undefined)).toEqual([]);
    expect(
      getApprovedSameAsProfiles(
        'https://facebook.com/test, https://justdial.com/dhule/test, http://localhost:3000/x, https://lawrato.com/adv'
      )
    ).toEqual([]);
    expect(getApprovedSameAsProfiles('https://barcouncil.example.org/official-profile')).toEqual([
      'https://barcouncil.example.org/official-profile',
    ]);

    process.env.NEXT_PUBLIC_VERIFIED_CHAMBER_PHONE = 'Pending verification';
    process.env.NEXT_PUBLIC_VERIFIED_CHAMBER_EMAIL = 'tbd@example.com';
    const contactGraph = buildContactPageEntityGraph({
      locale: 'en',
      title: 'Contact | Shirsath & Associates',
      description: 'Official office correspondence instructions.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Contact', path: '/contact/' },
      ],
    });
    const contactSerialized = JSON.stringify(contactGraph);
    expect(contactSerialized).not.toContain('telephone');
    expect(contactSerialized).not.toContain('tbd@example.com');

    const puneCrim = getPracticeLocationEntry('en', 'criminal-lawyers-in-pune')!;
    const pendingPlGraph = buildPracticeLocationEntityGraph({
      locale: 'en',
      entry: puneCrim,
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Areas Served', path: '/areas-served/' },
        { name: 'Pune', path: '/areas-served/pune/' },
        { name: 'Criminal Law — Pune', path: '/criminal-lawyers-in-pune/' },
      ],
    });
    expect(pendingPlGraph.some((n) => n['@type'] === 'LegalService')).toBe(false);
  });

  it('passes full entity consistency validation across EN/MR home, service, breadcrumb, and Dhule practice-location graphs', () => {
    const enHomeNodes = buildHomeEntityGraph({
      locale: 'en',
      title: getContent('en').seo.pages.home.title,
      description: getContent('en').seo.pages.home.description,
    });
    const mrHomeNodes = buildHomeEntityGraph({
      locale: 'mr',
      title: getContent('mr').seo.pages.home.title,
      description: getContent('mr').seo.pages.home.description,
    });

    expect(
      validatePageEntityConsistency({
        routePath: '/',
        locale: 'en',
        isIndexable: true,
        expectedOrigin: 'https://shirsathadvocates.in',
        canonicalUrl: 'https://shirsathadvocates.in/',
        htmlLang: 'en-IN',
        jsonLdNodes: enHomeNodes,
      })
    ).toEqual([]);

    expect(
      validatePageEntityConsistency({
        routePath: '/mr/',
        locale: 'mr',
        isIndexable: true,
        expectedOrigin: 'https://shirsathadvocates.in',
        canonicalUrl: 'https://shirsathadvocates.in/mr/',
        htmlLang: 'mr-IN',
        jsonLdNodes: mrHomeNodes,
      })
    ).toEqual([]);

    const crimDhule = getPracticeLocationEntry('en', 'criminal-lawyers-in-dhule')!;
    const dhuleNodes = buildPracticeLocationEntityGraph({
      locale: 'en',
      entry: crimDhule,
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Areas Served', path: '/areas-served/' },
        { name: 'Dhule', path: '/areas-served/dhule/' },
        { name: crimDhule.copy!.h1, path: crimDhule.href },
      ],
    });

    expect(
      validatePageEntityConsistency({
        routePath: '/criminal-lawyers-in-dhule/',
        locale: 'en',
        isIndexable: true,
        expectedOrigin: 'https://shirsathadvocates.in',
        canonicalUrl: 'https://shirsathadvocates.in/criminal-lawyers-in-dhule/',
        htmlLang: 'en-IN',
        jsonLdNodes: dhuleNodes,
      })
    ).toEqual([]);

    expect(() =>
      buildServiceEntity({
        locale: 'en',
        subpath: 'practice/criminal-law',
        practiceSlug: 'criminal-law',
        serviceName: 'Criminal Law',
        description: 'Criminal defence scope.',
      })
    ).not.toThrow();

    const breadcrumbs = buildBreadcrumbEntity([
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about/' },
    ]);
    expect(breadcrumbs['@id']).toBe('https://shirsathadvocates.in/about/#breadcrumb');
  });

  it('classifies canonical vs drift entity name variants cleanly', () => {
    expect(classifyEntityNameVariant('Adv. Chandan D. Shirsath')).toBe('canonical');
    expect(classifyEntityNameVariant('Shirsath & Associates')).toBe('canonical');
    expect(classifyEntityNameVariant('Shirsath & Associates, Maharashtra')).toBe('acceptable_contextual');
    expect(classifyEntityNameVariant('Advocate Chandan D. Shirsath')).toBe('needs_correction');
    expect(classifyEntityNameVariant('Shirsath & Advocates')).toBe('needs_correction');
    expect(classifyEntityNameVariant('Shirsath and Advocates')).toBe('needs_correction');
  });
});
