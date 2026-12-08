'use client';

import React, { useState } from 'react';
import { Button } from '@/components/common/Button';
import { NoticeCallout, StatusBadge, SurfaceCard } from '@/components/common/SurfaceCard';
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
      <SurfaceCard className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-4">
        <div className="text-xs text-muted">
          Bar Council of India Rule 36 compliance gate is enforced on every change request. Blocked
          proposals cannot be approved or queued for publication.
          {!persisted ? (
            <span className="ml-2 font-semibold text-amber-800">
              (Read-only preview until Supabase is connected)
            </span>
          ) : null}
        </div>
        {canGenerate ? (
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={busyCode !== null || !persisted}
            isLoading={busyCode === '__generate__'}
            loadingLabel="Generating..."
            onClick={handleGenerateBaseline}
          >
            Refresh Recommendations
          </Button>
        ) : null}
      </SurfaceCard>

      {feedback ? (
        <NoticeCallout as="div" role="status" tone="gold" className="px-4 py-3 text-xs">
          {feedback}
        </NoticeCallout>
      ) : null}

      <div className="space-y-3">
        {items.map((rec) => {
          const isBlocked = rec.complianceStatus === 'blocked';
          return (
            <SurfaceCard as="article" key={rec.recCode} padding="compact">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-mono font-semibold text-charcoal">{rec.recCode}</span>
                    <StatusBadge tone="gold">{rec.priority}</StatusBadge>
                    <StatusBadge tone={isBlocked ? 'danger' : 'success'}>
                      Compliance: {rec.complianceStatus}
                    </StatusBadge>
                    <StatusBadge tone="neutral">
                      Approval: {rec.approvalStatus}
                    </StatusBadge>
                  </div>
                  <p className="mt-1.5 font-mono text-xs text-muted">{rec.affectedPath}</p>
                  <p className="mt-2 text-sm text-charcoal">{rec.recommendedChange}</p>
                  <p className="mt-1 text-xs text-muted">{rec.expectedHypothesis}</p>
                </div>

                {canApprove && persisted ? (
                  <div className="flex shrink-0 items-center gap-2 text-xs">
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={isBlocked || busyCode === rec.recCode || rec.approvalStatus === 'approved'}
                      onClick={() => handleTransition(rec.recCode, { approvalStatus: 'approved' })}
                    >
                      Approve
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={busyCode === rec.recCode || rec.approvalStatus === 'rejected'}
                      onClick={() => handleTransition(rec.recCode, { approvalStatus: 'rejected' })}
                    >
                      Reject
                    </Button>
                  </div>
                ) : null}
              </div>
            </SurfaceCard>
          );
        })}
      </div>
    </div>
  );
}
