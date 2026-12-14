import { z } from 'zod';
import { resolveRequestId } from '@/lib/observability/request-id';
import { authenticateSeoAdmin, buildSeoApiResponse } from '@/lib/seo-intelligence/auth';
import { recordSeoAuditLog } from '@/lib/seo-intelligence/db';
import {
  buildSearchOpportunityDatabase,
  buildTopicalAuthorityClusters,
  evaluateAllExpansionCandidates,
} from '@/lib/seo/coverage-expansion';
import {
  applyClusterApprovalTransition,
  computeWorkbookSourceChecksum,
  createDefaultApprovalPreconditions,
  type ExpansionApprovalRecord,
} from '@/lib/seo/expansion-governance';
import {
  evaluatePdfTemplateCompliance,
  evaluateResearchClustersForExpansion,
  inspectImportedWorkbook,
  mapImportedKeywordsToExisting742Pages,
  normalizeAndClusterWorkbookKeywords,
  reconcileWorkbookLocations,
} from '@/lib/seo/research-import';
import {
  STAGE11_DRAFT_TOPICS,
  STAGE11_INPLACE_EXPANSIONS,
  evaluateStage11OpportunityDecisions,
} from '@/lib/seo/stage11-expansion';
import {
  buildStage12ProviderStatus,
  evaluateStage12PublicationEligibility,
  simulateRollbackScenario,
} from '@/lib/seo/stage12-publication';
import { summarizePhase8Combinations } from '@/lib/seo/phase8-combinations';
import {
  PHASE9_2_BILINGUAL_DRAFTS,
  PHASE9_2_EXPAND_BLUEPRINTS,
  summarizePhase92Expansion,
} from '@/lib/seo/phase9-2-bilingual-expansion';
import { createSupabaseServiceClient, isSupabaseConfigured } from '@/lib/supabase/server';

const GetQuerySchema = z.object({
  decision: z
    .enum(['ALL', 'CREATE', 'EXPAND', 'MERGE', 'HOLD FOR LEGAL REVIEW', 'REJECT'])
    .optional(),
  stage7Only: z.enum(['true', 'false']).optional(),
});

const PostSyncSchema = z
  .object({
    action: z.literal('sync_workbook_import'),
  })
  .strict();

const PatchApprovalSchema = z
  .object({
    clusterId: z.string().trim().min(4).max(80),
    targetDecision: z.enum(['CREATE', 'EXPAND', 'MERGE', 'REJECT', 'HOLD FOR LEGAL REVIEW']),
    targetReleaseStatus: z.enum([
      'DRAFT_AWAITING_APPROVAL',
      'APPROVED_FOR_AUTHORING',
      'EXPAND_EXISTING_TARGET',
      'MERGED_INTO_CANONICAL',
      'REJECTED_DO_NOT_CREATE',
      'HOLD_FOR_LEGAL_REVIEW',
    ]),
    preconditions: z
      .object({
        contentPrepared: z.boolean(),
        legalSourcesVerified: z.boolean(),
        advocateScopeConfirmed: z.boolean(),
        bilingualReviewPassed: z.boolean(),
        cannibalizationCheckPassed: z.boolean(),
        complianceApproved: z.boolean(),
      })
      .strict(),
    reviewNotes: z.string().trim().min(8).max(800),
  })
  .strict();

function methodNotAllowedResponse(request: Request) {
  return buildSeoApiResponse(
    {
      ok: false,
      errorCode: 'METHOD_NOT_ALLOWED',
      message: 'Method not allowed. Supported methods: GET, POST, PATCH.',
    },
    resolveRequestId(request.headers),
    405,
    { Allow: 'GET, POST, PATCH' }
  );
}

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canViewDashboard' });
  if (!auth.ok) {
    return auth.response;
  }

  const url = new URL(request.url);
  const queryCheck = GetQuerySchema.safeParse({
    decision: url.searchParams.get('decision') ?? undefined,
    stage7Only: url.searchParams.get('stage7Only') ?? undefined,
  });
  if (!queryCheck.success) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid expansion query filters.' },
      auth.requestId,
      400
    );
  }

  const candidates = evaluateAllExpansionCandidates();
  const opportunities = buildSearchOpportunityDatabase();
  const clusters = buildTopicalAuthorityClusters();
  const workbookAudit = inspectImportedWorkbook();
  const locationReconciliation = reconcileWorkbookLocations();
  const baseIntentClusters = evaluateResearchClustersForExpansion();
  const pdfTemplateAudit = evaluatePdfTemplateCompliance();
  const sourceChecksum = computeWorkbookSourceChecksum();

  const dbApprovalMap = new Map<string, ExpansionApprovalRecord>();
  let persistedBatchCount = 0;

  if (isSupabaseConfigured()) {
    try {
      const service = createSupabaseServiceClient();
      const [{ data: batches }, { data: savedOps }] = await Promise.all([
        service
          .from('seo_research_import_batches')
          .select('id, batch_key, source_checksum, imported_at')
          .order('imported_at', { ascending: false })
          .limit(5),
        service.from('seo_expansion_opportunities').select('*'),
      ]);
      persistedBatchCount = batches?.length ?? 0;
      for (const row of savedOps ?? []) {
        const id = String(row.cluster_id);
        dbApprovalMap.set(id, {
          clusterId: id,
          decision: row.decision,
          releaseStatus: row.release_status,
          preconditions: {
            contentPrepared: Boolean(row.content_prepared),
            legalSourcesVerified: Boolean(row.legal_sources_verified),
            advocateScopeConfirmed: Boolean(row.advocate_scope_confirmed),
            bilingualReviewPassed: Boolean(row.bilingual_review_passed),
            cannibalizationCheckPassed: Boolean(row.cannibalization_check_passed),
            complianceApproved: Boolean(row.compliance_approved),
          },
          reviewNotes: String(row.review_notes ?? ''),
          reviewedByUserId:
            typeof row.reviewed_by_user_id === 'string' ? row.reviewed_by_user_id : null,
          reviewedByEmail:
            typeof row.reviewed_by_email === 'string' ? row.reviewed_by_email : null,
          reviewedAt: typeof row.reviewed_at === 'string' ? row.reviewed_at : null,
          approvalHistory: Array.isArray(row.approval_history) ? row.approval_history : [],
        });
      }
    } catch {
      // Fail safely without exposing internal database trace details
    }
  }

  const enrichedClusters = baseIntentClusters.map((c) => {
    const saved = dbApprovalMap.get(c.clusterId);
    return {
      ...c,
      decision: saved?.decision ?? c.decision,
      releaseStatus: saved?.releaseStatus ?? c.releaseStatus,
      approvalState: saved ?? {
        clusterId: c.clusterId,
        decision: c.decision,
        releaseStatus: c.releaseStatus,
        preconditions: createDefaultApprovalPreconditions(c),
        reviewNotes: '',
        reviewedByUserId: null,
        reviewedByEmail: null,
        reviewedAt: null,
        approvalHistory: [],
      },
    };
  });

  const filteredClusters = enrichedClusters.filter((c) => {
    if (queryCheck.data.decision && queryCheck.data.decision !== 'ALL') {
      if (c.decision !== queryCheck.data.decision) return false;
    }
    if (queryCheck.data.stage7Only === 'true' && !c.isStage7InitialPriority) {
      return false;
    }
    return true;
  });

  const summary = {
    existingIndexablePages: 742,
    totalCandidateEvaluations: candidates.length,
    createDraftsAwaitingApproval: enrichedClusters.filter(
      (c) => c.decision === 'CREATE' && c.releaseStatus === 'DRAFT_AWAITING_APPROVAL'
    ).length,
    approvedForAuthoringCount: enrichedClusters.filter(
      (c) => c.releaseStatus === 'APPROVED_FOR_AUTHORING'
    ).length,
    expandExistingTargets: enrichedClusters.filter((c) => c.decision === 'EXPAND').length,
    mergedIntoCanonical: enrichedClusters.filter((c) => c.decision === 'MERGE').length,
    holdForLegalReviewCount: enrichedClusters.filter((c) => c.decision === 'HOLD FOR LEGAL REVIEW')
      .length,
    rejectedDoNotCreate: enrichedClusters.filter((c) => c.decision === 'REJECT').length,
    totalUnifiedQueryRows: opportunities.length,
    topicalClustersCount: clusters.length,
    importedKeywordsCount: workbookAudit.sheetCounts.keywords,
    importedLocationsCount: workbookAudit.sheetCounts.locations,
    rejectedDoorwayCombosCount: workbookAudit.sheetCounts.pageCombos,
    intentClustersCount: enrichedClusters.length,
  };

  return buildSeoApiResponse(
    {
      ok: true,
      persisted: isSupabaseConfigured() && persistedBatchCount > 0,
      persistenceMode: isSupabaseConfigured()
        ? persistedBatchCount > 0
          ? 'postgresql_synced'
          : 'postgresql_ready_pending_sync'
        : 'static_snapshot_read_only',
      workbookChecksum: sourceChecksum,
      summary,
      candidates,
      clusters,
      sampleOpportunities: opportunities.slice(0, 100),
      researchImport: {
        audit: workbookAudit,
        locationReconciliationSummary: {
          totalRows: locationReconciliation.length,
          talukaMismatches: locationReconciliation
            .filter((l) => l.talukaMismatch)
            .map((l) => l.cityOrArea),
          missingCourts: workbookAudit.locationsMissingLocalCourtCount,
          unapprovedSubLocations: locationReconciliation.filter(
            (l) => l.reconciliationStatus === 'sub_taluka_or_urban_area_unapproved'
          ).length,
        },
        intentClusters: filteredClusters,
        pdfTemplateAudit,
      },
      stage11: {
        draftTopics: STAGE11_DRAFT_TOPICS.map((d) => ({
          draftId: d.draftId,
          publicationState: d.publicationState,
          indexable: d.indexable,
          approvedForIndexing: d.approvedForIndexing,
          inSitemap: d.inSitemap,
          urlEn: d.en.urlPath,
          urlMr: d.mr.urlPath,
        })),
        inPlaceExpansions: STAGE11_INPLACE_EXPANSIONS,
        decisionCount: evaluateStage11OpportunityDecisions().length,
      },
      stage12: {
        providerStatus: buildStage12ProviderStatus(),
        eligibilitySummary: {
          totalEvaluated: evaluateStage12PublicationEligibility().length,
          livePublishedBaseline: evaluateStage12PublicationEligibility().filter(
            (r) => r.currentState === 'PUBLISHED'
          ).length,
          draftsHeldPreApproval: evaluateStage12PublicationEligibility().filter(
            (r) => !r.indexableInPublicSite
          ).length,
        },
        rollbackReadiness: [
          simulateRollbackScenario({
            scenarioId: 'RB-SINGLE-PAGE',
            scope: 'single_page',
            targetIdentifier: 'ST11-DRAFT-WILLS-SUCCESSION',
          }),
          simulateRollbackScenario({
            scenarioId: 'RB-SITEMAP',
            scope: 'sitemap',
            targetIdentifier: 'app/sitemap.ts',
          }),
        ],
      },
      phase8Summary: summarizePhase8Combinations(),
      phase92: {
        summary: summarizePhase92Expansion(),
        drafts: PHASE9_2_BILINGUAL_DRAFTS.map((d) => ({
          draftId: d.draftId,
          publicationState: d.publicationState,
          indexable: d.indexable,
          inSitemap: d.inSitemap,
          urlEn: d.en.urlPath,
          urlMr: d.mr.urlPath,
          enWordCount: d.en.wordCount,
          mrWordCount: d.mr.wordCount,
        })),
        expandBlueprintsCount: PHASE9_2_EXPAND_BLUEPRINTS.length,
      },
    },
    auth.requestId
  );
}

export async function POST(request: Request) {
  const auth = await authenticateSeoAdmin({
    request,
    requiredPermission: 'canGenerateProposals',
  });
  if (!auth.ok) {
    return auth.response;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid JSON request body.' },
      auth.requestId,
      400
    );
  }

  const parsed = PostSyncSchema.safeParse(body);
  if (!parsed.success) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid workbook sync request.' },
      auth.requestId,
      400
    );
  }

  if (!isSupabaseConfigured()) {
    return buildSeoApiResponse(
      {
        ok: false,
        errorCode: 'CONFIGURATION_ERROR',
        message: 'PostgreSQL persistence is not configured in this environment.',
      },
      auth.requestId,
      503
    );
  }

  const audit = inspectImportedWorkbook();
  const locations = reconcileWorkbookLocations();
  const normalized = normalizeAndClusterWorkbookKeywords();
  const mapped = mapImportedKeywordsToExisting742Pages();
  const clusters = evaluateResearchClustersForExpansion();
  const checksum = computeWorkbookSourceChecksum();
  const batchKey = `workbook-${checksum.slice(0, 16)}`;

  const service = createSupabaseServiceClient();
  const { data: batchRow, error: batchError } = await service
    .from('seo_research_import_batches')
    .upsert(
      {
        batch_key: batchKey,
        source_file: audit.sourceFile,
        source_checksum: checksum,
        keywords_count: audit.sheetCounts.keywords,
        locations_count: audit.sheetCounts.locations,
        page_combos_count: audit.sheetCounts.pageCombos,
        page_patterns_count: audit.sheetCounts.pagePatterns,
        notes_count: audit.sheetCounts.notes,
        audit_summary: audit,
        imported_by_user_id: auth.user.id,
      },
      { onConflict: 'source_checksum' }
    )
    .select('id, batch_key, source_checksum, imported_at')
    .single();

  if (batchError || !batchRow) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'REQUEST_FAILED', message: 'Failed to persist import batch.' },
      auth.requestId,
      500
    );
  }

  const batchId = String(batchRow.id);

  const locRes = await service.from('seo_research_location_reconciliations').upsert(
    locations.map((l) => ({
      batch_id: batchId,
      row_number: l.rowNumber,
      source_index: l.index,
      district: l.district,
      taluka: l.taluka,
      city_or_area: l.cityOrArea,
      location_type: l.type,
      focus_tier: l.focus,
      raw_local_court: l.rawLocalCourt,
      reconciliation_status: l.reconciliationStatus,
      matched_canonical_slug: l.matchedCanonicalSlug,
      taluka_mismatch: l.talukaMismatch,
      court_verification_status: l.courtVerificationStatus,
      public_expansion_action: l.publicExpansionAction,
      notes: l.notes,
    })),
    { onConflict: 'batch_id,row_number' }
  );
  if (locRes?.error) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'DB_ERROR', message: 'Failed to persist location reconciliations.' },
      auth.requestId,
      500
    );
  }

  const mappedByIdx = new Map(mapped.map((m) => [m.index, m]));
  const kwRes = await service.from('seo_research_keyword_records').upsert(
    normalized.map((k) => {
      const m = mappedByIdx.get(k.index);
      return {
        batch_id: batchId,
        row_number: k.rowNumber,
        source_index: k.index,
        raw_category: k.rawCategory,
        raw_keyword: k.rawKeyword,
        normalized_keyword: k.normalizedKeyword,
        detected_language_bucket: k.detectedLanguageBucket,
        is_duplicate: k.isDuplicateInWorkbook,
        has_placeholder: k.hasPlaceholder,
        is_spelling_variant: k.isSpellingVariant,
        compliance_flag: k.complianceFlag,
        cluster_id: k.clusterId,
        target_url: m?.targetUrl ?? 'NONE',
        current_page_coverage: m?.currentPageCoverage ?? 'rejected_non_compliant',
        search_volume: null,
      };
    }),
    { onConflict: 'batch_id,row_number' }
  );
  if (kwRes?.error) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'DB_ERROR', message: 'Failed to persist keyword research records.' },
      auth.requestId,
      500
    );
  }

  const oppRes = await service.from('seo_expansion_opportunities').upsert(
    clusters.map((c) => {
      const pre = createDefaultApprovalPreconditions(c);
      return {
        cluster_id: c.clusterId,
        batch_id: batchId,
        priority_order: c.priorityOrder,
        cluster_name: c.clusterName,
        practice_slug: c.practiceSlug,
        decision: c.decision,
        release_status: c.releaseStatus,
        proposed_draft_path_en: c.proposedDraftPathEn,
        proposed_draft_path_mr: c.proposedDraftPathMr,
        target_canonical_urls: c.targetCanonicalUrls,
        content_prepared: pre.contentPrepared,
        legal_sources_verified: pre.legalSourcesVerified,
        advocate_scope_confirmed: pre.advocateScopeConfirmed,
        bilingual_review_passed: pre.bilingualReviewPassed,
        cannibalization_check_passed: pre.cannibalizationCheckPassed,
        compliance_approved: pre.complianceApproved,
      };
    }),
    { onConflict: 'cluster_id', ignoreDuplicates: true }
  );
  if (oppRes?.error) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'DB_ERROR', message: 'Failed to persist expansion opportunity records.' },
      auth.requestId,
      500
    );
  }

  await recordSeoAuditLog({
    actorUserId: auth.user.id,
    action: 'SEARCH_RESEARCH_WORKBOOK_IMPORTED',
    resourceType: 'seo_research_import_batch',
    resourceId: batchKey,
    metadata: {
      sourceFile: audit.sourceFile,
      sourceChecksum: checksum,
      keywordsCount: audit.sheetCounts.keywords,
      locationsCount: audit.sheetCounts.locations,
    },
    requestId: auth.requestId,
  });

  return buildSeoApiResponse(
    {
      ok: true,
      batchKey,
      sourceChecksum: checksum,
      synced: {
        keywords: normalized.length,
        locations: locations.length,
        clusters: clusters.length,
      },
    },
    auth.requestId
  );
}

export async function PATCH(request: Request) {
  const auth = await authenticateSeoAdmin({
    request,
    requiredPermission: 'canApproveChanges',
  });
  if (!auth.ok) {
    return auth.response;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid JSON request body.' },
      auth.requestId,
      400
    );
  }

  const parsed = PatchApprovalSchema.safeParse(body);
  if (!parsed.success) {
    return buildSeoApiResponse(
      {
        ok: false,
        errorCode: 'VALIDATION_ERROR',
        message: 'Invalid approval transition payload or unexpected fields supplied.',
      },
      auth.requestId,
      400
    );
  }

  const clusters = evaluateResearchClustersForExpansion();
  const cluster = clusters.find((c) => c.clusterId === parsed.data.clusterId);
  if (!cluster) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'NOT_FOUND', message: 'Expansion opportunity cluster not found.' },
      auth.requestId,
      404
    );
  }

  if (!isSupabaseConfigured()) {
    return buildSeoApiResponse(
      {
        ok: false,
        errorCode: 'CONFIGURATION_ERROR',
        message: 'PostgreSQL database is required for durable approval transitions.',
      },
      auth.requestId,
      503
    );
  }

  const service = createSupabaseServiceClient();
  const { data: existingRow, error: lookupError } = await service
    .from('seo_expansion_opportunities')
    .select('*')
    .eq('cluster_id', cluster.clusterId)
    .maybeSingle();

  if (lookupError) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'DB_ERROR', message: 'Failed to load expansion opportunity record.' },
      auth.requestId,
      500
    );
  }

  const currentRecord: ExpansionApprovalRecord | undefined = existingRow
    ? {
        clusterId: String(existingRow.cluster_id),
        decision: existingRow.decision,
        releaseStatus: existingRow.release_status,
        preconditions: {
          contentPrepared: Boolean(existingRow.content_prepared),
          legalSourcesVerified: Boolean(existingRow.legal_sources_verified),
          advocateScopeConfirmed: Boolean(existingRow.advocate_scope_confirmed),
          bilingualReviewPassed: Boolean(existingRow.bilingual_review_passed),
          cannibalizationCheckPassed: Boolean(existingRow.cannibalization_check_passed),
          complianceApproved: Boolean(existingRow.compliance_approved),
        },
        reviewNotes: String(existingRow.review_notes ?? ''),
        reviewedByUserId:
          typeof existingRow.reviewed_by_user_id === 'string'
            ? existingRow.reviewed_by_user_id
            : null,
        reviewedByEmail:
          typeof existingRow.reviewed_by_email === 'string' ? existingRow.reviewed_by_email : null,
        reviewedAt:
          typeof existingRow.reviewed_at === 'string' ? existingRow.reviewed_at : null,
        approvalHistory: Array.isArray(existingRow.approval_history)
          ? existingRow.approval_history
          : [],
      }
    : undefined;

  const transition = applyClusterApprovalTransition({
    cluster,
    currentRecord,
    actorUser: auth.user,
    actorPermissions: auth.permissions,
    targetDecision: parsed.data.targetDecision,
    targetReleaseStatus: parsed.data.targetReleaseStatus,
    preconditions: parsed.data.preconditions,
    reviewNotes: parsed.data.reviewNotes,
    requestId: auth.requestId,
  });

  if (!transition.ok) {
    return buildSeoApiResponse(
      { ok: false, errorCode: transition.errorCode, message: transition.message },
      auth.requestId,
      transition.status
    );
  }

  const upsertRes = await service.from('seo_expansion_opportunities').upsert(
    {
      cluster_id: cluster.clusterId,
      priority_order: cluster.priorityOrder,
      cluster_name: cluster.clusterName,
      practice_slug: cluster.practiceSlug,
      decision: transition.record.decision,
      release_status: transition.record.releaseStatus,
      proposed_draft_path_en: cluster.proposedDraftPathEn,
      proposed_draft_path_mr: cluster.proposedDraftPathMr,
      target_canonical_urls: cluster.targetCanonicalUrls,
      content_prepared: transition.record.preconditions.contentPrepared,
      legal_sources_verified: transition.record.preconditions.legalSourcesVerified,
      advocate_scope_confirmed: transition.record.preconditions.advocateScopeConfirmed,
      bilingual_review_passed: transition.record.preconditions.bilingualReviewPassed,
      cannibalization_check_passed: transition.record.preconditions.cannibalizationCheckPassed,
      compliance_approved: transition.record.preconditions.complianceApproved,
      review_notes: transition.record.reviewNotes,
      reviewed_by_user_id: transition.record.reviewedByUserId,
      reviewed_by_email: transition.record.reviewedByEmail,
      reviewed_at: transition.record.reviewedAt,
      approval_history: transition.record.approvalHistory,
      updated_at: transition.record.reviewedAt,
    },
    { onConflict: 'cluster_id' }
  );

  if (upsertRes?.error) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'DB_ERROR', message: 'Failed to persist expansion approval transition.' },
      auth.requestId,
      500
    );
  }

  await recordSeoAuditLog({
    actorUserId: auth.user.id,
    action: 'RECOMMENDATION_CLUSTER_REVIEWED',
    resourceType: 'seo_expansion_opportunity',
    resourceId: cluster.clusterId,
    metadata: {
      previousDecision: transition.historyEntry.previousDecision,
      newDecision: transition.historyEntry.newDecision,
      newReleaseStatus: transition.historyEntry.newReleaseStatus,
      preconditions: transition.historyEntry.preconditions,
      reviewNotes: transition.historyEntry.reviewNotes,
    },
    requestId: auth.requestId,
  });

  return buildSeoApiResponse(
    {
      ok: true,
      approvalRecord: transition.record,
      publicPageAutoPublished: false,
    },
    auth.requestId
  );
}

export async function PUT(request: Request) {
  return methodNotAllowedResponse(request);
}

export async function DELETE(request: Request) {
  return methodNotAllowedResponse(request);
}
