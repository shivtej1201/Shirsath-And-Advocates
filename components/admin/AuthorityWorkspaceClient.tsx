'use client';

import React, { useState } from 'react';
import { Button } from '@/components/common/Button';
import { StatusBadge, SurfaceCard } from '@/components/common/SurfaceCard';
import type {
  ExternalReviewActionRecord,
  ExternalReviewActionState,
} from '@/lib/seo-intelligence/authority/types';

export function AuthorityWorkspaceClient({
  initialActions,
  canApprove,
  persisted,
}: {
  initialActions: ExternalReviewActionRecord[];
  canApprove: boolean;
  persisted: boolean;
}) {
  const [actions, setActions] = useState<ExternalReviewActionRecord[]>(initialActions);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  async function transitionAction(actionCode: string, targetState: ExternalReviewActionState) {
    setStatusMsg(null);
    const res = await fetch('/api/seo/authority/actions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actionCode, targetState }),
    });
    const json = (await res.json()) as {
      ok: boolean;
      message?: string;
      action?: ExternalReviewActionRecord;
    };
    if (!res.ok || !json.ok) {
      setStatusMsg(json.message ?? 'External review transition rejected.');
    } else if (json.action) {
      setActions((prev) => prev.map((a) => (a.actionCode === actionCode ? json.action! : a)));
      setStatusMsg(`Updated ${actionCode} -> ${json.action.workflowState}.`);
    }
  }

  return (
    <SurfaceCard as="section">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-serif text-2xl font-medium text-charcoal">
            10-State Human-Gated External Review &amp; NAP Correction Queue
          </h2>
          <p className="mt-1 text-xs text-muted">
            Strict ethical policy: zero automated directory editing, zero paid link buying, and
            zero solicited/fake reviews. Every external correction tracks before/after values,
            evidence, compliance gate status, reviewer, and full action history.
          </p>
        </div>
        {!persisted ? (
          <StatusBadge tone="warning">Preview Only · DB NOT_CONFIGURED</StatusBadge>
        ) : null}
      </div>

      {statusMsg ? (
        <p className="mt-3 border border-gold/40 bg-ivory px-3 py-2 text-xs text-charcoal">{statusMsg}</p>
      ) : null}

      <div className="mt-4 space-y-3">
        {actions.map((action) => (
          <article
            key={action.actionCode}
            className="border border-charcoal/14 bg-ivory-soft p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="font-mono font-semibold text-charcoal">
                    {action.actionCode}
                  </span>
                  <StatusBadge tone="gold">{action.workflowState}</StatusBadge>
                  <StatusBadge tone={action.complianceStatus === 'blocked' ? 'danger' : 'success'}>
                    Compliance: {action.complianceStatus}
                  </StatusBadge>
                  <span className="font-mono text-muted">{action.actionType}</span>
                </div>
                <p className="mt-1 font-mono text-xs text-muted">{action.platformOrUrl}</p>
                <p className="mt-2 text-xs text-charcoal">{action.proposedInstruction}</p>
                <div className="mt-2 grid gap-2 text-[11px] sm:grid-cols-2">
                  <div className="border border-charcoal/12 bg-white p-2">
                    <span className="font-semibold text-muted">Before: </span>
                    {action.beforeValue}
                  </div>
                  <div className="border border-gold/40 bg-white p-2">
                    <span className="font-semibold text-gold-accessible">After: </span>
                    {action.afterValue}
                  </div>
                </div>
                <p className="mt-1.5 text-[11px] text-muted">
                  {action.complianceNotes} · History entries: {action.actionHistory.length}
                </p>
              </div>

              {canApprove && persisted ? (
                <div className="flex flex-wrap gap-2 text-xs">
                  {action.workflowState === 'awaiting_approval' ? (
                    <>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        disabled={action.complianceStatus === 'blocked'}
                        onClick={() => transitionAction(action.actionCode, 'approved')}
                      >
                        Approve
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => transitionAction(action.actionCode, 'rejected')}
                      >
                        Reject
                      </Button>
                    </>
                  ) : null}
                </div>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </SurfaceCard>
  );
}
