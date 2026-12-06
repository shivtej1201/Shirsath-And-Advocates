'use client';

import React, { useState } from 'react';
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
    <section className="rounded-lg border border-[#171717]/12 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-serif text-2xl font-medium text-[#171717]">
            10-State Human-Gated External Review &amp; NAP Correction Queue
          </h2>
          <p className="mt-1 text-xs text-[#6F6A62]">
            Strict ethical policy: zero automated directory editing, zero paid link buying, and
            zero solicited/fake reviews. Every external correction tracks before/after values,
            evidence, compliance gate status, reviewer, and full action history.
          </p>
        </div>
        {!persisted ? (
          <span className="rounded bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900">
            Preview Only · DB NOT_CONFIGURED
          </span>
        ) : null}
      </div>

      {statusMsg ? (
        <p className="mt-3 rounded bg-[#F2EADF] px-3 py-2 text-xs text-[#171717]">{statusMsg}</p>
      ) : null}

      <div className="mt-4 space-y-3">
        {actions.map((action) => (
          <article
            key={action.actionCode}
            className="rounded border border-[#171717]/10 bg-[#FAF9F6] p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="font-mono font-semibold text-[#171717]">
                    {action.actionCode}
                  </span>
                  <span className="rounded bg-[#F2EADF] px-2 py-0.5 font-medium text-[#7D5F32]">
                    {action.workflowState}
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 font-semibold ${
                      action.complianceStatus === 'blocked'
                        ? 'bg-red-100 text-red-900'
                        : 'bg-emerald-50 text-emerald-900'
                    }`}
                  >
                    Compliance: {action.complianceStatus}
                  </span>
                  <span className="font-mono text-[#6F6A62]">{action.actionType}</span>
                </div>
                <p className="mt-1 font-mono text-xs text-[#6F6A62]">{action.platformOrUrl}</p>
                <p className="mt-2 text-xs text-[#171717]">{action.proposedInstruction}</p>
                <div className="mt-2 grid gap-2 text-[11px] sm:grid-cols-2">
                  <div className="rounded border border-[#171717]/10 bg-white p-2">
                    <span className="font-semibold text-[#6F6A62]">Before: </span>
                    {action.beforeValue}
                  </div>
                  <div className="rounded border border-[#B08D57]/30 bg-white p-2">
                    <span className="font-semibold text-[#7D5F32]">After: </span>
                    {action.afterValue}
                  </div>
                </div>
                <p className="mt-1.5 text-[11px] text-[#6F6A62]">
                  {action.complianceNotes} · History entries: {action.actionHistory.length}
                </p>
              </div>

              {canApprove && persisted ? (
                <div className="flex gap-2 text-xs">
                  {action.workflowState === 'awaiting_approval' ? (
                    <>
                      <button
                        type="button"
                        disabled={action.complianceStatus === 'blocked'}
                        onClick={() => transitionAction(action.actionCode, 'approved')}
                        className="rounded bg-[#171717] px-3 py-1.5 text-[#FAF9F6] disabled:opacity-40"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => transitionAction(action.actionCode, 'rejected')}
                        className="rounded border border-[#171717]/20 px-3 py-1.5"
                      >
                        Reject
                      </button>
                    </>
                  ) : null}
                </div>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
