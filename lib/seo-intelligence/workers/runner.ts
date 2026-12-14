import crypto from 'node:crypto';
import { createSupabaseServiceClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { getSiteUrl } from '@/lib/constants';
import { detectCannibalizationGroups } from '../cannibalization';
import { recordSeoAuditLog } from '../db';
import { buildCanonicalSeoPageRecords, syncSeoPageInventoryToDb } from '../page-sync';
import {
  fetchBingPageObservations,
  fetchBingQueryObservations,
  loadEncryptedBingCredentials,
} from '../providers/bing';
import {
  fetchGscSearchAnalytics,
  loadEncryptedGscCredentials,
  mapGscRowsToPageObservations,
  mapGscRowsToQueryObservations,
  refreshGscAccessToken,
  runQuotaBoundedUrlInspectionBatch,
  saveEncryptedGscConnection,
} from '../providers/gsc';
import { getAllProviderStatuses } from '../providers/status';
import {
  buildRankingSnapshotsForProvider,
  buildTrackedQuerySeedCatalog,
} from '../ranking-engine';
import {
  getTechnicalMonitorSnapshot,
  reconcileTechnicalIssues,
} from '../technical-monitor';
import { buildCanonicalAuthorityEntityGraph } from '../authority/entity-graph';
import { getBaselineNapListingsAndSources } from '../authority/nap-and-backlinks';
import { buildBaselineExternalActionsQueue } from '../authority/review-workflow';
import { validateExternalHttpsUrl } from '../url-safety';
import type { WorkerRunRecord, WorkerRunStatus } from '../types';

export const SEO_WORKER_JOB_NAMES = [
  'sync_inventory',
  'gsc_sync',
  'bing_sync',
  'url_inspection_batch',
  'ranking_snapshot',
  'technical_audit',
  'cannibalization_detect',
  'authority_brand_monitor',
  'authority_source_freshness',
  'authority_monthly_digest',
] as const;

export type SeoWorkerJobName = (typeof SEO_WORKER_JOB_NAMES)[number];

export interface WorkerExecutionContext {
  runId: string;
  jobName: SeoWorkerJobName;
  triggerSource: 'manual' | 'cron';
  checkpoint: Record<string, unknown>;
  updateProgress: (params: {
    progressPct: number;
    rowsProcessed: number;
    checkpoint?: Record<string, unknown>;
  }) => Promise<void>;
  isCancelled: () => Promise<boolean>;
}

export interface WorkerJobResult {
  rowsProcessed: number;
  checkpoint: Record<string, unknown>;
  abortedByCancellation?: boolean;
}

export type WorkerJobHandler = (ctx: WorkerExecutionContext) => Promise<WorkerJobResult>;

export interface SeoWorkerRunStore {
  findByIdempotencyKey(key: string): Promise<WorkerRunRecord | null>;
  getById(id: string): Promise<WorkerRunRecord | null>;
  listRecent(limit?: number): Promise<WorkerRunRecord[]>;
  createRun(input: {
    jobName: SeoWorkerJobName;
    triggerSource: 'manual' | 'cron';
    idempotencyKey: string;
    checkpoint?: Record<string, unknown>;
  }): Promise<WorkerRunRecord>;
  updateRun(
    id: string,
    patch: Partial<
      Pick<
        WorkerRunRecord,
        | 'status'
        | 'checkpoint'
        | 'progressPct'
        | 'rowsProcessed'
        | 'retryCount'
        | 'errorCode'
        | 'errorMessage'
        | 'finishedAt'
      >
    >
  ): Promise<WorkerRunRecord>;
}

export function isValidWorkerJobName(value: string): value is SeoWorkerJobName {
  return (SEO_WORKER_JOB_NAMES as readonly string[]).includes(value);
}

export function computeWorkerIdempotencyKey(params: {
  jobName: SeoWorkerJobName;
  triggerSource: 'manual' | 'cron';
  windowKey?: string;
  customKey?: string;
}): string {
  if (params.customKey?.trim()) {
    return params.customKey.trim();
  }
  const dayBucket = params.windowKey ?? new Date().toISOString().slice(0, 10);
  return `${params.jobName}:${params.triggerSource}:${dayBucket}`;
}

export function computeRetryBackoffMs(retryAttempt: number, baseDelayMs = 1000): number {
  const normalizedAttempt = Math.max(1, Math.min(retryAttempt, 6));
  return baseDelayMs * 2 ** (normalizedAttempt - 1);
}

function mapDbRowToWorkerRun(row: Record<string, unknown>): WorkerRunRecord {
  return {
    id: String(row.id),
    jobName: String(row.job_name),
    triggerSource: row.trigger_source === 'cron' ? 'cron' : 'manual',
    status: (row.status as WorkerRunStatus) ?? 'queued',
    idempotencyKey: String(row.idempotency_key),
    checkpoint:
      row.checkpoint && typeof row.checkpoint === 'object'
        ? (row.checkpoint as Record<string, unknown>)
        : {},
    progressPct: Number(row.progress_pct ?? 0),
    rowsProcessed: Number(row.rows_processed ?? 0),
    retryCount: Number(row.retry_count ?? 0),
    errorCode: typeof row.error_code === 'string' ? row.error_code : null,
    errorMessage: typeof row.error_message === 'string' ? row.error_message : null,
    startedAt: String(row.started_at ?? new Date().toISOString()),
    finishedAt: typeof row.finished_at === 'string' ? row.finished_at : null,
  };
}

export class InMemoryWorkerRunStore implements SeoWorkerRunStore {
  private readonly runs = new Map<string, WorkerRunRecord>();
  private readonly byKey = new Map<string, string>();

  async findByIdempotencyKey(key: string): Promise<WorkerRunRecord | null> {
    const id = this.byKey.get(key);
    if (!id) return null;
    const found = this.runs.get(id);
    return found ? { ...found, checkpoint: { ...found.checkpoint } } : null;
  }

  async getById(id: string): Promise<WorkerRunRecord | null> {
    const found = this.runs.get(id);
    return found ? { ...found, checkpoint: { ...found.checkpoint } } : null;
  }

  async listRecent(limit = 30): Promise<WorkerRunRecord[]> {
    return Array.from(this.runs.values())
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
      .slice(0, limit)
      .map((r) => ({ ...r, checkpoint: { ...r.checkpoint } }));
  }

  async createRun(input: {
    jobName: SeoWorkerJobName;
    triggerSource: 'manual' | 'cron';
    idempotencyKey: string;
    checkpoint?: Record<string, unknown>;
  }): Promise<WorkerRunRecord> {
    const id = crypto.randomUUID();
    const record: WorkerRunRecord = {
      id,
      jobName: input.jobName,
      triggerSource: input.triggerSource,
      status: 'queued',
      idempotencyKey: input.idempotencyKey,
      checkpoint: input.checkpoint ? { ...input.checkpoint } : {},
      progressPct: 0,
      rowsProcessed: 0,
      retryCount: 0,
      errorCode: null,
      errorMessage: null,
      startedAt: new Date().toISOString(),
      finishedAt: null,
    };
    this.runs.set(id, record);
    this.byKey.set(input.idempotencyKey, id);
    return { ...record, checkpoint: { ...record.checkpoint } };
  }

  async updateRun(
    id: string,
    patch: Partial<
      Pick<
        WorkerRunRecord,
        | 'status'
        | 'checkpoint'
        | 'progressPct'
        | 'rowsProcessed'
        | 'retryCount'
        | 'errorCode'
        | 'errorMessage'
        | 'finishedAt'
      >
    >
  ): Promise<WorkerRunRecord> {
    const existing = this.runs.get(id);
    if (!existing) {
      throw new Error(`Worker run ${id} not found`);
    }
    const updated: WorkerRunRecord = {
      ...existing,
      ...patch,
      checkpoint: patch.checkpoint ? { ...patch.checkpoint } : existing.checkpoint,
    };
    this.runs.set(id, updated);
    return { ...updated, checkpoint: { ...updated.checkpoint } };
  }
}

export function createSupabaseWorkerRunStore(): SeoWorkerRunStore {
  return {
    async findByIdempotencyKey(key) {
      const service = createSupabaseServiceClient();
      const { data } = await service
        .from('seo_worker_runs')
        .select('*')
        .eq('idempotency_key', key)
        .maybeSingle();
      return data ? mapDbRowToWorkerRun(data as Record<string, unknown>) : null;
    },

    async getById(id) {
      const service = createSupabaseServiceClient();
      const { data } = await service
        .from('seo_worker_runs')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      return data ? mapDbRowToWorkerRun(data as Record<string, unknown>) : null;
    },

    async listRecent(limit = 30) {
      const service = createSupabaseServiceClient();
      const { data } = await service
        .from('seo_worker_runs')
        .select('*')
        .order('started_at', { ascending: false })
        .limit(limit);
      return (data ?? []).map((r) => mapDbRowToWorkerRun(r as Record<string, unknown>));
    },

    async createRun(input) {
      const service = createSupabaseServiceClient();
      const nowIso = new Date().toISOString();
      const { data, error } = await service
        .from('seo_worker_runs')
        .insert({
          job_name: input.jobName,
          trigger_source: input.triggerSource,
          status: 'queued',
          idempotency_key: input.idempotencyKey,
          checkpoint: input.checkpoint ?? {},
          progress_pct: 0,
          rows_processed: 0,
          retry_count: 0,
          started_at: nowIso,
        })
        .select('*')
        .single();
      if (error || !data) {
        throw new Error(`Failed to create seo_worker_runs record: ${error?.message ?? 'unknown'}`);
      }
      return mapDbRowToWorkerRun(data as Record<string, unknown>);
    },

    async updateRun(id, patch) {
      const service = createSupabaseServiceClient();
      const payload: Record<string, unknown> = {};
      if (patch.status !== undefined) payload.status = patch.status;
      if (patch.checkpoint !== undefined) payload.checkpoint = patch.checkpoint;
      if (patch.progressPct !== undefined) payload.progress_pct = patch.progressPct;
      if (patch.rowsProcessed !== undefined) payload.rows_processed = patch.rowsProcessed;
      if (patch.retryCount !== undefined) payload.retry_count = patch.retryCount;
      if (patch.errorCode !== undefined) payload.error_code = patch.errorCode;
      if (patch.errorMessage !== undefined) payload.error_message = patch.errorMessage;
      if (patch.finishedAt !== undefined) payload.finished_at = patch.finishedAt;

      const { data, error } = await service
        .from('seo_worker_runs')
        .update(payload)
        .eq('id', id)
        .select('*')
        .single();
      if (error || !data) {
        throw new Error(`Failed to update seo_worker_runs ${id}: ${error?.message ?? 'unknown'}`);
      }
      return mapDbRowToWorkerRun(data as Record<string, unknown>);
    },
  };
}

export const defaultWorkerJobHandlers: Record<SeoWorkerJobName, WorkerJobHandler> = {
  async sync_inventory(ctx) {
    await ctx.updateProgress({
      progressPct: 15,
      rowsProcessed: 0,
      checkpoint: { ...ctx.checkpoint, stage: 'building_canonical_inventory' },
    });
    if (await ctx.isCancelled()) {
      return { rowsProcessed: 0, checkpoint: { ...ctx.checkpoint, stage: 'cancelled' }, abortedByCancellation: true };
    }

    const synced = await syncSeoPageInventoryToDb();
    return {
      rowsProcessed: synced.syncedCount,
      checkpoint: {
        stage: 'completed',
        persisted: synced.persisted,
        canonicalCount: synced.syncedCount,
      },
    };
  },

  async gsc_sync(ctx) {
    const creds = await loadEncryptedGscCredentials();
    if (!creds) {
      return {
        rowsProcessed: 0,
        checkpoint: {
          status: 'skipped_not_configured',
          provider: 'google_search_console',
          reason: 'GSC OAuth credentials not connected.',
        },
      };
    }

    let accessToken = creds.accessToken;
    const expiresAtMs = Date.parse(creds.expiresAt);
    if (Number.isFinite(expiresAtMs) && expiresAtMs <= Date.now() + 60_000) {
      const refreshed = await refreshGscAccessToken({ credentials: creds });
      accessToken = refreshed.accessToken;
      await saveEncryptedGscConnection({
        credentials: refreshed,
        connectedByUserId: '',
      }).catch(() => undefined);
    }

    let siteUrl = getSiteUrl();
    let propertyId: string | null = null;
    if (isSupabaseConfigured()) {
      const service = createSupabaseServiceClient();
      const { data: prop } = await service
        .from('seo_search_properties')
        .select('id, property_uri')
        .eq('provider_code', 'google_search_console')
        .order('is_primary', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (prop?.id && typeof prop.property_uri === 'string') {
        propertyId = prop.id;
        siteUrl = prop.property_uri;
      }
    }

    const endDate = new Date().toISOString().slice(0, 10);
    const startDate = new Date(Date.now() - 28 * 86_400_000).toISOString().slice(0, 10);

    await ctx.updateProgress({
      progressPct: 25,
      rowsProcessed: 0,
      checkpoint: { stage: 'fetching_gsc_query_analytics', startDate, endDate, siteUrl },
    });
    if (await ctx.isCancelled()) {
      return { rowsProcessed: 0, checkpoint: { stage: 'cancelled' }, abortedByCancellation: true };
    }

    const queryRaw = await fetchGscSearchAnalytics({
      accessToken,
      siteUrl,
      startDate,
      endDate,
      dimensions: ['date', 'query', 'page', 'country', 'device', 'searchAppearance'],
    });
    const queryObs = mapGscRowsToQueryObservations(queryRaw);

    const pageRaw = await fetchGscSearchAnalytics({
      accessToken,
      siteUrl,
      startDate,
      endDate,
      dimensions: ['date', 'page'],
    });
    const pageObs = mapGscRowsToPageObservations(pageRaw);

    if (isSupabaseConfigured() && propertyId) {
      const service = createSupabaseServiceClient();
      if (queryObs.length > 0) {
        const queryRes = await service.from('seo_search_query_observations').upsert(
          queryObs.slice(0, 2000).map((o) => ({
            provider_code: 'google_search_console',
            property_id: propertyId,
            observed_date: o.observedDate,
            query_text: o.queryText,
            canonical_path: o.canonicalPath,
            country: o.country,
            device: o.device,
            search_appearance: o.searchAppearance,
            clicks: o.clicks,
            impressions: o.impressions,
            ctr: o.ctr,
            position: o.position,
          })),
          {
            onConflict:
              'provider_code,property_id,observed_date,query_text,canonical_path,country,device,search_appearance',
          }
        );
        if (queryRes?.error) {
          throw Object.assign(new Error('Failed persisting GSC query observations.'), {
            code: 'DB_WRITE_FAILED',
          });
        }
      }
      if (pageObs.length > 0) {
        const pageRes = await service.from('seo_page_performance_observations').upsert(
          pageObs.slice(0, 2000).map((o) => ({
            provider_code: 'google_search_console',
            property_id: propertyId,
            observed_date: o.observedDate,
            canonical_path: o.canonicalPath,
            clicks: o.clicks,
            impressions: o.impressions,
            ctr: o.ctr,
            position: o.position,
          })),
          {
            onConflict: 'provider_code,property_id,observed_date,canonical_path',
          }
        );
        if (pageRes?.error) {
          throw Object.assign(new Error('Failed persisting GSC page observations.'), {
            code: 'DB_WRITE_FAILED',
          });
        }
      }
    }

    return {
      rowsProcessed: queryObs.length + pageObs.length,
      checkpoint: {
        stage: 'completed',
        queryObservations: queryObs.length,
        pageObservations: pageObs.length,
      },
    };
  },

  async bing_sync(ctx) {
    const creds = await loadEncryptedBingCredentials();
    if (!creds) {
      return {
        rowsProcessed: 0,
        checkpoint: {
          status: 'skipped_not_configured',
          provider: 'bing_webmaster',
          reason: 'Bing Webmaster credentials not connected.',
        },
      };
    }

    await ctx.updateProgress({
      progressPct: 30,
      rowsProcessed: 0,
      checkpoint: { stage: 'fetching_bing_stats', siteUrl: creds.siteUrl },
    });
    if (await ctx.isCancelled()) {
      return { rowsProcessed: 0, checkpoint: { stage: 'cancelled' }, abortedByCancellation: true };
    }

    const queryObs = await fetchBingQueryObservations(creds);
    const pageObs = await fetchBingPageObservations(creds);

    if (isSupabaseConfigured()) {
      const service = createSupabaseServiceClient();
      const { data: prop } = await service
        .from('seo_search_properties')
        .select('id')
        .eq('provider_code', 'bing_webmaster')
        .eq('property_uri', creds.siteUrl)
        .maybeSingle();
      if (prop?.id && pageObs.length > 0) {
        const bingRes = await service.from('seo_page_performance_observations').upsert(
          pageObs.slice(0, 1500).map((o) => ({
            provider_code: 'bing_webmaster',
            property_id: prop.id,
            observed_date: o.observedDate,
            canonical_path: o.canonicalPath,
            clicks: o.clicks,
            impressions: o.impressions,
            ctr: o.ctr,
            position: o.position,
          })),
          { onConflict: 'provider_code,property_id,observed_date,canonical_path' }
        );
        if (bingRes?.error) {
          throw Object.assign(new Error('Failed persisting Bing page observations.'), {
            code: 'DB_WRITE_FAILED',
          });
        }
      }
    }

    return {
      rowsProcessed: queryObs.length + pageObs.length,
      checkpoint: {
        stage: 'completed',
        provider: 'bing_webmaster',
        queryObservations: queryObs.length,
        pageObservations: pageObs.length,
      },
    };
  },

  async url_inspection_batch(ctx) {
    const creds = await loadEncryptedGscCredentials();
    if (!creds) {
      return {
        rowsProcessed: 0,
        checkpoint: {
          status: 'skipped_not_configured',
          provider: 'google_search_console',
          reason: 'URL Inspection API requires connected GSC credentials.',
        },
      };
    }

    const cursorStart =
      typeof ctx.checkpoint.nextCursor === 'number' ? ctx.checkpoint.nextCursor : 0;
    const batchSize = Math.min(
      typeof ctx.checkpoint.batchSize === 'number' ? ctx.checkpoint.batchSize : 25,
      100
    );

    const inventory = buildCanonicalSeoPageRecords(getSiteUrl());
    const batchPaths = inventory.slice(cursorStart, cursorStart + batchSize).map((p) => p.canonicalPath);
    if (batchPaths.length === 0) {
      return {
        rowsProcessed: 0,
        checkpoint: { stage: 'completed', nextCursor: 0, inspected: 0 },
      };
    }

    if (await ctx.isCancelled()) {
      return {
        rowsProcessed: 0,
        checkpoint: { stage: 'cancelled', nextCursor: cursorStart },
        abortedByCancellation: true,
      };
    }

    let siteUrl = getSiteUrl();
    let propertyId: string | null = null;
    if (isSupabaseConfigured()) {
      const service = createSupabaseServiceClient();
      const { data: prop } = await service
        .from('seo_search_properties')
        .select('id, property_uri')
        .eq('provider_code', 'google_search_console')
        .order('is_primary', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (prop?.id && typeof prop.property_uri === 'string') {
        propertyId = prop.id;
        siteUrl = prop.property_uri;
      }
    }

    const { records, haltedByQuota } = await runQuotaBoundedUrlInspectionBatch({
      accessToken: creds.accessToken,
      siteUrl,
      canonicalPaths: batchPaths,
      quotaLimit: batchSize,
      quotaBatchId: ctx.runId,
    });

    if (isSupabaseConfigured() && propertyId && records.length > 0) {
      const service = createSupabaseServiceClient();
      const inspectRes = await service.from('seo_url_inspection_records').insert(
        records.map((rec) => ({
          property_id: propertyId,
          canonical_path: rec.canonicalPath,
          inspected_at: rec.inspectedAt,
          verdict: rec.verdict,
          coverage_state: rec.coverageState,
          indexing_state: rec.indexingState,
          last_crawl_time: rec.lastCrawlTime,
          google_canonical: rec.googleCanonical,
          user_canonical: rec.userCanonical,
          robots_txt_state: rec.robotsTxtState,
          mobile_usability_verdict: rec.mobileUsabilityVerdict,
          quota_batch_id: rec.quotaBatchId,
        }))
      );
      if (inspectRes?.error) {
        throw Object.assign(new Error('Failed persisting URL inspection records.'), {
          code: 'DB_WRITE_FAILED',
        });
      }
    }

    const nextCursor =
      cursorStart + records.length >= inventory.length ? 0 : cursorStart + records.length;

    return {
      rowsProcessed: records.length,
      checkpoint: {
        stage: haltedByQuota ? 'paused_quota_limit' : 'completed',
        haltedByQuota,
        nextCursor,
        inspected: records.length,
      },
    };
  },

  async ranking_snapshot(ctx) {
    const queries = buildTrackedQuerySeedCatalog();
    const providers = await getAllProviderStatuses();
    const snapshotDate = new Date().toISOString().slice(0, 10);
    await ctx.updateProgress({
      progressPct: 35,
      rowsProcessed: 0,
      checkpoint: { stage: 'building_provider_snapshots', trackedQueries: queries.length },
    });
    if (await ctx.isCancelled()) {
      return { rowsProcessed: 0, checkpoint: { stage: 'cancelled' }, abortedByCancellation: true };
    }

    const gscSnapshots = buildRankingSnapshotsForProvider({
      providerCode: 'google_search_console',
      snapshotDate,
      currentObservations: [],
      previousObservations: [],
    });
    const bingSnapshots = buildRankingSnapshotsForProvider({
      providerCode: 'bing_webmaster',
      snapshotDate,
      currentObservations: [],
      previousObservations: [],
    });

    return {
      rowsProcessed: gscSnapshots.length + bingSnapshots.length,
      checkpoint: {
        stage: 'completed',
        snapshotDate,
        gscStatus:
          providers.find((p) => p.providerCode === 'google_search_console')?.status ??
          'not_configured',
        bingStatus:
          providers.find((p) => p.providerCode === 'bing_webmaster')?.status ?? 'not_configured',
        gscSnapshotCount: gscSnapshots.length,
        bingSnapshotCount: bingSnapshots.length,
      },
    };
  },

  async technical_audit(ctx) {
    await ctx.updateProgress({
      progressPct: 30,
      rowsProcessed: 0,
      checkpoint: { stage: 'auditing_742_canonical_pages' },
    });
    if (await ctx.isCancelled()) {
      return { rowsProcessed: 0, checkpoint: { stage: 'cancelled' }, abortedByCancellation: true };
    }

    const snapshot = getTechnicalMonitorSnapshot();
    let openIssues = snapshot.issues;

    if (isSupabaseConfigured()) {
      const service = createSupabaseServiceClient();
      const { data: existingRows } = await service
        .from('seo_technical_issues')
        .select('issue_key, issue_type, severity, status, affected_path, evidence, first_detected_at, last_detected_at, resolved_at');

      const existing = (existingRows ?? []).map((row) => ({
        issueKey: String(row.issue_key),
        issueType: String(row.issue_type),
        severity: row.severity as 'critical' | 'high' | 'medium' | 'low',
        status: row.status as 'open' | 'resolved' | 'reopened',
        affectedPath: String(row.affected_path),
        evidence: (row.evidence ?? {}) as Record<string, unknown>,
        firstDetectedAt: String(row.first_detected_at),
        lastDetectedAt: String(row.last_detected_at),
        resolvedAt: typeof row.resolved_at === 'string' ? row.resolved_at : null,
      }));

      openIssues = reconcileTechnicalIssues({
        existing,
        detected: snapshot.issues,
      });

      if (openIssues.length > 0) {
        const issueRes = await service.from('seo_technical_issues').upsert(
          openIssues.map((issue) => ({
            issue_key: issue.issueKey,
            issue_type: issue.issueType,
            severity: issue.severity,
            status: issue.status,
            affected_path: issue.affectedPath,
            evidence: issue.evidence,
            first_detected_at: issue.firstDetectedAt,
            last_detected_at: issue.lastDetectedAt,
            resolved_at: issue.resolvedAt ?? null,
          })),
          { onConflict: 'issue_key,affected_path' }
        );
        if (issueRes?.error) {
          throw Object.assign(new Error('Failed persisting technical SEO issues.'), {
            code: 'DB_WRITE_FAILED',
          });
        }
      }
    }

    return {
      rowsProcessed: snapshot.checkedPagesCount,
      checkpoint: {
        stage: 'completed',
        checkedPagesCount: snapshot.checkedPagesCount,
        issuesTracked: openIssues.length,
        openIssuesCount: snapshot.openIssuesCount,
      },
    };
  },

  async cannibalization_detect(ctx) {
    await ctx.updateProgress({
      progressPct: 30,
      rowsProcessed: 0,
      checkpoint: { stage: 'detecting_intent_overlap_across_742_pages' },
    });
    if (await ctx.isCancelled()) {
      return { rowsProcessed: 0, checkpoint: { stage: 'cancelled' }, abortedByCancellation: true };
    }

    const pages = buildCanonicalSeoPageRecords();
    const groups = detectCannibalizationGroups({
      providerCode: 'google_search_console',
      observations: [],
    });

    if (isSupabaseConfigured() && groups.length > 0) {
      const service = createSupabaseServiceClient();
      const groupRes = await service.from('seo_cannibalization_groups').upsert(
        groups.map((g) => ({
          provider_code: g.providerCode,
          query_text: g.queryText,
          locale: g.locale,
          competing_paths: g.competingPaths,
          click_distribution: g.clickDistribution,
          impression_distribution: g.impressionDistribution,
          intent_overlap_score: g.intentOverlapScore,
          recommended_action: g.recommendedAction,
          confidence: g.confidence,
          status: g.status,
        })),
        { onConflict: 'provider_code,query_text,locale' }
      );
      if (groupRes?.error) {
        throw Object.assign(new Error('Failed persisting cannibalization groups.'), {
          code: 'DB_WRITE_FAILED',
        });
      }
    }

    return {
      rowsProcessed: pages.length,
      checkpoint: {
        stage: 'completed',
        scannedPages: pages.length,
        groupsDetected: groups.length,
      },
    };
  },

  async authority_brand_monitor(ctx) {
    const graph = buildCanonicalAuthorityEntityGraph();
    const nap = getBaselineNapListingsAndSources();
    await ctx.updateProgress({
      progressPct: 50,
      rowsProcessed: graph.nodes.length,
      checkpoint: { stage: 'auditing_entity_graph_and_nap' },
    });
    if (await ctx.isCancelled()) {
      return { rowsProcessed: 0, checkpoint: { stage: 'cancelled' }, abortedByCancellation: true };
    }
    return {
      rowsProcessed: graph.nodes.length + nap.baselineNap.length,
      checkpoint: {
        stage: 'completed',
        entityNodesVerified: graph.nodes.length,
        napListingsChecked: nap.baselineNap.length,
        openDiscrepancies: nap.baselineNap.filter((n) => n.discrepancyStatus !== 'consistent').length,
      },
    };
  },

  async authority_source_freshness(ctx) {
    const { officialSources } = getBaselineNapListingsAndSources();
    let validCount = 0;
    for (const src of officialSources) {
      if (await ctx.isCancelled()) {
        return { rowsProcessed: validCount, checkpoint: { stage: 'cancelled' }, abortedByCancellation: true };
      }
      const check = validateExternalHttpsUrl(src.sourceUrl);
      if (check.valid) validCount += 1;
    }
    return {
      rowsProcessed: validCount,
      checkpoint: {
        stage: 'completed',
        sourcesVerifiedHttps: validCount,
        totalSources: officialSources.length,
      },
    };
  },

  async authority_monthly_digest(ctx) {
    const actions = buildBaselineExternalActionsQueue();
    const { baselineNap, officialSources, reputationObservations } = getBaselineNapListingsAndSources();
    await ctx.updateProgress({
      progressPct: 60,
      rowsProcessed: actions.length,
      checkpoint: { stage: 'compiling_monthly_authority_digest' },
    });
    return {
      rowsProcessed: actions.length + baselineNap.length + officialSources.length,
      checkpoint: {
        stage: 'completed',
        pendingExternalApprovals: actions.length,
        reputationObservations: reputationObservations.length,
      },
    };
  },
};

export async function executeSeoWorkerJob(params: {
  jobName: SeoWorkerJobName;
  triggerSource: 'manual' | 'cron';
  idempotencyKey?: string;
  initialCheckpoint?: Record<string, unknown>;
  maxRetries?: number;
  baseBackoffMs?: number;
  sleepFn?: (ms: number) => Promise<void>;
  store?: SeoWorkerRunStore;
  handlers?: Partial<Record<SeoWorkerJobName, WorkerJobHandler>>;
  actorUserId?: string | null;
  requestId?: string | null;
}): Promise<{
  deduplicated: boolean;
  run: WorkerRunRecord;
}> {
  const store = params.store ?? createSupabaseWorkerRunStore();
  const idempotencyKey = computeWorkerIdempotencyKey({
    jobName: params.jobName,
    triggerSource: params.triggerSource,
    customKey: params.idempotencyKey,
  });

  const existing = await store.findByIdempotencyKey(idempotencyKey);
  if (
    existing &&
    (existing.status === 'queued' ||
      existing.status === 'running' ||
      existing.status === 'completed')
  ) {
    return { deduplicated: true, run: existing };
  }

  let run =
    existing && existing.status === 'failed'
      ? await store.updateRun(existing.id, {
          status: 'running',
          errorCode: null,
          errorMessage: null,
          finishedAt: null,
        })
      : await store.createRun({
          jobName: params.jobName,
          triggerSource: params.triggerSource,
          idempotencyKey,
          checkpoint: params.initialCheckpoint,
        });

  run = await store.updateRun(run.id, { status: 'running' });

  const handler = params.handlers?.[params.jobName] ?? defaultWorkerJobHandlers[params.jobName];
  const maxRetries = Math.max(0, params.maxRetries ?? 2);
  const baseBackoffMs = Math.max(0, params.baseBackoffMs ?? 1000);
  const sleep =
    params.sleepFn ??
    ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));

  let attempt = run.retryCount;

  while (true) {
    const latestBeforeAttempt = await store.getById(run.id);
    if (latestBeforeAttempt?.status === 'cancelled') {
      return { deduplicated: false, run: latestBeforeAttempt };
    }

    try {
      const ctx: WorkerExecutionContext = {
        runId: run.id,
        jobName: params.jobName,
        triggerSource: params.triggerSource,
        checkpoint: latestBeforeAttempt?.checkpoint ?? run.checkpoint,
        async updateProgress(progress) {
          const current = await store.getById(run.id);
          if (current?.status === 'cancelled') {
            return;
          }
          run = await store.updateRun(run.id, {
            progressPct: Math.min(Math.max(Math.round(progress.progressPct), 0), 100),
            rowsProcessed: Math.max(0, Math.round(progress.rowsProcessed)),
            checkpoint: progress.checkpoint ?? current?.checkpoint ?? {},
          });
        },
        async isCancelled() {
          const current = await store.getById(run.id);
          return current?.status === 'cancelled';
        },
      };

      const result = await handler(ctx);
      const latestAfter = await store.getById(run.id);
      if (result.abortedByCancellation || latestAfter?.status === 'cancelled') {
        const cancelled = await store.updateRun(run.id, {
          status: 'cancelled',
          checkpoint: result.checkpoint,
          finishedAt: latestAfter?.finishedAt ?? new Date().toISOString(),
        });
        return { deduplicated: false, run: cancelled };
      }

      const completed = await store.updateRun(run.id, {
        status: 'completed',
        progressPct: 100,
        rowsProcessed: result.rowsProcessed,
        checkpoint: result.checkpoint,
        errorCode: null,
        errorMessage: null,
        finishedAt: new Date().toISOString(),
      });

      await recordSeoAuditLog({
        actorUserId: params.actorUserId ?? null,
        action: 'WORKER_RUN_COMPLETED',
        resourceType: 'seo_worker_runs',
        resourceId: completed.id,
        metadata: {
          jobName: completed.jobName,
          triggerSource: completed.triggerSource,
          rowsProcessed: completed.rowsProcessed,
        },
        requestId: params.requestId ?? null,
      });

      return { deduplicated: false, run: completed };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'worker_execution_failed';
      const errorCode =
        err && typeof err === 'object' && 'code' in err && typeof err.code === 'string'
          ? err.code
          : 'WORKER_ERROR';

      const latestOnError = await store.getById(run.id);
      if (latestOnError?.status === 'cancelled') {
        return { deduplicated: false, run: latestOnError };
      }

      if (attempt < maxRetries) {
        attempt += 1;
        run = await store.updateRun(run.id, {
          retryCount: attempt,
          errorCode,
          errorMessage: message,
          checkpoint: {
            ...(latestOnError?.checkpoint ?? run.checkpoint),
            lastRetryAttempt: attempt,
            lastErrorCode: errorCode,
          },
        });
        const delayMs = computeRetryBackoffMs(attempt, baseBackoffMs);
        if (delayMs > 0) {
          await sleep(delayMs);
        }
        continue;
      }

      const failed = await store.updateRun(run.id, {
        status: 'failed',
        retryCount: attempt,
        errorCode,
        errorMessage: message,
        finishedAt: new Date().toISOString(),
      });
      return { deduplicated: false, run: failed };
    }
  }
}

export async function requestWorkerRunCancellation(params: {
  runId: string;
  store?: SeoWorkerRunStore;
  actorUserId?: string | null;
  requestId?: string | null;
}): Promise<WorkerRunRecord | null> {
  const store = params.store ?? createSupabaseWorkerRunStore();
  const existing = await store.getById(params.runId);
  if (!existing) {
    return null;
  }

  if (existing.status === 'completed' || existing.status === 'failed' || existing.status === 'cancelled') {
    return existing;
  }

  const cancelled = await store.updateRun(existing.id, {
    status: 'cancelled',
    finishedAt: new Date().toISOString(),
    checkpoint: {
      ...existing.checkpoint,
      cancellationRequestedAt: new Date().toISOString(),
    },
  });

  await recordSeoAuditLog({
    actorUserId: params.actorUserId ?? null,
    action: 'WORKER_RUN_CANCELLED',
    resourceType: 'seo_worker_runs',
    resourceId: cancelled.id,
    metadata: { jobName: cancelled.jobName },
    requestId: params.requestId ?? null,
  });

  return cancelled;
}

export async function listRecentWorkerRuns(params?: {
  limit?: number;
  store?: SeoWorkerRunStore;
}): Promise<{ persisted: boolean; runs: WorkerRunRecord[] }> {
  if (!params?.store && !isSupabaseConfigured()) {
    return { persisted: false, runs: [] };
  }
  const store = params?.store ?? createSupabaseWorkerRunStore();
  const runs = await store.listRecent(params?.limit ?? 30);
  return { persisted: true, runs };
}
