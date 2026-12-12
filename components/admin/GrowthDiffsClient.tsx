'use client';

import React, { useState } from 'react';
import { Button } from '@/components/common/Button';
import { StatusBadge, SurfaceCard } from '@/components/common/SurfaceCard';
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
      <SurfaceCard>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl font-medium text-charcoal">
              Phase 4 · 11-State Before/After Optimization Diffs &amp; Version Ledger
            </h2>
            <p className="mt-1 text-xs text-muted">
              Scored using the 25/20/15/15/10/10/5 priority model separately from the mandatory Bar
              Council compliance gate. Optimistic version checks prevent concurrent overwrite races.
            </p>
          </div>
          {!persisted ? (
            <StatusBadge tone="warning">Preview Only · DB NOT_CONFIGURED</StatusBadge>
          ) : null}
        </div>
        {statusMsg ? (
          <p className="mt-3 border border-gold/40 bg-ivory px-3 py-2 text-xs text-charcoal">
            {statusMsg}
          </p>
        ) : null}
      </SurfaceCard>

      <div className="space-y-3">
        {diffs.map((diff) => (
          <SurfaceCard as="article" key={diff.diffCode} padding="compact">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="font-mono font-semibold text-charcoal">{diff.diffCode}</span>
                  <StatusBadge tone="gold">
                    State: {diff.workflowState} (v{diff.version})
                  </StatusBadge>
                  <StatusBadge tone={diff.complianceStatus === 'blocked' ? 'danger' : 'success'}>
                    Compliance: {diff.complianceStatus}
                  </StatusBadge>
                  <StatusBadge tone="neutral" className="font-mono text-[11px]">
                    Field: {diff.targetField}
                  </StatusBadge>
                  <StatusBadge tone="gold" className="font-semibold text-charcoal">
                    Priority Score: {diff.opportunityScore}/100
                  </StatusBadge>
                </div>
                <p className="font-mono text-xs text-muted">
                  {diff.canonicalPath}
                  {diff.pairedLocalePath ? ` · Paired: ${diff.pairedLocalePath}` : ''}
                </p>
              </div>

              {canApprove && persisted ? (
                <div className="flex flex-wrap gap-2 text-xs">
                  {diff.workflowState === 'awaiting_approval' ? (
                    <>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        disabled={busyCode === diff.diffCode || diff.complianceStatus === 'blocked'}
                        onClick={() => transitionDiff(diff, 'approved')}
                      >
                        Approve Diff
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={busyCode === diff.diffCode}
                        onClick={() => transitionDiff(diff, 'rejected')}
                      >
                        Reject
                      </Button>
                    </>
                  ) : null}
                  {(diff.workflowState === 'approved' || diff.workflowState === 'scheduled') ? (
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={busyCode === diff.diffCode}
                      onClick={() => transitionDiff(diff, 'published')}
                    >
                      Publish Controlled Diff
                    </Button>
                  ) : null}
                  {(diff.workflowState === 'published' || diff.workflowState === 'verified') ? (
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      disabled={busyCode === diff.diffCode}
                      onClick={() => transitionDiff(diff, 'rolled_back')}
                    >
                      Rollback
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div className="mt-3 grid gap-3 text-xs md:grid-cols-2">
              <div className="border border-charcoal/12 bg-ivory-soft p-3">
                <p className="font-semibold text-muted">Current Content (Before)</p>
                <p className="mt-1 text-charcoal">{diff.beforeContent}</p>
              </div>
              <div className="border border-gold/45 bg-ivory-soft p-3">
                <p className="font-semibold text-gold-accessible">Proposed Optimization (After)</p>
                <p className="mt-1 text-charcoal">{diff.afterContent}</p>
              </div>
            </div>

            <p className="mt-2 text-[11px] text-muted">{diff.complianceNotes}</p>
          </SurfaceCard>
        ))}
      </div>
    </section>
  );
}
