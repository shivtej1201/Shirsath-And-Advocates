import React from 'react';
import { notFound } from 'next/navigation';
import { DraftBilingualPreview } from '@/components/seo/DraftBilingualPreview';
import { requireSeoAdminSession } from '@/lib/seo-intelligence/auth';
import { recordSeoAuditLog } from '@/lib/seo-intelligence/db';
import {
  createInitialBilingualDraftWorkflow,
  type BilingualDraftApprovalState,
  type BilingualDraftApprovalWorkflowState,
  type LegalFindingAdjudicationRecord,
} from '@/lib/seo/expansion-governance';
import {
  auditPhase17BilingualSemanticParity,
  buildPhase17FindingAdjudicationRegister,
  getBilingualItemContentHash,
  getPhase92RenderableDraftItem,
} from '@/lib/seo/phase9-2-bilingual-expansion';
import { createSupabaseServiceClient, isSupabaseConfigured } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminSeoDraftDetailPage({
  params,
}: {
  params: Promise<{ draftId: string }>;
}) {
  const session = await requireSeoAdminSession('canViewDashboard');
  const { draftId } = await params;
  const item = getPhase92RenderableDraftItem(draftId);
  if (!item) {
    notFound();
  }
  const contentHash = getBilingualItemContentHash(item.id)!;
  const parityResult = auditPhase17BilingualSemanticParity().find((p) => p.targetId === item.id)!;
  const seedFindings = buildPhase17FindingAdjudicationRegister().filter(
    (f) => f.targetId === item.id
  );

  let findings: LegalFindingAdjudicationRecord[] = seedFindings;
  let workflowState: BilingualDraftApprovalWorkflowState = createInitialBilingualDraftWorkflow({
    targetId: item.id,
    versionReviewed: 'p18-v1',
    contentHash,
    authorUserId: '',
  });

  if (session.user && isSupabaseConfigured()) {
    try {
      const service = createSupabaseServiceClient();
      const [{ data: fRows }, { data: wRow }] = await Promise.all([
        service
          .from('seo_legal_finding_adjudications')
          .select('*')
          .eq('target_id', item.id),
        service
          .from('seo_bilingual_draft_workflows')
          .select('*')
          .eq('target_id', item.id)
          .maybeSingle(),
      ]);

      if (fRows && fRows.length > 0) {
        const dbMap = new Map(fRows.map((r) => [String(r.finding_id), r]));
        findings = seedFindings.map((seed) => {
          const r = dbMap.get(seed.findingId);
          if (!r) return seed;
          return {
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
          };
        });
      }

      if (wRow) {
        workflowState = {
          targetId: item.id,
          currentState: wRow.current_state as BilingualDraftApprovalState,
          workflowVersion: Number(wRow.workflow_version ?? 1),
          versionReviewed: String(wRow.version_reviewed ?? 'p18-v1'),
          contentHash: String(wRow.content_hash ?? contentHash),
          authorUserId: String(wRow.author_user_id ?? ''),
          isPublicIndexable: Boolean(wRow.is_public_indexable),
          inSitemap: Boolean(wRow.in_sitemap),
          advocateApproval: wRow.advocate_approval ?? null,
          ownerApproval: wRow.owner_approval ?? null,
          changesRequestedLog: Array.isArray(wRow.changes_requested_log) ? wRow.changes_requested_log : [],
          revisionHistory: Array.isArray(wRow.revision_history) ? wRow.revision_history : [],
          processedRequestIds: Array.isArray(wRow.processed_request_ids) ? wRow.processed_request_ids : [],
        };
      }
    } catch {
      // Fail closed to static unapproved seed view if DB tables await remote migration
    }
  }

  await recordSeoAuditLog({
    actorUserId: session.user?.id ?? null,
    action: 'DRAFT_PREVIEW_VIEWED',
    resourceType: 'bilingual_draft_preview',
    resourceId: item.id,
    metadata: {
      kind: item.kind,
      publicationState:
        item.kind === 'draft_topic' ? item.draft.publicationState : item.blueprint.workflowState,
      indexable: false,
      inSitemap: false,
    },
  });

  return (
    <DraftBilingualPreview
      item={item}
      adjudicationProps={{
        targetId: item.id,
        contentHash,
        findings,
        parityResult,
        workflowState,
        reviewerRole: session.user.role,
      }}
    />
  );
}
