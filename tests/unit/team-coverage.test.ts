import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { proxy } from '@/proxy';
import {
  getAllTeamProfileMembers,
  getMatrixAdvocates,
  getPlaceholderTeamMembers,
  getPublishedTeamMemberBySlug,
  getPublishedTeamMembers,
  getTeamMemberBySlug,
  getTeamMembers,
} from '@/lib/advocate-directory';
import { buildTeamDirectoryEntityGraph } from '@/lib/entities/entity-jsonld';

describe('US-10A & US-11 Advocate Team Model, Placeholder Profiles & Governance', () => {
  it('configures a 5-position advocate team framework with 1 verified profile and 4 explicit development placeholders', () => {
    const enTeam = getTeamMembers('en');
    const mrTeam = getTeamMembers('mr');
    const matrixRecords = getMatrixAdvocates();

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
    expect(principal.isPlaceholder).toBe(false);
    expect(principal.approved).toBe(true);
    expect(principal.status).toBe('published');
    expect(principal.profileHref).toBe('/advocates/chandan-shirsath/');
    expect(publishedMr[0].profileHref).toBe('/mr/advocates/chandan-shirsath/');
    expect(principal.enrolment).toBeUndefined();
    expect(principal.qualifications).toBeUndefined();

    const placeholdersEn = getPlaceholderTeamMembers('en');
    const placeholdersMr = getPlaceholderTeamMembers('mr');
    expect(placeholdersEn).toHaveLength(4);
    expect(placeholdersMr).toHaveLength(4);
    expect(placeholdersEn.map((p) => p.name)).toEqual(['John', 'Sunny', 'Shiva', 'Modi']);
    expect(placeholdersEn.map((p) => p.slug)).toEqual(['john', 'sunny', 'shiva', 'modi']);

    for (const slot of placeholdersEn) {
      expect(slot.isPlaceholder).toBe(true);
      expect(slot.approved).toBe(false);
      expect(slot.status).toBe('pending_verification');
      expect(slot.placeholderNotice).toContain('Development Placeholder');
      expect(slot.profileHref).toBe(`/advocates/${slot.slug}/`);
      expect(slot.enrolmentStatus).toBe('pending_verification');
      expect(slot.qualifications).toBeUndefined();
      expect(slot.enrolment).toBeUndefined();
      expect(slot.bio).toBeUndefined();
      expect(slot.photo).toBeUndefined();
      expect(slot.practiceAreas).toEqual([]);
      expect(slot.districtIds).toEqual([]);
    }
  });

  it('keeps placeholder advocates excluded from getPublishedTeamMemberBySlug while resolving routes cleanly via getTeamMemberBySlug', () => {
    const foundEn = getPublishedTeamMemberBySlug('en', 'chandan-shirsath');
    const foundMr = getPublishedTeamMemberBySlug('mr', 'chandan-shirsath');
    expect(foundEn?.name).toBe('Adv. Chandan D. Shirsath');
    expect(foundMr?.name).toBe('अ‍ॅड. चंदन डी. शिरसाठ');

    for (const dummySlug of ['john', 'sunny', 'shiva', 'modi']) {
      expect(getPublishedTeamMemberBySlug('en', dummySlug)).toBeUndefined();
      expect(getPublishedTeamMemberBySlug('mr', dummySlug)).toBeUndefined();

      const slotEn = getTeamMemberBySlug('en', dummySlug);
      const slotMr = getTeamMemberBySlug('mr', dummySlug);
      expect(slotEn?.isPlaceholder).toBe(true);
      expect(slotEn?.approved).toBe(false);
      expect(slotMr?.profileHref).toBe(`/mr/advocates/${dummySlug}/`);
    }

    expect(getAllTeamProfileMembers('en')).toHaveLength(5);
    expect(getTeamMemberBySlug('en', 'nonexistent')).toBeUndefined();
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

  it('emits clean Organization + ONLY verified Person JSON-LD for /advocates/ excluding all 4 dummy placeholders', () => {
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

    const serialized = JSON.stringify(graph);
    expect(serialized).not.toMatch(/\b(John|Sunny|Shiva|Modi)\b/);
  });
});
