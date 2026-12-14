import type { MetadataRoute } from 'next';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import { getSiteUrl, isIndexingAllowed } from '@/lib/constants';
import { AI_SEARCH_CRAWLERS, buildSeparatedCrawlerRules } from '@/lib/seo/ai-crawler-policy';
import {
  buildLlmsFullTxt,
  buildLlmsTxt,
  validateLlmsManifestContent,
} from '@/lib/seo/llms-manifests';
import { PHASE9_2_BILINGUAL_DRAFTS } from '@/lib/seo/phase9-2-bilingual-expansion';
import { STAGE11_DRAFT_TOPICS } from '@/lib/seo/stage11-expansion';
import { buildStage12CanonicalHreflangAudit } from '@/lib/seo/stage12-publication';
import { buildCanonicalSeoPageRecords } from './page-sync';
import type { SeoPageInventoryRecord, TechnicalIssueRecord } from './types';

export type MonitoringPriority = 'P0' | 'P1' | 'P2' | 'P3';

export interface OperationalMonitorAlert {
  issueKey: string;
  priority: MonitoringPriority;
  category:
    | 'security_or_gate'
    | 'sitemap_and_robots'
    | 'canonical_and_hreflang'
    | 'ai_crawler_and_manifests'
    | 'metadata_and_schema'
    | 'origin_hygiene';
  summary: string;
  affectedUrls: string[];
  recommendedFix: string;
  owner: string;
  validationMethod: string;
  falsePositiveNotes?: string;
}

export interface OperationalMonitoringOptions {
  nowIso?: string;
  expectedOrigin?: string;
  expectedSitemapCount?: number;
  sitemapEntriesOverride?: MetadataRoute.Sitemap;
  robotsRulesOverride?: MetadataRoute.Robots;
  llmsTxtOverride?: string;
  llmsFullTxtOverride?: string;
  pagesOverride?: SeoPageInventoryRecord[];
  indexingAllowedOverride?: boolean;
  /** Read-only enforcement: external or production DB mutations are never executed here. */
  dryRun?: boolean;
}

export interface OperationalMonitoringReport {
  checkedAt: string;
  readOnly: true;
  expectedOrigin: string;
  checkedPagesCount: number;
  sitemapUrlsCount: number;
  alerts: OperationalMonitorAlert[];
  countsByPriority: Record<MonitoringPriority, number>;
  healthy: boolean;
}

const SENSITIVE_VALUE_PATTERNS = [
  /re_[A-Za-z0-9_]{8,}/g,
  /eyJ[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{8,}(?:\.[A-Za-z0-9_-]+)?/g,
  /Bearer\s+[A-Za-z0-9._-]{8,}/gi,
];

/**
 * Strips any accidental token, JWT, or API-key pattern from alert evidence strings.
 */
export function redactMonitorTelemetry(raw: string): string {
  let clean = raw;
  for (const pattern of SENSITIVE_VALUE_PATTERNS) {
    clean = clean.replace(pattern, '[REDACTED]');
  }
  return clean;
}

export function detectTechnicalIssuesFromInventory(
  nowIso = new Date().toISOString()
): TechnicalIssueRecord[] {
  const pages = buildCanonicalSeoPageRecords();
  const issues: TechnicalIssueRecord[] = [];

  for (const page of pages) {
    if (page.canonicalPath.startsWith('/en')) {
      issues.push({
        issueKey: 'LEGACY_EN_PREFIX_CANONICAL',
        issueType: 'CANONICAL_HYGIENE',
        severity: 'critical',
        status: 'open',
        affectedPath: page.canonicalPath,
        evidence: { canonicalUrl: page.canonicalUrl },
        firstDetectedAt: nowIso,
        lastDetectedAt: nowIso,
      });
    }

    if (page.title.length < 15 || page.title.length > 65) {
      issues.push({
        issueKey: 'TITLE_LENGTH_OUT_OF_BAND',
        issueType: 'META_HYGIENE',
        severity: 'medium',
        status: 'open',
        affectedPath: page.canonicalPath,
        evidence: { length: page.title.length, title: page.title },
        firstDetectedAt: nowIso,
        lastDetectedAt: nowIso,
      });
    }

    if (page.metaDescription.length < 60 || page.metaDescription.length > 160) {
      issues.push({
        issueKey: 'DESCRIPTION_LENGTH_OUT_OF_BAND',
        issueType: 'META_HYGIENE',
        severity: 'low',
        status: 'open',
        affectedPath: page.canonicalPath,
        evidence: { length: page.metaDescription.length },
        firstDetectedAt: nowIso,
        lastDetectedAt: nowIso,
      });
    }

    if (page.schemaTypes.length < 2) {
      issues.push({
        issueKey: 'LOW_SCHEMA_DENSITY',
        issueType: 'STRUCTURED_DATA',
        severity: 'medium',
        status: 'open',
        affectedPath: page.canonicalPath,
        evidence: { schemaTypes: page.schemaTypes },
        firstDetectedAt: nowIso,
        lastDetectedAt: nowIso,
      });
    }
  }

  return issues;
}

export function reconcileTechnicalIssues(params: {
  existing: TechnicalIssueRecord[];
  detected: TechnicalIssueRecord[];
  nowIso?: string;
}): TechnicalIssueRecord[] {
  const { existing, detected, nowIso = new Date().toISOString() } = params;
  const keyOf = (item: Pick<TechnicalIssueRecord, 'issueKey' | 'affectedPath'>) =>
    `${item.issueKey}::${item.affectedPath}`;

  const detectedMap = new Map(detected.map((d) => [keyOf(d), d]));
  const result = new Map<string, TechnicalIssueRecord>();

  for (const prev of existing) {
    const k = keyOf(prev);
    const current = detectedMap.get(k);
    if (current) {
      result.set(k, {
        ...current,
        status: prev.status === 'resolved' ? 'reopened' : 'open',
        firstDetectedAt: prev.firstDetectedAt,
        lastDetectedAt: nowIso,
        resolvedAt: null,
      });
      detectedMap.delete(k);
    } else {
      result.set(k, {
        ...prev,
        status: 'resolved',
        resolvedAt: prev.resolvedAt ?? nowIso,
      });
    }
  }

  for (const [k, newIssue] of detectedMap.entries()) {
    result.set(k, {
      ...newIssue,
      status: 'open',
      firstDetectedAt: newIssue.firstDetectedAt || nowIso,
      lastDetectedAt: nowIso,
    });
  }

  return Array.from(result.values());
}

export function getTechnicalMonitorSnapshot() {
  const pages = buildCanonicalSeoPageRecords();
  const detectedIssues = detectTechnicalIssuesFromInventory();
  const operational = runOperationalMonitoringChecks({ pagesOverride: pages });
  return {
    checkedPagesCount: pages.length,
    openIssuesCount: detectedIssues.length,
    issues: detectedIssues,
    operationalAlertsCount: operational.alerts.length,
    operationalHealthy: operational.healthy,
    staticAuditGates: [
      { gate: 'Court Hierarchy Bottom-Up Gate', command: 'npm run audit:court-hierarchy' },
      { gate: 'Advocate-Location Mapping Gate', command: 'npm run audit:mapping' },
      { gate: 'Service x Location Matrix Gate', command: 'npm run audit:service-location' },
      { gate: 'SEO Production Canonical Gate', command: 'npm run audit:seo-production' },
      { gate: 'All-Page Audit Gate', command: 'npx tsx scripts/audit-all-pages-seo.ts' },
      { gate: 'WCAG 2.2 AA Accessibility Gate', command: 'node scripts/audit-us08-accessibility.mjs' },
      { gate: 'Bar Council Compliance Gate', command: 'node scripts/audit-us06-compliance.mjs' },
    ],
  };
}

/**
 * Runs unified read-only SEO operational checks across sitemap count, held-draft isolation,
 * canonical/hreflang integrity, metadata & schema hygiene, AI search crawler availability,
 * llms manifests, and domain-origin leakage without touching production writes or secrets.
 */
export function runOperationalMonitoringChecks(
  options?: OperationalMonitoringOptions
): OperationalMonitoringReport {
  const checkedAt = options?.nowIso ?? new Date().toISOString();
  const expectedOrigin = (options?.expectedOrigin ?? getSiteUrl()).replace(/\/+$/, '');
  const indexingAllowed = options?.indexingAllowedOverride ?? isIndexingAllowed();
  const sitemapEntries = options?.sitemapEntriesOverride ?? sitemap();
  const expectedSitemapCount = options?.expectedSitemapCount ?? 742;
  const pages = options?.pagesOverride ?? buildCanonicalSeoPageRecords();
  const robotsConfig = options?.robotsRulesOverride ?? robots();
  const alerts: OperationalMonitorAlert[] = [];

  // 1. P0 — Publication gate / held draft leakage into sitemap
  const heldDraftSlugs = new Set([
    ...STAGE11_DRAFT_TOPICS.map((d) => d.slug),
    ...PHASE9_2_BILINGUAL_DRAFTS.map((d) => d.slug),
  ]);
  const leakedDraftUrls = sitemapEntries
    .map((entry) => entry.url)
    .filter((url) => Array.from(heldDraftSlugs).some((slug) => url.includes(slug)));
  if (leakedDraftUrls.length > 0) {
    alerts.push({
      issueKey: 'HELD_DRAFT_SITEMAP_LEAK',
      priority: 'P0',
      category: 'security_or_gate',
      summary: `${leakedDraftUrls.length} unpublished legal draft URL(s) appeared in sitemap.xml without Advocate + Owner approval.`,
      affectedUrls: leakedDraftUrls.slice(0, 10).map(redactMonitorTelemetry),
      recommendedFix: 'Verify DRAFT_READY/indexable=false lock in phase9-2-bilingual-expansion.ts and stage11-expansion.ts; revert accidental promotion.',
      owner: 'Release Engineering & Legal Governance',
      validationMethod: 'npm run audit:seo-content && npm run test',
    });
  }

  // 2. P1 — Sitemap count stability check (detects unexpected growth or drop)
  if (sitemapEntries.length !== expectedSitemapCount) {
    alerts.push({
      issueKey: 'SITEMAP_URL_COUNT_DRIFT',
      priority: 'P1',
      category: 'sitemap_and_robots',
      summary: `Sitemap count drifted from baseline (${sitemapEntries.length} observed vs ${expectedSitemapCount} expected).`,
      affectedUrls: [`${expectedOrigin}/sitemap.xml`],
      recommendedFix: 'Inspect app/sitemap.ts, lib/seo/sitemap-inventory.ts, and run sitemap-completeness tests.',
      owner: 'Technical SEO Lead',
      validationMethod: 'npx vitest run tests/unit/sitemap-completeness.test.ts',
    });
  }

  // 3. P1 — Domain-origin leakage across sitemap URLs
  const wrongOriginUrls = sitemapEntries
    .map((e) => e.url)
    .filter((url) => !url.startsWith(`${expectedOrigin}/`) && url !== expectedOrigin);
  if (wrongOriginUrls.length > 0) {
    alerts.push({
      issueKey: 'SITEMAP_ORIGIN_LEAKAGE',
      priority: 'P1',
      category: 'origin_hygiene',
      summary: `${wrongOriginUrls.length} sitemap URL(s) do not match canonical origin ${expectedOrigin}.`,
      affectedUrls: wrongOriginUrls.slice(0, 10).map(redactMonitorTelemetry),
      recommendedFix: 'Verify NEXT_PUBLIC_SITE_URL and buildCanonicalUrls / canonical() use active deployment origin only.',
      owner: 'Technical SEO & DevOps',
      validationMethod: 'npm run audit:seo-production',
      falsePositiveNotes: 'Custom domain shirsathassociates.in intentionally deferred; alert triggers if active origin leaks a local loopback host or deprecated shirsathadvocates.in.',
    });
  }

  // 4. P1 — Robots & AI search crawler accessibility (independent of AI training crawler toggles)
  const rulesArray = Array.isArray(robotsConfig.rules)
    ? robotsConfig.rules
    : robotsConfig.rules
      ? [robotsConfig.rules]
      : buildSeparatedCrawlerRules();
  const blockedAiSearchBots: string[] = [];
  for (const bot of AI_SEARCH_CRAWLERS) {
    const matchedRule = rulesArray.find(
      (r) =>
        (typeof r.userAgent === 'string' && r.userAgent === bot) ||
        (Array.isArray(r.userAgent) && r.userAgent.includes(bot))
    );
    const disallowsRoot =
      !matchedRule ||
      matchedRule.disallow === '/' ||
      (Array.isArray(matchedRule.disallow) && matchedRule.disallow.includes('/'));
    if (indexingAllowed && disallowsRoot) {
      blockedAiSearchBots.push(bot);
    }
  }
  if (blockedAiSearchBots.length > 0) {
    alerts.push({
      issueKey: 'AI_SEARCH_CRAWLER_BLOCKED',
      priority: 'P1',
      category: 'ai_crawler_and_manifests',
      summary: `Search retrieval bots blocked from indexing '/': ${blockedAiSearchBots.join(', ')}.`,
      affectedUrls: [`${expectedOrigin}/robots.txt`],
      recommendedFix: 'Keep OAI-SearchBot, Claude-SearchBot, and PerplexityBot allowed on / in lib/seo/ai-crawler-policy.ts; block only training bots via BLOCK_AI_TRAINING_CRAWLERS.',
      owner: 'Technical SEO Lead',
      validationMethod: 'npx vitest run tests/unit/phase11-aeo-geo-discoverability.test.ts',
      falsePositiveNotes: 'Blocking GPTBot/ClaudeBot via BLOCK_AI_TRAINING_CRAWLERS=true is intentional and does not trigger this alert; preview deployments (VERCEL_ENV=preview) intentionally disallow all bots.',
    });
  }

  // 5. P1 — llms.txt & llms-full.txt origin/compliance check
  try {
    const llmsTxt = options?.llmsTxtOverride ?? buildLlmsTxt(expectedOrigin, sitemapEntries.length);
    const llmsFull = options?.llmsFullTxtOverride ?? buildLlmsFullTxt(llmsTxt, expectedOrigin);
    validateLlmsManifestContent({
      name: 'llms.txt',
      content: llmsTxt,
      origin: expectedOrigin,
      sitemapEntries,
    });
    validateLlmsManifestContent({
      name: 'llms-full.txt',
      content: llmsFull,
      origin: expectedOrigin,
      sitemapEntries,
    });
  } catch (err) {
    alerts.push({
      issueKey: 'LLMS_MANIFEST_VALIDATION_FAILED',
      priority: 'P1',
      category: 'ai_crawler_and_manifests',
      summary: redactMonitorTelemetry(err instanceof Error ? err.message : 'Invalid llms manifest content.'),
      affectedUrls: [`${expectedOrigin}/llms.txt`, `${expectedOrigin}/llms-full.txt`],
      recommendedFix: 'Inspect lib/seo/llms-manifests.ts and ensure zero loopback/legacy host leaks or dead URLs.',
      owner: 'AI/GEO Engineering',
      validationMethod: 'npx vitest run tests/unit/llms-manifests.test.ts',
    });
  }

  // 6. P1 — Canonical / hreflang / noindex integrity from Stage 12 & inventory
  const hreflangAudit = buildStage12CanonicalHreflangAudit();
  const brokenPairs = hreflangAudit.filter((h) => !h.reciprocalPairExists || !h.trailingSlashValid);
  if (brokenPairs.length > 0) {
    alerts.push({
      issueKey: 'CANONICAL_OR_HREFLANG_BROKEN',
      priority: 'P1',
      category: 'canonical_and_hreflang',
      summary: `${brokenPairs.length} EN/MR canonical or reciprocal hreflang mismatch(es) detected.`,
      affectedUrls: brokenPairs.slice(0, 10).map((b) => b.canonicalPath),
      recommendedFix: 'Restore strict unprefixed EN and /mr/ MR reciprocal pairing without trailing slashes.',
      owner: 'Technical SEO Lead',
      validationMethod: 'npm run audit:seo-production',
    });
  }

  // 7. P1/P2 — Inventory metadata, noindex leakage, orphan detection, and schema checks across canonical records
  const inventoryIssues = detectTechnicalIssuesFromInventory(checkedAt);
  const sitemapPathSet = new Set(sitemapEntries.map((s) => new URL(s.url).pathname));
  const noindexOnSitemap = pages.filter(
    (p) => sitemapPathSet.has(p.canonicalPath) && p.indexabilityStatus.toLowerCase().includes('noindex')
  );
  if (noindexOnSitemap.length > 0) {
    alerts.push({
      issueKey: 'NOINDEX_ON_SITEMAP_PAGE',
      priority: 'P1',
      category: 'canonical_and_hreflang',
      summary: `${noindexOnSitemap.length} noindex page(s) included in sitemap.xml.`,
      affectedUrls: noindexOnSitemap.slice(0, 10).map((p) => p.canonicalPath),
      recommendedFix: 'Exclude non-indexable routes in lib/seo/sitemap-inventory.ts.',
      owner: 'Technical SEO Lead',
      validationMethod: 'node scripts/audit-us07-geo-entities.mjs',
    });
  }

  const orphanPages = pages.filter((p) => p.inboundLinksCount === 0);
  if (orphanPages.length > 0) {
    alerts.push({
      issueKey: 'ORPHAN_CANONICAL_PAGES',
      priority: 'P2',
      category: 'metadata_and_schema',
      summary: `${orphanPages.length} canonical page(s) recorded zero inbound internal links.`,
      affectedUrls: orphanPages.slice(0, 10).map((p) => p.canonicalPath),
      recommendedFix: 'Connect affected page(s) from parent hub, breadcrumbs, or contextual guides.',
      owner: 'Technical SEO & Content',
      validationMethod: 'node scripts/audit-geo-and-inventory.mjs',
    });
  }

  if (inventoryIssues.length > 0) {
    alerts.push({
      issueKey: 'INVENTORY_METADATA_OR_SCHEMA_DRIFT',
      priority: 'P2',
      category: 'metadata_and_schema',
      summary: `${inventoryIssues.length} page(s) flagged with metadata bounds or schema density issues.`,
      affectedUrls: inventoryIssues.slice(0, 10).map((i) => i.affectedPath),
      recommendedFix: 'Inspect metadata title/description lengths and JSON-LD schema composition on affected routes.',
      owner: 'Content & Technical SEO',
      validationMethod: 'node scripts/audit-geo-and-inventory.mjs',
      falsePositiveNotes: 'Bilingual Devanagari/English legal titles containing city + firm suffix may legitimately approach 60–65 characters.',
    });
  }

  const countsByPriority: Record<MonitoringPriority, number> = {
    P0: alerts.filter((a) => a.priority === 'P0').length,
    P1: alerts.filter((a) => a.priority === 'P1').length,
    P2: alerts.filter((a) => a.priority === 'P2').length,
    P3: alerts.filter((a) => a.priority === 'P3').length,
  };

  return {
    checkedAt,
    readOnly: true,
    expectedOrigin,
    checkedPagesCount: pages.length,
    sitemapUrlsCount: sitemapEntries.length,
    alerts,
    countsByPriority,
    healthy: countsByPriority.P0 === 0 && countsByPriority.P1 === 0,
  };
}
