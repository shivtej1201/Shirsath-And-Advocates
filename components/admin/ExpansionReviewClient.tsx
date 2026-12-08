'use client';

import React, { useMemo, useState } from 'react';
import { Button } from '@/components/common/Button';
import { NoticeCallout, StatusBadge, SurfaceCard } from '@/components/common/SurfaceCard';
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
    <SurfaceCard as="section">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-medium text-charcoal">
            Controlled Page Expansion &amp; Human Approval Queue ({visibleClusters.length} of{' '}
            {clusters.length})
          </h2>
          <p className="mt-1 text-xs text-muted">
            Persistence mode: <span className="font-mono">{syncState.mode}</span> | Source SHA-256:{' '}
            <span className="font-mono">{workbookChecksum.slice(0, 12)}</span> | Live public pages
            remain locked at 742 regardless of queue status.
          </p>
        </div>

        {canGenerate ? (
          <Button
            type="button"
            variant="primary"
            size="sm"
            isLoading={busyKey === '__sync__'}
            loadingLabel="Syncing..."
            onClick={handleSyncWorkbook}
          >
            Sync Workbook to PostgreSQL
          </Button>
        ) : null}
      </div>

      {feedback ? (
        <NoticeCallout as="div" role="status" tone="gold" className="mt-3 p-3 text-xs">
          {feedback}
        </NoticeCallout>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Decision filters">
        {FILTER_TABS.map((tab) => {
          const active = activeFilter === tab.key;
          return (
            <Button
              key={tab.key}
              type="button"
              variant={active ? 'primary' : 'secondary'}
              size="sm"
              aria-pressed={active}
              onClick={() => setActiveFilter(tab.key)}
            >
              {tab.label} ({filterCounts[tab.key]})
            </Button>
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
              className="border border-charcoal/14 bg-ivory-soft p-4 text-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge tone="charcoal" className="font-mono text-[10px]">
                      #{c.priorityOrder}
                    </StatusBadge>
                    {c.isStage7InitialPriority ? (
                      <StatusBadge tone="gold" className="text-[10px] font-semibold">
                        Stage 7 Priority
                      </StatusBadge>
                    ) : null}
                    <StatusBadge tone="neutral" className="bg-white text-[10px] font-semibold">
                      {c.decision}
                    </StatusBadge>
                    <span className="font-mono text-[10px] text-muted">
                      {c.releaseStatus}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-serif text-base font-medium text-charcoal">
                    {c.clusterName}
                  </h3>
                  <p className="font-mono text-[11px] text-muted">{c.clusterId}</p>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-expanded={isOpen}
                  onClick={() => setExpandedId(isOpen ? null : c.clusterId)}
                >
                  {isOpen ? 'Hide Review & Audit' : 'Inspect & Review'}
                </Button>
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
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            disabled={busyKey === c.clusterId}
                            onClick={() =>
                              handleTransition(c, 'CREATE', 'APPROVED_FOR_AUTHORING')
                            }
                          >
                            Approve for Authoring (Requires All 6 Preconditions)
                          </Button>
                        ) : null}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={busyKey === c.clusterId}
                          onClick={() =>
                            handleTransition(c, 'HOLD FOR LEGAL REVIEW', 'HOLD_FOR_LEGAL_REVIEW')
                          }
                        >
                          Hold for Legal Review
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          disabled={busyKey === c.clusterId}
                          onClick={() =>
                            handleTransition(c, 'REJECT', 'REJECTED_DO_NOT_CREATE')
                          }
                        >
                          Reject
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2 text-[11px] text-muted">
                      Read-only role (`analyst`): only `reviewer`, `admin`, or `owner` roles may
                      submit Stage 6 approval transitions.
                    </p>
                  )}

                  {c.approvalState.approvalHistory.length > 0 ? (
                    <div className="mt-3 border border-charcoal/12 bg-white p-2.5">
                      <div className="font-semibold text-charcoal">Audit History</div>
                      <ul className="mt-1 space-y-1 text-[11px] text-muted">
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
    </SurfaceCard>
  );
}
