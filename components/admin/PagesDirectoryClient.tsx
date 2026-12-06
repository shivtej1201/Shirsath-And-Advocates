'use client';

import React, { useMemo, useState } from 'react';
import type { SeoPageInventoryRecord } from '@/lib/seo-intelligence/types';

export function PagesDirectoryClient({
  initialPages,
  facets,
}: {
  initialPages: SeoPageInventoryRecord[];
  facets: { pageTypes: string[]; districts: string[]; practices: string[] };
}) {
  const [locale, setLocale] = useState<'all' | 'en' | 'mr'>('all');
  const [pageType, setPageType] = useState('all');
  const [district, setDistrict] = useState('all');
  const [practice, setPractice] = useState('all');
  const [query, setQuery] = useState('');
  const [pageNum, setPageNum] = useState(1);
  const [selected, setSelected] = useState<SeoPageInventoryRecord | null>(null);
  const pageSize = 25;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialPages.filter((p) => {
      if (locale !== 'all' && p.locale !== locale) return false;
      if (pageType !== 'all' && p.pageType !== pageType) return false;
      if (district !== 'all' && p.districtSlug !== district) return false;
      if (practice !== 'all' && p.practiceSlug !== practice) return false;
      if (q) {
        const hay = `${p.canonicalPath} ${p.title} ${p.h1} ${p.pageType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [initialPages, locale, pageType, district, practice, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const clampedPage = Math.min(pageNum, totalPages);
  const rows = filtered.slice((clampedPage - 1) * pageSize, clampedPage * pageSize);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 rounded-lg border border-[#171717]/12 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <input
          type="search"
          aria-label="Filter pages by URL path, title, or heading"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPageNum(1);
          }}
          placeholder="Search path, title, Marathi heading..."
          className="rounded-md border border-[#171717]/20 bg-[#FAF9F6] px-3 py-2 text-xs text-[#171717]"
        />

        <select
          aria-label="Filter by locale"
          value={locale}
          onChange={(e) => {
            setLocale(e.target.value as 'all' | 'en' | 'mr');
            setPageNum(1);
          }}
          className="rounded-md border border-[#171717]/20 bg-[#FAF9F6] px-3 py-2 text-xs text-[#171717]"
        >
          <option value="all">All Locales (EN + MR)</option>
          <option value="en">English (/en)</option>
          <option value="mr">Marathi (/mr)</option>
        </select>

        <select
          aria-label="Filter by page type"
          value={pageType}
          onChange={(e) => {
            setPageType(e.target.value);
            setPageNum(1);
          }}
          className="rounded-md border border-[#171717]/20 bg-[#FAF9F6] px-3 py-2 text-xs text-[#171717]"
        >
          <option value="all">All Page Types</option>
          {facets.pageTypes.map((pt) => (
            <option key={pt} value={pt}>
              {pt}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by district"
          value={district}
          onChange={(e) => {
            setDistrict(e.target.value);
            setPageNum(1);
          }}
          className="rounded-md border border-[#171717]/20 bg-[#FAF9F6] px-3 py-2 text-xs text-[#171717]"
        >
          <option value="all">All 4 Districts</option>
          {facets.districts.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by practice"
          value={practice}
          onChange={(e) => {
            setPractice(e.target.value);
            setPageNum(1);
          }}
          className="rounded-md border border-[#171717]/20 bg-[#FAF9F6] px-3 py-2 text-xs text-[#171717]"
        >
          <option value="all">All 8 Practices</option>
          {facets.practices.map((pr) => (
            <option key={pr} value={pr}>
              {pr}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6F6A62]">
        <span>
          Showing <strong className="text-[#171717]">{filtered.length}</strong> of{' '}
          {initialPages.length} canonical indexable pages
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={clampedPage <= 1}
            onClick={() => setPageNum((p) => Math.max(1, p - 1))}
            className="rounded border border-[#171717]/20 bg-white px-2.5 py-1 disabled:opacity-40"
          >
            Prev
          </button>
          <span className="tabular-nums">
            Page {clampedPage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={clampedPage >= totalPages}
            onClick={() => setPageNum((p) => Math.min(totalPages, p + 1))}
            className="rounded border border-[#171717]/20 bg-white px-2.5 py-1 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[#171717]/12 bg-white shadow-xs">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="border-b border-[#171717]/12 bg-[#F2EADF]/60 text-[11px] uppercase tracking-wider text-[#6F6A62]">
            <tr>
              <th className="px-4 py-3 font-semibold">Canonical Path</th>
              <th className="px-3 py-3 font-semibold">Locale</th>
              <th className="px-3 py-3 font-semibold">Type</th>
              <th className="px-3 py-3 font-semibold">Title / Heading</th>
              <th className="px-3 py-3 font-semibold">Health</th>
              <th className="px-3 py-3 font-semibold">Search Data</th>
              <th className="px-3 py-3 font-semibold">Inspect</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#171717]/8">
            {rows.map((p) => (
              <tr key={p.canonicalPath} className="hover:bg-[#FAF9F6]">
                <td className="px-4 py-2.5 font-mono text-[11px] text-[#171717]">
                  {p.canonicalPath}
                </td>
                <td className="px-3 py-2.5 uppercase text-[#6F6A62]">{p.locale}</td>
                <td className="px-3 py-2.5 text-[#6F6A62]">{p.pageType}</td>
                <td className="max-w-sm truncate px-3 py-2.5 text-[#171717]" title={p.title}>
                  {p.title}
                </td>
                <td className="px-3 py-2.5 tabular-nums font-semibold text-[#171717]">
                  {p.healthScore}
                  <span className="font-normal text-[#6F6A62]">/100</span>
                </td>
                <td className="px-3 py-2.5">
                  <span className="rounded bg-[#F2EADF] px-2 py-0.5 text-[10px] font-medium text-[#7D5F32]">
                    {p.healthBreakdown.searchPerformanceStatus === 'measured'
                      ? 'Measured'
                      : 'Unavailable'}
                  </span>
                </td>
                <td className="px-3 py-2.5">
                  <button
                    type="button"
                    onClick={() => setSelected(p)}
                    className="rounded border border-[#171717]/20 px-2 py-1 text-[11px] font-medium hover:border-[#B08D57]"
                  >
                    Breakdown
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected ? (
        <aside
          aria-label="Explainable health score breakdown"
          className="rounded-lg border border-[#B08D57]/50 bg-white p-5 shadow-sm"
        >
          <div className="flex items-start justify-between gap-4 border-b border-[#171717]/10 pb-3">
            <div>
              <p className="font-mono text-xs text-[#7D5F32]">{selected.canonicalPath}</p>
              <h3 className="mt-1 font-serif text-xl font-medium text-[#171717]">
                {selected.h1}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="rounded border border-[#171717]/20 px-2.5 py-1 text-xs"
            >
              Close
            </button>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-4 lg:grid-cols-7">
            <div className="rounded bg-[#FAF9F6] p-3 text-xs">
              <p className="text-[#6F6A62]">Technical SEO</p>
              <p className="mt-1 text-base font-semibold">{selected.healthBreakdown.technicalSeo}/25</p>
            </div>
            <div className="rounded bg-[#FAF9F6] p-3 text-xs">
              <p className="text-[#6F6A62]">Search Perf</p>
              <p className="mt-1 text-base font-semibold">
                {selected.healthBreakdown.searchPerformance === null
                  ? 'N/A (0/20)'
                  : `${selected.healthBreakdown.searchPerformance}/20`}
              </p>
            </div>
            <div className="rounded bg-[#FAF9F6] p-3 text-xs">
              <p className="text-[#6F6A62]">Content Quality</p>
              <p className="mt-1 text-base font-semibold">{selected.healthBreakdown.contentQuality}/20</p>
            </div>
            <div className="rounded bg-[#FAF9F6] p-3 text-xs">
              <p className="text-[#6F6A62]">Search Intent</p>
              <p className="mt-1 text-base font-semibold">
                {selected.healthBreakdown.searchIntentAlignment}/10
              </p>
            </div>
            <div className="rounded bg-[#FAF9F6] p-3 text-xs">
              <p className="text-[#6F6A62]">Internal Links</p>
              <p className="mt-1 text-base font-semibold">
                {selected.healthBreakdown.internalLinking}/10
              </p>
            </div>
            <div className="rounded bg-[#FAF9F6] p-3 text-xs">
              <p className="text-[#6F6A62]">Structured Data</p>
              <p className="mt-1 text-base font-semibold">
                {selected.healthBreakdown.structuredData}/10
              </p>
            </div>
            <div className="rounded bg-[#FAF9F6] p-3 text-xs">
              <p className="text-[#6F6A62]">Localization</p>
              <p className="mt-1 text-base font-semibold">
                {selected.healthBreakdown.localization}/5
              </p>
            </div>
          </div>
          <p className="mt-4 text-xs text-[#7D5F32]">{selected.healthBreakdown.disclaimer}</p>
          {selected.healthBreakdown.deductions.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-[#6F6A62]">
              {selected.healthBreakdown.deductions.map((ded, idx) => (
                <li key={idx}>{ded}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-emerald-900">
              No deductions across measured structural dimensions ({selected.healthBreakdown.measuredPoints}/
              {selected.healthBreakdown.availableMaxPoints}).
            </p>
          )}
        </aside>
      ) : null}
    </div>
  );
}
