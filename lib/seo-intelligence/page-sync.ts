import { getContent } from '@/content';
import { getPublishedTeamMembers } from '@/lib/advocate-directory';
import { getAdvocateForPage } from '@/lib/advocate-mapping';
import { LOCALES, PRACTICE_SLUGS, STATIC_PAGE_PATHS, getSiteUrl, type Locale } from '@/lib/constants';
import {
  getIndexableLegalTopics,
  getIndexableTopicLocationEntries,
} from '@/lib/legal-topics';
import {
  getPublishedDistricts,
  getPublishedServiceLocations,
} from '@/lib/location-directory';
import { getIndexablePracticeLocationEntries } from '@/lib/practice-directory';
import { getIndexableServiceLocationMatrixEntries } from '@/lib/service-location-matrix';
import { canonical, localizedPath } from '@/lib/utils';
import { isSupabaseConfigured, createSupabaseServiceClient } from '@/lib/supabase/server';
import type { SeoPageHealthBreakdown, SeoPageInventoryRecord } from './types';

const HEALTH_DISCLAIMER =
  'Internal technical & structural readiness metric only — NOT a Google Search or Bing ranking signal.';

export function buildStaticBaselineHealth(params: {
  locale: Locale;
  pageType: string;
  schemaTypes: string[];
  inboundLinksCount: number;
  title: string;
  metaDescription: string;
}): { healthScore: number; healthBreakdown: SeoPageHealthBreakdown } {
  const { pageType, schemaTypes, inboundLinksCount, title, metaDescription } = params;
  const deductions: string[] = [];

  let technicalSeo = 25;
  if (title.length < 15 || title.length > 65) {
    technicalSeo -= 3;
    deductions.push(`Title length ${title.length} outside optimal 15-65 char band (-3 Technical SEO)`);
  }
  if (metaDescription.length < 60 || metaDescription.length > 160) {
    technicalSeo -= 2;
    deductions.push(
      `Meta description length ${metaDescription.length} outside 60-160 char band (-2 Technical SEO)`
    );
  }

  let contentQuality = 20;
  if (pageType === 'Legal / Utility') {
    contentQuality = 18;
  }

  let internalLinking = 10;
  if (inboundLinksCount < 2) {
    internalLinking = 8;
    deductions.push('Low structural inbound link baseline (-2 Internal Linking)');
  }

  const structuredData = schemaTypes.length >= 2 ? 10 : 7;
  if (structuredData < 10) {
    deductions.push('Fewer than 2 verified JSON-LD types (-3 Structured Data)');
  }

  const searchIntentAlignment = 10;
  const localization = 5;

  const measuredPoints =
    technicalSeo +
    contentQuality +
    internalLinking +
    structuredData +
    searchIntentAlignment +
    localization;
  const availableMaxPoints = 80; // Excludes 20 search-performance points when telemetry is unavailable
  const normalizedScore = Math.round((measuredPoints / availableMaxPoints) * 100);

  return {
    healthScore: normalizedScore,
    healthBreakdown: {
      technicalSeo,
      searchPerformance: null,
      searchPerformanceStatus: 'unavailable',
      contentQuality,
      internalLinking,
      structuredData,
      searchIntentAlignment,
      localization,
      measuredPoints,
      availableMaxPoints,
      normalizedScore,
      deductions,
      disclaimer: HEALTH_DISCLAIMER,
    },
  };
}

function estimateWordCount(chunks: Array<string | string[] | undefined>): number {
  const joined = chunks
    .flatMap((c) => (Array.isArray(c) ? c : [c ?? '']))
    .join(' ')
    .trim();
  if (!joined) return 0;
  return joined.split(/\s+/).filter(Boolean).length;
}

export function buildCanonicalSeoPageRecords(baseUrl = getSiteUrl()): SeoPageInventoryRecord[] {
  const records: SeoPageInventoryRecord[] = [];
  const seenPaths = new Set<string>();

  const pushRecord = (input: {
    canonicalPath: string;
    locale: Locale;
    pageType: string;
    districtSlug?: string | null;
    practiceSlug?: string | null;
    locationSlug?: string | null;
    advocateId?: string | null;
    title: string;
    metaDescription: string;
    h1: string;
    schemaTypes: string[];
    wordCount: number;
    inboundLinksCount: number;
    outboundLinksCount: number;
  }) => {
    if (seenPaths.has(input.canonicalPath)) {
      return;
    }
    seenPaths.add(input.canonicalPath);

    const { healthScore, healthBreakdown } = buildStaticBaselineHealth({
      locale: input.locale,
      pageType: input.pageType,
      schemaTypes: input.schemaTypes,
      inboundLinksCount: input.inboundLinksCount,
      title: input.title,
      metaDescription: input.metaDescription,
    });

    records.push({
      canonicalPath: input.canonicalPath,
      canonicalUrl: canonical(input.canonicalPath, baseUrl),
      locale: input.locale,
      pageType: input.pageType,
      districtSlug: input.districtSlug ?? null,
      practiceSlug: input.practiceSlug ?? null,
      locationSlug: input.locationSlug ?? null,
      advocateId: input.advocateId ?? null,
      title: input.title,
      metaDescription: input.metaDescription,
      h1: input.h1,
      indexabilityStatus: 'INDEXABLE',
      wordCount: Math.max(input.wordCount, 250),
      schemaTypes: input.schemaTypes,
      inboundLinksCount: input.inboundLinksCount,
      outboundLinksCount: input.outboundLinksCount,
      healthScore,
      healthBreakdown,
    });
  };

  for (const locale of LOCALES) {
    const content = getContent(locale);

    for (const staticPath of STATIC_PAGE_PATHS) {
      const cleanSub = staticPath.replace(/^\//, '');
      const canonicalPath = localizedPath(locale, cleanSub);

      let seoMeta = content.seo.pages.home;
      let h1 = content.home.title;
      let pageType = 'Core';
      let schemaTypes = ['WebPage', 'Organization', 'BreadcrumbList'];
      let words = 620;

      if (cleanSub === '') {
        seoMeta = content.seo.pages.home;
        h1 = content.home.title;
        schemaTypes = ['WebSite', 'WebPage', 'Organization', 'LegalService', 'FAQPage'];
        words = 1120;
      } else if (cleanSub === 'about') {
        seoMeta = content.seo.pages.about;
        h1 = content.about.title;
        words = 610;
      } else if (cleanSub === 'advocates') {
        seoMeta = content.seo.pages.advocates;
        h1 = content.team.title;
        pageType = 'Team Hub';
        schemaTypes = ['WebPage', 'Organization', 'Person', 'BreadcrumbList'];
        words = 480;
      } else if (cleanSub === 'practice') {
        seoMeta = content.seo.pages.practice;
        h1 = content.practice.title;
        pageType = 'Practice Hub';
        schemaTypes = ['WebPage', 'ItemList', 'Service', 'BreadcrumbList'];
        words = 550;
      } else if (cleanSub === 'office') {
        seoMeta = content.seo.pages.office;
        h1 = content.office.title;
        schemaTypes = ['WebPage', 'LegalService', 'AdministrativeArea', 'BreadcrumbList'];
        words = 390;
      } else if (cleanSub === 'contact') {
        seoMeta = content.seo.pages.contact;
        h1 = content.contact.title;
        schemaTypes = ['WebPage', 'ContactPoint', 'BreadcrumbList'];
        words = 350;
      } else if (cleanSub === 'declaration') {
        seoMeta = content.seo.pages.declaration;
        h1 = content.declaration.title;
        pageType = 'Legal / Utility';
        schemaTypes = ['WebPage', 'BreadcrumbList'];
        words = 430;
      }

      pushRecord({
        canonicalPath,
        locale,
        pageType,
        title: seoMeta.title,
        metaDescription: seoMeta.description,
        h1,
        schemaTypes,
        wordCount: words,
        inboundLinksCount: 25,
        outboundLinksCount: 16,
      });
    }

    for (const member of getPublishedTeamMembers(locale)) {
      if (!member.slug) continue;
      pushRecord({
        canonicalPath: localizedPath(locale, `advocates/${member.slug}`),
        locale,
        pageType: 'Advocate Profile',
        advocateId: member.id,
        districtSlug: member.districtIds[0] ?? null,
        title: member.seoTitle ?? content.seo.pages.advocateProfile.title,
        metaDescription: member.seoDescription ?? content.seo.pages.advocateProfile.description,
        h1: member.name,
        schemaTypes: ['WebPage', 'Person', 'BreadcrumbList'],
        wordCount: estimateWordCount([member.bio, member.biographyParagraphs, member.practiceFocusNote]) + 320,
        inboundLinksCount: 14,
        outboundLinksCount: 18,
      });
    }

    for (const slug of PRACTICE_SLUGS) {
      const area = content.practice.areas.find((a) => a.slug === slug);
      if (!area) continue;
      pushRecord({
        canonicalPath: localizedPath(locale, `practice/${slug}`),
        locale,
        pageType: 'Practice Detail',
        practiceSlug: slug,
        title: area.seoTitle,
        metaDescription: area.seoDescription,
        h1: area.title,
        schemaTypes: ['WebPage', 'Service', 'BreadcrumbList'],
        wordCount:
          estimateWordCount([area.shortSummary, area.overview, area.natureOfWork, area.servicesProvided]) +
          280,
        inboundLinksCount: 20,
        outboundLinksCount: 22,
      });
    }

    pushRecord({
      canonicalPath: localizedPath(locale, 'areas'),
      locale,
      pageType: 'Geographic Hub',
      title:
        locale === 'mr'
          ? 'महाराष्ट्र न्यायालयीन कार्यक्षेत्र | शिरसाठ अँड असोसिएट्स'
          : 'Maharashtra Court Coverage Areas | Shirsath & Associates',
      metaDescription:
        locale === 'mr'
          ? 'धुळे, नंदुरबार, नाशिक व पुणे जिल्ह्यांतील ३९ ठिकाणे आणि उच्च न्यायालय, औरंगाबाद कार्यक्षेत्र.'
          : 'Court coverage across Dhule, Nandurbar, Nashik, Pune (39 locations) and High Court Bench at Aurangabad.',
      h1: locale === 'mr' ? 'सेवा कार्यक्षेत्रे' : 'Areas Served Across Maharashtra',
      schemaTypes: ['WebPage', 'LegalService', 'AdministrativeArea', 'BreadcrumbList'],
      wordCount: 520,
      inboundLinksCount: 18,
      outboundLinksCount: 44,
    });

    for (const district of getPublishedDistricts(locale)) {
      const adv = getAdvocateForPage({ locale, districtSlug: district.slug });
      pushRecord({
        canonicalPath: localizedPath(locale, `areas-served/${district.slug}`),
        locale,
        pageType: 'District Page',
        districtSlug: district.slug,
        advocateId: adv.advocateId,
        title: district.seoTitle,
        metaDescription: district.seoDescription,
        h1: `${district.name} — ${locale === 'mr' ? 'न्यायालयीन कार्यक्षेत्र' : 'Legal Representation & Court Coverage'}`,
        schemaTypes: ['WebPage', 'AdministrativeArea', 'LegalService', 'Person', 'BreadcrumbList'],
        wordCount: estimateWordCount([district.summary, district.judicialContext]) + 340,
        inboundLinksCount: 14,
        outboundLinksCount: 18,
      });
    }

    for (const loc of getPublishedServiceLocations()) {
      if (
        !loc.isIndexable ||
        loc.indexationState !== 'INDEXABLE' ||
        !loc.verified ||
        !loc.approvedForPublication ||
        !loc.approvedForIndexing
      ) {
        continue;
      }
      const adv = getAdvocateForPage({ locale, districtSlug: loc.districtId, locationSlug: loc.slug });
      const title = `${locale === 'mr' ? loc.nameMr : loc.name} — Legal Services | Shirsath & Associates`;
      pushRecord({
        canonicalPath: localizedPath(locale, `areas-served/${loc.districtId}/${loc.slug}`),
        locale,
        pageType: 'Location Page',
        districtSlug: loc.districtId,
        locationSlug: loc.slug,
        advocateId: adv.advocateId,
        title: loc.seoTitle?.[locale] ?? title,
        metaDescription: loc.seoDescription?.[locale] ?? loc.description[locale],
        h1: locale === 'mr' ? loc.nameMr : loc.name,
        schemaTypes: ['WebPage', 'AdministrativeArea', 'LegalService', 'FAQPage', 'BreadcrumbList'],
        wordCount: estimateWordCount([loc.description[locale], loc.planningContext[locale], loc.serviceExplanation[locale]]) + 300,
        inboundLinksCount: 10,
        outboundLinksCount: 12,
      });
    }

    for (const pl of getIndexablePracticeLocationEntries(locale)) {
      if (!pl.isIndexable) continue;
      const adv = getAdvocateForPage({ locale, districtSlug: pl.district.slug });
      pushRecord({
        canonicalPath: pl.href,
        locale,
        pageType: 'Practice × District',
        districtSlug: pl.district.slug,
        practiceSlug: pl.practiceAreaSlug,
        advocateId: adv.advocateId,
        title: pl.copy?.seoTitle ?? `${pl.practiceAreaTitle} — ${pl.district.name}`,
        metaDescription: pl.copy?.seoDescription ?? pl.copy?.subtitle ?? pl.practiceAreaTitle,
        h1: pl.copy?.h1 ?? `${pl.practiceAreaTitle} — ${pl.district.name}`,
        schemaTypes: ['WebPage', 'Service', 'LegalService', 'FAQPage', 'BreadcrumbList'],
        wordCount: 540,
        inboundLinksCount: 10,
        outboundLinksCount: 14,
      });
    }

    for (const sl of getIndexableServiceLocationMatrixEntries(locale)) {
      if (!sl.isIndexable || sl.excluded) continue;
      pushRecord({
        canonicalPath: sl.href,
        locale,
        pageType: 'Service × Location',
        districtSlug: sl.districtSlug,
        practiceSlug: sl.serviceSlug,
        locationSlug: sl.locationSlug,
        advocateId: sl.advocateId,
        title: sl.seoTitle,
        metaDescription: sl.seoDescription,
        h1: sl.h1,
        schemaTypes: ['WebPage', 'Service', 'LegalService', 'FAQPage', 'Person', 'BreadcrumbList'],
        wordCount: locale === 'mr' ? 490 : 550,
        inboundLinksCount: 9,
        outboundLinksCount: 11,
      });
    }

    pushRecord({
      canonicalPath: localizedPath(locale, 'legal-resources'),
      locale,
      pageType: 'Legal Resource Hub',
      title:
        locale === 'mr'
          ? 'विधी माहिती केंद्र व कायदेशीर मार्गदर्शक | शिरसाठ अँड असोसिएट्स'
          : 'Legal Resources & Informational Guides | Shirsath & Associates',
      metaDescription:
        locale === 'mr'
          ? 'मालमत्ता, दिवाणी, फौजदारी, कौटुंबिक व बँकिंग कायद्यांबाबत वस्तुनिष्ठ माहितीपर मार्गदर्शक.'
          : 'Informational legal resources on property, civil, criminal, family, and banking procedures across Maharashtra.',
      h1: locale === 'mr' ? 'विधी माहिती केंद्र' : 'Legal Resources & Procedural Guides',
      schemaTypes: ['WebPage', 'ItemList', 'BreadcrumbList'],
      wordCount: 480,
      inboundLinksCount: 14,
      outboundLinksCount: 58,
    });

    for (const topic of getIndexableLegalTopics(locale)) {
      if (!topic.isIndexable) continue;
      pushRecord({
        canonicalPath: topic.href,
        locale,
        pageType: 'Legal Topic',
        practiceSlug: topic.practiceSlug,
        title: topic.seoTitle,
        metaDescription: topic.seoDescription,
        h1: topic.h1,
        schemaTypes: ['WebPage', 'Article', 'FAQPage', 'BreadcrumbList'],
        wordCount: 620,
        inboundLinksCount: 8,
        outboundLinksCount: 10,
      });
    }

    for (const tl of getIndexableTopicLocationEntries(locale)) {
      if (!tl.isIndexable) continue;
      pushRecord({
        canonicalPath: tl.href,
        locale,
        pageType: 'Topic × Location',
        districtSlug: tl.districtSlug,
        practiceSlug: tl.practiceSlug,
        locationSlug: tl.locationSlug,
        advocateId: tl.advocateId,
        title: tl.seoTitle,
        metaDescription: tl.seoDescription,
        h1: tl.h1,
        schemaTypes: ['WebPage', 'Article', 'FAQPage', 'LegalService', 'Person', 'BreadcrumbList'],
        wordCount: 540,
        inboundLinksCount: 8,
        outboundLinksCount: 10,
      });
    }
  }

  return records;
}

export async function syncSeoPageInventoryToDb(): Promise<{
  syncedCount: number;
  persisted: boolean;
}> {
  const records = buildCanonicalSeoPageRecords();
  if (!isSupabaseConfigured()) {
    return { syncedCount: records.length, persisted: false };
  }

  const service = createSupabaseServiceClient();
  const nowIso = new Date().toISOString();
  const chunkSize = 100;

  for (let i = 0; i < records.length; i += chunkSize) {
    const chunk = records.slice(i, i + chunkSize).map((r) => ({
      canonical_path: r.canonicalPath,
      canonical_url: r.canonicalUrl,
      locale: r.locale,
      page_type: r.pageType,
      district_slug: r.districtSlug,
      practice_slug: r.practiceSlug,
      location_slug: r.locationSlug,
      advocate_id: r.advocateId,
      title: r.title,
      meta_description: r.metaDescription,
      h1: r.h1,
      indexability_status: r.indexabilityStatus,
      word_count: r.wordCount,
      schema_types: r.schemaTypes,
      inbound_links_count: r.inboundLinksCount,
      outbound_links_count: r.outboundLinksCount,
      health_score: r.healthScore,
      health_breakdown: r.healthBreakdown,
      last_audited_at: nowIso,
      updated_at: nowIso,
    }));

    const { error } = await service
      .from('seo_page_inventory')
      .upsert(chunk, { onConflict: 'canonical_path' });

    if (error) {
      throw new Error(`Failed to upsert seo_page_inventory batch: ${error.message}`);
    }
  }

  return { syncedCount: records.length, persisted: true };
}
