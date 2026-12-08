import { describe, expect, it } from 'vitest';
import { getVerifiedAdvocatesForCoverage } from '@/lib/advocate-directory';
import { getContactChannels, resolveContactContext } from '@/lib/contact-directory';
import { getAllDistricts, getPublishedDistricts, isApprovedPublished } from '@/lib/location-directory';
import {
  getIndexablePracticeLocationEntries,
  getPracticeLocationEntry,
} from '@/lib/practice-directory';
import { buildPracticeLocationJsonLd } from '@/components/seo/LocationJsonLd';

describe('Single-source directory, approval gating, and advocate coverage context', () => {
  it('enforces approved + published status gating for indexability', () => {
    expect(isApprovedPublished('published', true)).toBe(true);
    expect(isApprovedPublished('approved', true)).toBe(false);
    expect(isApprovedPublished('pending_review', true)).toBe(false);
    expect(isApprovedPublished('published', false)).toBe(false);
    expect(isApprovedPublished('draft', false)).toBe(false);
  });

  it('resolves all 4 districts and maps each to its exact verified advocate', () => {
    const publishedDistricts = getPublishedDistricts('en');
    expect(publishedDistricts.map((d) => d.slug)).toEqual([
      'dhule',
      'nashik',
      'pune',
      'nandurbar',
    ]);

    const allDistricts = getAllDistricts('en');
    expect(allDistricts.map((d) => d.slug)).toEqual(['dhule', 'nashik', 'pune', 'nandurbar']);

    expect(
      getVerifiedAdvocatesForCoverage({ locale: 'en', districtSlug: 'dhule', practiceAreaSlug: 'criminal-law' })[0]
        ?.name
    ).toBe('Adv. Chandan D. Shirsath');
    expect(
      getVerifiedAdvocatesForCoverage({ locale: 'en', districtSlug: 'nandurbar', practiceAreaSlug: 'civil-law' })[0]
        ?.name
    ).toBe('Adv. Chandan D. Shirsath');
    expect(
      getVerifiedAdvocatesForCoverage({ locale: 'en', districtSlug: 'nashik', practiceAreaSlug: 'criminal-law' })[0]
        ?.name
    ).toBe('Adv. Himanshu Sonawane');
    expect(
      getVerifiedAdvocatesForCoverage({ locale: 'en', districtSlug: 'pune', practiceAreaSlug: 'criminal-law' })[0]
        ?.name
    ).toBe('Adv. Yugandhara Gadage');
  });

  it('publishes all 16 Practice × District SEO entries across Dhule, Pune, Nashik, and Nandurbar', () => {
    const indexableEn = getIndexablePracticeLocationEntries('en');
    expect(indexableEn).toHaveLength(16);

    const puneCrim = getPracticeLocationEntry('en', 'criminal-lawyers-in-pune');
    expect(puneCrim?.isIndexable).toBe(true);
    expect(puneCrim?.verifiedAdvocates[0]?.name).toBe('Adv. Yugandhara Gadage');

    const nashikCivil = getPracticeLocationEntry('en', 'civil-lawyers-in-nashik');
    expect(nashikCivil?.isIndexable).toBe(true);
    expect(nashikCivil?.verifiedAdvocates[0]?.name).toBe('Adv. Himanshu Sonawane');

    const nandurbarProp = getPracticeLocationEntry('en', 'property-lawyers-in-nandurbar');
    expect(nandurbarProp?.isIndexable).toBe(true);
    expect(nandurbarProp?.verifiedAdvocates[0]?.name).toBe('Adv. Chandan D. Shirsath');

    const nonExistent = getPracticeLocationEntry('en', 'criminal-lawyers-in-haveli');
    expect(nonExistent).toBeUndefined();
  });

  it('exposes verified phone/WhatsApp 7887512383 and email shirsathassociates@gmail.com by default while allowing clean explicit overrides', () => {
    const defaultChannels = getContactChannels('en');
    expect(defaultChannels.hasVerifiedPhone).toBe(true);
    expect(defaultChannels.phoneDisplay).toBe('7887512383');
    expect(defaultChannels.phoneHref).toBe('tel:+917887512383');
    expect(defaultChannels.whatsapp.href).toBe('https://wa.me/917887512383');
    expect(defaultChannels.hasVerifiedEmail).toBe(true);
    expect(defaultChannels.emailDisplay).toBe('shirsathassociates@gmail.com');
    expect(defaultChannels.emailHref).toBe('mailto:shirsathassociates@gmail.com');

    const overriddenNull = getContactChannels('en', { phone: null, email: null, whatsappNumber: null });
    expect(overriddenNull.hasVerifiedPhone).toBe(false);
    expect(overriddenNull.phoneHref).toBeNull();
    expect(overriddenNull.hasVerifiedEmail).toBe(false);
    expect(overriddenNull.emailHref).toBeNull();
    expect(overriddenNull.whatsapp.enabled).toBe(false);
    expect(overriddenNull.contactFormHref).toBe('/contact');

    const bareOfficePhone = getContactChannels('en', { phone: '7887512383' });
    expect(bareOfficePhone.phoneDisplay).toBe('7887512383');
    expect(bareOfficePhone.phoneHref).toBe('tel:+917887512383');

    const verifiedChannels = getContactChannels('en', {
      phone: '+91 98230 12345',
      email: 'office@shirsathadvocates.in',
    });
    expect(verifiedChannels.hasVerifiedPhone).toBe(true);
    expect(verifiedChannels.phoneHref).toBe('tel:+919823012345');
    expect(verifiedChannels.hasVerifiedEmail).toBe(true);
    expect(verifiedChannels.emailHref).toBe('mailto:office@shirsathadvocates.in');
  });

  it('resolves location and assigned advocate context from single source of truth for EN and MR routes', () => {
    const dhuleCrim = resolveContactContext({
      locale: 'en',
      pathname: '/criminal-lawyers-in-dhule/',
    });
    expect(dhuleCrim.districtSlug).toBe('dhule');
    expect(dhuleCrim.practiceAreaSlug).toBe('criminal-law');
    expect(dhuleCrim.isCoverageVerified).toBe(true);
    expect(dhuleCrim.advocates[0]?.name).toBe('Adv. Chandan D. Shirsath');

    const puneCrim = resolveContactContext({
      locale: 'en',
      pathname: '/criminal-lawyers-in-pune/',
    });
    expect(puneCrim.districtSlug).toBe('pune');
    expect(puneCrim.practiceAreaSlug).toBe('criminal-law');
    expect(puneCrim.isCoverageVerified).toBe(true);
    expect(puneCrim.advocates[0]?.name).toBe('Adv. Yugandhara Gadage');

    const nashikCrim = resolveContactContext({
      locale: 'mr',
      pathname: '/mr/areas-served/nashik/sinnar/',
    });
    expect(nashikCrim.districtSlug).toBe('nashik');
    expect(nashikCrim.isCoverageVerified).toBe(true);
    expect(nashikCrim.advocates[0]?.name).toBe('अ‍ॅड. हिमांशू सोनवणे');
    expect(nashikCrim.channels.contactFormHref).toBe('/mr/contact');
  });

  it('builds factual entity JSON-LD with verified responsible advocate on all Practice-Location routes', () => {
    const dhuleEntry = getPracticeLocationEntry('en', 'property-lawyers-in-dhule')!;
    const dhuleLd = buildPracticeLocationJsonLd({
      locale: 'en',
      entry: dhuleEntry,
      breadcrumbs: [{ name: 'Home', path: '/' }],
    });
    expect(dhuleLd).toHaveLength(4);
    expect(JSON.stringify(dhuleLd)).toContain('WebPage');
    expect(JSON.stringify(dhuleLd)).toContain('Property Law');
    expect(JSON.stringify(dhuleLd)).toContain('Adv. Chandan D. Shirsath');

    const puneEntry = getPracticeLocationEntry('en', 'property-lawyers-in-pune')!;
    const puneLd = buildPracticeLocationJsonLd({
      locale: 'en',
      entry: puneEntry,
      breadcrumbs: [{ name: 'Home', path: '/' }],
    });
    expect(puneLd).toHaveLength(4);
    expect(JSON.stringify(puneLd)).toContain('Adv. Yugandhara Gadage');
  });
});
