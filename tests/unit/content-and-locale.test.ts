import { describe, expect, it } from 'vitest';
import { getContent, getPracticeArea, getRelatedPracticeAreas } from '@/content';
import { LEGAL_TOPIC_DEFINITIONS } from '@/content/legal-resources/topics-data';
import { SELECTIVE_TOPIC_LOCATION_SEEDS } from '@/content/legal-resources/topic-locations-data';
import { areasServedEn } from '@/content/locations/en';
import { areasServedMr } from '@/content/locations/mr';
import { ALL_LOCATION_SEEDS } from '@/content/locations/service-locations';
import { practiceLocationEn } from '@/content/practice-location/en';
import { practiceLocationMr } from '@/content/practice-location/mr';
import { PRACTICE_SLUGS } from '@/lib/constants';
import { isValidLocale, localizedPath, switchLocaleInPath } from '@/lib/utils';

const BANNED_PROMOTIONAL_PHRASES = [
  'best lawyer',
  'trusted advocates',
  'no. 1',
  'no.1',
  'number one',
  'guaranteed results',
  'guaranteed outcomes',
  'guaranteed protection',
  '100% success',
  'top-rated',
  'best legal solution',
  'free consultation',
  'free legal advice',
  'free case evaluation',
  'book now',
  'hire us',
  'get started',
  'limited time',
  'call now',
  'client satisfaction',
  '30-year title search',
  'end-to-end registration',
  'same-day service',
];

function collectKeyShape(obj: unknown, prefix = ''): string[] {
  if (Array.isArray(obj)) {
    return [`${prefix}[]`, ...obj.flatMap((item, idx) => collectKeyShape(item, `${prefix}[${idx}]`))];
  }
  if (obj && typeof obj === 'object') {
    return Object.keys(obj as Record<string, unknown>)
      .sort()
      .flatMap((key) => {
        const nextPrefix = prefix ? `${prefix}.${key}` : key;
        const val = (obj as Record<string, unknown>)[key];
        if (val && typeof val === 'object') {
          return [nextPrefix, ...collectKeyShape(val, nextPrefix)];
        }
        return [nextPrefix];
      });
  }
  return [];
}

describe('Bilingual content, structural parity, and compliance checks', () => {
  it('validates locales and transforms localized paths accurately', () => {
    expect(isValidLocale('en')).toBe(true);
    expect(isValidLocale('mr')).toBe(true);
    expect(isValidLocale('fr')).toBe(false);

    expect(localizedPath('en')).toBe('/');
    expect(localizedPath('en', 'advocates')).toBe('/advocates');
    expect(localizedPath('en', 'advocates/chandan-shirsath')).toBe('/advocates/chandan-shirsath');
    expect(localizedPath('en', 'criminal-lawyers-in-dhule')).toBe('/criminal-lawyers-in-dhule');
    expect(localizedPath('mr')).toBe('/mr');
    expect(localizedPath('mr', 'advocates')).toBe('/mr/advocates');
    expect(localizedPath('mr', 'advocates/chandan-shirsath')).toBe('/mr/advocates/chandan-shirsath');
    expect(switchLocaleInPath('/practice/civil-law', 'mr')).toBe(
      '/mr/practice/civil-law'
    );
    expect(switchLocaleInPath('/mr/office/', 'en')).toBe('/office');
    expect(switchLocaleInPath('/criminal-lawyers-in-dhule', 'mr')).toBe(
      '/mr/criminal-lawyers-in-dhule'
    );
    expect(switchLocaleInPath('/mr/criminal-lawyers-in-dhule/', 'en')).toBe(
      '/criminal-lawyers-in-dhule'
    );
  });

  it('maintains identical structural keys across English and Marathi dictionaries', () => {
    const enContent = getContent('en');
    const mrContent = getContent('mr');

    expect(collectKeyShape(enContent)).toEqual(collectKeyShape(mrContent));
    expect(collectKeyShape(areasServedEn)).toEqual(collectKeyShape(areasServedMr));
    expect(collectKeyShape(practiceLocationEn)).toEqual(collectKeyShape(practiceLocationMr));
    expect(enContent.practice.areas.map((a) => a.slug)).toEqual(
      mrContent.practice.areas.map((a) => a.slug)
    );
  });

  it('resolves all 8 practice areas in both English and Marathi', () => {
    for (const locale of ['en', 'mr'] as const) {
      const content = getContent(locale);
      expect(content.practice.areas).toHaveLength(8);
      expect(PRACTICE_SLUGS).toHaveLength(8);

      for (const slug of PRACTICE_SLUGS) {
        const area = getPracticeArea(locale, slug);
        expect(area).toBeDefined();
        expect(area?.natureOfWork.length).toBeGreaterThan(0);
        expect(area?.servicesProvided.length).toBeGreaterThan(0);

        const related = getRelatedPracticeAreas(locale, area!.relatedSlugs);
        expect(related.length).toBe(area!.relatedSlugs.length);
      }
    }
  });

  it('contains zero prohibited promotional or advertising-style claims', () => {
    const strictRegexTerms = [
      /\bbest\b/i,
      /\btop\b/i,
      /\bno\.?\s*1\b/i,
      /\bleading\b/i,
      /\bcheapest\b/i,
      /\baffordable\b/i,
      /\btrusted\b/i,
      /\bguaranteed\b/i,
      /\bwinning\b/i,
      /\bsuccess\s+rate\b/i,
      /\bresults\b/i,
    ];
    for (const bundle of [
      getContent('en'),
      getContent('mr'),
      areasServedEn,
      areasServedMr,
      practiceLocationEn,
      practiceLocationMr,
    ]) {
      const serialized = JSON.stringify(bundle).toLowerCase();
      for (const phrase of BANNED_PROMOTIONAL_PHRASES) {
        expect(serialized).not.toContain(phrase);
      }
      for (const pattern of strictRegexTerms) {
        expect(pattern.test(serialized), `Prohibited term matched ${pattern}`).toBe(false);
      }
    }
  });

  it('prevents editorial regressions: no Baglan display leakage, 30-year guarantees, Bombay Civil Courts Act, coastal-ghat, or doubled typos across locations & legal resources', () => {
    for (const seed of ALL_LOCATION_SEEDS) {
      const displayBundle = JSON.stringify({
        nameEn: seed.nameEn,
        nameMr: seed.nameMr,
        subregionLabelEn: seed.subregionLabelEn,
        subregionLabelMr: seed.subregionLabelMr,
        seoTitleEn: seed.seoTitleEn,
        seoTitleMr: seed.seoTitleMr,
        seoDescriptionEn: seed.seoDescriptionEn,
        seoDescriptionMr: seed.seoDescriptionMr,
        descriptionEn: seed.descriptionEn,
        descriptionMr: seed.descriptionMr,
        districtRelationshipEn: seed.districtRelationshipEn,
        districtRelationshipMr: seed.districtRelationshipMr,
        planningContextEn: seed.planningContextEn,
        planningContextMr: seed.planningContextMr,
        serviceExplanationEn: seed.serviceExplanationEn,
        serviceExplanationMr: seed.serviceExplanationMr,
        faqsEn: seed.faqsEn,
        faqsMr: seed.faqsMr,
        verificationNoteEn: seed.verificationNoteEn,
        verificationNoteMr: seed.verificationNoteMr,
      });
      expect(displayBundle, `Seed ${seed.slug}`).not.toMatch(/\bBaglan\b|बागलाण|coastal-ghat|30[\s-]?year|तीस\s*वर्षा/i);
    }

    const legalResourcesDump = JSON.stringify({
      topics: LEGAL_TOPIC_DEFINITIONS,
      topicLocations: SELECTIVE_TOPIC_LOCATION_SEEDS,
    });
    expect(legalResourcesDump).not.toMatch(/Bombay Civil Courts Act|notice\s+notice|30[\s-]?year|तीस\s*वर्षा/i);

    const areasAndPracticeDump = JSON.stringify({
      en: getContent('en'),
      mr: getContent('mr'),
      areasServedEn,
      areasServedMr,
      practiceLocationEn,
      practiceLocationMr,
    });
    expect(areasAndPracticeDump).not.toMatch(/\bBaglan\b|बागलाण/);
  });
});
