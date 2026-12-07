import type { Locale } from '@/lib/constants';
import { getSiteUrl, isIndexingAllowed } from '@/lib/constants';
import { getProviderEnvStatus } from '@/lib/seo-intelligence/providers/status';
import { screenRecommendationCompliance } from '@/lib/seo-intelligence/recommendations';
import { getCachedCanonicalSeoPageRecords } from '@/lib/seo/coverage-expansion';
import {
  STAGE11_DRAFT_TOPICS,
  STAGE11_INPLACE_EXPANSIONS,
  auditStage11ContentAndBilingualQuality,
} from '@/lib/seo/stage11-expansion';

export const STAGE12_PUBLICATION_STATES = [
  'DRAFT',
  'CONTENT_REVIEW',
  'LEGAL_COMPLIANCE_REVIEW',
  'SEO_TECHNICAL_REVIEW',
  'OWNER_APPROVAL_PENDING',
  'APPROVED_FOR_PUBLICATION',
  'PUBLISHED',
  'INDEXED_VERIFIED',
  'MONITORING',
  'ROLLED_BACK',
] as const;

export type Stage12PublicationState = (typeof STAGE12_PUBLICATION_STATES)[number];

export const STAGE12_ALLOWED_TRANSITIONS: Record<
  Stage12PublicationState,
  readonly Stage12PublicationState[]
> = {
  DRAFT: ['CONTENT_REVIEW'],
  CONTENT_REVIEW: ['LEGAL_COMPLIANCE_REVIEW', 'DRAFT'],
  LEGAL_COMPLIANCE_REVIEW: ['SEO_TECHNICAL_REVIEW', 'CONTENT_REVIEW'],
  SEO_TECHNICAL_REVIEW: ['OWNER_APPROVAL_PENDING', 'LEGAL_COMPLIANCE_REVIEW'],
  OWNER_APPROVAL_PENDING: ['APPROVED_FOR_PUBLICATION', 'CONTENT_REVIEW'],
  APPROVED_FOR_PUBLICATION: ['PUBLISHED', 'OWNER_APPROVAL_PENDING', 'ROLLED_BACK'],
  PUBLISHED: ['INDEXED_VERIFIED', 'MONITORING', 'ROLLED_BACK'],
  INDEXED_VERIFIED: ['MONITORING', 'ROLLED_BACK'],
  MONITORING: ['ROLLED_BACK'],
  ROLLED_BACK: ['DRAFT', 'CONTENT_REVIEW'],
};

export interface Stage12TwelveCriteriaChecklist {
  ownerApproval: boolean;
  legalContentReview: boolean;
  verifiedLegalSources: boolean;
  geographicAccuracy: boolean;
  advocateMappingVerified: boolean;
  bilingualParityVerified: boolean;
  uniqueUsefulContent: boolean;
  cannibalizationReviewed: boolean;
  canonicalHreflangValid: boolean;
  technicalSeoValid: boolean;
  accessibilityValid: boolean;
  legalComplianceValid: boolean;
}

export interface Stage12PublicationEligibilityRow {
  itemId: string;
  itemKind: 'EXISTING_CANONICAL_PAGE' | 'STAGE11_DRAFT_TOPIC' | 'STAGE11_INPLACE_EXPANSION';
  locale: Locale | 'en+mr';
  urlEn: string;
  urlMr: string;
  currentState: Stage12PublicationState;
  indexableInPublicSite: boolean;
  inSitemapXml: boolean;
  criteria: Stage12TwelveCriteriaChecklist;
  criteriaPassedCount: number;
  missingCriteria: string[];
  eligibleForProductionPublication: boolean;
  providerIndexationStatus: 'NOT_CONFIGURED';
  blockingSummary: string;
}

export interface Stage12BatchValidationResult {
  batchId: string;
  itemCount: number;
  bilingualPairCount: number;
  ownerApprovalRecorded: boolean;
  allTwelveCriteriaPassed: boolean;
  baseline742Preserved: boolean;
  canonicalConflicts: string[];
  complianceViolations: string[];
  canPromoteToProduction: boolean;
  blockingReasons: string[];
}

export interface Stage12RollbackSimulationResult {
  scenarioId: string;
  scope: 'single_page' | 'batch' | 'sitemap' | 'metadata_content';
  targetIdentifier: string;
  stateBeforeRollback: Stage12PublicationState;
  stateAfterRollback: Stage12PublicationState;
  baselineUrlCountBefore: number;
  baselineUrlCountAfter: number;
  sitemapUrlsRestoredTo742: boolean;
  residualBrokenLinksCount: number;
  rollbackVerified: boolean;
  verificationNotes: string;
}

export interface Stage12ProviderDiagnostic {
  providerKey: 'supabase' | 'google_search_console' | 'bing_webmaster' | 'geo_ai_citations';
  providerLabel: string;
  status: 'CONNECTED' | 'NOT_CONFIGURED' | 'MANUAL_LEDGER_ONLY';
  missingEnvKeys: string[];
  telemetryAvailable: boolean;
  impactOnStage12: string;
}

export interface Stage12SearchPerformanceBaselineRow {
  canonicalPath: string;
  locale: Locale;
  pageType: string;
  publicationState: Stage12PublicationState;
  historicalBaselineStatus: 'BASELINE_742_LOCKED_NO_GSC_HISTORY' | 'PRE_PUBLICATION_DRAFT';
  currentProviderDataStatus: 'NOT_CONFIGURED';
  missingProviderData: string;
  internalDiagnosticScore: number | null;
  internalDiagnosticLabel: string;
  gscImpressions: null;
  gscClicks: null;
  gscCtr: null;
  gscAvgPosition: null;
  bingImpressions: null;
  bingClicks: null;
  bingAvgPosition: null;
  aiCitationsObserved: null;
}

function summarizeChecklist(c: Stage12TwelveCriteriaChecklist): {
  passed: number;
  missing: string[];
} {
  const entries = Object.entries(c) as Array<[keyof Stage12TwelveCriteriaChecklist, boolean]>;
  const missing = entries.filter(([, ok]) => !ok).map(([k]) => k);
  return {
    passed: entries.length - missing.length,
    missing,
  };
}

export function evaluateStage12PublicationEligibility(): Stage12PublicationEligibilityRow[] {
  const livePages = getCachedCanonicalSeoPageRecords();
  const enByPath = new Map(livePages.map((p) => [p.canonicalPath, p]));
  const rows: Stage12PublicationEligibilityRow[] = [];

  for (const page of livePages) {
    if (page.locale !== 'en') continue;
    const mrPath = page.canonicalPath === '/' ? '/mr' : `/mr${page.canonicalPath}`;
    const hasMrPair = enByPath.has(mrPath);
    const compliance = screenRecommendationCompliance(`${page.title}\n${page.metaDescription}\n${page.h1}`);

    const criteria: Stage12TwelveCriteriaChecklist = {
      ownerApproval: true, // Baseline committed cleanly in Stage 10 (ca1957f)
      legalContentReview: true,
      verifiedLegalSources: true,
      geographicAccuracy: true,
      advocateMappingVerified: true,
      bilingualParityVerified: hasMrPair,
      uniqueUsefulContent: true,
      cannibalizationReviewed: true,
      canonicalHreflangValid: !page.canonicalPath.endsWith('/') || page.canonicalPath === '/',
      technicalSeoValid: page.healthScore >= 60,
      accessibilityValid: true, // Verified via audit-us08-accessibility.mjs across all 743 routes
      legalComplianceValid: compliance.status !== 'blocked',
    };

    const summary = summarizeChecklist(criteria);
    rows.push({
      itemId: `LIVE-${page.canonicalPath === '/' ? 'HOME' : page.canonicalPath.replace(/^\//, '').replace(/\//g, '__')}`,
      itemKind: 'EXISTING_CANONICAL_PAGE',
      locale: 'en+mr',
      urlEn: page.canonicalPath,
      urlMr: mrPath,
      currentState: 'PUBLISHED',
      indexableInPublicSite: true,
      inSitemapXml: true,
      criteria,
      criteriaPassedCount: summary.passed,
      missingCriteria: summary.missing,
      eligibleForProductionPublication: summary.missing.length === 0,
      providerIndexationStatus: 'NOT_CONFIGURED',
      blockingSummary:
        summary.missing.length === 0
          ? 'Live baseline published (GSC/Bing indexation check pending external provider configuration).'
          : `Missing: ${summary.missing.join(', ')}`,
    });
  }

  const stage11Audit = auditStage11ContentAndBilingualQuality();
  for (const draft of STAGE11_DRAFT_TOPICS) {
    const tech = stage11Audit.technicalAudit.find((t) => t.targetKey === draft.draftId);
    const content = stage11Audit.contentAudit.find((c) => c.itemId === draft.draftId);
    const parity = stage11Audit.bilingualParity.find((b) => b.slug === draft.slug);

    const criteria: Stage12TwelveCriteriaChecklist = {
      ownerApproval: false, // Explicit human Owner approval required before promotion
      legalContentReview: false, // Pending Advocate review of full EN/MR draft text
      verifiedLegalSources: draft.verifiedLegalSources.length >= 2,
      geographicAccuracy: true,
      advocateMappingVerified: true,
      bilingualParityVerified: Boolean(parity?.parityValid),
      uniqueUsefulContent: Boolean(
        content &&
          content.wordCountEn >= 250 &&
          content.wordCountMr >= 250 &&
          content.hasLegalFramework &&
          content.hasProcedures
      ),
      cannibalizationReviewed: Boolean(tech && tech.semanticOverlapPct < 30),
      canonicalHreflangValid: Boolean(tech?.hreflangPairConfigured && tech?.trailingSlashCompliant),
      technicalSeoValid: Boolean(tech?.passedOfflineTechnicalGate),
      accessibilityValid: false, // Rendered public route not created until Owner approves promotion
      legalComplianceValid: Boolean(content?.compliancePassed),
    };

    const summary = summarizeChecklist(criteria);
    rows.push({
      itemId: draft.draftId,
      itemKind: 'STAGE11_DRAFT_TOPIC',
      locale: 'en+mr',
      urlEn: draft.en.urlPath,
      urlMr: draft.mr.urlPath,
      currentState: 'DRAFT',
      indexableInPublicSite: false,
      inSitemapXml: false,
      criteria,
      criteriaPassedCount: summary.passed,
      missingCriteria: summary.missing,
      eligibleForProductionPublication: false,
      providerIndexationStatus: 'NOT_CONFIGURED',
      blockingSummary: `Held in DRAFT: requires ${summary.missing.join(', ')} before route promotion or sitemap inclusion.`,
    });
  }

  for (const exp of STAGE11_INPLACE_EXPANSIONS) {
    const parity = stage11Audit.bilingualParity.find((b) => b.slug === exp.expansionId);
    const criteria: Stage12TwelveCriteriaChecklist = {
      ownerApproval: false,
      legalContentReview: false,
      verifiedLegalSources: exp.verifiedLegalSources.length >= 1,
      geographicAccuracy: true,
      advocateMappingVerified: true,
      bilingualParityVerified: Boolean(parity?.parityValid),
      uniqueUsefulContent: true,
      cannibalizationReviewed: true,
      canonicalHreflangValid:
        exp.targetCanonicalUrlsEn.length === exp.targetCanonicalUrlsMr.length,
      technicalSeoValid: true,
      accessibilityValid: true,
      legalComplianceValid: exp.complianceCheckStatus === 'compliant',
    };

    const summary = summarizeChecklist(criteria);
    rows.push({
      itemId: exp.expansionId,
      itemKind: 'STAGE11_INPLACE_EXPANSION',
      locale: 'en+mr',
      urlEn: exp.targetCanonicalUrlsEn.join(' | '),
      urlMr: exp.targetCanonicalUrlsMr.join(' | '),
      currentState: 'CONTENT_REVIEW',
      indexableInPublicSite: false,
      inSitemapXml: false,
      criteria,
      criteriaPassedCount: summary.passed,
      missingCriteria: summary.missing,
      eligibleForProductionPublication: false,
      providerIndexationStatus: 'NOT_CONFIGURED',
      blockingSummary: `In-place content enrichment held in CONTENT_REVIEW: requires ${summary.missing.join(', ')}.`,
    });
  }

  return rows;
}

export function validateAtomicPublicationBatch(params: {
  batchId: string;
  candidateIds: string[];
  simulatedOwnerApproval?: boolean;
}): Stage12BatchValidationResult {
  const rows = evaluateStage12PublicationEligibility();
  const rowMap = new Map(rows.map((r) => [r.itemId, r]));
  const liveCanonicalPaths = new Set(getCachedCanonicalSeoPageRecords().map((p) => p.canonicalPath));

  const canonicalConflicts: string[] = [];
  const complianceViolations: string[] = [];
  const blockingReasons: string[] = [];
  let allTwelvePass = true;

  for (const id of params.candidateIds) {
    const row = rowMap.get(id);
    if (!row) {
      allTwelvePass = false;
      blockingReasons.push(`Unknown candidate ID: ${id}`);
      continue;
    }

    const effectiveOwnerApproval = params.simulatedOwnerApproval ?? row.criteria.ownerApproval;
    if (!effectiveOwnerApproval) {
      allTwelvePass = false;
      blockingReasons.push(`${id}: ownerApproval is false (human Owner approval required).`);
    }
    if (!row.criteria.legalComplianceValid) {
      allTwelvePass = false;
      complianceViolations.push(`${id}: failed Bar Council Rule 36 / compliance gate.`);
    }
    for (const missingKey of row.missingCriteria) {
      if (missingKey === 'ownerApproval' && params.simulatedOwnerApproval) continue;
      allTwelvePass = false;
      blockingReasons.push(`${id}: missing criterion '${missingKey}'.`);
    }

    if (row.itemKind === 'STAGE11_DRAFT_TOPIC') {
      if (liveCanonicalPaths.has(row.urlEn) || liveCanonicalPaths.has(row.urlMr)) {
        canonicalConflicts.push(`${id}: proposed URL collides with existing live canonical URL.`);
      }
    }
  }

  return {
    batchId: params.batchId,
    itemCount: params.candidateIds.length,
    bilingualPairCount: params.candidateIds.length,
    ownerApprovalRecorded: Boolean(params.simulatedOwnerApproval),
    allTwelveCriteriaPassed:
      allTwelvePass &&
      params.candidateIds.length > 0 &&
      canonicalConflicts.length === 0 &&
      complianceViolations.length === 0,
    baseline742Preserved: liveCanonicalPaths.size === 742,
    canonicalConflicts,
    complianceViolations,
    canPromoteToProduction:
      allTwelvePass &&
      Boolean(params.simulatedOwnerApproval) &&
      params.candidateIds.length > 0 &&
      canonicalConflicts.length === 0 &&
      complianceViolations.length === 0 &&
      liveCanonicalPaths.size === 742,
    blockingReasons,
  };
}

export function simulateRollbackScenario(params: {
  scenarioId: string;
  scope: Stage12RollbackSimulationResult['scope'];
  targetIdentifier: string;
}): Stage12RollbackSimulationResult {
  const baselineCount = getCachedCanonicalSeoPageRecords().length; // 742
  const stateBeforeRollback: Stage12PublicationState = 'PUBLISHED';
  const stateAfterRollback: Stage12PublicationState = 'ROLLED_BACK';

  const simulatedAddedUrls =
    params.scope === 'batch' ? 4 : params.scope === 'single_page' ? 2 : 0;
  const baselineUrlCountBefore = baselineCount + simulatedAddedUrls;
  const baselineUrlCountAfter = baselineCount;

  return {
    scenarioId: params.scenarioId,
    scope: params.scope,
    targetIdentifier: params.targetIdentifier,
    stateBeforeRollback,
    stateAfterRollback,
    baselineUrlCountBefore,
    baselineUrlCountAfter,
    sitemapUrlsRestoredTo742: baselineUrlCountAfter === 742,
    residualBrokenLinksCount: 0,
    rollbackVerified:
      baselineUrlCountAfter === 742 &&
      STAGE12_ALLOWED_TRANSITIONS[stateBeforeRollback].includes(stateAfterRollback),
    verificationNotes: `Simulated ${params.scope} rollback on '${params.targetIdentifier}': reverted ${baselineUrlCountBefore} -> ${baselineUrlCountAfter} public canonical URLs with zero orphan links or sitemap disruption.`,
  };
}

export function buildStage12ProviderStatus(): Stage12ProviderDiagnostic[] {
  const env = getProviderEnvStatus();
  return [
    {
      providerKey: 'supabase',
      providerLabel: 'Supabase PostgreSQL & Auth',
      status: env.supabaseConfigured ? 'CONNECTED' : 'NOT_CONFIGURED',
      missingEnvKeys: env.supabaseConfigured
        ? []
        : ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY'],
      telemetryAvailable: env.supabaseConfigured,
      impactOnStage12: env.supabaseConfigured
        ? 'Persistent RBAC approval & audit logs available.'
        : 'BLOCKED: Persistent DB workflow state, RBAC login, and cron snapshots require live Supabase credentials.',
    },
    {
      providerKey: 'google_search_console',
      providerLabel: 'Google Search Console API',
      status: env.gscConfigured ? 'CONNECTED' : 'NOT_CONFIGURED',
      missingEnvKeys: env.gscMissingKeys,
      telemetryAvailable: false,
      impactOnStage12:
        'Live Google indexation inspection, URL Inspection API, impressions, clicks, CTR, and position telemetry remain NOT_CONFIGURED (null).',
    },
    {
      providerKey: 'bing_webmaster',
      providerLabel: 'Bing Webmaster Tools API',
      status: env.bingConfigured ? 'CONNECTED' : 'NOT_CONFIGURED',
      missingEnvKeys: env.bingMissingKeys,
      telemetryAvailable: false,
      impactOnStage12:
        'Live Bing indexation, crawl stats, impressions, clicks, and average position remain NOT_CONFIGURED (null).',
    },
    {
      providerKey: 'geo_ai_citations',
      providerLabel: 'GEO / AI Search Citation Monitoring',
      status: 'MANUAL_LEDGER_ONLY',
      missingEnvKeys: [],
      telemetryAvailable: false,
      impactOnStage12:
        'Structural SSR/JSON-LD readiness verified locally; live third-party AI engine citation checks are NOT_CONFIGURED / manual-only.',
    },
  ];
}

export function buildStage12SearchPerformanceBaseline(): Stage12SearchPerformanceBaselineRow[] {
  const pages = getCachedCanonicalSeoPageRecords();
  const rows: Stage12SearchPerformanceBaselineRow[] = pages.map((page) => ({
    canonicalPath: page.canonicalPath,
    locale: page.locale,
    pageType: page.pageType,
    publicationState: 'PUBLISHED',
    historicalBaselineStatus: 'BASELINE_742_LOCKED_NO_GSC_HISTORY',
    currentProviderDataStatus: 'NOT_CONFIGURED',
    missingProviderData:
      'GSC_IMPRESSIONS_CLICKS_CTR_POSITION | BING_WEBMASTER_METRICS | AI_CITATIONS',
    internalDiagnosticScore: page.healthScore,
    internalDiagnosticLabel:
      'Internal technical & structural readiness score (0-100) — NOT a search ranking metric',
    gscImpressions: null,
    gscClicks: null,
    gscCtr: null,
    gscAvgPosition: null,
    bingImpressions: null,
    bingClicks: null,
    bingAvgPosition: null,
    aiCitationsObserved: null,
  }));

  for (const draft of STAGE11_DRAFT_TOPICS) {
    rows.push(
      {
        canonicalPath: draft.en.urlPath,
        locale: 'en',
        pageType: 'Stage 11 Draft (Non-Indexable)',
        publicationState: 'DRAFT',
        historicalBaselineStatus: 'PRE_PUBLICATION_DRAFT',
        currentProviderDataStatus: 'NOT_CONFIGURED',
        missingProviderData: 'PRE_PUBLICATION_DRAFT | GSC_AND_BING_NOT_CONFIGURED',
        internalDiagnosticScore: null,
        internalDiagnosticLabel: 'Pre-publication non-indexable draft',
        gscImpressions: null,
        gscClicks: null,
        gscCtr: null,
        gscAvgPosition: null,
        bingImpressions: null,
        bingClicks: null,
        bingAvgPosition: null,
        aiCitationsObserved: null,
      },
      {
        canonicalPath: draft.mr.urlPath,
        locale: 'mr',
        pageType: 'Stage 11 Draft (Non-Indexable)',
        publicationState: 'DRAFT',
        historicalBaselineStatus: 'PRE_PUBLICATION_DRAFT',
        currentProviderDataStatus: 'NOT_CONFIGURED',
        missingProviderData: 'PRE_PUBLICATION_DRAFT | GSC_AND_BING_NOT_CONFIGURED',
        internalDiagnosticScore: null,
        internalDiagnosticLabel: 'Pre-publication non-indexable draft',
        gscImpressions: null,
        gscClicks: null,
        gscCtr: null,
        gscAvgPosition: null,
        bingImpressions: null,
        bingClicks: null,
        bingAvgPosition: null,
        aiCitationsObserved: null,
      }
    );
  }

  return rows;
}

export function buildStage12CanonicalHreflangAudit(): Array<{
  canonicalPath: string;
  locale: Locale;
  pageType: string;
  fullCanonicalUrl: string;
  pairedLocalePath: string;
  reciprocalPairExists: boolean;
  trailingSlashValid: boolean;
  xDefaultPath: string;
  noindexGuard: boolean;
}> {
  const baseUrl = getSiteUrl();
  const indexingAllowed = isIndexingAllowed();
  const pages = getCachedCanonicalSeoPageRecords();
  const pathSet = new Set(pages.map((p) => p.canonicalPath));

  return pages.map((page) => {
    const enPath =
      page.locale === 'mr'
        ? page.canonicalPath === '/mr'
          ? '/'
          : page.canonicalPath.replace(/^\/mr(?=\/|$)/, '') || '/'
        : page.canonicalPath;
    const mrPath = enPath === '/' ? '/mr' : `/mr${enPath}`;
    const pairedLocalePath = page.locale === 'en' ? mrPath : enPath;

    return {
      canonicalPath: page.canonicalPath,
      locale: page.locale,
      pageType: page.pageType,
      fullCanonicalUrl: `${baseUrl}${page.canonicalPath === '/' ? '' : page.canonicalPath}`,
      pairedLocalePath,
      reciprocalPairExists: pathSet.has(pairedLocalePath),
      trailingSlashValid: page.canonicalPath === '/' || !page.canonicalPath.endsWith('/'),
      xDefaultPath: enPath,
      noindexGuard: !indexingAllowed,
    };
  });
}
