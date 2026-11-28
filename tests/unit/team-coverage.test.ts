import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { proxy } from '@/proxy';
import {
  getMatrixAdvocates,
  getPublishedTeamMemberBySlug,
  getPublishedTeamMembers,
  getTeamMembers,
} from '@/lib/advocate-directory';
import { buildTeamDirectoryEntityGraph } from '@/lib/entities/entity-jsonld';

describe('US-10A Advocate Team Model & Verification Gating', () => {
  it('configures a 4–5 advocate team framework with 1 verified profile and 4 pending slots', () => {
    const enTeam = getTeamMembers('en');
    const mrTeam = getTeamMembers('mr');
    const matrixRecords = getMatrixAdvocates();

    expect(enTeam.length).toBeGreaterThanOrEqual(4);
    expect(enTeam.length).toBeLessThanOrEqual(5);
    expect(enTeam).toHaveLength(5);
    expect(mrTeam).toHaveLength(5);
    expect(matrixRecords).toHaveLength(5);

    const publishedEn = getPublishedTeamMembers('en');
    const publishedMr = getPublishedTeamMembers('mr');
    expect(publishedEn).toHaveLength(1);
    expect(publishedMr).toHaveLength(1);

    const principal = publishedEn[0];
    expect(principal.slug).toBe('chandan-shirsath');
    expect(principal.isPrincipal).toBe(true);
    expect(principal.approved).toBe(true);
    expect(principal.status).toBe('published');
    expect(principal.profileHref).toBe('/advocates/chandan-shirsath/');
    expect(publishedMr[0].profileHref).toBe('/mr/advocates/chandan-shirsath/');
    expect(principal.enrolment).toBeUndefined();
    expect(principal.qualifications).toBeUndefined();

    const pendingSlots = enTeam.filter((member) => member.status === 'pending_verification');
    expect(pendingSlots).toHaveLength(4);
    for (const slot of pendingSlots) {
      expect(slot.approved).toBe(false);
      expect(slot.slug).toBeNull();
      expect(slot.profileHref).toBeNull();
      expect(slot.enrolmentStatus).toBe('pending_verification');
      expect(slot.qualifications).toBeUndefined();
      expect(slot.enrolment).toBeUndefined();
      expect(slot.bio).toBeUndefined();
      expect(slot.photo).toBeUndefined();
      expect(slot.practiceAreas).toEqual([]);
      expect(slot.districtIds).toEqual([]);
    }
  });

  it('resolves only verified slugs via getPublishedTeamMemberBySlug and rejects unverified slots', () => {
    const foundEn = getPublishedTeamMemberBySlug('en', 'chandan-shirsath');
    const foundMr = getPublishedTeamMemberBySlug('mr', 'chandan-shirsath');
    expect(foundEn?.name).toBe('Adv. Chandan D. Shirsath');
    expect(foundMr?.name).toBe('अ‍ॅड. चंदन डी. शिरसाठ');

    expect(getPublishedTeamMemberBySlug('en', 'associate-2')).toBeUndefined();
    expect(getPublishedTeamMemberBySlug('en', 'nonexistent')).toBeUndefined();
  });

  it('redirects legacy /advocate/, /mr/advocate/, and /en/advocate/ in 1 hop 308 to /advocates/chandan-shirsath/', () => {
    const cases = [
      {
        input: 'https://shirsathadvocates.in/advocate/',
        expectedLocation: 'https://shirsathadvocates.in/advocates/chandan-shirsath/',
      },
      {
        input: 'https://shirsathadvocates.in/mr/advocate/',
        expectedLocation: 'https://shirsathadvocates.in/mr/advocates/chandan-shirsath/',
      },
      {
        input: 'https://shirsathadvocates.in/en/advocate/',
        expectedLocation: 'https://shirsathadvocates.in/advocates/chandan-shirsath/',
      },
      {
        input: 'https://shirsathadvocates.in/advocate',
        expectedLocation: 'https://shirsathadvocates.in/advocates/chandan-shirsath/',
      },
    ];

    for (const c of cases) {
      const res = proxy(new NextRequest(new URL(c.input)));
      expect(res.status).toBe(308);
      expect(res.headers.get('location')).toBe(c.expectedLocation);
    }
  });

  it('emits clean Organization + verified Person JSON-LD for /advocates/ without unverified credentials', () => {
    const graph = buildTeamDirectoryEntityGraph({
      locale: 'en',
      title: 'Advocates & Legal Team | Shirsath & Associates',
      description: 'Team directory.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Advocates', path: '/advocates/' },
      ],
    });

    const org = graph.find((n) => n['@type'] === 'Organization');
    const people = graph.filter((n) => n['@type'] === 'Person');
    expect(org?.name).toBe('Shirsath & Associates');
    expect(people).toHaveLength(1);
    expect(people[0]?.name).toBe('Adv. Chandan D. Shirsath');
    expect(people[0]).not.toHaveProperty('hasCredential');
  });
});
