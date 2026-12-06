'use client';

import React, { useState } from 'react';
import type { GeoBenchmarkSummaryItem } from '@/lib/seo-intelligence/geo-monitor';

export function GeoObservationsClient({
  benchmarks,
  canVerify,
  persisted,
}: {
  benchmarks: GeoBenchmarkSummaryItem[];
  canVerify: boolean;
  persisted: boolean;
}) {
  const [locale, setLocale] = useState<'all' | 'en' | 'mr'>('all');
  const [benchmarkQueryId, setBenchmarkQueryId] = useState(benchmarks[0]?.id ?? '');
  const [provider, setProvider] = useState('chatgpt_search');
  const [resultUrl, setResultUrl] = useState('');
  const [citedSourceUrl, setCitedSourceUrl] = useState('');
  const [evidenceNote, setEvidenceNote] = useState('');
  const [firmMentioned, setFirmMentioned] = useState(true);
  const [websiteCited, setWebsiteCited] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const visibleBenchmarks = benchmarks
    .filter((b) => locale === 'all' || b.locale === locale)
    .slice(0, 60);

  async function handleRecordObservation(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatusMsg(null);
    const res = await fetch('/api/seo/geo-observations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        benchmarkQueryId,
        provider,
        observedDate: new Date().toISOString().slice(0, 10),
        resultUrl: resultUrl.trim() || null,
        citedSourceUrl: citedSourceUrl.trim() || null,
        firmMentioned,
        advocateMentioned: false,
        websiteCited,
        evidenceNote,
      }),
    });
    const json = (await res.json()) as { ok: boolean; message?: string };
    setStatusMsg(
      json.ok
        ? 'Manual AI observation recorded safely into GEO audit ledger.'
        : json.message ?? 'Rejected invalid URL or missing verification requirements.'
    );
  }

  return (
    <div className="space-y-6">
      {canVerify ? (
        <form
          onSubmit={handleRecordObservation}
          className="rounded-lg border border-[#171717]/12 bg-white p-5 shadow-xs"
        >
          <h2 className="font-serif text-xl font-medium text-[#171717]">
            Log Verified Manual AI Visibility Observation
          </h2>
          <p className="mt-1 text-xs text-[#6F6A62]">
            External evidence URLs are strictly validated via SSRF HTTPS-only safeguards. Only manual
            human-checked AI search results should be logged.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <select
              aria-label="Benchmark query"
              value={benchmarkQueryId}
              onChange={(e) => setBenchmarkQueryId(e.target.value)}
              className="rounded-md border border-[#171717]/20 bg-[#FAF9F6] px-3 py-2 text-xs"
            >
              {benchmarks.slice(0, 120).map((b) => (
                <option key={b.id} value={b.id}>
                  [{b.locale.toUpperCase()}] {b.query.slice(0, 70)}
                </option>
              ))}
            </select>

            <select
              aria-label="AI Platform"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="rounded-md border border-[#171717]/20 bg-[#FAF9F6] px-3 py-2 text-xs"
            >
              <option value="google_ai_overviews">Google AI Overviews</option>
              <option value="chatgpt_search">ChatGPT Search</option>
              <option value="perplexity">Perplexity</option>
              <option value="gemini">Gemini</option>
              <option value="claude">Claude</option>
              <option value="manual_web_search">Manual Web Search</option>
            </select>

            <input
              type="url"
              placeholder="https://... cited source URL"
              value={citedSourceUrl}
              onChange={(e) => setCitedSourceUrl(e.target.value)}
              className="rounded-md border border-[#171717]/20 bg-[#FAF9F6] px-3 py-2 text-xs"
            />

            <input
              type="url"
              placeholder="https://... optional search result URL"
              value={resultUrl}
              onChange={(e) => setResultUrl(e.target.value)}
              className="rounded-md border border-[#171717]/20 bg-[#FAF9F6] px-3 py-2 text-xs"
            />

            <input
              type="text"
              required
              minLength={8}
              placeholder="Evidence verification note (min 8 chars)"
              value={evidenceNote}
              onChange={(e) => setEvidenceNote(e.target.value)}
              className="rounded-md border border-[#171717]/20 bg-[#FAF9F6] px-3 py-2 text-xs sm:col-span-2"
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={firmMentioned}
                  onChange={(e) => setFirmMentioned(e.target.checked)}
                />
                Firm mentioned
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={websiteCited}
                  onChange={(e) => setWebsiteCited(e.target.checked)}
                />
                Website URL cited
              </label>
            </div>
            <button
              type="submit"
              disabled={!persisted}
              className="rounded-md bg-[#171717] px-4 py-2 text-xs font-medium text-[#FAF9F6] disabled:opacity-45"
            >
              {persisted ? 'Record Observation' : 'Requires Live Supabase'}
            </button>
          </div>

          {statusMsg ? (
            <p className="mt-3 text-xs font-medium text-[#7D5F32]">{statusMsg}</p>
          ) : null}
        </form>
      ) : null}

      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl font-medium text-[#171717]">
          Bilingual Benchmark Ledger ({benchmarks.length} Queries)
        </h2>
        <select
          aria-label="Filter GEO benchmarks by locale"
          value={locale}
          onChange={(e) => setLocale(e.target.value as 'all' | 'en' | 'mr')}
          className="rounded-md border border-[#171717]/20 bg-white px-3 py-1.5 text-xs"
        >
          <option value="all">All ({benchmarks.length})</option>
          <option value="en">English Only</option>
          <option value="mr">Marathi Only</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[#171717]/12 bg-white shadow-xs">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="border-b border-[#171717]/12 bg-[#F2EADF]/60 text-[11px] uppercase tracking-wider text-[#6F6A62]">
            <tr>
              <th className="px-4 py-3 font-semibold">Query</th>
              <th className="px-3 py-3 font-semibold">Locale</th>
              <th className="px-3 py-3 font-semibold">Expected Page</th>
              <th className="px-3 py-3 font-semibold">SSR &amp; Crawl</th>
              <th className="px-3 py-3 font-semibold">AI Citation State</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#171717]/8">
            {visibleBenchmarks.map((b) => (
              <tr key={b.id}>
                <td className="px-4 py-2.5 text-[#171717]">{b.query}</td>
                <td className="px-3 py-2.5 uppercase text-[#6F6A62]">{b.locale}</td>
                <td className="px-3 py-2.5 font-mono text-[11px] text-[#6F6A62]">
                  {b.expectedPath}
                </td>
                <td className="px-3 py-2.5">
                  <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-900">
                    SSR Ready
                  </span>
                </td>
                <td className="px-3 py-2.5">
                  <span className="rounded bg-[#F2EADF] px-2 py-0.5 text-[10px] font-medium text-[#7D5F32]">
                    {b.aiCitationStatus}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
