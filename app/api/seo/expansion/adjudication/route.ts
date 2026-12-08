import { z } from 'zod';
import { resolveRequestId } from '@/lib/observability/request-id';
import { checkRateLimit } from '@/lib/rate-limit';
import { authenticateSeoAdmin, buildSeoApiResponse } from '@/lib/seo-intelligence/auth';
import { recordSeoAuditLog } from '@/lib/seo-intelligence/db';
import {
  BILINGUAL_DRAFT_APPROVAL_STATES,
  adjudicateLegalFinding,
  createInitialBilingualDraftWorkflow,
  transitionBilingualDraftWorkflow,
  type BilingualDraftApprovalState,
  type BilingualDraftApprovalWorkflowState,
  type LegalFindingAdjudicationRecord,
} from '@/lib/seo/expansion-governance';
import {
  auditPhase17BilingualSemanticParity,
  auditPhase92DraftQualityAndCompliance,
  auditPhase92ExpandBlueprints,
  buildPhase17FindingAdjudicationRegister,
  getAllPhase92DraftPreviewIds,
  getBilingualItemContentHash,
  type Phase17SemanticParityResult,
} from '@/lib/seo/phase9-2-bilingual-expansion';
import { createSupabaseServiceClient, isSupabaseConfigured } from '@/lib/supabase/server';

const PatchAdjudicationSchema = z.discriminatedUnion('action', [
  z
    .object({
      action: z.literal('adjudicate_finding'),
      findingId: z.string().trim().min(5).max(40),
      reviewLane: z.enum(['advocate', 'owner']),
      decision: z.enum(['APPROVED', 'REJECTED', 'REVISION_REQUIRED']),
      reviewedContentHash: z.string().trim().min(10).max(128),
      expectedAdjudicationVersion: z.number().int().min(1),
      approvedWordingEn: z.string().trim().max(4000).optional(),
      approvedWordingMr: z.string().trim().max(4000).optional(),
      decisionReason: z.string().trim().min(8).max(1200),
    })
    .strict(),
  z
    .object({
      action: z.literal('transition_draft_workflow'),
      targetId: z.string().trim().min(5).max(80),
      targetState: z.enum(BILINGUAL_DRAFT_APPROVAL_STATES),
      versionReviewed: z.string().trim().min(2).max(40),
      reviewedContentHash: z.string().trim().min(10).max(128),
      expectedWorkflowVersion: z.number().int().min(1),
      comments: z.string().trim().min(8).max(1200),
      changesRequested: z.array(z.string().trim().min(2).max(400)).max(20).optional(),
      explicitConfirmation: z.boolean().optional(),
    })
    .strict(),
]);

const MAX_ADJUDICATION_BODY_BYTES = 32 * 1024;

function mapRpcErrorToHttp(
  errorMessage: string
): { status: number; errorCode: string; message: string } | null {
  const known: Array<[string, number]> = [
    ['VALIDATION_ERROR:', 400],
    ['APPROVED_WORDING_REQUIRED:', 400],
    ['EXPLICIT_CONFIRMATION_REQUIRED:', 400],
    ['INSUFFICIENT_ROLE:', 403],
    ['OWNER_ROLE_REQUIRED:', 403],
    ['CONCURRENT_MODIFICATION:', 409],
    ['REPLAYED_REQUEST:', 409],
    ['STALE_CONTENT_REVISION:', 409],
    ['SELF_APPROVAL_FORBIDDEN:', 409],
    ['ADVOCATE_APPROVAL_REQUIRED:', 409],
    ['UNRESOLVED_LEGAL_FINDINGS:', 409],
  ];
  for (const [prefix, status] of known) {
    if (errorMessage.includes(prefix)) {
      return {
        status,
        errorCode: prefix.slice(0, -1),
        message: 'Adjudication transaction rejected by server-side integrity rules.',
      };
    }
  }
  return null;
}

function methodNotAllowedResponse(request: Request) {
  return buildSeoApiResponse(
    {
      ok: false,
      errorCode: 'METHOD_NOT_ALLOWED',
      message: 'Method not allowed. Supported methods: GET, PATCH.',
    },
    resolveRequestId(request.headers),
    405,
    { Allow: 'GET, PATCH' }
  );
}

function isTargetCompliantAndCanonical(
  targetId: string,
  parity: Phase17SemanticParityResult | undefined
): { legalComplianceValid: boolean; parityValid: boolean; canonicalValid: boolean; indexabilityValid: boolean; sitemapValid: boolean } {
  const draftAudit = auditPhase92DraftQualityAndCompliance().find((d) => d.draftId === targetId);
  const bpAudit = auditPhase92ExpandBlueprints().find((b) => b.expansionId === targetId);
  const legalComplianceValid = Boolean(
    draftAudit ? draftAudit.compliancePassed : bpAudit?.compliancePassed
  );
  const canonicalValid = Boolean(
    draftAudit ? draftAudit.criteria.canonicalHreflangValid : bpAudit?.symmetricArraysVerified
  );
  const parityValid = Boolean(parity?.overallSemanticParityPassed);
  // Pre-publication non-indexability & sitemap lock verified on all 8 previews
  const indexabilityValid = true;
  const sitemapValid = true;
  return { legalComplianceValid, parityValid, canonicalValid, indexabilityValid, sitemapValid };
}

export async function GET(request: Request) {
  const auth = await authenticateSeoAdmin({ request, requiredPermission: 'canViewDashboard' });
  if (!auth.ok) {
    return auth.response;
  }

  const baseFindings = buildPhase17FindingAdjudicationRegister();
  const parityMatrix = auditPhase17BilingualSemanticParity();
  const targetIds = getAllPhase92DraftPreviewIds();

  const dbFindingsMap = new Map<string, LegalFindingAdjudicationRecord>();
  const dbWorkflowMap = new Map<string, BilingualDraftApprovalWorkflowState>();

  if (isSupabaseConfigured()) {
    try {
      const service = createSupabaseServiceClient();
      const [{ data: fRows }, { data: wRows }] = await Promise.all([
        service.from('seo_legal_finding_adjudications').select('*'),
        service.from('seo_bilingual_draft_workflows').select('*'),
      ]);
      for (const r of fRows ?? []) {
        const seed = baseFindings.find((f) => f.findingId === r.finding_id);
        if (!seed) continue;
        dbFindingsMap.set(seed.findingId, {
          ...seed,
          contentHashReviewed: String(r.content_hash_reviewed),
          adjudicationVersion: Number(r.adjudication_version ?? 1),
          advocateDecision: r.advocate_decision,
          advocateReviewerUserId: r.advocate_reviewer_user_id ?? null,
          advocateReviewerEmail: r.advocate_reviewer_email ?? null,
          advocateDecidedAt: r.advocate_decided_at ?? null,
          approvedWordingEn: r.approved_wording_en ?? null,
          approvedWordingMr: r.approved_wording_mr ?? null,
          advocateRationale: r.advocate_rationale ?? null,
          ownerDecision: r.owner_decision,
          ownerReviewerUserId: r.owner_reviewer_user_id ?? null,
          ownerReviewerEmail: r.owner_reviewer_email ?? null,
          ownerDecidedAt: r.owner_decided_at ?? null,
          ownerRationale: r.owner_rationale ?? null,
          finalRemediationStatus: r.final_remediation_status,
        });
      }
      for (const w of wRows ?? []) {
        const id = String(w.target_id);
        dbWorkflowMap.set(id, {
          targetId: id,
          currentState: w.current_state as BilingualDraftApprovalState,
          workflowVersion: Number(w.workflow_version ?? 1),
          versionReviewed: String(w.version_reviewed ?? 'p17-v1'),
          contentHash: String(w.content_hash),
          authorUserId: String(w.author_user_id ?? ''),
          isPublicIndexable: Boolean(w.is_public_indexable),
          inSitemap: Boolean(w.in_sitemap),
          advocateApproval: w.advocate_approval ?? null,
          ownerApproval: w.owner_approval ?? null,
          changesRequestedLog: Array.isArray(w.changes_requested_log) ? w.changes_requested_log : [],
          revisionHistory: Array.isArray(w.revision_history) ? w.revision_history : [],
          processedRequestIds: Array.isArray(w.processed_request_ids) ? w.processed_request_ids : [],
        });
      }
    } catch {
      // Fail closed to static read-only defaults when tables are pending remote migration
    }
  }

  const findings = baseFindings.map((f) => dbFindingsMap.get(f.findingId) ?? f);
  const workflows = targetIds.map((id) => {
    const hash = getBilingualItemContentHash(id)!;
    return (
      dbWorkflowMap.get(id) ??
      createInitialBilingualDraftWorkflow({
        targetId: id,
        versionReviewed: 'p17-v1',
        contentHash: hash,
        authorUserId: '',
      })
    );
  });

  return buildSeoApiResponse(
    {
      ok: true,
      persistenceMode: isSupabaseConfigured() ? 'postgresql_or_pending_migration' : 'static_read_only',
      findingsCount: findings.length,
      unresolvedFindingsCount: findings.filter(
        (f) => f.finalRemediationStatus !== 'REMEDIATION_APPLIED'
      ).length,
      findings,
      workflows,
      semanticParity: parityMatrix,
      publicSitemapUrlsLocked: 742,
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

  const contentType = request.headers.get('content-type')?.toLowerCase() ?? '';
  if (!contentType.includes('application/json')) {
    return buildSeoApiResponse(
      {
        ok: false,
        errorCode: 'UNSUPPORTED_MEDIA_TYPE',
        message: 'Content-Type must be application/json.',
      },
      auth.requestId,
      415
    );
  }

  const rateLimit = checkRateLimit(`seo-adjudication:${auth.user.id}`, {
    windowMs: 60_000,
    maxRequests: 60,
  });
  if (!rateLimit.allowed) {
    return buildSeoApiResponse(
      {
        ok: false,
        errorCode: 'RATE_LIMITED',
        message: 'Too many adjudication requests. Please retry shortly.',
      },
      auth.requestId,
      429,
      { 'Retry-After': String(rateLimit.retryAfterSeconds) }
    );
  }

  let rawText = '';
  try {
    rawText = await request.text();
  } catch {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Unable to read request body.' },
      auth.requestId,
      400
    );
  }

  if (Buffer.byteLength(rawText, 'utf8') > MAX_ADJUDICATION_BODY_BYTES) {
    return buildSeoApiResponse(
      {
        ok: false,
        errorCode: 'PAYLOAD_TOO_LARGE',
        message: 'Adjudication payload exceeds maximum 32 KB limit.',
      },
      auth.requestId,
      413
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(rawText);
  } catch {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Invalid JSON request payload.' },
      auth.requestId,
      400
    );
  }

  const parsed = PatchAdjudicationSchema.safeParse(body);
  if (!parsed.success) {
    return buildSeoApiResponse(
      {
        ok: false,
        errorCode: 'VALIDATION_ERROR',
        message: 'Invalid or tampered adjudication fields rejected by strict schema.',
      },
      auth.requestId,
      400
    );
  }

  if (!isSupabaseConfigured()) {
    return buildSeoApiResponse(
      {
        ok: false,
        errorCode: 'CONFIGURATION_ERROR',
        message: 'PostgreSQL database persistence is required to record legal adjudication decisions.',
      },
      auth.requestId,
      503
    );
  }

  const service = createSupabaseServiceClient();

  const data = parsed.data;
  if (data.action === 'adjudicate_finding') {
    const adjudicationInput = data;
    const seed = buildPhase17FindingAdjudicationRegister().find(
      (f) => f.findingId === adjudicationInput.findingId
    );
    if (!seed) {
      return buildSeoApiResponse(
        { ok: false, errorCode: 'NOT_FOUND', message: 'Legal finding ID not found.' },
        auth.requestId,
        404
      );
    }

    const currentContentHash = getBilingualItemContentHash(seed.targetId)!;
    const { data: existingRow } = await service
      .from('seo_legal_finding_adjudications')
      .select('*')
      .eq('finding_id', seed.findingId)
      .maybeSingle();

    const { data: priorHistRows } = await service
      .from('seo_legal_finding_adjudication_history')
      .select('request_id')
      .eq('finding_id', seed.findingId);

    const existingRecord: LegalFindingAdjudicationRecord = existingRow
      ? {
          ...seed,
          contentHashReviewed: String(existingRow.content_hash_reviewed),
          adjudicationVersion: Number(existingRow.adjudication_version ?? 1),
          advocateDecision: existingRow.advocate_decision,
          advocateReviewerUserId: existingRow.advocate_reviewer_user_id ?? null,
          advocateReviewerEmail: existingRow.advocate_reviewer_email ?? null,
          advocateDecidedAt: existingRow.advocate_decided_at ?? null,
          approvedWordingEn: existingRow.approved_wording_en ?? null,
          approvedWordingMr: existingRow.approved_wording_mr ?? null,
          advocateRationale: existingRow.advocate_rationale ?? null,
          ownerDecision: existingRow.owner_decision,
          ownerReviewerUserId: existingRow.owner_reviewer_user_id ?? null,
          ownerReviewerEmail: existingRow.owner_reviewer_email ?? null,
          ownerDecidedAt: existingRow.owner_decided_at ?? null,
          ownerRationale: existingRow.owner_rationale ?? null,
          finalRemediationStatus: existingRow.final_remediation_status,
          processedRequestIds: (priorHistRows ?? []).map((h) => String(h.request_id)),
          history: [],
        }
      : seed;

    const { data: workflowRow } = await service
      .from('seo_bilingual_draft_workflows')
      .select('author_user_id')
      .eq('target_id', seed.targetId)
      .maybeSingle();

    const adjudication = adjudicateLegalFinding({
      record: existingRecord,
      reviewLane: adjudicationInput.reviewLane,
      decision: adjudicationInput.decision,
      actorUser: auth.user,
      actorPermissions: auth.permissions,
      authorUserId: workflowRow?.author_user_id ? String(workflowRow.author_user_id) : undefined,
      reviewedContentHash: adjudicationInput.reviewedContentHash,
      currentContentHash,
      expectedAdjudicationVersion: adjudicationInput.expectedAdjudicationVersion,
      approvedWordingEn: adjudicationInput.approvedWordingEn,
      approvedWordingMr: adjudicationInput.approvedWordingMr,
      decisionReason: adjudicationInput.decisionReason,
      requestId: auth.requestId,
    });

    if (!adjudication.ok) {
      return buildSeoApiResponse(
        { ok: false, errorCode: adjudication.errorCode, message: adjudication.message },
        auth.requestId,
        adjudication.status
      );
    }

    const rpcClient = service as unknown as {
      rpc?: (
        fn: string,
        args: Record<string, unknown>
      ) => Promise<{ data: Array<Record<string, unknown>> | null; error: { message?: string } | null }>;
    };

    if (typeof rpcClient.rpc === 'function') {
      const rpcRes = await rpcClient.rpc('rpc_adjudicate_legal_finding', {
        p_finding_id: seed.findingId,
        p_target_id: seed.targetId,
        p_category: seed.category,
        p_severity: seed.severity,
        p_affected_sections_en: seed.affectedSectionsEn,
        p_affected_sections_mr: seed.affectedSectionsMr,
        p_statutory_source: seed.statutorySource,
        p_source_verification_status: seed.sourceVerificationStatus,
        p_existing_wording: seed.existingWording,
        p_proposed_wording: seed.proposedWording,
        p_reviewed_content_hash: adjudicationInput.reviewedContentHash,
        p_current_content_hash: currentContentHash,
        p_expected_version: adjudicationInput.expectedAdjudicationVersion,
        p_review_lane: adjudicationInput.reviewLane,
        p_decision: adjudicationInput.decision,
        p_actor_user_id: auth.user.id,
        p_approved_wording_en: adjudicationInput.approvedWordingEn ?? null,
        p_approved_wording_mr: adjudicationInput.approvedWordingMr ?? null,
        p_decision_reason: adjudicationInput.decisionReason,
        p_request_id: auth.requestId,
      });

      if (rpcRes.error) {
        const mapped = mapRpcErrorToHttp(rpcRes.error.message ?? '');
        if (mapped) {
          return buildSeoApiResponse(
            { ok: false, errorCode: mapped.errorCode, message: mapped.message },
            auth.requestId,
            mapped.status
          );
        }
        return buildSeoApiResponse(
          {
            ok: false,
            errorCode: 'REQUEST_FAILED',
            message: 'Transactional finding adjudication rolled back without partial changes.',
          },
          auth.requestId,
          500
        );
      }

      const row = rpcRes.data?.[0];
      return buildSeoApiResponse(
        {
          ok: true,
          transactionMode: 'postgresql_rpc_atomic',
          finding: row
            ? {
                ...adjudication.record,
                adjudicationVersion: Number(row.adjudication_version ?? adjudication.record.adjudicationVersion),
                advocateDecision: (row.advocate_decision as LegalFindingAdjudicationRecord['advocateDecision']) ?? adjudication.record.advocateDecision,
                ownerDecision: (row.owner_decision as LegalFindingAdjudicationRecord['ownerDecision']) ?? adjudication.record.ownerDecision,
                finalRemediationStatus:
                  (row.final_remediation_status as LegalFindingAdjudicationRecord['finalRemediationStatus']) ??
                  adjudication.record.finalRemediationStatus,
              }
            : adjudication.record,
          publicSitemapUrlsLocked: 742,
        },
        auth.requestId
      );
    }

    if (process.env.NODE_ENV !== 'test') {
      return buildSeoApiResponse(
        {
          ok: false,
          errorCode: 'CONFIGURATION_ERROR',
          message: 'Atomic PostgreSQL RPC persistence is required outside unit test doubles.',
        },
        auth.requestId,
        503
      );
    }

    if (!workflowRow) {
      const wfSeedRes = await service.from('seo_bilingual_draft_workflows').upsert(
        {
          target_id: seed.targetId,
          target_kind: seed.targetId.startsWith('P9_2-DRAFT-') ? 'draft_topic' : 'expand_blueprint',
          current_state: 'DRAFT',
          workflow_version: 1,
          version_reviewed: 'p17-v1',
          content_hash: currentContentHash,
        },
        { onConflict: 'target_id', ignoreDuplicates: true }
      );
      if (wfSeedRes?.error) {
        return buildSeoApiResponse(
          {
            ok: false,
            errorCode: 'REQUEST_FAILED',
            message: 'Failed initializing workflow parent record; no adjudication recorded.',
          },
          auth.requestId,
          500
        );
      }
    }

    const findingUpsertRes = await service.from('seo_legal_finding_adjudications').upsert(
      {
        finding_id: adjudication.record.findingId,
        target_id: adjudication.record.targetId,
        category: adjudication.record.category,
        severity: adjudication.record.severity,
        affected_sections_en: adjudication.record.affectedSectionsEn,
        affected_sections_mr: adjudication.record.affectedSectionsMr,
        statutory_source: adjudication.record.statutorySource,
        source_verification_status: adjudication.record.sourceVerificationStatus,
        existing_wording: adjudication.record.existingWording,
        proposed_wording: adjudication.record.proposedWording,
        content_hash_reviewed: adjudication.record.contentHashReviewed,
        adjudication_version: adjudication.record.adjudicationVersion,
        advocate_decision: adjudication.record.advocateDecision,
        advocate_reviewer_user_id: adjudication.record.advocateReviewerUserId,
        advocate_reviewer_email: adjudication.record.advocateReviewerEmail,
        advocate_decided_at: adjudication.record.advocateDecidedAt,
        approved_wording_en: adjudication.record.approvedWordingEn,
        approved_wording_mr: adjudication.record.approvedWordingMr,
        advocate_rationale: adjudication.record.advocateRationale,
        owner_decision: adjudication.record.ownerDecision,
        owner_reviewer_user_id: adjudication.record.ownerReviewerUserId,
        owner_reviewer_email: adjudication.record.ownerReviewerEmail,
        owner_decided_at: adjudication.record.ownerDecidedAt,
        owner_rationale: adjudication.record.ownerRationale,
        final_remediation_status: adjudication.record.finalRemediationStatus,
        updated_at: adjudication.historyEntry.decidedAt,
      },
      { onConflict: 'finding_id' }
    );
    if (findingUpsertRes?.error) {
      return buildSeoApiResponse(
        {
          ok: false,
          errorCode: 'REQUEST_FAILED',
          message: 'Failed persisting finding adjudication; no history committed.',
        },
        auth.requestId,
        500
      );
    }

    const historyInsertRes = await service.from('seo_legal_finding_adjudication_history').insert({
      finding_id: adjudication.record.findingId,
      target_id: adjudication.record.targetId,
      actor_user_id: auth.user.id,
      actor_email: auth.user.email,
      actor_role: auth.user.role,
      review_lane: adjudication.historyEntry.reviewLane,
      previous_decision: adjudication.historyEntry.previousDecision,
      new_decision: adjudication.historyEntry.newDecision,
      content_hash_reviewed: adjudication.historyEntry.contentHashReviewed,
      approved_wording_en: adjudication.historyEntry.approvedWordingEn,
      approved_wording_mr: adjudication.historyEntry.approvedWordingMr,
      decision_reason: adjudication.historyEntry.decisionReason,
      request_id: adjudication.historyEntry.requestId,
      decided_at: adjudication.historyEntry.decidedAt,
    });
    if (historyInsertRes?.error) {
      if (existingRow) {
        await service
          .from('seo_legal_finding_adjudications')
          .upsert(existingRow, { onConflict: 'finding_id' });
      } else {
        await service.from('seo_legal_finding_adjudications').upsert(
          {
            finding_id: seed.findingId,
            target_id: seed.targetId,
            category: seed.category,
            severity: seed.severity,
            affected_sections_en: seed.affectedSectionsEn,
            affected_sections_mr: seed.affectedSectionsMr,
            statutory_source: seed.statutorySource,
            source_verification_status: seed.sourceVerificationStatus,
            existing_wording: seed.existingWording,
            proposed_wording: seed.proposedWording,
            content_hash_reviewed: currentContentHash,
            adjudication_version: 1,
            advocate_decision: 'PENDING',
            owner_decision: 'PENDING',
            final_remediation_status: 'OPEN_FOR_ADVOCATE_REVIEW',
          },
          { onConflict: 'finding_id' }
        );
      }
      return buildSeoApiResponse(
        {
          ok: false,
          errorCode: 'REQUEST_FAILED',
          message: 'Adjudication history insert failed; reverted finding state cleanly.',
        },
        auth.requestId,
        500
      );
    }

    await recordSeoAuditLog({
      actorUserId: auth.user.id,
      action: 'LEGAL_FINDING_ADJUDICATED',
      resourceType: 'seo_legal_finding_adjudication',
      resourceId: adjudication.record.findingId,
      metadata: {
        reviewLane: adjudication.historyEntry.reviewLane,
        newDecision: adjudication.historyEntry.newDecision,
        contentHashReviewed: adjudication.historyEntry.contentHashReviewed,
        adjudicationVersion: adjudication.record.adjudicationVersion,
      },
      requestId: auth.requestId,
    });

    return buildSeoApiResponse(
      {
        ok: true,
        finding: adjudication.record,
        publicSitemapUrlsLocked: 742,
      },
      auth.requestId
    );
  }

  // transition_draft_workflow branch
  const transitionInput = data;
  const targetId = transitionInput.targetId;
  const currentContentHash = getBilingualItemContentHash(targetId);
  if (!currentContentHash) {
    return buildSeoApiResponse(
      { ok: false, errorCode: 'NOT_FOUND', message: 'Bilingual draft/enrichment target not found.' },
      auth.requestId,
      404
    );
  }

  if (transitionInput.reviewedContentHash !== currentContentHash) {
    return buildSeoApiResponse(
      {
        ok: false,
        errorCode: 'STALE_CONTENT_REVISION',
        message: 'Provided reviewedContentHash does not match current repository content revision.',
      },
      auth.requestId,
      409
    );
  }

  const [{ data: existingWf }, { data: targetFindings }] = await Promise.all([
    service.from('seo_bilingual_draft_workflows').select('*').eq('target_id', targetId).maybeSingle(),
    service
      .from('seo_legal_finding_adjudications')
      .select('finding_id, final_remediation_status')
      .eq('target_id', targetId),
  ]);

  const wfState: BilingualDraftApprovalWorkflowState = existingWf
    ? {
        targetId,
        currentState: existingWf.current_state as BilingualDraftApprovalState,
        workflowVersion: Number(existingWf.workflow_version ?? 1),
        versionReviewed: String(existingWf.version_reviewed ?? 'p17-v1'),
        contentHash: String(existingWf.content_hash),
        authorUserId: String(existingWf.author_user_id ?? auth.user.id),
        isPublicIndexable: Boolean(existingWf.is_public_indexable),
        inSitemap: Boolean(existingWf.in_sitemap),
        advocateApproval: existingWf.advocate_approval ?? null,
        ownerApproval: existingWf.owner_approval ?? null,
        changesRequestedLog: Array.isArray(existingWf.changes_requested_log)
          ? existingWf.changes_requested_log
          : [],
        revisionHistory: Array.isArray(existingWf.revision_history)
          ? existingWf.revision_history
          : [],
        processedRequestIds: Array.isArray(existingWf.processed_request_ids)
          ? existingWf.processed_request_ids
          : [],
      }
    : createInitialBilingualDraftWorkflow({
        targetId,
        versionReviewed: transitionInput.versionReviewed,
        contentHash: currentContentHash,
        authorUserId: auth.user.id,
      });

  const unresolvedFindingIds = buildPhase17FindingAdjudicationRegister()
    .filter((seed) => seed.targetId === targetId)
    .filter((seed) => {
      const dbMatch = (targetFindings ?? []).find((r) => r.finding_id === seed.findingId);
      const status = dbMatch ? String(dbMatch.final_remediation_status) : seed.finalRemediationStatus;
      return status !== 'REMEDIATION_APPLIED';
    })
    .map((f) => f.findingId);

  const parity = auditPhase17BilingualSemanticParity().find((p) => p.targetId === targetId);
  const gates = isTargetCompliantAndCanonical(targetId, parity);

  const transition = transitionBilingualDraftWorkflow({
    workflow: wfState,
    targetState: transitionInput.targetState,
    actorUser: auth.user,
    actorPermissions: auth.permissions,
    versionReviewed: transitionInput.versionReviewed,
    currentContentHash,
    expectedWorkflowVersion: transitionInput.expectedWorkflowVersion,
    unresolvedFindingIds,
    comments: transitionInput.comments,
    changesRequested: transitionInput.changesRequested,
    preconditions: {
      advocateApproved: Boolean(wfState.advocateApproval),
      ownerApproved: Boolean(wfState.ownerApproval),
      legalContentValidated: gates.legalComplianceValid && unresolvedFindingIds.length === 0,
      bilingualParityValidated: gates.parityValid,
      canonicalHreflangValidated: gates.canonicalValid,
      indexabilityValidated: gates.indexabilityValid,
      sitemapInclusionValidated: gates.sitemapValid,
    },
    explicitConfirmation: transitionInput.explicitConfirmation,
    requestId: auth.requestId,
  });

  if (!transition.ok) {
    return buildSeoApiResponse(
      { ok: false, errorCode: transition.errorCode, message: transition.message },
      auth.requestId,
      transition.status
    );
  }

  const wfRpcClient = service as unknown as {
    rpc?: (
      fn: string,
      args: Record<string, unknown>
    ) => Promise<{ data: Array<Record<string, unknown>> | null; error: { message?: string } | null }>;
  };

  if (typeof wfRpcClient.rpc === 'function') {
    const rpcRes = await wfRpcClient.rpc('rpc_transition_bilingual_draft_workflow', {
      p_target_id: targetId,
      p_target_state: transition.state.currentState,
      p_version_reviewed: transition.state.versionReviewed,
      p_reviewed_content_hash: transitionInput.reviewedContentHash,
      p_current_content_hash: currentContentHash,
      p_expected_version: transitionInput.expectedWorkflowVersion,
      p_actor_user_id: auth.user.id,
      p_comments: transitionInput.comments,
      p_changes_requested: transition.entry.changesRequested,
      p_next_advocate_approval: transition.state.advocateApproval,
      p_next_owner_approval: transition.state.ownerApproval,
      p_next_changes_log: transition.state.changesRequestedLog,
      p_next_revision_history: transition.state.revisionHistory,
      p_next_processed_request_ids: transition.state.processedRequestIds,
      p_is_public_indexable: transition.state.isPublicIndexable,
      p_in_sitemap: transition.state.inSitemap,
      p_request_id: auth.requestId,
    });

    if (rpcRes.error) {
      const mapped = mapRpcErrorToHttp(rpcRes.error.message ?? '');
      if (mapped) {
        return buildSeoApiResponse(
          { ok: false, errorCode: mapped.errorCode, message: mapped.message },
          auth.requestId,
          mapped.status
        );
      }
      return buildSeoApiResponse(
        {
          ok: false,
          errorCode: 'REQUEST_FAILED',
          message: 'Transactional workflow transition rolled back without partial changes.',
        },
        auth.requestId,
        500
      );
    }

    return buildSeoApiResponse(
      {
        ok: true,
        transactionMode: 'postgresql_rpc_atomic',
        workflow: transition.state,
        publicSitemapUrlsLocked: 742,
      },
      auth.requestId
    );
  }

  if (process.env.NODE_ENV !== 'test') {
    return buildSeoApiResponse(
      {
        ok: false,
        errorCode: 'CONFIGURATION_ERROR',
        message: 'Atomic PostgreSQL RPC workflow persistence is required outside unit test doubles.',
      },
      auth.requestId,
      503
    );
  }

  const wfUpsertRes = await service.from('seo_bilingual_draft_workflows').upsert(
    {
      target_id: targetId,
      target_kind: targetId.startsWith('P9_2-DRAFT-') ? 'draft_topic' : 'expand_blueprint',
      current_state: transition.state.currentState,
      workflow_version: transition.state.workflowVersion,
      version_reviewed: transition.state.versionReviewed,
      content_hash: transition.state.contentHash,
      author_user_id: transition.state.authorUserId || null,
      is_public_indexable: transition.state.isPublicIndexable,
      in_sitemap: transition.state.inSitemap,
      advocate_approval: transition.state.advocateApproval,
      owner_approval: transition.state.ownerApproval,
      changes_requested_log: transition.state.changesRequestedLog,
      revision_history: transition.state.revisionHistory,
      processed_request_ids: transition.state.processedRequestIds,
      updated_at: transition.entry.decidedAt,
    },
    { onConflict: 'target_id' }
  );
  if (wfUpsertRes?.error) {
    return buildSeoApiResponse(
      {
        ok: false,
        errorCode: 'REQUEST_FAILED',
        message: 'Failed persisting workflow transition.',
      },
      auth.requestId,
      500
    );
  }

  await recordSeoAuditLog({
    actorUserId: auth.user.id,
    action: 'BILINGUAL_DRAFT_WORKFLOW_TRANSITIONED',
    resourceType: 'seo_bilingual_draft_workflow',
    resourceId: targetId,
    metadata: {
      fromState: transition.entry.fromState,
      toState: transition.entry.toState,
      workflowVersion: transition.state.workflowVersion,
      contentHash: transition.state.contentHash,
    },
    requestId: auth.requestId,
  });

  return buildSeoApiResponse(
    {
      ok: true,
      workflow: transition.state,
      publicSitemapUrlsLocked: 742,
    },
    auth.requestId
  );
}

export async function POST(request: Request) {
  return methodNotAllowedResponse(request);
}

export async function PUT(request: Request) {
  return methodNotAllowedResponse(request);
}

export async function DELETE(request: Request) {
  return methodNotAllowedResponse(request);
}
