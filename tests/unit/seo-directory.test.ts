import { describe, expect, it } from 'vitest';
import { getVerifiedAdvocatesForCoverage } from '@/lib/advocate-directory';
import { getContactChannels, resolveQuickContactContext } from '@/lib/contact-directory';
import { getAllDistricts, getPublishedDistricts, isApprovedPublished } from '@/lib/location-directory';
import {
  getIndexablePracticeLocationEntries,
  getPracticeLocationEntry,
} from '@/lib/practice-directory';
import { buildPracticeLocationJsonLd } from '@/components/seo/LocationJsonLd';

describe('Single-source directory, approval gating, and Quick Contact context', () => {
  it('enforces approved + published status gating for indexability', () => {
    expect(isApprovedPublished('published', true)).toBe(true);
    expect(isApprovedPublished('approved', true)).toBe(false);
    expect(isApprovedPublished('pending_review', true)).toBe(false);
    expect(isApprovedPublished('published', false)).toBe(false);
    expect(isApprovedPublished('draft', false)).toBe(false);
  });

  it('returns only verified Dhule coverage and marks Pune, Nashik, and Nandurbar non-indexable', () => {
    const publishedDistricts = getPublishedDistricts('en');
    expect(publishedDistricts.map((d) => d.slug)).toEqual(['dhule']);

    const allDistricts = getAllDistricts('en');
    expect(allDistricts.map((d) => d.slug)).toEqual(['dhule', 'nashik', 'pune', 'nandurbar']);

    expect(
      getVerifiedAdvocatesForCoverage({ locale: 'en', districtSlug: 'dhule', practiceAreaSlug: 'criminal-law' })
    ).toHaveLength(1);
    expect(
      getVerifiedAdvocatesForCoverage({ locale: 'en', districtSlug: 'pune', practiceAreaSlug: 'criminal-law' })
    ).toHaveLength(0);
  });

  it('publishes only verified Phase 2 Dhule SEO entries and excludes unapproved Phase 2 entries', () => {
    const indexableEn = getIndexablePracticeLocationEntries('en');
    expect(indexableEn.map((item) => item.slug)).toEqual([
      'criminal-lawyers-in-dhule',
      'civil-lawyers-in-dhule',
      'family-lawyers-in-dhule',
      'property-lawyers-in-dhule',
    ]);

    const punePending = getPracticeLocationEntry('en', 'criminal-lawyers-in-pune');
    expect(punePending).toBeDefined();
    expect(punePending?.isIndexable).toBe(false);
    expect(punePending?.verifiedAdvocates).toEqual([]);

    const talukaNonExistent = getPracticeLocationEntry('en', 'criminal-lawyers-in-haveli');
    expect(talukaNonExistent).toBeUndefined();
  });

  it('emits tel: and mailto: channels strictly only when verified contact details are provided', () => {
    const unverifiedChannels = getContactChannels('en', { phone: null, email: null });
    expect(unverifiedChannels.hasVerifiedPhone).toBe(false);
    expect(unverifiedChannels.phoneHref).toBeNull();
    expect(unverifiedChannels.hasVerifiedEmail).toBe(false);
    expect(unverifiedChannels.emailHref).toBeNull();
    expect(unverifiedChannels.contactFormHref).toBe('/contact/');

    const verifiedChannels = getContactChannels('en', {
      phone: '+91 98230 12345',
      email: 'chamber@shirsathadvocates.in',
    });
    expect(verifiedChannels.hasVerifiedPhone).toBe(true);
    expect(verifiedChannels.phoneHref).toBe('tel:+919823012345');
    expect(verifiedChannels.hasVerifiedEmail).toBe(true);
    expect(verifiedChannels.emailHref).toBe('mailto:chamber@shirsathadvocates.in');
  });

  it('resolves Quick Contact context from single source of truth for EN and MR routes', () => {
    const dhuleCrim = resolveQuickContactContext({
      locale: 'en',
      pathname: '/criminal-lawyers-in-dhule/',
    });
    expect(dhuleCrim.districtSlug).toBe('dhule');
    expect(dhuleCrim.practiceAreaSlug).toBe('criminal-law');
    expect(dhuleCrim.isCoverageVerified).toBe(true);
    expect(dhuleCrim.advocates[0]?.name).toBe('Adv. Chandan D. Shirsath');

    const puneCrim = resolveQuickContactContext({
      locale: 'en',
      pathname: '/criminal-lawyers-in-pune/',
    });
    expect(puneCrim.districtSlug).toBe('pune');
    expect(puneCrim.practiceAreaSlug).toBe('criminal-law');
    expect(puneCrim.isCoverageVerified).toBe(false);
    expect(puneCrim.advocates).toHaveLength(0);

    const mrPractice = resolveQuickContactContext({
      locale: 'mr',
      pathname: '/mr/practice/property-law/',
    });
    expect(mrPractice.districtSlug).toBe('dhule');
    expect(mrPractice.practiceAreaSlug).toBe('property-law');
    expect(mrPractice.channels.contactFormHref).toBe('/mr/contact/');
  });

  it('builds factual entity JSON-LD only for approved practice-location entries', () => {
    const dhuleEntry = getPracticeLocationEntry('en', 'property-lawyers-in-dhule')!;
    const dhuleLd = buildPracticeLocationJsonLd({
      locale: 'en',
      entry: dhuleEntry,
      breadcrumbs: [{ name: 'Home', path: '/' }],
    });
    expect(dhuleLd).toHaveLength(3);
    expect(JSON.stringify(dhuleLd)).toContain('WebPage');
    expect(JSON.stringify(dhuleLd)).toContain('Property Law');
    expect(JSON.stringify(dhuleLd)).toContain('Adv. Chandan D. Shirsath');

    const puneEntry = getPracticeLocationEntry('en', 'property-lawyers-in-pune')!;
    const puneLd = buildPracticeLocationJsonLd({
      locale: 'en',
      entry: puneEntry,
      breadcrumbs: [{ name: 'Home', path: '/' }],
    });
    expect(puneLd).toHaveLength(2);
    expect(JSON.stringify(puneLd)).toContain('WebPage');
    expect(JSON.stringify(puneLd)).not.toContain('LegalService');
  });
});
