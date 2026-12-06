'use client';

import React, { useState } from 'react';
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
        <div
          role="status"
          className="rounded-md border border-[#B08D57]/50 bg-[#F2EADF] px-4 py-2.5 text-xs text-[#171717]"
        >
          {opFeedback}
        </div>
      ) : null}

      <section aria-label="Search providers configuration" className="grid gap-4 md:grid-cols-3">
        {providers.map((p) => (
          <div key={p.providerCode} className="rounded-lg border border-[#171717]/12 bg-white p-5">
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-serif text-lg font-medium text-[#171717]">{p.displayName}</h2>
              <span
                className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                  p.status === 'connected'
                    ? 'bg-emerald-100 text-emerald-900'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                {p.status}
              </span>
            </div>
            <p className="mt-2 text-xs text-[#6F6A62]">{p.note}</p>
            {p.missingEnvKeys.length > 0 ? (
              <p className="mt-2 font-mono text-[11px] text-amber-900">
                Missing env: {p.missingEnvKeys.join(', ')}
              </p>
            ) : null}

            {canManageProviders && p.providerCode === 'google_search_console' ? (
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <form action="/api/seo/providers/gsc/connect" method="GET">
                  <button
                    type="submit"
                    className="rounded bg-[#171717] px-3 py-1.5 font-medium text-[#FAF9F6]"
                  >
                    Connect GSC OAuth
                  </button>
                </form>
                <button
                  type="button"
                  onClick={() => disconnectProvider('gsc')}
                  className="rounded border border-[#171717]/20 px-3 py-1.5"
                >
                  Disconnect
                </button>
              </div>
            ) : null}

            {canManageProviders && p.providerCode === 'bing_webmaster' ? (
              <form onSubmit={connectBing} className="mt-4 space-y-2 text-xs">
                <input
                  type="password"
                  placeholder="Bing Webmaster API Key"
                  value={bingApiKey}
                  onChange={(e) => setBingApiKey(e.target.value)}
                  className="w-full rounded border border-[#171717]/20 bg-[#FAF9F6] px-2.5 py-1.5"
                />
                <input
                  type="url"
                  placeholder="https://shirsathassociates.in"
                  value={bingSiteUrl}
                  onChange={(e) => setBingSiteUrl(e.target.value)}
                  className="w-full rounded border border-[#171717]/20 bg-[#FAF9F6] px-2.5 py-1.5"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="rounded bg-[#171717] px-3 py-1.5 font-medium text-[#FAF9F6]"
                  >
                    Connect Bing API
                  </button>
                  <button
                    type="button"
                    onClick={() => disconnectProvider('bing')}
                    className="rounded border border-[#171717]/20 px-3 py-1.5"
                  >
                    Disconnect
                  </button>
                </div>
              </form>
            ) : null}
          </div>
        ))}
      </section>

      {canExportReports ? (
        <section className="rounded-lg border border-[#171717]/12 bg-white p-5">
          <h2 className="font-serif text-xl font-medium text-[#171717]">
            Native CSV &amp; Multi-Sheet Excel (.xlsx) Reports
          </h2>
          <p className="mt-1 text-xs text-[#6F6A62]">
            All workbooks enforce UTF-8 Devanagari rendering, formula-injection neutralization, and
            `X-Robots-Tag: noindex, nofollow`.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            {(['all', 'pages', 'queries', 'opportunities', 'recommendations', 'geo', 'local', 'technical', 'growth', 'authority'] as const).map(
              (scope) => (
                <button
                  key={scope}
                  type="button"
                  onClick={() => downloadScopeXlsx(scope)}
                  className="rounded-md border border-[#171717]/20 bg-[#FAF9F6] px-3 py-1.5 font-medium text-[#171717] hover:border-[#B08D57]"
                >
                  XLSX: {scope}
                </button>
              )
            )}
          </div>
        </section>
      ) : null}

      <section className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-medium text-[#171717]">
              PostgreSQL Background Workers &amp; Vercel Cron
            </h2>
            <p className="mt-1 text-xs text-[#6F6A62]">
              Idempotent job queue backed by `seo_worker_runs` with checkpoints and retry backoff.
            </p>
          </div>
          {!persisted ? (
            <span className="rounded bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900">
              DB NOT_CONFIGURED
            </span>
          ) : null}
        </div>

        {canRunWorkers ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {supportedJobs.map((job) => (
              <button
                key={job}
                type="button"
                disabled={busyJob !== null || !persisted}
                onClick={() => triggerWorker(job)}
                className="rounded-md bg-[#171717] px-3 py-1.5 font-mono text-[11px] text-[#FAF9F6] disabled:cursor-not-allowed disabled:opacity-45"
              >
                {busyJob === job ? `Running ${job}...` : `Run ${job}`}
              </button>
            ))}
          </div>
        ) : null}

        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="border-b border-[#171717]/12 bg-[#F2EADF]/60 text-[11px] uppercase text-[#6F6A62]">
              <tr>
                <th className="px-3 py-2">Job</th>
                <th className="px-3 py-2">Source</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Rows</th>
                <th className="px-3 py-2">Started</th>
                <th className="px-3 py-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#171717]/8">
              {runs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-[#6F6A62]">
                    No worker runs recorded yet. Connect Supabase &amp; run cron/manual sync to populate history.
                  </td>
                </tr>
              ) : (
                runs.map((run) => (
                  <tr key={run.id}>
                    <td className="px-3 py-2 font-mono">{run.jobName}</td>
                    <td className="px-3 py-2">{run.triggerSource}</td>
                    <td className="px-3 py-2">{run.status}</td>
                    <td className="px-3 py-2 tabular-nums">{run.rowsProcessed}</td>
                    <td className="px-3 py-2 text-[#6F6A62]">{run.startedAt}</td>
                    <td className="px-3 py-2">
                      {canRunWorkers && (run.status === 'queued' || run.status === 'running') ? (
                        <button
                          type="button"
                          onClick={() => cancelRun(run.id)}
                          className="rounded border border-red-700/30 px-2 py-0.5 text-[11px] text-red-900"
                        >
                          Cancel
                        </button>
                      ) : (
                        <span className="text-[#6F6A62]">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
