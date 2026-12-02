import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { getContent } from '@/content';
import {
  SELECTIVE_TOPIC_LOCATION_SEEDS,
} from '@/content/legal-resources/topic-locations-data';
import {
  LEGAL_TOPIC_DEFINITIONS,
  WITHHELD_TOPIC_CANDIDATES,
} from '@/content/legal-resources/topics-data';
import { getAdvocateForPage } from '@/lib/advocate-mapping';
import { LOCALES, getSiteUrl } from '@/lib/constants';
import { resolveContactContext } from '@/lib/contact-directory';
import { validatePageEntityConsistency } from '@/lib/entities/entity-consistency';
import {
  buildLegalResourcesHubEntityGraph,
  buildLegalTopicEntityGraph,
  buildTopicLocationEntityGraph,
} from '@/lib/entities/entity-jsonld';
import { PROHIBITED_SEO_PATTERNS } from '@/lib/indexation-validator';
import {
  evaluateTopicGovernanceCandidate,
  getAllLegalTopics,
  getAllTopicLocationEntries,
  getIndexableLegalTopics,
  getIndexableTopicLocationEntries,
  getLegalResourcesSummary,
  getLegalResourcesUi,
  getLegalTopicBySlug,
  getTopicLocationEntry,
  getWithheldTopicCandidates,
  isWithheldTopicSlug,
} from '@/lib/legal-topics';
import { localizedPath } from '@/lib/utils';
import { buildWhatsAppPrefillMessage } from '@/lib/whatsapp';

const DUMMY_NAMES_REGEX =
  /\b(?:John|Sunny|Shiva|Modi)\b|(?:^|[^\u0900-\u097F])(?:जॉन|सनी|शिवा|मोदी)(?=$|[^\u0900-\u097F])/i;
const OBSOLETE_BRAND_REGEX = /Shirsath\s*(?:&|and)\s*Advocates?|\bchambers?\b|चेंबर/i;

describe('Legal Topics, Selective Topic x Location & Expansion Governance', () => {
  it('maintains 36 candidate topics (26 indexable + 10 withheld) and 32 selective Topic x Location pairs', () => {
    const summary = getLegalResourcesSummary();
    expect(summary.topicsCandidateCount).toBe(36);
    expect(summary.topicsWithheldCount).toBe(10);
    expect(summary.topicsApplicableCount).toBe(26);
    expect(summary.topicsPublishedCount).toBe(26);
    expect(summary.topicsVerifiedCount).toBe(26);
    expect(summary.topicsIndexableCount).toBe(26);
    expect(summary.topicLocationsApplicableCount).toBe(32);
    expect(summary.topicLocationsPublishedCount).toBe(32);
    expect(summary.topicLocationsVerifiedCount).toBe(32);
    expect(summary.topicLocationsIndexableCount).toBe(32);
    expect(summary.totalBilingualIndexableRoutes).toBe(118); // 2 hub + 52 topics + 64 pairs

    expect(LEGAL_TOPIC_DEFINITIONS).toHaveLength(26);
    expect(WITHHELD_TOPIC_CANDIDATES).toHaveLength(10);
    expect(SELECTIVE_TOPIC_LOCATION_SEEDS).toHaveLength(32);

    // Every withheld candidate must stay blocked/404 and outside sitemap
    const sitemapPaths = new Set(sitemap().map((item) => new URL(item.url).pathname));
    for (const withheld of getWithheldTopicCandidates()) {
      expect(withheld.indexabilityStatus).toBe('WITHHELD');
      expect(isWithheldTopicSlug(withheld.slug)).toBe(true);
      expect(getLegalTopicBySlug('en', withheld.slug)).toBeUndefined();
      expect(getLegalTopicBySlug('mr', withheld.slug)).toBeUndefined();
      expect(sitemapPaths.has(`/legal-resources/${withheld.slug}/`)).toBe(false);
      expect(sitemapPaths.has(`/mr/legal-resources/${withheld.slug}/`)).toBe(false);
    }
  }, 15_000);

  it('enforces uniqueness, zero prohibited claims, zero dummy names, and clean bilingual parity on all 26 topics & 32 selective pairs', () => {
    const enTopics = getAllLegalTopics('en');
    const mrTopics = getAllLegalTopics('mr');
    expect(enTopics).toHaveLength(26);
    expect(mrTopics).toHaveLength(26);

    for (const topic of [...enTopics, ...mrTopics]) {
      expect(topic.isIndexable).toBe(true);
      expect(topic.indexationState).toBe('INDEXABLE');
      expect(topic.httpBehavior).toBe('200_INDEXABLE');
      expect(topic.validationReasons).toEqual([]);
      expect(topic.maxProseSimilarity).toBeLessThanOrEqual(0.55);
      expect(topic.maxFullSimilarity).toBeLessThanOrEqual(0.55);
      expect(topic.proseWordCount).toBeGreaterThanOrEqual(topic.locale === 'mr' ? 140 : 180);

      const combined = `${topic.seoTitle} ${topic.seoDescription} ${topic.h1} ${topic.fullFingerprintText}`;
      for (const pattern of PROHIBITED_SEO_PATTERNS) {
        expect(combined, `${topic.slug} matched prohibited ${pattern}`).not.toMatch(pattern);
      }
      expect(combined).not.toMatch(DUMMY_NAMES_REGEX);
      expect(combined).not.toMatch(OBSOLETE_BRAND_REGEX);
    }

    const enPairs = getAllTopicLocationEntries('en');
    const mrPairs = getAllTopicLocationEntries('mr');
    expect(enPairs).toHaveLength(32);
    expect(mrPairs).toHaveLength(32);

    for (const pair of [...enPairs, ...mrPairs]) {
      expect(pair.validationReasons, `${pair.key} (${pair.locale})`).toEqual([]);
      expect(pair.isIndexable, `${pair.key} (${pair.locale})`).toBe(true);
      expect(pair.indexationState).toBe('INDEXABLE');
      expect(pair.maxProseSimilarity).toBeLessThanOrEqual(0.45);
      expect(pair.maxFullSimilarity).toBeLessThanOrEqual(0.55);
      expect(pair.proseWordCount).toBeGreaterThanOrEqual(pair.locale === 'mr' ? 140 : 180);

      const combined = `${pair.seoTitle} ${pair.seoDescription} ${pair.h1} ${pair.fullFingerprintText}`;
      for (const pattern of PROHIBITED_SEO_PATTERNS) {
        expect(combined, `${pair.key} matched prohibited ${pattern}`).not.toMatch(pattern);
      }
      expect(combined).not.toMatch(DUMMY_NAMES_REGEX);
      expect(combined).not.toMatch(OBSOLETE_BRAND_REGEX);
    }
  });

  it('maps authoritative single advocate, WhatsApp prefill, and contact context on every Topic & Selective Topic x Location route', () => {
    const expectedByDistrict = {
      pune: 'adv-yugandhara-gadage',
      nashik: 'adv-himanshu-sonawane',
      dhule: 'adv-chandan-shirsath',
      nandurbar: 'adv-chandan-shirsath',
    } as const;

    for (const entry of getIndexableTopicLocationEntries('en')) {
      expect(entry.advocateId).toBe(expectedByDistrict[entry.districtSlug]);

      const advFromPage = getAdvocateForPage({ locale: 'en', pathname: entry.href });
      expect(advFromPage.advocateId).toBe(expectedByDistrict[entry.districtSlug]);

      const contactCtx = resolveContactContext({ locale: 'en', pathname: entry.href });
      expect(contactCtx.practiceAreaSlug).toBe(entry.practiceSlug);
      expect(contactCtx.districtSlug).toBe(entry.districtSlug);
      expect(contactCtx.advocates).toHaveLength(1);
      expect(contactCtx.advocates[0]?.advocateId).toBe(expectedByDistrict[entry.districtSlug]);

      const waMsgEn = buildWhatsAppPrefillMessage('en', entry.href);
      expect(waMsgEn).toContain(entry.topicTitle);
      expect(waMsgEn).not.toMatch(/free|guaranteed|urgent|instant|win/i);

      const mrPair = getTopicLocationEntry('mr', entry.topicSlug, entry.locationSlug);
      expect(mrPair).toBeDefined();
      const waMsgMr = buildWhatsAppPrefillMessage('mr', mrPair!.href);
      expect(waMsgMr).toContain(mrPair!.topicTitle);
    }

    const topicWaEn = buildWhatsAppPrefillMessage(
      'en',
      '/legal-resources/bail/'
    );
    expect(topicWaEn).toContain('Bail');
  });

  it('validates clean JSON-LD entity consistency across Hub, all 18 Topics, and all 18 Selective Pairs in EN & MR', () => {
    const origin = getSiteUrl();

    for (const locale of LOCALES) {
      const content = getContent(locale);
      const ui = getLegalResourcesUi(locale);
      const homePath = localizedPath(locale);
      const hubPath = localizedPath(locale, 'legal-resources');
      const topics = getIndexableLegalTopics(locale);
      const topicLocations = getIndexableTopicLocationEntries(locale);

      const hubGraph = buildLegalResourcesHubEntityGraph({
        locale,
        title: ui.hubSeoTitle,
        description: ui.hubSeoDescription,
        topics,
        topicLocations,
        breadcrumbs: [
          { name: content.breadcrumbs.home, path: homePath },
          { name: content.breadcrumbs.legalResources ?? ui.backToHubLabel, path: hubPath },
        ],
      });
      expect(
        validatePageEntityConsistency({
          routePath: hubPath,
          locale,
          isIndexable: true,
          expectedOrigin: origin,
          canonicalUrl: `${origin}${hubPath}`,
          htmlLang: locale === 'mr' ? 'mr-IN' : 'en-IN',
          jsonLdNodes: hubGraph,
        })
      ).toEqual([]);

      for (const topic of topics) {
        const graph = buildLegalTopicEntityGraph({
          locale,
          entry: topic,
          breadcrumbs: [
            { name: content.breadcrumbs.home, path: homePath },
            { name: content.breadcrumbs.legalResources ?? ui.backToHubLabel, path: hubPath },
            { name: topic.title, path: topic.href },
          ],
        });
        expect(
          validatePageEntityConsistency({
            routePath: topic.href,
            locale,
            isIndexable: true,
            expectedOrigin: origin,
            canonicalUrl: `${origin}${topic.href}`,
            htmlLang: locale === 'mr' ? 'mr-IN' : 'en-IN',
            jsonLdNodes: graph,
          })
        ).toEqual([]);
      }

      for (const tl of topicLocations) {
        const graph = buildTopicLocationEntityGraph({
          locale,
          entry: tl,
          breadcrumbs: [
            { name: content.breadcrumbs.home, path: homePath },
            { name: content.breadcrumbs.legalResources ?? ui.backToHubLabel, path: hubPath },
            { name: tl.topicTitle, path: tl.topicHref },
            { name: tl.locationDisplay, path: tl.href },
          ],
        });
        expect(
          validatePageEntityConsistency({
            routePath: tl.href,
            locale,
            isIndexable: true,
            expectedOrigin: origin,
            canonicalUrl: `${origin}${tl.href}`,
            htmlLang: locale === 'mr' ? 'mr-IN' : 'en-IN',
            jsonLdNodes: graph,
          })
        ).toEqual([]);
      }
    }
  });

  it('enforces 6-stage lifecycle negative gates + withheld 404 + suppressed schema on non-indexable topics', () => {
    const validProseEn = 'word '.repeat(200);
    const validProseMr = 'शब्द '.repeat(160);

    expect(
      evaluateTopicGovernanceCandidate({
        topicSlug: 'contract-disputes',
        practiceSlug: 'civil-law',
        hasPracticeScope: true,
        withheldReason: 'overlapping_scope',
        editorialStatus: 'published',
        verified: true,
        approvedForPublication: true,
        approvedForIndexing: true,
        hasEnContent: true,
        hasMrContent: true,
        enProse: validProseEn,
        mrProse: validProseMr,
      })
    ).toMatchObject({
      indexationState: 'WITHHELD',
      httpBehavior: '404_NOT_FOUND',
      indexable: false,
    });

    for (const [status, expectedState] of [
      ['draft', 'DRAFT'],
      ['pending_review', 'PENDING_REVIEW'],
      ['approved', 'APPROVED'],
    ] as const) {
      const res = evaluateTopicGovernanceCandidate({
        topicSlug: 'sample-topic',
        practiceSlug: 'civil-law',
        hasPracticeScope: true,
        editorialStatus: status,
        verified: true,
        approvedForPublication: true,
        approvedForIndexing: true,
        hasEnContent: true,
        hasMrContent: true,
        enProse: validProseEn,
        mrProse: validProseMr,
      });
      expect(res.indexationState).toBe(expectedState);
      expect(res.indexable).toBe(false);
    }

    const publishedNotVerified = evaluateTopicGovernanceCandidate({
      topicSlug: 'sample-topic',
      practiceSlug: 'civil-law',
      hasPracticeScope: true,
      editorialStatus: 'published',
      verified: false,
      approvedForPublication: true,
      approvedForIndexing: true,
      hasEnContent: true,
      hasMrContent: true,
      enProse: validProseEn,
      mrProse: validProseMr,
    });
    expect(publishedNotVerified.indexationState).toBe('PUBLISHED');
    expect(publishedNotVerified.indexable).toBe(false);

    const verifiedNotIndexed = evaluateTopicGovernanceCandidate({
      topicSlug: 'sample-topic',
      practiceSlug: 'civil-law',
      hasPracticeScope: true,
      editorialStatus: 'published',
      verified: true,
      approvedForPublication: true,
      approvedForIndexing: false,
      hasEnContent: true,
      hasMrContent: true,
      enProse: validProseEn,
      mrProse: validProseMr,
    });
    expect(verifiedNotIndexed.indexationState).toBe('VERIFIED');
    expect(verifiedNotIndexed.indexable).toBe(false);

    // Non-indexable topic JSON-LD must suppress Service / LegalService / Person
    const baseTopic = getIndexableLegalTopics('en')[0]!;
    const suppressedGraph = buildLegalTopicEntityGraph({
      locale: 'en',
      entry: { ...baseTopic, isIndexable: false },
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Legal Resources', path: '/legal-resources/' },
        { name: baseTopic.title, path: baseTopic.href },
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
