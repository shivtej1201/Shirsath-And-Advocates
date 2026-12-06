'use client';

import React, { useState } from 'react';
import type { OptimizationRecommendationRecord } from '@/lib/seo-intelligence/types';

export function RecommendationsClient({
  initialRecommendations,
  canApprove,
  canGenerate,
  persisted,
}: {
  initialRecommendations: OptimizationRecommendationRecord[];
  canApprove: boolean;
  canGenerate: boolean;
  persisted: boolean;
}) {
  const [items, setItems] = useState<OptimizationRecommendationRecord[]>(initialRecommendations);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busyCode, setBusyCode] = useState<string | null>(null);

  async function handleTransition(
    recCode: string,
    patch: { approvalStatus?: 'approved' | 'rejected'; implementationStatus?: 'in_progress' | 'dismissed' }
  ) {
    setBusyCode(recCode);
    setFeedback(null);
    try {
      const res = await fetch('/api/seo/recommendations', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recCode, ...patch }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        recommendation?: OptimizationRecommendationRecord;
      };
      if (!res.ok || !json.ok) {
        setFeedback(json.message ?? 'Transition rejected by server policy.');
      } else if (json.recommendation) {
        setItems((prev) =>
          prev.map((item) => (item.recCode === recCode ? json.recommendation! : item))
        );
        setFeedback(`Updated ${recCode} successfully.`);
      }
    } catch {
      setFeedback('Network error updating recommendation.');
    } finally {
      setBusyCode(null);
    }
  }

  async function handleGenerateBaseline() {
    setBusyCode('__generate__');
    setFeedback(null);
    try {
      const res = await fetch('/api/seo/recommendations/generate', { method: 'POST' });
      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        recommendations?: OptimizationRecommendationRecord[];
      };
      if (!res.ok || !json.ok) {
        setFeedback(json.message ?? 'Could not regenerate recommendations.');
      } else if (json.recommendations) {
        setItems(json.recommendations);
        setFeedback('Generated compliance-screened recommendation queue.');
      }
    } finally {
      setBusyCode(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#171717]/12 bg-white p-4">
        <div className="text-xs text-[#6F6A62]">
          Bar Council of India Rule 36 compliance gate is enforced on every change request. Blocked
          proposals cannot be approved or queued for publication.
          {!persisted ? (
            <span className="ml-2 font-semibold text-amber-800">
              (Read-only preview until Supabase is connected)
            </span>
          ) : null}
        </div>
        {canGenerate ? (
          <button
            type="button"
            disabled={busyCode !== null || !persisted}
            onClick={handleGenerateBaseline}
            className="rounded-md bg-[#171717] px-3 py-1.5 text-xs font-medium text-[#FAF9F6] disabled:opacity-45"
          >
            {busyCode === '__generate__' ? 'Generating...' : 'Refresh Recommendations'}
          </button>
        ) : null}
      </div>

      {feedback ? (
        <div
          role="status"
          className="rounded-md border border-[#B08D57]/40 bg-[#F2EADF]/80 px-4 py-2 text-xs text-[#171717]"
        >
          {feedback}
        </div>
      ) : null}

      <div className="space-y-3">
        {items.map((rec) => {
          const isBlocked = rec.complianceStatus === 'blocked';
          return (
            <article
              key={rec.recCode}
              className="rounded-lg border border-[#171717]/12 bg-white p-4 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-mono font-semibold text-[#171717]">{rec.recCode}</span>
                    <span className="rounded bg-[#F2EADF] px-2 py-0.5 font-medium text-[#7D5F32]">
                      {rec.priority}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 font-medium ${
                        isBlocked
                          ? 'bg-red-100 text-red-900'
                          : 'bg-emerald-50 text-emerald-900'
                      }`}
                    >
                      Compliance: {rec.complianceStatus}
                    </span>
                    <span className="rounded bg-[#FAF9F6] px-2 py-0.5 text-[#6F6A62]">
                      Approval: {rec.approvalStatus}
                    </span>
                  </div>
                  <p className="mt-1.5 font-mono text-xs text-[#6F6A62]">{rec.affectedPath}</p>
                  <p className="mt-2 text-sm text-[#171717]">{rec.recommendedChange}</p>
                  <p className="mt-1 text-xs text-[#6F6A62]">{rec.expectedHypothesis}</p>
                </div>

                {canApprove && persisted ? (
                  <div className="flex shrink-0 items-center gap-2 text-xs">
                    <button
                      type="button"
                      disabled={isBlocked || busyCode === rec.recCode || rec.approvalStatus === 'approved'}
                      onClick={() => handleTransition(rec.recCode, { approvalStatus: 'approved' })}
                      className="rounded-md bg-[#171717] px-3 py-1.5 font-medium text-[#FAF9F6] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={busyCode === rec.recCode || rec.approvalStatus === 'rejected'}
                      onClick={() => handleTransition(rec.recCode, { approvalStatus: 'rejected' })}
                      className="rounded-md border border-[#171717]/20 px-3 py-1.5 font-medium text-[#171717] disabled:opacity-40"
                    >
                      Reject
                    </button>
                  </div>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
