import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { getAdvocateForPage, type ResponsibleAdvocateId } from '@/lib/advocate-mapping';
import { DISTRICT_MATRIX_PRACTICE_SLUGS } from '@/lib/constants';
import { resolveContactContext } from '@/lib/contact-directory';
import { validatePageEntityConsistency } from '@/lib/entities/entity-consistency';
import { buildServiceLocationMatrixEntityGraph } from '@/lib/entities/entity-jsonld';
import {
  evaluateMatrixContentSimilarity,
  evaluateServiceLocationMatrixIndexability,
} from '@/lib/indexation-validator';
import { getAllServiceLocations, type DistrictSlug } from '@/lib/location-directory';
import {
  getAllServiceLocationMatrixEntries,
  getIndexableServiceLocationMatrixEntries,
  getMatrixExclusionSummary,
  getMatrixGovernanceReport,
  getServiceLocationEntriesForAdvocate,
  getServiceLocationEntriesForDistrict,
  getServiceLocationEntriesForLocation,
  getServiceLocationEntriesForService,
  getServiceLocationMatrixEntry,
  getServiceLocationMatrixParams,
  SERVICE_LOCATION_EXCLUSIONS,
} from '@/lib/service-location-matrix';
import { buildContextualWhatsAppHref, buildWhatsAppPrefillMessage } from '@/lib/whatsapp';

const EXPECTED_ADVOCATE_BY_DISTRICT: Record<
  DistrictSlug,
  {
    id: ResponsibleAdvocateId;
    slug: string;
    en: string;
    mr: string;
    forbiddenEn: RegExp;
    forbiddenMr: RegExp;
  }
> = {
  dhule: {
    id: 'adv-chandan-shirsath',
    slug: 'chandan-d-shirsath',
    en: 'Adv. Chandan D. Shirsath',
    mr: 'अ‍ॅड. चंदन डी. शिरसाठ',
    forbiddenEn: /Himanshu\s+Sonawane|Yugandhara\s+Gadage/i,
    forbiddenMr: /हिमांशू\s+सोनवणे|युगंधरा\s+गाडगे/i,
  },
  nandurbar: {
    id: 'adv-chandan-shirsath',
    slug: 'chandan-d-shirsath',
    en: 'Adv. Chandan D. Shirsath',
    mr: 'अ‍ॅड. चंदन डी. शिरसाठ',
    forbiddenEn: /Himanshu\s+Sonawane|Yugandhara\s+Gadage/i,
    forbiddenMr: /हिमांशू\s+सोनवणे|युगंधरा\s+गाडगे/i,
  },
  nashik: {
    id: 'adv-himanshu-sonawane',
    slug: 'himanshu-sonawane',
    en: 'Adv. Himanshu Sonawane',
    mr: 'अ‍ॅड. हिमांशू सोनवणे',
    forbiddenEn: /Chandan\s+D\.\s+Shirsath|Yugandhara\s+Gadage/i,
    forbiddenMr: /चंदन\s+डी\.\s+शिरसाठ|युगंधरा\s+गाडगे/i,
  },
  pune: {
    id: 'adv-yugandhara-gadage',
    slug: 'yugandhara-gadage',
    en: 'Adv. Yugandhara Gadage',
    mr: 'अ‍ॅड. युगंधरा गाडगे',
    forbiddenEn: /Chandan\s+D\.\s+Shirsath|Himanshu\s+Sonawane/i,
    forbiddenMr: /चंदन\s+डी\.\s+शिरसाठ|हिमांशू\s+सोनवणे/i,
  },
};

describe('Service × Location Matrix Architecture & Data Integrity', () => {
  it('computes 6 services × 39 locations = 234 unique combinations (468 EN/MR pages) with 0 exclusions', () => {
    const summary = getMatrixExclusionSummary();
    expect(summary.totalServices).toBe(6);
    expect(summary.totalLocations).toBe(39);
    expect(summary.totalDistricts).toBe(4);
    expect(summary.expectedCombinations).toBe(234);
    expect(summary.excludedCombinations).toBe(0);
    expect(summary.applicableCombinations).toBe(234);
    expect(summary.totalBilingualPages).toBe(468);
    expect(SERVICE_LOCATION_EXCLUSIONS).toHaveLength(0);

    const enAll = getAllServiceLocationMatrixEntries('en');
    const mrAll = getAllServiceLocationMatrixEntries('mr');
    expect(enAll).toHaveLength(234);
    expect(mrAll).toHaveLength(234);
    expect(getIndexableServiceLocationMatrixEntries('en')).toHaveLength(234);
    expect(getIndexableServiceLocationMatrixEntries('mr')).toHaveLength(234);
    expect(getServiceLocationMatrixParams()).toHaveLength(234);

    // Every location slug across all 39 locations is globally unique
    const locations = getAllServiceLocations();
    expect(new Set(locations.map((l) => l.slug)).size).toBe(39);
  }, 15_000);

  it('enforces single responsible advocate, zero cross-advocate leakage, unique metadata/H1/copy, and valid JSON-LD across all 468 pages', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsathadvocates.in';

    for (const locale of ['en', 'mr'] as const) {
      const entries = getAllServiceLocationMatrixEntries(locale);
      const titles = new Set<string>();
      const descriptions = new Set<string>();
      const h1s = new Set<string>();
      const intros = new Set<string>();
      const forums = new Set<string>();
      const hrefs = new Set<string>();
      const siteContent = getContent(locale);

      for (const entry of entries) {
        expect(entry.excluded).toBe(false);
        expect(entry.coverageVerified).toBe(true);
        expect(entry.validationReasons, `${entry.key} (${locale})`).toEqual([]);
        expect(entry.isIndexable).toBe(true);
        expect(entry.indexationState).toBe('INDEXABLE');
        expect(entry.httpBehavior).toBe('200_INDEXABLE');

        titles.add(entry.seoTitle);
        descriptions.add(entry.seoDescription);
        h1s.add(entry.h1);
        intros.add(entry.introParagraphs.join(' '));
        forums.add(entry.forumParagraph);
        hrefs.add(entry.href);

        // Verify strict single-advocate mapping and zero cross-advocate names
        const expected = EXPECTED_ADVOCATE_BY_DISTRICT[entry.districtSlug];
        expect(entry.advocateId).toBe(expected.id);
        expect(entry.advocateSlug).toBe(expected.slug);
        expect(entry.advocateName).toBe(locale === 'mr' ? expected.mr : expected.en);

        const serializedCopy = [
          entry.seoTitle,
          entry.seoDescription,
          entry.h1,
          entry.subtitle,
          ...entry.introParagraphs,
          ...entry.workItems,
          entry.forumParagraph,
          entry.recordsNote,
          ...entry.practicalConsiderations,
          entry.advocateRoleParagraph,
          entry.officeRelationNote,
          ...entry.faqs.flatMap((f) => [f.question, f.answer]),
        ].join(' ');
        expect(serializedCopy).not.toMatch(
          locale === 'mr' ? expected.forbiddenMr : expected.forbiddenEn
        );
        expect(serializedCopy).not.toMatch(/\b(John|Sunny|Shiva|Modi)\b/i);
        expect(serializedCopy).not.toMatch(/30[\s-]?year|तीस\s*वर्षा|केंद्र\s+केंद्र|coastal-ghat|\bBaglan\b|बागलाण/i);

        // Enforce strict domain isolation: Criminal, Family, and Banking matrix entries must never inherit property/land/MIDC clauses
        if (
          entry.serviceSlug === 'criminal-law' ||
          entry.serviceSlug === 'family-law' ||
          entry.serviceSlug === 'banking-finance'
        ) {
          expect(
            `${entry.forumParagraph} ${entry.recordsNote} ${entry.practicalConsiderations.join(' ')}`
          ).not.toMatch(/7\/12|Ferfar|MIDC|सातबारा|फेरफार|Sub-Registrar|eco-sensitive/i);
        }

        // Verify page-level advocate & contact context resolvers match
        const resolvedAdv = getAdvocateForPage({ locale, pathname: entry.href });
        expect(resolvedAdv.slug).toBe(expected.slug);

        const contactCtx = resolveContactContext({ locale, pathname: entry.href });
        expect(contactCtx.advocates).toHaveLength(1);
        expect(contactCtx.advocates[0]?.slug).toBe(expected.slug);
        expect(contactCtx.districtSlug).toBe(entry.districtSlug);
        expect(contactCtx.isCoverageVerified).toBe(true);

        // Verify JSON-LD entity consistency
        const graph = buildServiceLocationMatrixEntityGraph({
          locale,
          entry,
          breadcrumbs: [
            { name: siteContent.breadcrumbs.home, path: locale === 'mr' ? '/mr/' : '/' },
            { name: siteContent.breadcrumbs.practice, path: locale === 'mr' ? '/mr/practice/' : '/practice/' },
            { name: entry.serviceTitle, path: entry.serviceHref },
            { name: entry.locationName, path: entry.href },
          ],
        });
        const issues = validatePageEntityConsistency({
          routePath: entry.href,
          locale,
          isIndexable: true,
          expectedOrigin: 'https://shirsathadvocates.in',
          canonicalUrl: `https://shirsathadvocates.in${entry.href}`,
          htmlLang: locale === 'mr' ? 'mr-IN' : 'en-IN',
          jsonLdNodes: graph as Record<string, unknown>[],
        });
        expect(
          issues.filter((i) => i.severity === 'critical'),
          `Critical entity issues on ${entry.href}`
        ).toEqual([]);

        const serializedGraph = JSON.stringify(graph);
        expect(serializedGraph).toContain(locale === 'mr' ? expected.mr : expected.en);
        expect(serializedGraph).not.toMatch(
          locale === 'mr' ? expected.forbiddenMr : expected.forbiddenEn
        );
      }

      expect(titles.size).toBe(234);
      expect(descriptions.size).toBe(234);
      expect(h1s.size).toBe(234);
      expect(intros.size).toBe(234);
      expect(forums.size).toBe(234);
      expect(hrefs.size).toBe(234);
    }
  });

  it('provides accurate directional slices by service, location, district, and advocate with zero orphan groups', () => {
    for (const slug of DISTRICT_MATRIX_PRACTICE_SLUGS) {
      expect(getServiceLocationEntriesForService('en', slug)).toHaveLength(39);
      expect(getServiceLocationEntriesForService('mr', slug)).toHaveLength(39);
    }
    expect(getServiceLocationEntriesForService('en', 'high-court-matters')).toHaveLength(0);
    expect(getServiceLocationEntriesForService('mr', 'high-court-matters')).toHaveLength(0);
    expect(getServiceLocationEntriesForService('en', 'legal-consultation')).toHaveLength(0);
    expect(getServiceLocationEntriesForService('mr', 'legal-consultation')).toHaveLength(0);

    for (const loc of getAllServiceLocations()) {
      expect(getServiceLocationEntriesForLocation('en', loc.slug)).toHaveLength(6);
      expect(getServiceLocationEntriesForLocation('mr', loc.slug)).toHaveLength(6);
    }

    expect(getServiceLocationEntriesForDistrict('en', 'dhule')).toHaveLength(24);
    expect(getServiceLocationEntriesForDistrict('en', 'nandurbar')).toHaveLength(36);
    expect(getServiceLocationEntriesForDistrict('en', 'nashik')).toHaveLength(90);
    expect(getServiceLocationEntriesForDistrict('en', 'pune')).toHaveLength(84);

    // Chandan covers Dhule (24) + Nandurbar (36) = 60
    expect(getServiceLocationEntriesForAdvocate('en', 'adv-chandan-shirsath')).toHaveLength(60);
    expect(getServiceLocationEntriesForAdvocate('en', 'adv-himanshu-sonawane')).toHaveLength(90);
    expect(getServiceLocationEntriesForAdvocate('en', 'adv-yugandhara-gadage')).toHaveLength(84);

    const civilPune = getServiceLocationMatrixEntry('en', 'civil-law', 'pune');
    expect(civilPune?.advocateName).toBe('Adv. Yugandhara Gadage');
    expect(getServiceLocationMatrixEntry('en', 'civil-law', 'pune-city')).toBeUndefined();
    expect(getServiceLocationMatrixEntry('en', 'criminal-law', 'nonexistent-city')).toBeUndefined();
  });

  it('builds exact contextual Service + Location WhatsApp pre-filled enquiry messages', () => {
    const msgEn = buildWhatsAppPrefillMessage('en', '/practice/criminal-law/pune/');
    expect(msgEn).toBe(
      'Hello, I would like to enquire regarding a legal matter related to Criminal Law in Pune. Please let me know the appropriate way to share the relevant details.'
    );

    const hrefEn = buildContextualWhatsAppHref({
      baseHref: 'https://wa.me/917887512383',
      locale: 'en',
      pathname: '/practice/property-law/sakri/',
    });
    expect(hrefEn.startsWith('https://wa.me/917887512383?text=')).toBe(true);
    expect(decodeURIComponent(hrefEn)).toContain('Property Law in Sakri');

    const msgMr = buildWhatsAppPrefillMessage('mr', '/mr/practice/family-law/nashik/');
    expect(msgMr).toContain('नाशिक');
    expect(msgMr).toContain('कौटुंबिक कायदा');
  });

  it('enforces Phase 18 6-stage governance lifecycle, anti-doorway fingerprint threshold, and schema gating when withheld', () => {
    const govReport = getMatrixGovernanceReport();
    expect(govReport.totalServices).toBe(6);
    expect(govReport.totalLocations).toBe(39);
    expect(govReport.theoreticalPairs).toBe(234);
    expect(govReport.theoreticalCombinations).toBe(468);
    expect(govReport.applicableCombinations).toBe(468);
    expect(govReport.generated).toBe(468);
    expect(govReport.published).toBe(468);
    expect(govReport.verified).toBe(468);
    expect(govReport.indexable).toBe(468);
    expect(govReport.withheld).toBe(0);
    expect(govReport.maxProseSimilarityEn).toBeLessThanOrEqual(0.62);
    expect(govReport.maxProseSimilarityMr).toBeLessThanOrEqual(0.62);
    expect(govReport.maxFullSimilarityEn).toBeLessThanOrEqual(0.65);
    expect(govReport.maxFullSimilarityMr).toBeLessThanOrEqual(0.65);

    const sample = getServiceLocationMatrixEntry('en', 'civil-law', 'pune')!;
    const approvedRecord = {
      service: 'civil-law' as const,
      editorialStatus: 'published' as const,
      verified: true,
      approvedForPublication: true,
      approvedForIndexing: true,
      approvedDistricts: ['dhule', 'nashik', 'pune', 'nandurbar'] as const,
    };

    // Walk all 5 non-indexable lifecycle states -> strictly NOINDEX & inactive Service claims
    for (const [status, extra] of [
      ['DRAFT', { editorialStatus: 'draft' as const, verified: false, approvedForPublication: false, approvedForIndexing: false }],
      ['PENDING_REVIEW', { editorialStatus: 'pending_review' as const, verified: false, approvedForPublication: false, approvedForIndexing: false }],
      ['APPROVED', { editorialStatus: 'approved' as const, verified: false, approvedForPublication: false, approvedForIndexing: false }],
      ['PUBLISHED', { editorialStatus: 'published' as const, verified: false, approvedForPublication: true, approvedForIndexing: false }],
      ['VERIFIED', { editorialStatus: 'published' as const, verified: true, approvedForPublication: true, approvedForIndexing: false }],
    ] as const) {
      const ev = evaluateServiceLocationMatrixIndexability({
        serviceSlug: 'civil-law',
        districtSlug: 'pune',
        locationSlug: 'pune',
        locale: 'en',
        isParentLocationIndexable: true,
        hasAdvocateCoverage: true,
        serviceApproval: { ...approvedRecord, approvedDistricts: [...approvedRecord.approvedDistricts] },
        override: { service: 'civil-law', location: 'pune', ...extra },
        proseText: sample.proseFingerprintText,
        fullText: sample.fullFingerprintText,
      });
      expect(ev.indexationState).toBe(status);
      expect(ev.indexable).toBe(false);
      expect(ev.activeServiceClaim).toBe(false);
      expect(ev.httpBehavior).toBe('200_NOINDEX');
    }

    // Cloned / near-duplicate doorway content fails fingerprint check and stays non-indexable
    const clonedPairSim = evaluateMatrixContentSimilarity(
      [
        { key: 'civil-law:a', prose: sample.proseFingerprintText, fullText: sample.fullFingerprintText },
        { key: 'civil-law:b', prose: sample.proseFingerprintText, fullText: sample.fullFingerprintText },
      ],
      { maxProseSimilarity: 0.62, maxFullSimilarity: 0.65 }
    ).get('civil-law:b')!;
    expect(clonedPairSim.isUnique).toBe(false);

    const dupEval = evaluateServiceLocationMatrixIndexability({
      serviceSlug: 'civil-law',
      districtSlug: 'pune',
      locationSlug: 'pune',
      locale: 'en',
      isParentLocationIndexable: true,
      hasAdvocateCoverage: true,
      serviceApproval: { ...approvedRecord, approvedDistricts: [...approvedRecord.approvedDistricts] },
      proseText: sample.proseFingerprintText,
      fullText: sample.fullFingerprintText,
      fingerprintResult: clonedPairSim,
    });
    expect(dupEval.indexable).toBe(false);
    expect(dupEval.reasons).toContain('duplicate_doorway_fingerprint');

    // Thin content & prohibited claim rejection
    const thinEval = evaluateServiceLocationMatrixIndexability({
      serviceSlug: 'civil-law',
      districtSlug: 'pune',
      locationSlug: 'pune',
      locale: 'en',
      isParentLocationIndexable: true,
      hasAdvocateCoverage: true,
      serviceApproval: { ...approvedRecord, approvedDistricts: [...approvedRecord.approvedDistricts] },
      proseText: 'Short civil law text in Pune.',
      fullText: 'Best lawyer guaranteed win in Pune civil cases.',
    });
    expect(thinEval.indexable).toBe(false);
    expect(thinEval.reasons).toContain('thin_content');
    expect(thinEval.reasons).toContain('prohibited_claims');

    // Withheld entry suppresses Service & LegalService JSON-LD claims
    const suppressedGraph = buildServiceLocationMatrixEntityGraph({
      locale: 'en',
      entry: { ...sample, isIndexable: false, indexationState: 'VERIFIED' },
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Practice', path: '/practice/' },
        { name: sample.serviceTitle, path: sample.serviceHref },
        { name: sample.locationDisplay, path: sample.href },
      ],
    });
    const types = suppressedGraph.map((n) => n['@type']);
    expect(types).toContain('WebPage');
    expect(types).toContain('BreadcrumbList');
    expect(types).not.toContain('Service');
    expect(types).not.toContain('LegalService');
    expect(types).not.toContain('Person');
  });
});
