import { PRACTICE_SLUGS, type Locale, type PracticeSlug } from '@/lib/constants';
import {
  AUTHORITATIVE_SOURCES,
  getSourcesForDistrict,
  getSourcesForPractice,
  getSourcesForTopicLocation,
  type AuthoritativeSource,
  type LocalizedSourceCitation,
} from '@/lib/content-sources';
import type { DistrictSlug } from '@/lib/location-directory';
import { getIndexableLegalTopics } from '@/lib/legal-topics';
import {
  SOURCE_REGISTRY,
  getSourceRegistryEntries,
  type SourceRegistryRecord,
} from '@/lib/seo/source-registry';

export type LegalSourceAuthorityLevel =
  | 'Constitutional Court'
  | 'National Judicial Portal'
  | 'District Judiciary Portal'
  | 'Central Legislative Repository'
  | 'State Revenue & Gazette Authority'
  | 'Statutory Legal Services Authority'
  | 'Statutory Bar Regulator';

export interface LegalSourceCoverageEntry {
  topicSlug: string;
  topicTitle: string;
  practiceSlug: PracticeSlug;
  sourceId: string;
  sourceName: string;
  sourceUrl: string;
  sourceType: AuthoritativeSource['category'];
  authority: LegalSourceAuthorityLevel;
  lastVerified: string;
  linkedFromEn: string;
  linkedFromMr: string;
}

const LAST_VERIFIED_ISO = '2026-12-03';

function classifyAuthorityLevel(category: AuthoritativeSource['category']): LegalSourceAuthorityLevel {
  switch (category) {
    case 'high-court':
      return 'Constitutional Court';
    case 'district-court':
      return 'District Judiciary Portal';
    case 'statutes':
      return 'Central Legislative Repository';
    case 'land-records':
      return 'State Revenue & Gazette Authority';
    case 'legal-aid':
      return 'Statutory Legal Services Authority';
    case 'regulatory':
      return 'Statutory Bar Regulator';
  }
}

export function getAuthoritativeSourcesCatalog(): AuthoritativeSource[] {
  return Object.values(AUTHORITATIVE_SOURCES);
}

/**
 * Resolves localized institutional citations for a specific legal topic guide
 * combining domain statutory portals, court portals, and optional district judiciary portal.
 */
export function getSourcesForLegalTopic(params: {
  topicSlug: string;
  practiceSlug: PracticeSlug;
  locale: Locale;
  districtSlug?: DistrictSlug;
}): LocalizedSourceCitation[] {
  const { topicSlug, practiceSlug, locale, districtSlug } = params;
  const list = districtSlug
    ? getSourcesForTopicLocation(districtSlug, practiceSlug, locale)
    : getSourcesForPractice(practiceSlug, locale);

  const extraIds = new Set<string>();
  if (topicSlug === 'anticipatory-bail' || topicSlug === 'bail' || topicSlug === 'writ-petitions') {
    extraIds.add(AUTHORITATIVE_SOURCES.supremeCourt.id);
  }
  if (topicSlug === 'property-mutation-and-land-records' || topicSlug === 'sale-deed') {
    extraIds.add(AUTHORITATIVE_SOURCES.mahabhulekh.id);
    extraIds.add(AUTHORITATIVE_SOURCES.maharashtraGovt.id);
  }

  const extras = Object.values(AUTHORITATIVE_SOURCES).filter(
    (s) => extraIds.has(s.id) && !list.some((existing) => existing.id === s.id)
  );
  if (extras.length === 0) {
    return list;
  }

  const isMr = locale === 'mr';
  return [
    ...list,
    ...extras.map((src) => ({
      id: src.id,
      url: src.url,
      publisher: isMr ? src.publisherMr : src.publisherEn,
      title: isMr ? src.titleMr : src.titleEn,
      description: isMr ? src.descriptionMr : src.descriptionEn,
    })),
  ];
}

/**
 * Generates full `LEGAL_SOURCE_COVERAGE.csv`-ready mapping rows across all 26 verified legal topics
 * and 8 core practice domains, linking every topic cleanly to verified primary institutional URLs.
 */
export function buildLegalSourceCoverageMatrix(): LegalSourceCoverageEntry[] {
  const topics = getIndexableLegalTopics('en');
  const rows: LegalSourceCoverageEntry[] = [];

  for (const topic of topics) {
    const sources = getSourcesForLegalTopic({
      topicSlug: topic.slug,
      practiceSlug: topic.practiceSlug,
      locale: 'en',
    });
    for (const src of sources) {
      const catalogEntry = Object.values(AUTHORITATIVE_SOURCES).find((a) => a.id === src.id);
      const category = catalogEntry?.category ?? 'statutes';
      const authority: LegalSourceAuthorityLevel =
        src.id === 'ecourts-services'
          ? 'National Judicial Portal'
          : classifyAuthorityLevel(category);
      rows.push({
        topicSlug: topic.slug,
        topicTitle: topic.title,
        practiceSlug: topic.practiceSlug,
        sourceId: src.id,
        sourceName: src.publisher,
        sourceUrl: src.url,
        sourceType: category,
        authority,
        lastVerified: LAST_VERIFIED_ISO,
        linkedFromEn: topic.enHref,
        linkedFromMr: topic.mrHref,
      });
    }
  }

  for (const practiceSlug of PRACTICE_SLUGS) {
    const sources = getSourcesForPractice(practiceSlug, 'en');
    for (const src of sources) {
      const catalogEntry = Object.values(AUTHORITATIVE_SOURCES).find((a) => a.id === src.id);
      const category = catalogEntry?.category ?? 'statutes';
      rows.push({
        topicSlug: `practice:${practiceSlug}`,
        topicTitle: `Practice Domain: ${practiceSlug}`,
        practiceSlug,
        sourceId: src.id,
        sourceName: src.publisher,
        sourceUrl: src.url,
        sourceType: category,
        authority:
          src.id === 'ecourts-services'
            ? 'National Judicial Portal'
            : classifyAuthorityLevel(category),
        lastVerified: LAST_VERIFIED_ISO,
        linkedFromEn: `/practice/${practiceSlug}`,
        linkedFromMr: `/mr/practice/${practiceSlug}`,
      });
    }
  }

  for (const districtSlug of ['dhule', 'nandurbar', 'nashik', 'pune'] as const) {
    const sources = getSourcesForDistrict(districtSlug, 'en');
    for (const src of sources) {
      const catalogEntry = Object.values(AUTHORITATIVE_SOURCES).find((a) => a.id === src.id);
      const category = catalogEntry?.category ?? 'district-court';
      rows.push({
        topicSlug: `district:${districtSlug}`,
        topicTitle: `District Courts: ${districtSlug}`,
        practiceSlug: 'civil-law',
        sourceId: src.id,
        sourceName: src.publisher,
        sourceUrl: src.url,
        sourceType: category,
        authority:
          src.id === 'ecourts-services'
            ? 'National Judicial Portal'
            : classifyAuthorityLevel(category),
        lastVerified: LAST_VERIFIED_ISO,
        linkedFromEn: `/areas-served/${districtSlug}`,
        linkedFromMr: `/mr/areas-served/${districtSlug}`,
      });
    }
  }

  return rows;
}

export { SOURCE_REGISTRY, getSourceRegistryEntries, type SourceRegistryRecord };
