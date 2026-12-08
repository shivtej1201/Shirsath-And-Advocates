import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import {
  ADVOCATE_COVERAGE_DEFINITIONS,
  getAdvocateForDistrict,
  getAdvocateForLocation,
  getAdvocateForPage,
} from '@/lib/advocate-mapping';
import { getPublishedTeamMemberBySlug, getVerifiedAdvocatesForCoverage } from '@/lib/advocate-directory';
import { SITE_CONFIG } from '@/lib/constants';
import { getContactChannels, getDirectConnectConfig } from '@/lib/contact-directory';
import { buildAreasServedDistrictEntityGraph, buildServiceLocationEntityGraph } from '@/lib/entities/entity-jsonld';
import { getAllDistrictRecords, getAllServiceLocations, getDistrictBySlug } from '@/lib/location-directory';
import { buildContextualWhatsAppHref, buildWhatsAppPrefillMessage } from '@/lib/whatsapp';
import { proxy } from '@/proxy';

describe('Advocate Mapping, Owner Source of Truth & WhatsApp Quick Connect', () => {
  it('enforces the exact verified owner office details and keeps Availability distinct from Office Hours', () => {
    const en = getContent('en');
    const mr = getContent('mr');

    expect(SITE_CONFIG.officeAddress).toBe('Pimpalner, Tal. Sakri, Dist. Dhule 424306');
    expect(SITE_CONFIG.officePhone).toBe('7887512383');
    expect(SITE_CONFIG.officePhoneDisplay).toBe('+91 7887512383');
    expect(SITE_CONFIG.officeEmail).toBe('shirsathassociates@gmail.com');
    expect(SITE_CONFIG.availability).toBe('24/7');
    expect(SITE_CONFIG.officeHours).toBe('08:00 AM – 7:00 PM, All days');

    expect(en.office.addressValue).toBe('Pimpalner, Tal. Sakri, Dist. Dhule 424306');
    expect(en.office.phoneValue).toBe('+91 7887512383');
    expect(en.office.availabilityValue).toBe('24/7');
    expect(en.office.timingsValue).toBe('08:00 AM – 7:00 PM, All days');
    expect(en.office.languagesValue).toBe('English, Hindi and Marathi');
    expect(mr.office.addressValue).toContain('पिंपळनेर');
    expect(mr.office.phoneValue).toBe('+91 7887512383');
    expect(mr.office.availabilityValue).toBe('२४/७');
    expect(mr.office.languagesValue).toBe('इंग्रजी, हिंदी आणि मराठी');

    // Separate concepts: must never merge into "Office available 24/7"
    expect(JSON.stringify(en)).not.toMatch(/Office\s+available\s+24\/7/i);
    expect(en.office.verificationNotice).toContain('Availability is 24/7');
    expect(en.office.verificationNotice).toContain('Office Hours are 08:00 AM – 7:00 PM');

    const channels = getContactChannels('en');
    expect(channels.hasVerifiedPhone).toBe(true);
    expect(channels.phoneDisplay).toBe('7887512383');
    expect(channels.phoneHref).toBe('tel:+917887512383');
    expect(channels.whatsapp.enabled).toBe(true);
    expect(channels.whatsapp.href).toBe('https://wa.me/917887512383');
    expect(channels.hasVerifiedEmail).toBe(true);
    expect(channels.emailDisplay).toBe('shirsathassociates@gmail.com');
    expect(channels.emailHref).toBe('mailto:shirsathassociates@gmail.com');

    const dc = getDirectConnectConfig('en');
    expect(dc.whatsapp.enabled).toBe(true);
    expect(dc.email.enabled).toBe(true);
    expect(dc.email.address).toBe('shirsathassociates@gmail.com');
    expect(dc.email.href).toBe('mailto:shirsathassociates@gmail.com');
  });

  it('maps ALL 39 locations, 4 districts, and Khandesh deterministically to the right advocate with zero conflicts', () => {
    expect(ADVOCATE_COVERAGE_DEFINITIONS).toHaveLength(3);

    const dhuleSlugs = ['dhule', 'sakri', 'shirpur', 'shindkheda'];
    const nandurbarSlugs = ['nandurbar', 'shahada', 'taloda', 'navapur', 'akkalkuwa', 'akrani'];
    const nashikSlugs = [
      'nashik', 'malegaon', 'sinnar', 'niphad', 'yeola', 'nandgaon', 'chandwad',
      'deola', 'baglan', 'kalwan', 'dindori', 'peth', 'surgana', 'igatpuri', 'trimbakeshwar',
    ];
    const puneSlugs = [
      'pune', 'pune-city', 'haveli', 'maval', 'mulshi', 'shirur', 'baramati',
      'daund', 'indapur', 'bhor', 'velhe', 'purandar', 'khed', 'junnar', 'ambegaon',
    ];

    expect(getAdvocateForDistrict('dhule').slug).toBe('chandan-d-shirsath');
    expect(getAdvocateForDistrict('nandurbar').slug).toBe('chandan-d-shirsath');
    expect(getAdvocateForDistrict('khandesh').slug).toBe('chandan-d-shirsath');
    expect(getAdvocateForDistrict('nashik').slug).toBe('himanshu-sonawane');
    expect(getAdvocateForDistrict('pune').slug).toBe('yugandhara-gadage');

    for (const s of [...dhuleSlugs, ...nandurbarSlugs, 'khandesh']) {
      expect(getAdvocateForLocation(s).name.en).toBe('Adv. Chandan D. Shirsath');
    }
    for (const s of nashikSlugs) {
      expect(getAdvocateForLocation(s).name.en).toBe('Adv. Himanshu Sonawane');
    }
    for (const s of puneSlugs) {
      expect(getAdvocateForLocation(s).name.en).toBe('Adv. Yugandhara Gadage');
    }

    // Verify all 39 matrix ServiceLocations & getAdvocateForPage agree 100%
    const allLocations = getAllServiceLocations();
    expect(allLocations).toHaveLength(39);

    for (const loc of allLocations) {
      const pageAdvEn = getAdvocateForPage({ locale: 'en', pathname: loc.enHref });
      const pageAdvMr = getAdvocateForPage({ locale: 'mr', pathname: loc.mrHref });
      const covList = getVerifiedAdvocatesForCoverage({
        locale: 'en',
        districtSlug: loc.districtId,
        locationSlug: loc.slug,
      });
      expect(covList).toHaveLength(1);
      expect(pageAdvEn.advocateId).toBe(covList[0].advocateId);
      expect(pageAdvMr.advocateId).toBe(covList[0].advocateId);

      const graph = buildServiceLocationEntityGraph({
        locale: 'en',
        location: loc,
        breadcrumbs: [{ name: 'Home', path: '/' }],
      });
      const legalService = graph.find((n) => n['@type'] === 'LegalService');
      expect(JSON.stringify(legalService?.provider)).toContain(pageAdvEn.name);
      expect(JSON.stringify(legalService?.provider)).toContain(pageAdvEn.slug);
    }

    for (const d of getAllDistrictRecords()) {
      const resolved = getDistrictBySlug('en', d.slug)!;
      const pageAdv = getAdvocateForPage({ locale: 'en', districtSlug: d.slug });
      const distGraph = buildAreasServedDistrictEntityGraph({
        locale: 'en',
        district: resolved,
        breadcrumbs: [{ name: 'Home', path: '/' }],
      });
      const legalService = distGraph.find((n) => n['@type'] === 'LegalService');
      expect(JSON.stringify(legalService?.provider)).toContain(pageAdv.name);
    }
  });

  it('provides 1-hop 308 redirects for canonical advocate and Pune City routes and rejects dummy advocates', () => {
    const redirects = [
      { from: 'https://shirsathadvocates.in/advocate/', to: 'https://shirsathadvocates.in/advocates/chandan-d-shirsath' },
      { from: 'https://shirsathadvocates.in/mr/advocate/', to: 'https://shirsathadvocates.in/mr/advocates/chandan-d-shirsath' },
      { from: 'https://shirsathadvocates.in/advocates/chandan-shirsath/', to: 'https://shirsathadvocates.in/advocates/chandan-d-shirsath' },
      { from: 'https://shirsathadvocates.in/mr/advocates/chandan-shirsath/', to: 'https://shirsathadvocates.in/mr/advocates/chandan-d-shirsath' },
      { from: 'https://shirsathadvocates.in/areas-served/', to: 'https://shirsathadvocates.in/areas' },
      { from: 'https://shirsathadvocates.in/mr/areas-served/', to: 'https://shirsathadvocates.in/mr/areas' },
      { from: 'https://shirsathadvocates.in/areas-served/pune/pune-city/', to: 'https://shirsathadvocates.in/areas-served/pune/pune' },
      { from: 'https://shirsathadvocates.in/mr/areas-served/pune/pune-city/', to: 'https://shirsathadvocates.in/mr/areas-served/pune/pune' },
      { from: 'https://shirsathadvocates.in/practice/criminal-law/pune-city/', to: 'https://shirsathadvocates.in/practice/criminal-law/pune' },
      { from: 'https://shirsathadvocates.in/mr/practice/civil-law/pune-city/', to: 'https://shirsathadvocates.in/mr/practice/civil-law/pune' },
    ];
    for (const item of redirects) {
      const res = proxy(new NextRequest(new URL(item.from)));
      expect(res.status).toBe(308);
      expect(res.headers.get('location')).toBe(item.to);
    }

    expect(getPublishedTeamMemberBySlug('en', 'chandan-d-shirsath')?.name).toBe('Adv. Chandan D. Shirsath');
    expect(getPublishedTeamMemberBySlug('en', 'himanshu-sonawane')?.name).toBe('Adv. Himanshu Sonawane');
    expect(getPublishedTeamMemberBySlug('en', 'yugandhara-gadage')?.name).toBe('Adv. Yugandhara Gadage');

    for (const banned of ['john', 'sunny', 'shiva', 'modi', 'chandan-shirsath']) {
      expect(getPublishedTeamMemberBySlug('en', banned)).toBeUndefined();
    }
  });

  it('builds neutral contextual WhatsApp pre-filled links on 7887512383 without soliciting confidential facts', () => {
    const defaultMsg = buildWhatsAppPrefillMessage('en', '/');
    expect(defaultMsg).toBe(
      'Hello, I would like to enquire regarding a legal matter. Please let me know the appropriate way to share the relevant details.'
    );

    const puneHref = buildContextualWhatsAppHref({
      baseHref: 'https://wa.me/917887512383',
      locale: 'en',
      pathname: '/areas-served/pune/pune/',
    });
    expect(puneHref.startsWith('https://wa.me/917887512383?text=')).toBe(true);
    expect(decodeURIComponent(puneHref)).toContain('related to Pune');
    expect(decodeURIComponent(puneHref)).not.toMatch(/urgent|best|guarantee|confidential/i);

    const nashikMsg = buildWhatsAppPrefillMessage('en', '/areas-served/nashik/malegaon/');
    expect(nashikMsg).toContain('related to Malegaon');

    const dhuleMrMsg = buildWhatsAppPrefillMessage('mr', '/mr/areas-served/dhule/');
    expect(dhuleMrMsg).toContain('धुळे');
  });
});
