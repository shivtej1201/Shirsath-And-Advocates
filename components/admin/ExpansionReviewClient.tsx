'use client';

import React, { useMemo, useState } from 'react';
import type { ExpansionApprovalRecord, ExpansionReleaseStatus } from '@/lib/seo/expansion-governance';
import type {
  ResearchClusterDecision,
  SearchIntentClusterEvaluation,
} from '@/lib/seo/research-import';

export interface EnrichedExpansionCluster
  extends Omit<SearchIntentClusterEvaluation, 'releaseStatus'> {
  releaseStatus: ExpansionReleaseStatus;
  approvalState: ExpansionApprovalRecord;
}

type FilterTab = 'ALL' | 'CREATE' | 'EXPAND' | 'MERGE' | 'HOLD FOR LEGAL REVIEW' | 'REJECT';

const FILTER_TABS: Array<{ key: FilterTab; label: string }> = [
  { key: 'ALL', label: 'All Clusters' },
  { key: 'CREATE', label: 'CREATE' },
  { key: 'EXPAND', label: 'EXPAND' },
  { key: 'MERGE', label: 'MERGE' },
  { key: 'HOLD FOR LEGAL REVIEW', label: 'HOLD' },
  { key: 'REJECT', label: 'REJECT' },
];

export function ExpansionReviewClient({
  initialClusters,
  persisted,
  persistenceMode,
  workbookChecksum,
  canApprove,
  canGenerate,
}: {
  initialClusters: EnrichedExpansionCluster[];
  persisted: boolean;
  persistenceMode: string;
  workbookChecksum: string;
  canApprove: boolean;
  canGenerate: boolean;
}) {
  const [clusters, setClusters] = useState<EnrichedExpansionCluster[]>(initialClusters);
  const [activeFilter, setActiveFilter] = useState<FilterTab>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [reviewNotesMap, setReviewNotesMap] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [syncState, setSyncState] = useState<{ persisted: boolean; mode: string }>({
    persisted,
    mode: persistenceMode,
  });

  const filterCounts = useMemo(() => {
    const counts: Record<FilterTab, number> = {
      ALL: clusters.length,
      CREATE: 0,
      EXPAND: 0,
      MERGE: 0,
      'HOLD FOR LEGAL REVIEW': 0,
      REJECT: 0,
    };
    for (const c of clusters) {
      counts[c.decision] += 1;
    }
    return counts;
  }, [clusters]);

  const visibleClusters = useMemo(() => {
    if (activeFilter === 'ALL') return clusters;
    return clusters.filter((c) => c.decision === activeFilter);
  }, [clusters, activeFilter]);

  function togglePrecondition(
    clusterId: string,
    field: keyof ExpansionApprovalRecord['preconditions']
  ) {
    setClusters((prev) =>
      prev.map((c) => {
        if (c.clusterId !== clusterId) return c;
        return {
          ...c,
          approvalState: {
            ...c.approvalState,
            preconditions: {
              ...c.approvalState.preconditions,
              [field]: !c.approvalState.preconditions[field],
            },
          },
        };
      })
    );
  }

  async function handleSyncWorkbook() {
    setBusyKey('__sync__');
    setFeedback(null);
    try {
      const res = await fetch('/api/seo/expansion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'sync_workbook_import' }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        batchKey?: string;
      };
      if (!res.ok || !json.ok) {
        setFeedback(json.message ?? 'Workbook PostgreSQL sync refused.');
      } else {
        setSyncState({ persisted: true, mode: 'postgresql_synced' });
        setFeedback(`Idempotently synced batch ${json.batchKey ?? ''} to PostgreSQL.`);
      }
    } catch {
      setFeedback('Network error syncing workbook batch.');
    } finally {
      setBusyKey(null);
    }
  }

  async function handleTransition(
    cluster: EnrichedExpansionCluster,
    targetDecision: ResearchClusterDecision,
    targetReleaseStatus: ExpansionReleaseStatus
  ) {
    const notes = (reviewNotesMap[cluster.clusterId] ?? cluster.approvalState.reviewNotes ?? '').trim();
    if (notes.length < 8) {
      setFeedback('Enter at least 8 characters of audit rationale before submitting a review decision.');
      return;
    }

    setBusyKey(cluster.clusterId);
    setFeedback(null);
    try {
      const res = await fetch('/api/seo/expansion', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clusterId: cluster.clusterId,
          targetDecision,
          targetReleaseStatus,
          preconditions: cluster.approvalState.preconditions,
          reviewNotes: notes,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        approvalRecord?: ExpansionApprovalRecord;
      };
      if (!res.ok || !json.ok || !json.approvalRecord) {
        setFeedback(json.message ?? 'Transition rejected by governance policy.');
      } else {
        setClusters((prev) =>
          prev.map((item) =>
            item.clusterId === cluster.clusterId
              ? {
                  ...item,
                  decision: json.approvalRecord!.decision,
                  releaseStatus: json.approvalRecord!.releaseStatus,
                  approvalState: json.approvalRecord!,
                }
              : item
          )
        );
        setFeedback(`Recorded audit decision for ${cluster.clusterId} (${json.approvalRecord.releaseStatus}).`);
      }
    } catch {
      setFeedback('Network error persisting approval decision.');
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <section className="rounded-lg border border-[#171717]/12 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-medium text-[#171717]">
            Controlled Page Expansion &amp; Human Approval Queue ({visibleClusters.length} of{' '}
            {clusters.length})
          </h2>
          <p className="mt-1 text-xs text-[#6F6A62]">
            Persistence mode: <span className="font-mono">{syncState.mode}</span> | Source SHA-256:{' '}
            <span className="font-mono">{workbookChecksum.slice(0, 12)}</span> | Live public pages
            remain locked at 742 regardless of queue status.
          </p>
        </div>

        {canGenerate ? (
          <button
            type="button"
            disabled={busyKey === '__sync__'}
            onClick={handleSyncWorkbook}
            className="rounded border border-[#7D5F32] bg-[#7D5F32] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#664C26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D5F32] disabled:opacity-50"
          >
            {busyKey === '__sync__' ? 'Syncing...' : 'Sync Workbook to PostgreSQL'}
          </button>
        ) : null}
      </div>

      {feedback ? (
        <div
          role="status"
          className="mt-3 rounded border border-[#7D5F32]/30 bg-[#F2EADF]/70 px-3 py-2 text-xs text-[#171717]"
        >
          {feedback}
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Decision filters">
        {FILTER_TABS.map((tab) => {
          const active = activeFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveFilter(tab.key)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D5F32] ${
                active
                  ? 'border-[#171717] bg-[#171717] text-white'
                  : 'border-[#171717]/20 bg-[#FAF7F2] text-[#171717] hover:bg-[#F2EADF]'
              }`}
            >
              {tab.label} ({filterCounts[tab.key]})
            </button>
          );
        })}
      </div>

      <div className="mt-4 space-y-4">
        {visibleClusters.map((c) => {
          const isOpen = expandedId === c.clusterId;
          const pre = c.approvalState.preconditions;
          const preList: Array<[keyof ExpansionApprovalRecord['preconditions'], string]> = [
            ['contentPrepared', '1. EN/MR Content Prepared'],
            ['legalSourcesVerified', '2. Legal Sources Verified'],
            ['advocateScopeConfirmed', '3. Advocate Scope Confirmed'],
            ['bilingualReviewPassed', '4. EN/MR Bilingual Reviewed'],
            ['cannibalizationCheckPassed', '5. Cannibalization Checked'],
            ['complianceApproved', '6. BCI Rule 36 Compliance'],
          ];

          return (
            <article
              key={c.clusterId}
              className="rounded-lg border border-[#171717]/12 bg-[#FAF7F2]/40 p-4 text-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[#171717] px-2 py-0.5 font-mono text-[10px] text-white">
                      #{c.priorityOrder}
                    </span>
                    {c.isStage7InitialPriority ? (
                      <span className="rounded bg-[#F2EADF] px-2 py-0.5 text-[10px] font-semibold text-[#7D5F32]">
                        Stage 7 Priority
                      </span>
                    ) : null}
                    <span className="rounded border border-[#171717]/20 bg-white px-2 py-0.5 text-[10px] font-semibold text-[#171717]">
                      {c.decision}
                    </span>
                    <span className="font-mono text-[10px] text-[#6F6A62]">
                      {c.releaseStatus}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-serif text-base font-medium text-[#171717]">
                    {c.clusterName}
                  </h3>
                  <p className="font-mono text-[11px] text-[#6F6A62]">{c.clusterId}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : c.clusterId)}
                  className="rounded border border-[#171717]/25 bg-white px-2.5 py-1 text-[11px] font-medium text-[#171717] hover:bg-[#F2EADF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D5F32]"
                >
                  {isOpen ? 'Hide Review & Audit' : 'Inspect & Review'}
                </button>
              </div>

              <dl className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                <div>
                  <dt className="font-semibold text-[#171717]">
                    Keywords ({c.keywordCount}) &amp; Intent
                  </dt>
                  <dd className="mt-0.5 text-[#6F6A62]">
                    {c.sampleQueries.join(' | ')}
                    <div className="mt-0.5 text-[11px] text-[#171717]">{c.distinctSearchIntent}</div>
                  </dd>
                </div>

                <div>
                  <dt className="font-semibold text-[#171717]">Target / Proposed URLs</dt>
                  <dd className="mt-0.5 font-mono text-[11px] text-[#171717]">
                    {c.proposedDraftPathEn ? (
                      <div>
                        Draft EN: {c.proposedDraftPathEn}
                        <br />
                        Draft MR: {c.proposedDraftPathMr}
                      </div>
                    ) : c.targetCanonicalUrls.length > 0 ? (
                      c.targetCanonicalUrls.join(', ')
                    ) : (
                      'NONE (REJECTED)'
                    )}
                  </dd>
                </div>

                <div>
                  <dt className="font-semibold text-[#171717]">
                    Evidence, Bilingual &amp; Legal Status
                  </dt>
                  <dd className="mt-0.5 text-[#6F6A62]">
                    <div>Overlap vs 742: {c.semanticOverlapPct}% | Score: {c.opportunityScore}/100</div>
                    <div>EN/MR: {c.bilingualReviewStatus}</div>
                    <div>Compliance: {c.complianceApprovalStatus}</div>
                  </dd>
                </div>

                <div>
                  <dt className="font-semibold text-[#171717]">Geographic &amp; Court Jurisdiction</dt>
                  <dd className="mt-0.5 text-[#6F6A62]">
                    <div>{c.geographicJustification}</div>
                    <div className="text-[11px]">{c.accurateJurisdiction}</div>
                  </dd>
                </div>

                <div>
                  <dt className="font-semibold text-[#171717]">Verified Legal Sources</dt>
                  <dd className="mt-0.5 text-[#6F6A62]">
                    {c.verifiedLegalSources.length > 0
                      ? c.verifiedLegalSources.join(', ')
                      : 'None verified (blocked / pending partner scope confirmation)'}
                  </dd>
                </div>

                <div>
                  <dt className="font-semibold text-[#171717]">Decision Rationale &amp; Audit</dt>
                  <dd className="mt-0.5 text-[#6F6A62]">
                    <div>{c.rationale}</div>
                    {c.approvalState.reviewedByEmail ? (
                      <div className="mt-1 font-mono text-[10px] text-[#171717]">
                        Last reviewed by {c.approvalState.reviewedByEmail} at{' '}
                        {c.approvalState.reviewedAt}
                      </div>
                    ) : null}
                  </dd>
                </div>
              </dl>

              {isOpen ? (
                <div className="mt-4 border-t border-[#171717]/10 pt-3">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {preList.map(([field, label]) => (
                      <label
                        key={field}
                        className="flex items-center gap-2 rounded border border-[#171717]/10 bg-white px-2.5 py-1.5"
                      >
                        <input
                          type="checkbox"
                          checked={pre[field]}
                          disabled={!canApprove}
                          onChange={() => togglePrecondition(c.clusterId, field)}
                        />
                        <span className="text-[#171717]">{label}</span>
                      </label>
                    ))}
                  </div>

                  {canApprove ? (
                    <div className="mt-3 space-y-2">
                      <label className="block text-[11px] font-medium text-[#171717]">
                        Reviewer Rationale (min 8 chars, recorded in immutable seo_audit_logs)
                        <textarea
                          rows={2}
                          value={
                            reviewNotesMap[c.clusterId] ?? c.approvalState.reviewNotes ?? ''
                          }
                          onChange={(e) =>
                            setReviewNotesMap((prev) => ({
                              ...prev,
                              [c.clusterId]: e.target.value,
                            }))
                          }
                          placeholder="Document legal verification, EN/MR review, or rejection reason..."
                          className="mt-1 w-full rounded border border-[#171717]/20 bg-white p-2 text-xs text-[#171717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D5F32]"
                        />
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {c.decision === 'CREATE' ? (
                          <button
                            type="button"
                            disabled={busyKey === c.clusterId}
                            onClick={() =>
                              handleTransition(c, 'CREATE', 'APPROVED_FOR_AUTHORING')
                            }
                            className="rounded border border-[#7D5F32] bg-[#7D5F32] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#664C26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D5F32] disabled:opacity-50"
                          >
                            Approve for Authoring (Requires All 6 Preconditions)
                          </button>
                        ) : null}
                        <button
                          type="button"
                          disabled={busyKey === c.clusterId}
                          onClick={() =>
                            handleTransition(c, 'HOLD FOR LEGAL REVIEW', 'HOLD_FOR_LEGAL_REVIEW')
                          }
                          className="rounded border border-[#171717]/25 bg-white px-3 py-1.5 text-xs font-medium text-[#171717] hover:bg-[#F2EADF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D5F32] disabled:opacity-50"
                        >
                          Hold for Legal Review
                        </button>
                        <button
                          type="button"
                          disabled={busyKey === c.clusterId}
                          onClick={() =>
                            handleTransition(c, 'REJECT', 'REJECTED_DO_NOT_CREATE')
                          }
                          className="rounded border border-red-800/30 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-900 hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2 text-[11px] text-[#6F6A62]">
                      Read-only role (`analyst`): only `reviewer`, `admin`, or `owner` roles may
                      submit Stage 6 approval transitions.
                    </p>
                  )}

                  {c.approvalState.approvalHistory.length > 0 ? (
                    <div className="mt-3 rounded border border-[#171717]/10 bg-white p-2.5">
                      <div className="font-semibold text-[#171717]">Audit History</div>
                      <ul className="mt-1 space-y-1 text-[11px] text-[#6F6A62]">
                        {c.approvalState.approvalHistory.map((h, idx) => (
                          <li key={`${h.requestId}-${idx}`}>
                            {h.decidedAt} — {h.actorEmail} ({h.actorRole}):{' '}
                            {h.previousReleaseStatus} -&gt; {h.newReleaseStatus} ({h.reviewNotes})
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}
