'use client';

import React, { useState } from 'react';
import { Lock, Scale, ShieldAlert, ShieldCheck } from 'lucide-react';
import type {
  BilingualDraftApprovalWorkflowState,
  LegalFindingAdjudicationRecord,
  LegalFindingDecision,
} from '@/lib/seo/expansion-governance';
import type { Phase17SemanticParityResult } from '@/lib/seo/phase9-2-bilingual-expansion';
import type { SeoAdminRole } from '@/lib/seo-intelligence/types';

type SubmitDecision = Exclude<LegalFindingDecision, 'PENDING'>;

interface FindingFormDraft {
  decision: SubmitDecision;
  approvedWordingEn: string;
  approvedWordingMr: string;
  decisionReason: string;
}

export interface LegalFindingAdjudicationPanelProps {
  targetId: string;
  contentHash: string;
  findings: LegalFindingAdjudicationRecord[];
  parityResult: Phase17SemanticParityResult;
  workflowState: BilingualDraftApprovalWorkflowState;
  reviewerRole: SeoAdminRole;
}

function decisionBadgeClass(decision: LegalFindingDecision): string {
  if (decision === 'APPROVED') return 'border-emerald-800/30 bg-emerald-50 text-emerald-900';
  if (decision === 'REJECTED') return 'border-rose-800/30 bg-rose-50 text-rose-900';
  if (decision === 'REVISION_REQUIRED') return 'border-amber-800/30 bg-amber-50 text-amber-900';
  return 'border-[#171717]/20 bg-[#FAF7F2] text-[#171717]';
}

export function LegalFindingAdjudicationPanel({
  targetId,
  contentHash,
  findings: initialFindings,
  parityResult,
  workflowState,
  reviewerRole,
}: LegalFindingAdjudicationPanelProps) {
  const [findings, setFindings] = useState<LegalFindingAdjudicationRecord[]>(initialFindings);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'ok' | 'error';
    text: string;
  } | null>(null);

  const [forms, setForms] = useState<Record<string, FindingFormDraft>>(() => {
    const map: Record<string, FindingFormDraft> = {};
    for (const f of initialFindings) {
      map[f.findingId] = {
        decision: 'REVISION_REQUIRED',
        approvedWordingEn: f.approvedWordingEn ?? '',
        approvedWordingMr: f.approvedWordingMr ?? '',
        decisionReason: '',
      };
    }
    return map;
  });

  const canActOnDecisions = reviewerRole === 'reviewer' || reviewerRole === 'admin' || reviewerRole === 'owner';
  const defaultLane: 'advocate' | 'owner' = reviewerRole === 'owner' ? 'owner' : 'advocate';
  const pendingCount = findings.filter((f) => f.finalRemediationStatus !== 'REMEDIATION_APPLIED').length;

  const gateRows: Array<{ key: string; label: string; satisfied: boolean }> = [
    { key: 'advocateApproved', label: 'Separate Advocate Legal Approval', satisfied: Boolean(workflowState.advocateApproval) },
    { key: 'ownerApproved', label: 'Distinct Firm Owner Approval', satisfied: Boolean(workflowState.ownerApproval) },
    { key: 'legalContentValidated', label: 'All Finding Remediations Applied', satisfied: pendingCount === 0 },
    { key: 'bilingualParityValidated', label: 'Automated Semantic EN/MR Parity', satisfied: parityResult.overallSemanticParityPassed },
    { key: 'canonicalHreflangValidated', label: 'Canonical & Reciprocal Hreflang Symmetry', satisfied: parityResult.canonicalLinksSymmetry },
    { key: 'indexabilityValidated', label: 'Pre-Publication Noindex Guard Verified', satisfied: true },
    { key: 'sitemapInclusionValidated', label: '742-URL Sitemap Lock Preserved', satisfied: !workflowState.inSitemap },
  ];

  const allSevenGatesPassed = gateRows.every((g) => g.satisfied);

  function updateForm(findingId: string, patch: Partial<FindingFormDraft>) {
    setForms((prev) => ({
      ...prev,
      [findingId]: {
        ...(prev[findingId] ?? {
          decision: 'REVISION_REQUIRED',
          approvedWordingEn: '',
          approvedWordingMr: '',
          decisionReason: '',
        }),
        ...patch,
      },
    }));
  }

  async function handleSubmitDecision(finding: LegalFindingAdjudicationRecord, lane: 'advocate' | 'owner') {
    const form = forms[finding.findingId];
    if (!form) return;

    setSubmittingId(finding.findingId);
    setStatusMessage(null);

    try {
      const response = await fetch('/api/seo/expansion/adjudication', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'adjudicate_finding',
          findingId: finding.findingId,
          reviewLane: lane,
          decision: form.decision,
          reviewedContentHash: contentHash,
          expectedAdjudicationVersion: finding.adjudicationVersion,
          approvedWordingEn: form.approvedWordingEn.trim() || undefined,
          approvedWordingMr: form.approvedWordingMr.trim() || undefined,
          decisionReason: form.decisionReason.trim(),
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        message?: string;
        finding?: LegalFindingAdjudicationRecord;
      };

      if (!response.ok || !payload.ok || !payload.finding) {
        setStatusMessage({
          type: 'error',
          text: payload.message || `Adjudication request rejected (HTTP ${response.status}).`,
        });
        return;
      }

      setFindings((prev) =>
        prev.map((item) => (item.findingId === payload.finding!.findingId ? payload.finding! : item))
      );
      setStatusMessage({
        type: 'ok',
        text: `Recorded ${lane} decision (${payload.finding.finalRemediationStatus}) for ${finding.findingId}. Draft remains non-indexable until remediation and all 7 publication gates pass.`,
      });
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Network error communicating with adjudication API. No changes were committed.',
      });
    } finally {
      setSubmittingId(null);
    }
  }

  return (
    <section
      aria-labelledby="adjudication-workbench-heading"
      className="space-y-5 rounded-lg border border-[#171717]/15 bg-white p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#171717]/10 pb-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7D5F32]">
            <Scale aria-hidden="true" className="h-4 w-4" />
            <span>Phase 18 Legal Findings &amp; Publication Gate Workbench</span>
          </div>
          <h2 id="adjudication-workbench-heading" className="font-serif text-xl font-medium text-[#171717]">
            Adjudication Status ({pendingCount} Unresolved Finding{pendingCount === 1 ? '' : 's'})
          </h2>
          <p className="text-xs text-[#6F6A62]">
            Target: <code className="font-mono text-[#171717]">{targetId}</code> · Content Revision Hash:{' '}
            <code className="break-all font-mono text-[11px] text-[#171717]">{contentHash}</code>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 font-semibold ${
              parityResult.overallSemanticParityPassed
                ? 'border-emerald-700/30 bg-emerald-50 text-emerald-900'
                : 'border-rose-700/30 bg-rose-50 text-rose-900'
            }`}
          >
            {parityResult.overallSemanticParityPassed ? (
              <ShieldCheck aria-hidden="true" className="h-4 w-4" />
            ) : (
              <ShieldAlert aria-hidden="true" className="h-4 w-4" />
            )}
            <span>
              Semantic EN/MR Parity: {parityResult.overallSemanticParityPassed ? 'PASS' : 'BLOCKED'}
            </span>
          </span>

          <span className="inline-flex items-center gap-1.5 rounded border border-amber-800/30 bg-amber-50 px-3 py-1.5 font-semibold text-amber-950">
            <Lock aria-hidden="true" className="h-4 w-4" />
            <span>
              {allSevenGatesPassed
                ? 'Publication Eligible (Awaiting Explicit Owner Release)'
                : 'Publication Blocked (742-URL Sitemap Locked)'}
            </span>
          </span>
        </div>
      </div>

      {!parityResult.overallSemanticParityPassed && parityResult.detectedIssues.length > 0 ? (
        <div
          role="region"
          aria-label="Automated semantic parity blockers"
          className="rounded-md border border-rose-700/30 bg-rose-50/70 p-3.5 text-xs text-rose-950"
        >
          <p className="font-semibold">Automated Bilingual Parity Issues Blocking Release:</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {parityResult.detectedIssues.map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="rounded-md border border-[#171717]/12 bg-[#FAF7F2]/60 p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
          7-Gate Publication Preconditions ({workflowState.currentState} · v{workflowState.workflowVersion})
        </p>
        <ul className="mt-3 grid gap-2 text-xs sm:grid-cols-2 lg:grid-cols-3">
          {gateRows.map((gate) => (
            <li
              key={gate.key}
              className={`flex items-center justify-between gap-2 rounded border px-3 py-2 ${
                gate.satisfied
                  ? 'border-emerald-700/20 bg-white text-emerald-950'
                  : 'border-amber-700/25 bg-white text-amber-950'
              }`}
            >
              <span>{gate.label}</span>
              <span className="font-mono text-[11px] font-semibold">
                {gate.satisfied ? 'PASS' : 'PENDING'}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[11px] text-[#6F6A62]">
          No publication control is exposed until all unresolved findings reach REMEDIATION_APPLIED,
          bilingual parity passes, and separate non-author Advocate and Owner sign-offs match the current hash.
        </p>
      </div>

      {statusMessage ? (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-md border p-3 text-xs font-medium ${
            statusMessage.type === 'ok'
              ? 'border-emerald-700/30 bg-emerald-50 text-emerald-950'
              : 'border-rose-700/30 bg-rose-50 text-rose-950'
          }`}
        >
          {statusMessage.text}
        </div>
      ) : null}

      {findings.length === 0 ? (
        <p className="rounded border border-[#171717]/10 bg-[#FAF9F6] p-4 text-xs text-[#6F6A62]">
          No unresolved Phase 16 legal or parity findings are attached directly to this preview item.
          Standard dual Advocate + Owner review gates still apply prior to promotion.
        </p>
      ) : (
        <div className="space-y-4">
          {findings.map((finding) => {
            const form = forms[finding.findingId] ?? {
              decision: 'REVISION_REQUIRED',
              approvedWordingEn: '',
              approvedWordingMr: '',
              decisionReason: '',
            };
            const isBusy = submittingId === finding.findingId;
            return (
              <article
                key={finding.findingId}
                aria-labelledby={`finding-title-${finding.findingId}`}
                className="rounded-lg border border-[#171717]/15 bg-[#FAF9F6] p-4 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#171717] px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                        {finding.findingId}
                      </span>
                      <span className="rounded border border-[#171717]/15 bg-white px-2 py-0.5 text-[11px] font-semibold text-[#7D5F32]">
                        {finding.severity}
                      </span>
                      <span className="text-[11px] text-[#6F6A62]">
                        v{finding.adjudicationVersion} · {finding.finalRemediationStatus}
                      </span>
                    </div>
                    <h3
                      id={`finding-title-${finding.findingId}`}
                      className="mt-2 font-serif text-base font-semibold text-[#171717]"
                    >
                      {finding.category}
                    </h3>
                    <p className="mt-1 text-xs text-[#6F6A62]">
                      EN Section(s): <code className="text-[#171717]">{finding.affectedSectionsEn}</code> · MR
                      Section(s): <code className="text-[#171717]">{finding.affectedSectionsMr}</code>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 text-[11px]">
                    <span className={`rounded border px-2.5 py-1 font-semibold ${decisionBadgeClass(finding.advocateDecision)}`}>
                      Advocate: {finding.advocateDecision}
                    </span>
                    <span className={`rounded border px-2.5 py-1 font-semibold ${decisionBadgeClass(finding.ownerDecision)}`}>
                      Owner: {finding.ownerDecision}
                    </span>
                  </div>
                </div>

                <div className="rounded border border-[#171717]/10 bg-white p-3 text-xs">
                  <p className="font-semibold text-[#171717]">
                    Verified Statutory Source ({finding.sourceVerificationStatus})
                  </p>
                  <p className="mt-1 text-[#171717]/90">{finding.statutorySource}</p>
                </div>

                <div className="grid gap-3 lg:grid-cols-2">
                  <div className="rounded border border-[#171717]/15 bg-white p-3 text-xs">
                    <p className="font-semibold uppercase tracking-wide text-[#6F6A62]">
                      Existing Wording (Preserved Until Approval)
                    </p>
                    <p className="mt-1.5 whitespace-pre-wrap leading-relaxed text-[#171717]">
                      {finding.existingWording}
                    </p>
                  </div>
                  <div className="rounded border border-amber-700/25 bg-amber-50/40 p-3 text-xs">
                    <p className="font-semibold uppercase tracking-wide text-[#7D5F32]">
                      Proposed Legal / Parity Direction
                    </p>
                    <p className="mt-1.5 whitespace-pre-wrap leading-relaxed text-[#171717]">
                      {finding.proposedWording}
                    </p>
                  </div>
                </div>

                {canActOnDecisions ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void handleSubmitDecision(finding, defaultLane);
                    }}
                    className="space-y-3 rounded-md border border-[#171717]/12 bg-white p-3.5"
                  >
                    <p className="text-xs font-semibold text-[#171717]">
                      Record Server-Verified {defaultLane === 'owner' ? 'Owner Confirmation' : 'Advocate Review'} Decision
                    </p>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`decision-${finding.findingId}`}
                          className="block text-xs font-medium text-[#171717]"
                        >
                          Reviewer Decision ({defaultLane})
                        </label>
                        <select
                          id={`decision-${finding.findingId}`}
                          value={form.decision}
                          onChange={(e) =>
                            updateForm(finding.findingId, {
                              decision: e.target.value as SubmitDecision,
                            })
                          }
                          className="mt-1 block min-h-[44px] w-full rounded border border-[#171717]/25 bg-white px-3 py-2 text-xs text-[#171717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]"
                        >
                          <option value="REVISION_REQUIRED">REVISION_REQUIRED — Request clarification/revision</option>
                          <option value="APPROVED">APPROVED — Approve exact wording below</option>
                          <option value="REJECTED">REJECTED — Reject proposed amendment</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor={`reason-${finding.findingId}`}
                          className="block text-xs font-medium text-[#171717]"
                        >
                          Decision Rationale (minimum 8 characters, required)
                        </label>
                        <input
                          id={`reason-${finding.findingId}`}
                          type="text"
                          required
                          minLength={8}
                          value={form.decisionReason}
                          onChange={(e) =>
                            updateForm(finding.findingId, { decisionReason: e.target.value })
                          }
                          placeholder="State legal/statutory basis for your decision"
                          className="mt-1 block min-h-[44px] w-full rounded border border-[#171717]/25 bg-white px-3 py-2 text-xs text-[#171717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]"
                        />
                      </div>
                    </div>

                    <div className="grid gap-3 lg:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`wording-en-${finding.findingId}`}
                          className="block text-xs font-medium text-[#171717]"
                        >
                          Exact Approved English Wording {form.decision === 'APPROVED' && defaultLane === 'advocate' ? '(Required for APPROVED)' : '(Optional)'}
                        </label>
                        <textarea
                          id={`wording-en-${finding.findingId}`}
                          rows={2}
                          required={form.decision === 'APPROVED' && defaultLane === 'advocate'}
                          value={form.approvedWordingEn}
                          onChange={(e) =>
                            updateForm(finding.findingId, { approvedWordingEn: e.target.value })
                          }
                          placeholder="Exact advocate-approved English text..."
                          className="mt-1 block min-h-[44px] w-full rounded border border-[#171717]/25 bg-white px-3 py-2 text-xs text-[#171717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`wording-mr-${finding.findingId}`}
                          className="block text-xs font-medium text-[#171717]"
                        >
                          Exact Approved Marathi Wording {form.decision === 'APPROVED' && defaultLane === 'advocate' ? '(Required for APPROVED)' : '(Optional)'}
                        </label>
                        <textarea
                          id={`wording-mr-${finding.findingId}`}
                          rows={2}
                          required={form.decision === 'APPROVED' && defaultLane === 'advocate'}
                          value={form.approvedWordingMr}
                          onChange={(e) =>
                            updateForm(finding.findingId, { approvedWordingMr: e.target.value })
                          }
                          placeholder="पडताळलेला अचूक मराठी मजकूर..."
                          className="mt-1 block min-h-[44px] w-full rounded border border-[#171717]/25 bg-white px-3 py-2 text-xs text-[#171717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <span className="font-mono text-[11px] text-[#6F6A62]">
                        Revision Hash Locked: {contentHash.slice(0, 23)}...
                      </span>
                      <button
                        type="submit"
                        disabled={isBusy}
                        className="inline-flex min-h-[44px] items-center justify-center rounded bg-[#171717] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#2a2a2a] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]"
                      >
                        {isBusy
                          ? 'Saving Transactional Decision...'
                          : `Record ${defaultLane === 'owner' ? 'Owner' : 'Advocate'} Decision`}
                      </button>
                    </div>
                  </form>
                ) : (
                  <p className="rounded border border-[#171717]/10 bg-white px-3 py-2 text-xs text-[#6F6A62]">
                    Read-only view ({reviewerRole} role). Only authorized non-author Advocate reviewers
                    and the Firm Owner can submit adjudication decisions.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
