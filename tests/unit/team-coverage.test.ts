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

describe('Advocate Team Model, Geographic Mapping & Governance', () => {
  it('configures the 3 verified published advocates with zero placeholder slots or dummy names', () => {
    const enTeam = getTeamMembers('en');
    const mrTeam = getTeamMembers('mr');
    const matrixRecords = getMatrixAdvocates();

    expect(enTeam).toHaveLength(3);
    expect(mrTeam).toHaveLength(3);
    expect(matrixRecords).toHaveLength(3);

    const publishedEn = getPublishedTeamMembers('en');
    const publishedMr = getPublishedTeamMembers('mr');
    expect(publishedEn).toHaveLength(3);
    expect(publishedMr).toHaveLength(3);

    expect(publishedEn.map((m) => m.slug)).toEqual([
      'chandan-d-shirsath',
      'himanshu-sonawane',
      'yugandhara-gadage',
    ]);
    expect(publishedMr.map((m) => m.profileHref)).toEqual([
      '/mr/advocates/chandan-d-shirsath/',
      '/mr/advocates/himanshu-sonawane/',
      '/mr/advocates/yugandhara-gadage/',
    ]);

    const chandan = publishedEn[0];
    expect(chandan.isPrincipal).toBe(true);
    expect(chandan.districtIds).toEqual(['dhule', 'nandurbar']);
    expect(chandan.enrolment).toBeUndefined();
    expect(chandan.qualifications).toBe('B.A. LL.B. | D.T.L. | LL.M.');
    expect(chandan.bio).toContain('Principal Advocate');
    expect(chandan.bio).toContain('Dhule (including Sakri) and Nandurbar Districts');
    expect(chandan.bio).toContain('subordinate courts');
    expect(chandan.bio).not.toContain('lowers courts');
    expect(chandan.bio).toContain('Khandesh');

    const himanshu = publishedEn[1];
    expect(himanshu.name).toBe('Adv. Himanshu Sonawane');
    expect(himanshu.districtIds).toEqual(['nashik']);
    expect(himanshu.qualifications).toBeUndefined();

    const yugandhara = publishedEn[2];
    expect(yugandhara.name).toBe('Adv. Yugandhara Gadage');
    expect(yugandhara.districtIds).toEqual(['pune']);
    expect(yugandhara.qualifications).toBeUndefined();

    expect(getPlaceholderTeamMembers('en')).toHaveLength(0);
    expect(getPlaceholderTeamMembers('mr')).toHaveLength(0);
  });

  it('keeps removed dummy slugs excluded from all advocate profile lookups', () => {
    expect(getPublishedTeamMemberBySlug('en', 'chandan-d-shirsath')?.name).toBe(
      'Adv. Chandan D. Shirsath'
    );
    expect(getPublishedTeamMemberBySlug('mr', 'chandan-d-shirsath')?.name).toBe(
      'अ‍ॅड. चंदन डी. शिरसाठ'
    );
    expect(getPublishedTeamMemberBySlug('en', 'himanshu-sonawane')?.name).toBe(
      'Adv. Himanshu Sonawane'
    );
    expect(getPublishedTeamMemberBySlug('en', 'yugandhara-gadage')?.name).toBe(
      'Adv. Yugandhara Gadage'
    );

    for (const dummySlug of ['john', 'sunny', 'shiva', 'modi', 'chandan-shirsath']) {
      expect(getPublishedTeamMemberBySlug('en', dummySlug)).toBeUndefined();
      expect(getPublishedTeamMemberBySlug('mr', dummySlug)).toBeUndefined();
      expect(getTeamMemberBySlug('en', dummySlug)).toBeUndefined();
      expect(getTeamMemberBySlug('mr', dummySlug)).toBeUndefined();
    }

    expect(getAllTeamProfileMembers('en')).toHaveLength(3);
    expect(getTeamMemberBySlug('en', 'nonexistent')).toBeUndefined();
  });

  it('redirects legacy /advocate/, /advocates/chandan-shirsath/, and Pune City alias in 1 hop 308', () => {
    const cases = [
      {
        input: 'https://shirsathadvocates.in/advocate/',
        expectedLocation: 'https://shirsathadvocates.in/advocates/chandan-d-shirsath/',
      },
      {
        input: 'https://shirsathadvocates.in/mr/advocate/',
        expectedLocation: 'https://shirsathadvocates.in/mr/advocates/chandan-d-shirsath/',
      },
      {
        input: 'https://shirsathadvocates.in/en/advocate/',
        expectedLocation: 'https://shirsathadvocates.in/advocates/chandan-d-shirsath/',
      },
      {
        input: 'https://shirsathadvocates.in/advocates/chandan-shirsath/',
        expectedLocation: 'https://shirsathadvocates.in/advocates/chandan-d-shirsath/',
      },
      {
        input: 'https://shirsathadvocates.in/mr/advocates/chandan-shirsath/',
        expectedLocation: 'https://shirsathadvocates.in/mr/advocates/chandan-d-shirsath/',
      },
      {
        input: 'https://shirsathadvocates.in/areas-served/pune/pune-city/',
        expectedLocation: 'https://shirsathadvocates.in/areas-served/pune/pune/',
      },
    ];

    for (const c of cases) {
      const res = proxy(new NextRequest(new URL(c.input)));
      expect(res.status).toBe(308);
      expect(res.headers.get('location')).toBe(c.expectedLocation);
    }
  });

  it('emits clean Organization + all 3 verified Person entities for /advocates/ without unverified credentials', () => {
    const graph = buildTeamDirectoryEntityGraph({
      locale: 'en',
      title: 'Advocates & Regional Coverage | Shirsath & Associates',
      description: 'Advocates directory.',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Advocates', path: '/advocates/' },
      ],
    });

    const org = graph.find((n) => n['@type'] === 'Organization');
    const people = graph.filter((n) => n['@type'] === 'Person');
    expect(org?.name).toBe('Shirsath & Associates');
    expect(people).toHaveLength(3);
    expect(people.map((p) => p.name)).toEqual([
      'Adv. Chandan D. Shirsath',
      'Adv. Himanshu Sonawane',
      'Adv. Yugandhara Gadage',
    ]);
    for (const person of people) {
      expect(person).not.toHaveProperty('hasCredential');
    }

    const serialized = JSON.stringify(graph);
    expect(serialized).not.toMatch(/\b(John|Sunny|Shiva|Modi)\b/);
  });
});
