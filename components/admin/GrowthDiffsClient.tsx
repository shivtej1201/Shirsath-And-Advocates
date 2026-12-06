'use client';

import React, { useState } from 'react';
import type {
  GrowthDiffState,
  GrowthRecommendationDiffRecord,
} from '@/lib/seo-intelligence/growth/types';

export function GrowthDiffsClient({
  initialDiffs,
  canApprove,
  persisted,
}: {
  initialDiffs: GrowthRecommendationDiffRecord[];
  canApprove: boolean;
  persisted: boolean;
}) {
  const [diffs, setDiffs] = useState<GrowthRecommendationDiffRecord[]>(initialDiffs);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [busyCode, setBusyCode] = useState<string | null>(null);

  async function transitionDiff(
    diff: GrowthRecommendationDiffRecord,
    targetState: GrowthDiffState
  ) {
    setBusyCode(diff.diffCode);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/seo/growth/diffs', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          diffCode: diff.diffCode,
          targetState,
          expectedVersion: diff.version,
          expectedCurrentState: diff.workflowState,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        diff?: GrowthRecommendationDiffRecord;
      };
      if (!res.ok || !json.ok) {
        setStatusMsg(json.message ?? 'Diff state transition blocked.');
      } else if (json.diff) {
        setDiffs((prev) => prev.map((d) => (d.diffCode === diff.diffCode ? json.diff! : d)));
        setStatusMsg(
          `Diff ${diff.diffCode} moved to '${json.diff.workflowState}' (v${json.diff.version}).`
        );
      }
    } finally {
      setBusyCode(null);
    }
  }

  return (
    <section aria-label="Phase 4 Before and After Optimization Diffs" className="space-y-4">
      <div className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl font-medium text-[#171717]">
              Phase 4 · 11-State Before/After Optimization Diffs &amp; Version Ledger
            </h2>
            <p className="mt-1 text-xs text-[#6F6A62]">
              Scored using `25/20/15/15/10/10/5` priority model separately from the mandatory Bar
              Council compliance gate. Optimistic version checks prevent concurrent overwrite races.
            </p>
          </div>
          {!persisted ? (
            <span className="rounded bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900">
              Preview Only · DB NOT_CONFIGURED
            </span>
          ) : null}
        </div>
        {statusMsg ? (
          <p className="mt-3 rounded bg-[#F2EADF] px-3 py-2 text-xs text-[#171717]">
            {statusMsg}
          </p>
        ) : null}
      </div>

      <div className="space-y-3">
        {diffs.map((diff) => (
          <article
            key={diff.diffCode}
            className="rounded-lg border border-[#171717]/12 bg-white p-4 shadow-xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="font-mono font-semibold text-[#171717]">{diff.diffCode}</span>
                  <span className="rounded bg-[#F2EADF] px-2 py-0.5 font-medium text-[#7D5F32]">
                    State: {diff.workflowState} (v{diff.version})
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 font-semibold ${
                      diff.complianceStatus === 'blocked'
                        ? 'bg-red-100 text-red-900'
                        : 'bg-emerald-50 text-emerald-900'
                    }`}
                  >
                    Compliance: {diff.complianceStatus}
                  </span>
                  <span className="rounded bg-[#FAF9F6] px-2 py-0.5 font-mono text-[#6F6A62]">
                    Field: {diff.targetField}
                  </span>
                  <span className="rounded bg-[#F2EADF] px-2 py-0.5 font-semibold text-[#171717]">
                    Priority Score: {diff.opportunityScore}/100
                  </span>
                </div>
                <p className="font-mono text-xs text-[#6F6A62]">
                  {diff.canonicalPath}
                  {diff.pairedLocalePath ? ` · Paired: ${diff.pairedLocalePath}` : ''}
                </p>
              </div>

              {canApprove && persisted ? (
                <div className="flex flex-wrap gap-2 text-xs">
                  {diff.workflowState === 'awaiting_approval' ? (
                    <>
                      <button
                        type="button"
                        disabled={busyCode === diff.diffCode || diff.complianceStatus === 'blocked'}
                        onClick={() => transitionDiff(diff, 'approved')}
                        className="rounded bg-[#171717] px-3 py-1.5 text-[#FAF9F6] disabled:opacity-40"
                      >
                        Approve Diff
                      </button>
                      <button
                        type="button"
                        disabled={busyCode === diff.diffCode}
                        onClick={() => transitionDiff(diff, 'rejected')}
                        className="rounded border border-[#171717]/20 px-3 py-1.5"
                      >
                        Reject
                      </button>
                    </>
                  ) : null}
                  {(diff.workflowState === 'approved' || diff.workflowState === 'scheduled') ? (
                    <button
                      type="button"
                      disabled={busyCode === diff.diffCode}
                      onClick={() => transitionDiff(diff, 'published')}
                      className="rounded bg-[#2E6F4E] px-3 py-1.5 text-white"
                    >
                      Publish Controlled Diff
                    </button>
                  ) : null}
                  {(diff.workflowState === 'published' || diff.workflowState === 'verified') ? (
                    <button
                      type="button"
                      disabled={busyCode === diff.diffCode}
                      onClick={() => transitionDiff(diff, 'rolled_back')}
                      className="rounded border border-red-700/35 px-3 py-1.5 text-red-900"
                    >
                      Rollback
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div className="mt-3 grid gap-3 text-xs md:grid-cols-2">
              <div className="rounded border border-[#171717]/10 bg-[#FAF9F6] p-3">
                <p className="font-semibold text-[#6F6A62]">Current Content (Before)</p>
                <p className="mt-1 text-[#171717]">{diff.beforeContent}</p>
              </div>
              <div className="rounded border border-[#B08D57]/35 bg-[#FAF9F6] p-3">
                <p className="font-semibold text-[#7D5F32]">Proposed Optimization (After)</p>
                <p className="mt-1 text-[#171717]">{diff.afterContent}</p>
              </div>
            </div>

            <p className="mt-2 text-[11px] text-[#6F6A62]">{diff.complianceNotes}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
