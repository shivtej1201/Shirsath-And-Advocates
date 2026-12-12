'use client';

import React, { useState } from 'react';
import { Button } from '@/components/common/Button';
import {
  ADMIN_FIELD_CLASSES,
  ADMIN_TABLE_BODY_CLASSES,
  ADMIN_TABLE_HEAD_CLASSES,
} from '@/components/common/FormPrimitives';
import { NoticeCallout, StatusBadge, SurfaceCard } from '@/components/common/SurfaceCard';
import type { ProviderStatusSummary, WorkerRunRecord } from '@/lib/seo-intelligence/types';

export function OperationsClient({
  providers,
  initialRuns,
  supportedJobs,
  canRunWorkers,
  canManageProviders,
  canExportReports,
  persisted,
}: {
  providers: ProviderStatusSummary[];
  initialRuns: WorkerRunRecord[];
  supportedJobs: readonly string[];
  canRunWorkers: boolean;
  canManageProviders: boolean;
  canExportReports: boolean;
  persisted: boolean;
}) {
  const [runs, setRuns] = useState<WorkerRunRecord[]>(initialRuns);
  const [bingApiKey, setBingApiKey] = useState('');
  const [bingSiteUrl, setBingSiteUrl] = useState('https://shirsathassociates.in');
  const [opFeedback, setOpFeedback] = useState<string | null>(null);
  const [busyJob, setBusyJob] = useState<string | null>(null);

  async function triggerWorker(jobName: string) {
    setBusyJob(jobName);
    setOpFeedback(null);
    try {
      const res = await fetch('/api/seo/workers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobName, forceUniqueRun: true }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        run?: WorkerRunRecord;
      };
      if (!res.ok || !json.ok) {
        setOpFeedback(json.message ?? `Worker ${jobName} failed or environment is NOT_CONFIGURED.`);
      } else if (json.run) {
        setRuns((prev) => [json.run!, ...prev]);
        setOpFeedback(`Worker ${jobName} finished with status: ${json.run.status}.`);
      }
    } finally {
      setBusyJob(null);
    }
  }

  async function cancelRun(runId: string) {
    setOpFeedback(null);
    const res = await fetch(`/api/seo/workers/${runId}/cancel`, { method: 'POST' });
    const json = (await res.json()) as { ok: boolean; message?: string; run?: WorkerRunRecord };
    if (json.ok && json.run) {
      setRuns((prev) => prev.map((r) => (r.id === runId ? json.run! : r)));
      setOpFeedback(`Cancelled run ${runId}.`);
    } else {
      setOpFeedback(json.message ?? 'Cancellation request rejected.');
    }
  }

  async function connectBing(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setOpFeedback(null);
    const res = await fetch('/api/seo/providers/bing/connect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ apiKey: bingApiKey.trim(), siteUrl: bingSiteUrl.trim() }),
    });
    const json = (await res.json()) as { ok: boolean; message?: string };
    setOpFeedback(
      json.ok
        ? 'Bing Webmaster credentials encrypted and verified.'
        : json.message ?? 'Bing connection failed or credentials are NOT_CONFIGURED.'
    );
  }

  async function disconnectProvider(provider: 'gsc' | 'bing') {
    setOpFeedback(null);
    const res = await fetch(`/api/seo/providers/${provider}/disconnect`, { method: 'POST' });
    const json = (await res.json()) as { ok: boolean; message?: string };
    setOpFeedback(json.ok ? `Disconnected ${provider}.` : json.message ?? 'Disconnect rejected.');
  }

  async function downloadScopeXlsx(scope: string) {
    setOpFeedback(null);
    const res = await fetch(`/api/seo/reports/export?format=xlsx&scope=${scope}`);
    if (!res.ok) {
      setOpFeedback(`Export ${scope} rejected or requires authentication.`);
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shirsath-seo-${scope}.xlsx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {opFeedback ? (
        <NoticeCallout as="div" role="status" tone="gold" className="px-4 py-3 text-xs">
          {opFeedback}
        </NoticeCallout>
      ) : null}

      <section aria-label="Search providers configuration" className="grid gap-4 md:grid-cols-3">
        {providers.map((p) => (
          <SurfaceCard key={p.providerCode}>
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-serif text-lg font-medium text-charcoal">{p.displayName}</h2>
              <StatusBadge tone={p.status === 'connected' ? 'success' : 'warning'} className="text-[10px] uppercase">
                {p.status}
              </StatusBadge>
            </div>
            <p className="mt-2 text-xs text-muted">{p.note}</p>
            {p.missingEnvKeys.length > 0 ? (
              <p className="mt-2 font-mono text-[11px] text-amber-900">
                Missing env: {p.missingEnvKeys.join(', ')}
              </p>
            ) : null}

            {canManageProviders && p.providerCode === 'google_search_console' ? (
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <form action="/api/seo/providers/gsc/connect" method="GET">
                  <Button type="submit" variant="primary" size="sm">
                    Connect GSC OAuth
                  </Button>
                </form>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => disconnectProvider('gsc')}
                >
                  Disconnect
                </Button>
              </div>
            ) : null}

            {canManageProviders && p.providerCode === 'bing_webmaster' ? (
              <form onSubmit={connectBing} className="mt-4 space-y-2 text-xs">
                <input
                  type="password"
                  aria-label="Bing Webmaster API Key"
                  placeholder="Bing Webmaster API Key"
                  value={bingApiKey}
                  onChange={(e) => setBingApiKey(e.target.value)}
                  className={ADMIN_FIELD_CLASSES}
                />
                <input
                  type="url"
                  aria-label="Bing Webmaster Site URL"
                  placeholder="https://shirsathassociates.in"
                  value={bingSiteUrl}
                  onChange={(e) => setBingSiteUrl(e.target.value)}
                  className={ADMIN_FIELD_CLASSES}
                />
                <div className="flex flex-wrap gap-2">
                  <Button type="submit" variant="primary" size="sm">
                    Connect Bing API
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => disconnectProvider('bing')}
                  >
                    Disconnect
                  </Button>
                </div>
              </form>
            ) : null}
          </SurfaceCard>
        ))}
      </section>

      {canExportReports ? (
        <SurfaceCard as="section">
          <h2 className="font-serif text-xl font-medium text-charcoal">
            Native CSV &amp; Multi-Sheet Excel (.xlsx) Reports
          </h2>
          <p className="mt-1 text-xs text-muted">
            All workbooks enforce UTF-8 Devanagari rendering, formula-injection neutralization, and{' '}
            <code className="font-mono text-charcoal">X-Robots-Tag: noindex, nofollow</code>.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            {(['all', 'pages', 'queries', 'opportunities', 'recommendations', 'geo', 'local', 'technical', 'growth', 'authority'] as const).map(
              (scope) => (
                <Button
                  key={scope}
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => downloadScopeXlsx(scope)}
                >
                  XLSX: {scope}
                </Button>
              )
            )}
          </div>
        </SurfaceCard>
      ) : null}

      <SurfaceCard as="section">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-medium text-charcoal">
              PostgreSQL Background Workers &amp; Vercel Cron
            </h2>
            <p className="mt-1 text-xs text-muted">
              Idempotent job queue backed by <code className="font-mono text-charcoal">seo_worker_runs</code> with checkpoints and retry backoff.
            </p>
          </div>
          {!persisted ? (
            <StatusBadge tone="warning">DB NOT_CONFIGURED</StatusBadge>
          ) : null}
        </div>

        {canRunWorkers ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {supportedJobs.map((job) => (
              <Button
                key={job}
                type="button"
                variant="primary"
                size="sm"
                disabled={busyJob !== null || !persisted}
                isLoading={busyJob === job}
                loadingLabel={`Running ${job}...`}
                onClick={() => triggerWorker(job)}
                className="font-mono text-[11px]"
              >
                Run {job}
              </Button>
            ))}
          </div>
        ) : null}

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <caption className="sr-only">PostgreSQL background worker run history</caption>
            <thead className={ADMIN_TABLE_HEAD_CLASSES}>
              <tr>
                <th scope="col" className="px-3 py-2 font-semibold">Job</th>
                <th scope="col" className="px-3 py-2 font-semibold">Source</th>
                <th scope="col" className="px-3 py-2 font-semibold">Status</th>
                <th scope="col" className="px-3 py-2 font-semibold">Rows</th>
                <th scope="col" className="px-3 py-2 font-semibold">Started</th>
                <th scope="col" className="px-3 py-2 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className={ADMIN_TABLE_BODY_CLASSES}>
              {runs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-muted">
                    No worker runs recorded yet. Connect Supabase &amp; run cron/manual sync to populate history.
                  </td>
                </tr>
              ) : (
                runs.map((run) => (
                  <tr key={run.id} className="hover:bg-ivory-soft">
                    <td className="px-3 py-2 font-mono text-charcoal">{run.jobName}</td>
                    <td className="px-3 py-2 text-charcoal">{run.triggerSource}</td>
                    <td className="px-3 py-2">
                      <StatusBadge
                        tone={
                          run.status === 'completed'
                            ? 'success'
                            : run.status === 'failed' || run.status === 'cancelled'
                              ? 'danger'
                              : 'warning'
                        }
                        className="px-2 py-0.5 text-[10px] uppercase"
                      >
                        {run.status}
                      </StatusBadge>
                    </td>
                    <td className="px-3 py-2 tabular-nums text-charcoal">{run.rowsProcessed}</td>
                    <td className="px-3 py-2 text-muted">{run.startedAt}</td>
                    <td className="px-3 py-2">
                      {canRunWorkers && (run.status === 'queued' || run.status === 'running') ? (
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => cancelRun(run.id)}
                        >
                          Cancel
                        </Button>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </SurfaceCard>
    </div>
  );
}
