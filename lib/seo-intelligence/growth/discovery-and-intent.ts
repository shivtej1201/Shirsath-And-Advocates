import { detectCannibalizationGroups } from '../cannibalization';
import { detectContentOpportunities } from '../content-gap';
import { getGeoBenchmarkSummary } from '../geo-monitor';
import { getLocalSeoIntelligenceSummary } from '../local-intelligence';
import { buildCanonicalSeoPageRecords } from '../page-sync';
import { buildTrackedQuerySeedCatalog } from '../ranking-engine';
import { getTechnicalMonitorSnapshot } from '../technical-monitor';
import { computeGrowthOpportunityScore } from './scorer';
import { generateInternalLinkRecommendations } from './sources-and-links';
import type { SearchIntentCategory } from './types';

export interface UnifiedGrowthOpportunitySignal {
  signalKey: string;
  signalSource:
    | 'gsc_query'
    | 'landing_page_perf'
    | 'search_intent'
    | 'content_gap'
    | 'cannibalization'
    | 'technical_issue'
    | 'geographic_visibility'
    | 'internal_linking'
    | 'ai_citation_observation';
  canonicalPath: string;
  locale: 'en' | 'mr';
  intentCategory: SearchIntentCategory;
  opportunityScore: number;
  summary: string;
  evidence: Record<string, unknown>;
}

export function classifyQueryAndPageIntent(params: {
  queryText: string;
  pageType: string;
  canonicalPath: string;
}): {
  intentCategory: SearchIntentCategory;
  mismatchDetected: boolean;
  mismatchReason: string | null;
} {
  const q = params.queryText.toLowerCase();
  const path = params.canonicalPath;

  let intentCategory: SearchIntentCategory = 'informational';
  if (
    q.includes('shirsath') ||
    q.includes('शिरसाठ') ||
    q.includes('contact') ||
    q.includes('office')
  ) {
    intentCategory = 'navigational';
  } else if (
    q.includes('pimpalner') ||
    q.includes('dhule') ||
    q.includes('sakri') ||
    q.includes('nandurbar') ||
    q.includes('nashik') ||
    q.includes('pune') ||
    q.includes('पिंपळनेर') ||
    q.includes('धुळे') ||
    q.includes('नाशिक') ||
    q.includes('पुणे')
  ) {
    intentCategory = 'local';
  } else if (path.includes('/legal-resources/')) {
    intentCategory = 'legal_topic';
  } else if (path.includes('/practice/')) {
    intentCategory = 'practice_area';
  }

  let mismatchDetected = false;
  let mismatchReason: string | null = null;
  if (intentCategory === 'legal_topic' && params.pageType === 'Core_Office') {
    mismatchDetected = true;
    mismatchReason = 'Statutory topic query pointed to office contact page rather than topic guide.';
  } else if (intentCategory === 'local' && params.pageType === 'Legal Topic') {
    mismatchDetected = true;
    mismatchReason = 'District-specific query targeting non-localized statutory overview.';
  }

  return { intentCategory, mismatchDetected, mismatchReason };
}

export function discoverGrowthOpportunities(limit = 50): UnifiedGrowthOpportunitySignal[] {
  const pages = buildCanonicalSeoPageRecords();
  const pageByPath = new Map(pages.map((p) => [p.canonicalPath, p]));
  const signals: UnifiedGrowthOpportunitySignal[] = [];

  const contentOpps = detectContentOpportunities({});
  const geo = getGeoBenchmarkSummary();
  const local = getLocalSeoIntelligenceSummary();
  const tech = getTechnicalMonitorSnapshot();
  const links = generateInternalLinkRecommendations(20);
  const queries = buildTrackedQuerySeedCatalog();
  const cannibalization = detectCannibalizationGroups({
    providerCode: 'google_search_console',
    observations: [],
  });

  // 1. Content & Landing Page Performance Baseline
  for (const opp of contentOpps.slice(0, 15)) {
    const page = pageByPath.get(opp.targetPath);
    if (!page) continue;
    const score = computeGrowthOpportunityScore({ page });
    signals.push({
      signalKey: `GAP:${opp.opportunityKey}`,
      signalSource: opp.source === 'gsc' ? 'gsc_query' : 'content_gap',
      canonicalPath: opp.targetPath,
      locale: opp.locale,
      intentCategory: classifyQueryAndPageIntent({
        queryText: opp.queryText ?? page.h1,
        pageType: page.pageType,
        canonicalPath: page.canonicalPath,
      }).intentCategory,
      opportunityScore: score.totalScore,
      summary: `Opportunity on ${page.canonicalPath} (${opp.opportunityType})`,
      evidence: { ...opp.evidence, telemetryMeasured: score.telemetryMeasured },
    });
  }

  // 2. GEO / AI Search Visibility Distinguishing Crawlability vs Verified Citation
  for (const item of geo.items.slice(0, 8)) {
    const page = pageByPath.get(item.expectedPath) ?? pages[0];
    signals.push({
      signalKey: `GEO:${item.id}`,
      signalSource: 'ai_citation_observation',
      canonicalPath: item.expectedPath,
      locale: item.locale,
      intentCategory: classifyQueryAndPageIntent({
        queryText: item.query,
        pageType: page.pageType,
        canonicalPath: item.expectedPath,
      }).intentCategory,
      opportunityScore: 62,
      summary: `AI visibility check for prompt "${item.query}" (SSR Ready=${item.ssrRetrievalReady}, AI Citation=${item.aiCitationStatus})`,
      evidence: {
        crawlAccessible: item.crawlAccessible,
        ssrRetrievalReady: item.ssrRetrievalReady,
        aiCitationStatus: item.aiCitationStatus,
      },
    });
  }

  // 3. Internal Linking Queue Signals
  for (const lnk of links.slice(0, 8)) {
    signals.push({
      signalKey: `LINK:${lnk.sourcePath}->${lnk.targetPath}`,
      signalSource: 'internal_linking',
      canonicalPath: lnk.sourcePath,
      locale: lnk.locale,
      intentCategory: 'local',
      opportunityScore: lnk.priorityScore,
      summary: lnk.rationale,
      evidence: { targetPath: lnk.targetPath, issueType: lnk.issueType, anchorText: lnk.anchorText },
    });
  }

  // 4. Geographic & Technical & Cannibalization Awareness
  for (const d of local.districts) {
    signals.push({
      signalKey: `LOCAL:${d.districtSlug}`,
      signalSource: 'geographic_visibility',
      canonicalPath: `/areas-served/${d.districtSlug}`,
      locale: 'en',
      intentCategory: 'local',
      opportunityScore: d.districtSlug === 'dhule' ? 84 : 72,
      summary: `Geographic hub coverage (${d.indexableLocationCount} locations) via ${d.assignedAdvocateEn}`,
      evidence: {
        verifiedOfficePin: local.singleOfficeRule.verifiedPin,
        singleOfficeRuleCompliant: d.singleOfficeRuleCompliant,
        externalNotes: d.externalNotes,
      },
    });
  }

  for (const issue of tech.issues.slice(0, 5)) {
    signals.push({
      signalKey: `TECH:${issue.issueKey}`,
      signalSource: 'technical_issue',
      canonicalPath: issue.affectedPath,
      locale: issue.affectedPath.startsWith('/mr') ? 'mr' : 'en',
      intentCategory: 'navigational',
      opportunityScore: 80,
      summary: `Technical issue: ${issue.issueType}`,
      evidence: issue.evidence,
    });
  }

  for (const group of cannibalization.slice(0, 5)) {
    signals.push({
      signalKey: `CANNIB:${group.queryText}`,
      signalSource: 'cannibalization',
      canonicalPath: group.competingPaths[0] ?? '/',
      locale: group.locale,
      intentCategory: 'practice_area',
      opportunityScore: 78,
      summary: `Multi-URL query overlap for "${group.queryText}"`,
      evidence: { competingPaths: group.competingPaths },
    });
  }

  // 5. Intent classification sample
  for (const q of queries.slice(0, 5)) {
    const page = pageByPath.get(q.targetPath);
    if (!page) continue;
    const intent = classifyQueryAndPageIntent({
      queryText: q.queryText,
      pageType: page.pageType,
      canonicalPath: q.targetPath,
    });
    signals.push({
      signalKey: `INTENT:${q.locale}:${q.normalizedQuery}`,
      signalSource: 'search_intent',
      canonicalPath: q.targetPath,
      locale: q.locale,
      intentCategory: intent.intentCategory,
      opportunityScore: 55,
      summary: `Query intent '${intent.intentCategory}' -> ${q.targetPath}`,
      evidence: { mismatchDetected: intent.mismatchDetected, mismatchReason: intent.mismatchReason },
    });
  }

  return signals
    .sort((a, b) => b.opportunityScore - a.opportunityScore)
    .slice(0, Math.min(Math.max(limit, 1), 100));
}
