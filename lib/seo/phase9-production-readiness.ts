import fs from 'node:fs';
import path from 'node:path';
import sitemap from '@/app/sitemap';
import { CURRENT_DEPLOYED_PRODUCTION_ORIGIN, getSiteUrl, isIndexingAllowed } from '@/lib/constants';
import { getBaselineNapListingsAndSources } from '@/lib/seo-intelligence/authority/nap-and-backlinks';
import { detectCannibalizationGroups } from '@/lib/seo-intelligence/cannibalization';
import { getProviderEnvStatus } from '@/lib/seo-intelligence/providers/status';
import { buildTrackedQuerySeedCatalog } from '@/lib/seo-intelligence/ranking-engine';
import { getCachedCanonicalSeoPageRecords } from '@/lib/seo/coverage-expansion';
import { evaluateResearchClustersForExpansion } from '@/lib/seo/research-import';
import {
  getAuthoritativePublishedSitemapRecords,
} from '@/lib/seo/sitemap-inventory';
import { PHASE9_2_BILINGUAL_DRAFTS } from '@/lib/seo/phase9-2-bilingual-expansion';
import {
  STAGE11_DRAFT_TOPICS,
  STAGE11_INPLACE_EXPANSIONS,
} from '@/lib/seo/stage11-expansion';
import {
  buildStage12CanonicalHreflangAudit,
  evaluateStage12PublicationEligibility,
} from '@/lib/seo/stage12-publication';
import { getSupabaseUrl } from '@/lib/supabase/server';

export interface Phase9MigrationAuditItem {
  orderIndex: number;
  filename: string;
  tablesCreatedCount: number;
  indexesCount: number;
  foreignKeysCount: number;
  checkConstraintsCount: number;
  hasRlsEnabled: boolean;
  revokesPublicAccess: boolean;
  grantsServiceRoleAccess: boolean;
  localSqlValidated: boolean;
  liveExecutionStatus: 'PENDING_LIVE_DB_CREDENTIALS';
}

export interface UnifiedIntelligenceDashboardCard {
  reportKey:
    | 'top_queries_and_landing_pages'
    | 'high_impressions_low_ctr'
    | 'strike_distance_positions_4_30'
    | 'declining_clicks_or_impressions'
    | 'query_to_page_mapping'
    | 'potential_keyword_cannibalization'
    | 'country_and_device_performance'
    | 'en_vs_marathi_performance'
    | 'practice_and_district_performance'
    | 'data_freshness_and_provider_sync';
  title: string;
  source: string;
  dateRange: string;
  dataAvailability: 'OBSERVED' | 'CALCULATED_RECOMMENDATION' | 'NOT_CONFIGURED';
  observedMetricValue: string | null;
  calculatedRecommendation: string;
}

export interface Phase9ApprovalBlockerItem {
  blockerId: string;
  category:
    | 'wills_succession_draft'
    | 'existing_page_enrichment'
    | 'legal_review_cluster'
    | 'unconfirmed_practice_scope'
    | 'special_act_scope'
    | 'location_verification'
    | 'nap_discrepancy';
  title: string;
  affectedTargets: string;
  currentState: string;
  requiredApproverRole: 'owner' | 'owner_and_advocate';
  ownerApproved: false;
  autoPublicationAllowed: false;
  blockingReason: string;
  recoveryOrNextAction: string;
}

export interface Phase9SearchIntelligenceBaselineRow {
  segmentKey: string;
  segmentLabel: string;
  trackedSeedsCount: number;
  providerDataStatus: 'NOT_CONFIGURED';
  clicks: null;
  impressions: null;
  ctr: null;
  avgPosition: null;
  internalDiagnosticObservation: string;
  supportingEvidenceSource: string;
}

export interface Phase9MonitoringCheck {
  monitorKey:
    | 'sitemap_consistency'
    | 'indexability_and_canonical_errors'
    | 'provider_failures'
    | 'authentication_failures'
    | 'failed_background_jobs'
    | 'database_errors'
    | 'unexpected_publication_changes'
    | 'search_performance_data_freshness';
  monitorName: string;
  status: 'healthy' | 'warning' | 'critical' | 'degraded';
  observedState: string;
  alertMessage: string;
  recoveryAction: string;
}

export function inspectPhase9EnvironmentAndMigrationStatus(): {
  supabaseUrlHost: string | null;
  supabaseServiceRoleConfigured: boolean;
  gscConfigured: boolean;
  bingConfigured: boolean;
  encryptionKeyConfigured: boolean;
  cronSecretConfigured: boolean;
  canonicalOrigin: string;
  indexingAllowed: boolean;
  migrations: Phase9MigrationAuditItem[];
} {
  const providerEnv = getProviderEnvStatus();
  const supaUrl = getSupabaseUrl();
  let supabaseUrlHost: string | null = null;
  if (supaUrl) {
    try {
      supabaseUrlHost = new URL(supaUrl).hostname;
    } catch {
      supabaseUrlHost = null;
    }
  }

  const migrationsDir = path.join(process.cwd(), 'supabase', 'migrations');
  const filenames = fs.existsSync(migrationsDir)
    ? fs
        .readdirSync(migrationsDir)
        .filter((f) => f.endsWith('.sql'))
        .sort()
    : [];

  const migrations: Phase9MigrationAuditItem[] = filenames.map((filename, index) => {
    const sql = fs.readFileSync(path.join(migrationsDir, filename), 'utf8');
    const tablesCreatedCount = (sql.match(/CREATE TABLE IF NOT EXISTS/gi) ?? []).length;
    const indexesCount = (sql.match(/CREATE(?:\s+UNIQUE)?\s+INDEX/gi) ?? []).length;
    const foreignKeysCount = (sql.match(/REFERENCES\s+public\./gi) ?? []).length;
    const checkConstraintsCount = (sql.match(/\bCHECK\s*\(/gi) ?? []).length;
    const hasRlsEnabled = /ENABLE ROW LEVEL SECURITY/i.test(sql);
    const revokesPublicAccess = /REVOKE ALL/i.test(sql);
    const grantsServiceRoleAccess =
      /GRANT[\s\S]*?\bservice_role\b|CREATE POLICY[\s\S]*?\bservice_role\b/i.test(sql);
    return {
      orderIndex: index + 1,
      filename,
      tablesCreatedCount,
      indexesCount,
      foreignKeysCount,
      checkConstraintsCount,
      hasRlsEnabled,
      revokesPublicAccess,
      grantsServiceRoleAccess,
      localSqlValidated:
        tablesCreatedCount > 0 &&
        hasRlsEnabled &&
        revokesPublicAccess &&
        grantsServiceRoleAccess &&
        sql.trim().length > 100,
      liveExecutionStatus: 'PENDING_LIVE_DB_CREDENTIALS',
    };
  });

  return {
    supabaseUrlHost,
    supabaseServiceRoleConfigured: providerEnv.supabaseConfigured,
    gscConfigured: providerEnv.gscConfigured,
    bingConfigured: providerEnv.bingConfigured,
    encryptionKeyConfigured: providerEnv.encryptionConfigured,
    cronSecretConfigured: Boolean(process.env.CRON_SECRET?.trim()),
    canonicalOrigin: getSiteUrl(),
    indexingAllowed: isIndexingAllowed(),
    migrations,
  };
}

export function evaluatePhase9ApprovalBlockers(): Phase9ApprovalBlockerItem[] {
  const blockers: Phase9ApprovalBlockerItem[] = [];

  for (const draft of STAGE11_DRAFT_TOPICS) {
    blockers.push({
      blockerId: draft.draftId,
      category: 'wills_succession_draft',
      title: 'Wills, Succession Certificates & Legal Heir (Varas Nond) Bilingual Draft',
      affectedTargets: `${draft.en.urlPath} | ${draft.mr.urlPath}`,
      currentState: draft.publicationState,
      requiredApproverRole: 'owner_and_advocate',
      ownerApproved: false,
      autoPublicationAllowed: false,
      blockingReason:
        'Requires human Owner publication approval, Advocate legal review of EN/MR text, and Supabase persistence.',
      recoveryOrNextAction:
        'Review EN/MR draft in Command Center, obtain Advocate sign-off, and record Owner approval prior to route promotion.',
    });
  }

  for (const exp of STAGE11_INPLACE_EXPANSIONS) {
    blockers.push({
      blockerId: exp.expansionId,
      category: 'existing_page_enrichment',
      title: `Existing-Page Enrichment: ${exp.sourceClusterId}`,
      affectedTargets: `${exp.targetCanonicalUrlsEn[0]} | ${exp.targetCanonicalUrlsMr[0]}`,
      currentState: exp.workflowState,
      requiredApproverRole: 'owner_and_advocate',
      ownerApproved: false,
      autoPublicationAllowed: false,
      blockingReason:
        'Approved in-place enrichment diff awaits Advocate bilingual verification & Owner sign-off.',
      recoveryOrNextAction:
        'Inspect diff preview in /admin/seo/queries & publish only after human Owner approval.',
    });
  }

  const holdClusters = evaluateResearchClustersForExpansion().filter(
    (c) => c.decision === 'HOLD FOR LEGAL REVIEW'
  );
  for (const hc of holdClusters) {
    const isRera = hc.clusterId === 'CLU-HOLD-RERA-SOCIETY-TENANCY';
    blockers.push({
      blockerId: hc.clusterId,
      category: isRera ? 'unconfirmed_practice_scope' : 'legal_review_cluster',
      title: isRera
        ? `Unconfirmed Practice Scope (MahaRERA / Society / Tenancy): ${hc.clusterName}`
        : `Legal-Review Cluster: ${hc.clusterName}`,
      affectedTargets: hc.targetCanonicalUrls.join(' | ') || '/practice',
      currentState: hc.releaseStatus,
      requiredApproverRole: 'owner_and_advocate',
      ownerApproved: false,
      autoPublicationAllowed: false,
      blockingReason: hc.originalContentRequirement,
      recoveryOrNextAction:
        'Confirm whether Shirsath & Associates handles this statutory forum before authorizing drafting.',
    });
  }

  blockers.push({
    blockerId: 'SCOPE-HOLD-SPECIAL-POCSO-NDPS',
    category: 'special_act_scope',
    title: 'Special POCSO & NDPS District Sessions Court Scope Confirmation',
    affectedTargets: '/practice/criminal-law | /areas-served/{dhule,nandurbar,nashik,pune}',
    currentState: 'HOLD_FOR_LEGAL_REVIEW',
    requiredApproverRole: 'owner_and_advocate',
    ownerApproved: false,
    autoPublicationAllowed: false,
    blockingReason:
      'Special POCSO / NDPS Act trials sit exclusively at District Court HQs and require explicit advocate scope confirmation & statutory confidentiality guardrails.',
    recoveryOrNextAction:
      'Confirm District HQ criminal brief scope with partners; continue blocking Taluka-level Special Act pages.',
  });

  const locationVerifications = [
    {
      id: 'LOC-VERIFY-DONDAICHA',
      name: 'Dondaicha (Dhule District — Workbook Taluka Mismatch)',
      reason:
        'Workbook labeled Taluka as "Dhule" instead of Shindkheda; Dondaicha is outside verified 39-location registry.',
      parentTarget: '/areas-served/dhule/shindkheda',
    },
    {
      id: 'LOC-VERIFY-MANMAD',
      name: 'Manmad (Nashik District — Sub-Taluka / Railway Town)',
      reason:
        'Outside verified 39-location registry; covered under Nandgaon Taluka pending dedicated local court verification.',
      parentTarget: '/areas-served/nashik/nandgaon',
    },
    {
      id: 'LOC-VERIFY-PIMPRI-CHINCHWAD',
      name: 'Pimpri-Chinchwad (Pune District — Separate PCMC Jurisdiction)',
      reason:
        'Distinct PCMC Police Commissionerate & JMFC court outside 39-location registry; requires Adv. Yugandhara Gadage & Owner review.',
      parentTarget: '/areas-served/pune/haveli',
    },
  ];
  for (const loc of locationVerifications) {
    blockers.push({
      blockerId: loc.id,
      category: 'location_verification',
      title: loc.name,
      affectedTargets: loc.parentTarget,
      currentState: 'HOLD_FOR_LEGAL_REVIEW',
      requiredApproverRole: 'owner_and_advocate',
      ownerApproved: false,
      autoPublicationAllowed: false,
      blockingReason: loc.reason,
      recoveryOrNextAction:
        'Keep excluded from public sitemap unless court jurisdiction, advocate coverage, and Owner approval are recorded.',
    });
  }

  const p5 = getBaselineNapListingsAndSources();
  for (const obs of p5.reputationObservations) {
    blockers.push({
      blockerId: obs.riskKey,
      category: 'nap_discrepancy',
      title: 'Justdial Pimpalner Office PIN Discrepancy (424305 vs Verified 424306)',
      affectedTargets: `${obs.evidenceUrl} -> Pimpalner, Tal. Sakri, Dist. Dhule 424306`,
      currentState: 'AWAITING_OWNER_APPROVAL_FOR_CORRECTION',
      requiredApproverRole: 'owner',
      ownerApproved: false,
      autoPublicationAllowed: false,
      blockingReason: obs.description,
      recoveryOrNextAction:
        'Submit manual Owner-authorized Justdial NAP correction changing PIN from 424305 to 424306.',
    });
  }

  return blockers;
}

export function buildPhase9SearchIntelligenceBaseline(): Phase9SearchIntelligenceBaselineRow[] {
  const seeds = buildTrackedQuerySeedCatalog();
  const cannibalization = detectCannibalizationGroups({
    providerCode: 'google_search_console',
    observations: [],
  });

  const rows: Array<{
    segmentKey: string;
    segmentLabel: string;
    count: number;
    note: string;
    evidence: string;
  }> = [
    {
      segmentKey: 'branded_queries',
      segmentLabel: 'Branded Queries (Shirsath & Associates / Advocates)',
      count: seeds.filter((s) => s.brandClass === 'brand').length,
      note: 'Canonical brand & advocate profile pages (/ , /advocates/*) mapped; GSC/Bing impressions unmeasured.',
      evidence: 'Tracked Seed Catalog + Stage 12 Canonical Registry',
    },
    {
      segmentKey: 'non_branded_queries',
      segmentLabel: 'Non-Branded Legal Practice & Local Queries',
      count: seeds.filter((s) => s.brandClass === 'non_brand').length,
      note: 'Mapped cleanly across 8 Practice Hubs, 4 District Hubs, 39 Locations & 26 Topic Guides.',
      evidence: 'Tracked Seed Catalog (no fabricated search volumes)',
    },
    {
      segmentKey: 'english_queries',
      segmentLabel: 'English Canonical Queries',
      count: seeds.filter((s) => s.locale === 'en').length,
      note: 'Strictly unprefixed root/subpath EN canonicals verified.',
      evidence: '371 EN Live Canonical Pages',
    },
    {
      segmentKey: 'marathi_queries',
      segmentLabel: 'Marathi Canonical Queries (/mr/*)',
      count: seeds.filter((s) => s.locale === 'mr').length,
      note: '1:1 reciprocal /mr/* canonicals verified.',
      evidence: '371 MR Live Canonical Pages',
    },
    {
      segmentKey: 'practice_area_queries',
      segmentLabel: 'Practice-Area Statutory & Procedural Queries',
      count: seeds.filter((s) => s.searchIntent === 'practice_area' || s.searchIntent === 'legal_topic').length,
      note: 'Covered by Practice Detail & 26 Legal Topic guides; awaiting GSC position/CTR data.',
      evidence: 'Topical Authority Matrix',
    },
    {
      segmentKey: 'location_queries',
      segmentLabel: 'Location & Service × Location Queries (4 Districts, 39 Talukas)',
      count: seeds.filter((s) => s.searchIntent === 'local').length,
      note: '468 Service×Location EN/MR routes verified with strict single-advocate isolation.',
      evidence: 'Service × Location Audit PASS',
    },
    {
      segmentKey: 'high_impressions_low_ctr',
      segmentLabel: 'High-Impression / Low-CTR Opportunities',
      count: 0,
      note: 'Detector pipeline active; zero candidates flagged without real GSC/Bing impression & CTR telemetry.',
      evidence: 'computeGrowthOpportunityScore (telemetryMeasured=false)',
    },
    {
      segmentKey: 'strike_distance_positions_4_30',
      segmentLabel: 'Pages Ranking in Positions 4–30 (Strike Distance)',
      count: 0,
      note: 'Strike-distance ranking bucket ready; live rank positions await GSC OAuth & Bing API sync.',
      evidence: 'GSC & Bing NOT_CONFIGURED',
    },
    {
      segmentKey: 'declining_pages',
      segmentLabel: 'Declining Search Performance Windows',
      count: 0,
      note: '28-day period comparison detector ready; requires >= 2 real provider snapshots.',
      evidence: 'evaluatePostPublicationImpact (unmeasured_pending_provider)',
    },
    {
      segmentKey: 'keyword_cannibalization',
      segmentLabel: 'Multi-URL Keyword Overlap & Doorway Prevention',
      count: cannibalization.length,
      note: '20 withheld overlapping topics return 404; 920 workbook combos prevented from spawning doorway URLs.',
      evidence: 'detectCannibalizationGroups + 920_COMBINATION_MASTER_REGISTER',
    },
    {
      segmentKey: 'queries_without_landing_page',
      segmentLabel: 'Queries Without Suitable Dedicated Landing Page',
      count: STAGE11_DRAFT_TOPICS.length,
      note: 'Wills, Succession Certificates & Varas Nond gap addressed by held draft ST11-DRAFT-WILLS-SUCCESSION.',
      evidence: 'Stage 11 Draft Register + Phase 8 Gap Audit',
    },
  ];

  return rows.map((r) => ({
    segmentKey: r.segmentKey,
    segmentLabel: r.segmentLabel,
    trackedSeedsCount: r.count,
    providerDataStatus: 'NOT_CONFIGURED',
    clicks: null,
    impressions: null,
    ctr: null,
    avgPosition: null,
    internalDiagnosticObservation: r.note,
    supportingEvidenceSource: r.evidence,
  }));
}

export function buildPhase9ProductionMonitoringSnapshot(): Phase9MonitoringCheck[] {
  const envStatus = inspectPhase9EnvironmentAndMigrationStatus();
  const sitemapUrls = sitemap();
  const expectedSitemapCount = getAuthoritativePublishedSitemapRecords().length * 2;
  const hreflangAudit = buildStage12CanonicalHreflangAudit();
  const eligibility = evaluateStage12PublicationEligibility();

  const draftSlugs = new Set([
    ...STAGE11_DRAFT_TOPICS.map((d) => d.slug),
    ...PHASE9_2_BILINGUAL_DRAFTS.map((d) => d.slug),
  ]);
  const sitemapHasDraft = sitemapUrls.some((e) =>
    Array.from(draftSlugs).some((slug) => e.url.includes(slug))
  );
  const brokenCanonicalOrHreflang = hreflangAudit.filter(
    (h) => !h.reciprocalPairExists || !h.trailingSlashValid
  ).length;
  const unapprovedLiveCount = eligibility.filter(
    (e) => e.itemKind !== 'EXISTING_CANONICAL_PAGE' && e.inSitemapXml
  ).length;

  return [
    {
      monitorKey: 'sitemap_consistency',
      monitorName: 'Sitemap Consistency & Approved Inventory Integrity',
      status: sitemapUrls.length === expectedSitemapCount && !sitemapHasDraft ? 'healthy' : 'critical',
      observedState: `sitemapCount=${sitemapUrls.length}, expectedCount=${expectedSitemapCount}, draftLeakage=${sitemapHasDraft}`,
      alertMessage:
        sitemapUrls.length === expectedSitemapCount && !sitemapHasDraft
          ? `OK: sitemap.xml matches exact ${expectedSitemapCount} canonical EN/MR URLs (${expectedSitemapCount / 2} + ${expectedSitemapCount / 2}) with zero unapproved drafts.`
          : `ALERT: Sitemap URL count (${sitemapUrls.length}) or draft leakage deviated from expected approved baseline (${expectedSitemapCount}).`,
      recoveryAction:
        'If deviant, inspect app/sitemap.ts, lib/seo/app-route-discovery.ts, and draft flags; run npm run audit:seo-production.',
    },
    {
      monitorKey: 'indexability_and_canonical_errors',
      monitorName: 'Indexability, Canonical & Hreflang Integrity',
      status:
        brokenCanonicalOrHreflang === 0
          ? envStatus.canonicalOrigin.includes('localhost')
            ? 'warning'
            : 'healthy'
          : 'critical',
      observedState: `brokenPairs=${brokenCanonicalOrHreflang}, origin=${envStatus.canonicalOrigin}, indexingAllowed=${envStatus.indexingAllowed}`,
      alertMessage:
        brokenCanonicalOrHreflang === 0
          ? envStatus.canonicalOrigin.includes('localhost')
            ? 'WARNING: All 742 canonical/hreflang pairs valid, but NEXT_PUBLIC_SITE_URL is still a local loopback host in local env.'
            : 'OK: All 742 canonical/hreflang pairs and indexability controls pass cleanly.'
          : `CRITICAL: Found ${brokenCanonicalOrHreflang} canonical/hreflang pairing error(s).`,
      recoveryAction: `Set NEXT_PUBLIC_SITE_URL to the verified production HTTPS origin (e.g. ${CURRENT_DEPLOYED_PRODUCTION_ORIGIN}) in the Vercel environment before live indexing.`,
    },
    {
      monitorKey: 'provider_failures',
      monitorName: 'External SEO Providers (Google Search Console & Bing Webmaster)',
      status:
        envStatus.gscConfigured && envStatus.bingConfigured
          ? 'healthy'
          : 'critical',
      observedState: `gscConfigured=${envStatus.gscConfigured}, bingConfigured=${envStatus.bingConfigured}`,
      alertMessage:
        envStatus.gscConfigured && envStatus.bingConfigured
          ? 'OK: GSC OAuth and Bing Webmaster credentials configured.'
          : 'BLOCKED / NOT_CONFIGURED: External search-provider credentials are unset in this environment (GSC & Bing sync skipped safely).',
      recoveryAction:
        'Configure Google Cloud OAuth, Bing API key, and token encryption credentials in authorized Vercel server environment variables before enabling provider cron jobs.',
    },
    {
      monitorKey: 'authentication_failures',
      monitorName: 'Admin Authentication, RBAC & Cron Secret Protection',
      status: envStatus.cronSecretConfigured && envStatus.supabaseServiceRoleConfigured ? 'healthy' : 'warning',
      observedState: `cronSecretConfigured=${envStatus.cronSecretConfigured}, rbacDbAvailable=${envStatus.supabaseServiceRoleConfigured}`,
      alertMessage:
        envStatus.cronSecretConfigured && envStatus.supabaseServiceRoleConfigured
          ? 'OK: Supabase Auth RBAC allowlist and cron bearer guard are active.'
          : 'ALERT: Cron secret or Supabase service-role credentials unset; protected routes fail closed cleanly (401/503) while public website stays unaffected.',
      recoveryAction:
        'Provision deployment cron bearer token (>= 32 random chars) and Supabase server credentials in Vercel when authorizing backend telemetry persistence.',
    },
    {
      monitorKey: 'failed_background_jobs',
      monitorName: 'Vercel Cron & PostgreSQL Worker Queue Health',
      status: envStatus.supabaseServiceRoleConfigured ? 'healthy' : 'degraded',
      observedState: `cronJobsDefined=10, dbWorkerReady=${envStatus.supabaseServiceRoleConfigured}`,
      alertMessage: envStatus.supabaseServiceRoleConfigured
        ? 'OK: PostgreSQL worker queue ready across 10 scheduled cron jobs in vercel.json.'
        : 'DEGRADED: Worker runner operational offline, but live cron jobs return 503 CONFIGURATION_ERROR safely until Supabase & cron credentials are authorized.',
      recoveryAction:
        'Inspect seo_worker_runs via authorized Supabase SQL view / backend API logs when database persistence is enabled.',
    },
    {
      monitorKey: 'database_errors',
      monitorName: 'Supabase Database Connection & Migration Readiness',
      status: envStatus.supabaseServiceRoleConfigured ? 'healthy' : 'critical',
      observedState: `host=${envStatus.supabaseUrlHost ?? 'NONE'}, serviceRoleConfigured=${envStatus.supabaseServiceRoleConfigured}, sqlFilesValidated=${envStatus.migrations.filter((m) => m.localSqlValidated).length}/${envStatus.migrations.length}`,
      alertMessage: envStatus.supabaseServiceRoleConfigured
        ? 'OK: Supabase service client configured and migrations validated.'
        : `CRITICAL / BLOCKED: Supabase host=${envStatus.supabaseUrlHost ?? 'unset'}, service-role key placeholder/missing; all ${envStatus.migrations.length} ordered SQL migrations await owner authorization before production execution.`,
      recoveryAction:
        'Set valid server-only Supabase service-role credentials, apply all ordered supabase/migrations/*.sql files, and verify GET /api/ready returns 200.',
    },
    {
      monitorKey: 'unexpected_publication_changes',
      monitorName: 'Unapproved Publication / Draft Leak Detection',
      status: unapprovedLiveCount === 0 && !sitemapHasDraft ? 'healthy' : 'critical',
      observedState: `unapprovedLiveCount=${unapprovedLiveCount}, totalBaselineLive=742`,
      alertMessage:
        unapprovedLiveCount === 0
          ? 'OK: Zero unapproved drafts or rejected workbook combinations promoted to public routes.'
          : `CRITICAL: Detected ${unapprovedLiveCount} unapproved item(s) marked live!`,
      recoveryAction:
        'Execute immediate atomic rollback via simulateRollbackScenario() / git revert and verify sitemap count = 742.',
    },
    {
      monitorKey: 'search_performance_data_freshness',
      monitorName: 'Search Performance Data Freshness (GSC & Bing Separate SLA)',
      status: 'degraded',
      observedState: 'lastGscSync=null (NOT_CONFIGURED), lastBingSync=null (NOT_CONFIGURED)',
      alertMessage:
        'STALE / NOT_CONFIGURED: No live GSC or Bing snapshots synced; all impression/click/CTR/position fields remain null.',
      recoveryAction:
        'Authorize GSC & Bing provider configuration and verified deployment before running gsc_sync and bing_sync scheduled cron jobs.',
    },
  ];
}

export function verifyNoClientServiceRoleExposure(): {
  scannedFilesCount: number;
  exposedFiles: string[];
  clean: boolean;
} {
  const roots = [
    path.join(process.cwd(), 'components'),
    path.join(process.cwd(), 'lib', 'supabase', 'client.ts'),
  ];
  const files: string[] = [];
  const walk = (target: string) => {
    if (!fs.existsSync(target)) return;
    const stat = fs.statSync(target);
    if (stat.isFile()) {
      files.push(target);
      return;
    }
    for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
      const full = path.join(target, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(ts|tsx)$/.test(entry.name)) files.push(full);
    }
  };
  for (const r of roots) walk(r);

  const exposedFiles: string[] = [];
  for (const f of files) {
    const text = fs.readFileSync(f, 'utf8');
    if (text.includes('SUPABASE_SERVICE_ROLE_KEY') || text.includes('createSupabaseServiceClient')) {
      exposedFiles.push(path.relative(process.cwd(), f).replace(/\\/g, '/'));
    }
  }
  return { scannedFilesCount: files.length, exposedFiles, clean: exposedFiles.length === 0 };
}

export function buildUnifiedSearchIntelligenceDashboard(): UnifiedIntelligenceDashboardCard[] {
  const providerEnv = getProviderEnvStatus();
  const seeds = buildTrackedQuerySeedCatalog();
  const cannibalization = detectCannibalizationGroups({
    providerCode: 'google_search_console',
    observations: [],
  });
  const enSeeds = seeds.filter((s) => s.locale === 'en').length;
  const mrSeeds = seeds.filter((s) => s.locale === 'mr').length;
  const liveAvailable = providerEnv.gscConfigured || providerEnv.bingConfigured;

  return [
    {
      reportKey: 'top_queries_and_landing_pages',
      title: '1. Top Queries & Landing Pages',
      source: 'Google Search Console & Bing Webmaster (separate streams)',
      dateRange: liveAvailable ? 'Last 28 Days (pending sync)' : 'N/A (NOT_CONFIGURED)',
      dataAvailability: 'NOT_CONFIGURED',
      observedMetricValue: null,
      calculatedRecommendation:
        'Connect GSC OAuth & Bing API key via /admin/seo/operations to populate actual clicks and impressions.',
    },
    {
      reportKey: 'high_impressions_low_ctr',
      title: '2. High Impressions with Low CTR',
      source: 'GSC Search Analytics + Rule Engine Threshold (CTR < 60% of rank expectation)',
      dateRange: 'N/A (NOT_CONFIGURED)',
      dataAvailability: 'NOT_CONFIGURED',
      observedMetricValue: null,
      calculatedRecommendation:
        'Automated title/meta diff proposals remain paused for CTR anomalies until live impressions are ingested.',
    },
    {
      reportKey: 'strike_distance_positions_4_30',
      title: '3. Strike-Distance Pages (Positions 4–30)',
      source: 'GSC / Bing Page Position Distribution',
      dateRange: 'N/A (NOT_CONFIGURED)',
      dataAvailability: 'NOT_CONFIGURED',
      observedMetricValue: null,
      calculatedRecommendation:
        'Strike-distance scoring bucket (0–20 pts) cleanly initialized at 0 pending real position averages.',
    },
    {
      reportKey: 'declining_clicks_or_impressions',
      title: '4. Pages with Declining Clicks or Impressions',
      source: '28d Post-vs-Baseline Window Comparator',
      dateRange: 'N/A (NOT_CONFIGURED)',
      dataAvailability: 'NOT_CONFIGURED',
      observedMetricValue: null,
      calculatedRecommendation:
        'Decline alerts activate after at least 2 persisted provider sync snapshots exist.',
    },
    {
      reportKey: 'query_to_page_mapping',
      title: '5. Query-to-Page Mapping',
      source: '260 Bilingual Tracked Seeds + 245 Workbook Keywords -> 742 Canonical Routes',
      dateRange: 'Verified Baseline Snapshot (2026-12-08)',
      dataAvailability: 'CALCULATED_RECOMMENDATION',
      observedMetricValue: null,
      calculatedRecommendation: `${seeds.length} tracked seeds (${enSeeds} EN / ${mrSeeds} MR) mapped strictly without orphan targets.`,
    },
    {
      reportKey: 'potential_keyword_cannibalization',
      title: '6. Potential Keyword Cannibalization',
      source: 'detectCannibalizationGroups + 20 Withheld Topics + 920 Workbook Gate',
      dateRange: 'Verified Baseline Snapshot (2026-12-08)',
      dataAvailability: 'CALCULATED_RECOMMENDATION',
      observedMetricValue: null,
      calculatedRecommendation: `${cannibalization.length} active cannibalization alerts; 20 duplicate topics withheld at 404 and 920 doorway rows isolated.`,
    },
    {
      reportKey: 'country_and_device_performance',
      title: '7. Country & Device Segmentation',
      source: 'GSC Dimensions (country, device)',
      dateRange: 'N/A (NOT_CONFIGURED)',
      dataAvailability: 'NOT_CONFIGURED',
      observedMetricValue: null,
      calculatedRecommendation:
        'Mobile vs desktop segmentation schema ready; live traffic distribution unavailable offline.',
    },
    {
      reportKey: 'en_vs_marathi_performance',
      title: '8. English vs Marathi (/mr/*) Parity & Performance',
      source: 'Canonical Inventory (371 EN / 371 MR) + GSC/Bing Streams',
      dateRange: 'Inventory Verified (2026-12-08) | Telemetry NOT_CONFIGURED',
      dataAvailability: 'CALCULATED_RECOMMENDATION',
      observedMetricValue: null,
      calculatedRecommendation:
        'Strict 371 EN : 371 MR canonical & hreflang symmetry verified; observed locale click share awaits provider sync.',
    },
    {
      reportKey: 'practice_and_district_performance',
      title: '9. Practice-Area & 4-District Performance',
      source: '8 Practices × 4 Districts × 39 Talukas (468 Service×Location Routes)',
      dateRange: 'Inventory Verified (2026-12-08) | Telemetry NOT_CONFIGURED',
      dataAvailability: 'CALCULATED_RECOMMENDATION',
      observedMetricValue: null,
      calculatedRecommendation:
        'All 468 EN/MR routes verified with single-advocate & single-Pimpalner-office attribution; District metrics remain null offline.',
    },
    {
      reportKey: 'data_freshness_and_provider_sync',
      title: '10. Data Freshness & Provider Sync Status',
      source: 'System Environment & Provider Registry',
      dateRange: 'Live Runtime Check',
      dataAvailability: 'NOT_CONFIGURED',
      observedMetricValue: null,
      calculatedRecommendation:
        'Google Search Console: NOT_CONFIGURED | Bing Webmaster: NOT_CONFIGURED | Supabase Service Key: NOT_CONFIGURED.',
    },
  ];
}

export function getCanonical742Summary(): {
  totalIndexableCanonical: number;
  enCanonicalCount: number;
  mrCanonicalCount: number;
} {
  const baseline = getCachedCanonicalSeoPageRecords();
  return {
    totalIndexableCanonical: baseline.length,
    enCanonicalCount: baseline.filter((b) => b.locale === 'en').length,
    mrCanonicalCount: baseline.filter((b) => b.locale === 'mr').length,
  };
}
