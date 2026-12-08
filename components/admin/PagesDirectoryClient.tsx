'use client';

import React, { useMemo, useState } from 'react';
import { Button } from '@/components/common/Button';
import { StatusBadge, SurfaceCard } from '@/components/common/SurfaceCard';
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
      <SurfaceCard padding="compact" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <input
          type="search"
          aria-label="Filter pages by URL path, title, or heading"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPageNum(1);
          }}
          placeholder="Search path, title, Marathi heading..."
          className="min-h-[44px] rounded-none border border-charcoal/25 bg-ivory-soft px-3 py-2 text-xs text-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        />

        <select
          aria-label="Filter by locale"
          value={locale}
          onChange={(e) => {
            setLocale(e.target.value as 'all' | 'en' | 'mr');
            setPageNum(1);
          }}
          className="min-h-[44px] rounded-none border border-charcoal/25 bg-ivory-soft px-3 py-2 text-xs text-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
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
          className="min-h-[44px] rounded-none border border-charcoal/25 bg-ivory-soft px-3 py-2 text-xs text-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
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
          className="min-h-[44px] rounded-none border border-charcoal/25 bg-ivory-soft px-3 py-2 text-xs text-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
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
          className="min-h-[44px] rounded-none border border-charcoal/25 bg-ivory-soft px-3 py-2 text-xs text-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <option value="all">All 8 Practices</option>
          {facets.practices.map((pr) => (
            <option key={pr} value={pr}>
              {pr}
            </option>
          ))}
        </select>
      </SurfaceCard>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span>
          Showing <strong className="text-charcoal">{filtered.length}</strong> of{' '}
          {initialPages.length} canonical indexable pages
        </span>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={clampedPage <= 1}
            onClick={() => setPageNum((p) => Math.max(1, p - 1))}
          >
            Prev
          </Button>
          <span className="tabular-nums">
            Page {clampedPage} / {totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={clampedPage >= totalPages}
            onClick={() => setPageNum((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </Button>
        </div>
      </div>

      <SurfaceCard className="overflow-x-auto p-0 sm:p-0">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="border-b border-charcoal/14 bg-ivory-deep/70 text-[11px] uppercase tracking-wider text-muted">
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
                  <StatusBadge tone="gold" className="px-2 py-0.5 text-[10px]">
                    {p.healthBreakdown.searchPerformanceStatus === 'measured'
                      ? 'Measured'
                      : 'Unavailable'}
                  </StatusBadge>
                </td>
                <td className="px-3 py-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSelected(p)}
                  >
                    Breakdown
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </SurfaceCard>

      {selected ? (
        <SurfaceCard
          as="aside"
          variant="featured"
          aria-label="Explainable health score breakdown"
        >
          <div className="flex items-start justify-between gap-4 border-b border-charcoal/12 pb-3">
            <div>
              <p className="font-mono text-xs text-gold-accessible">{selected.canonicalPath}</p>
              <h3 className="mt-1 font-serif text-xl font-medium text-charcoal">
                {selected.h1}
              </h3>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => setSelected(null)}>
              Close
            </Button>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-4 lg:grid-cols-7">
            <div className="border border-charcoal/12 bg-ivory-soft p-3 text-xs">
              <p className="text-muted">Technical SEO</p>
              <p className="mt-1 text-base font-semibold">{selected.healthBreakdown.technicalSeo}/25</p>
            </div>
            <div className="border border-charcoal/12 bg-ivory-soft p-3 text-xs">
              <p className="text-muted">Search Perf</p>
              <p className="mt-1 text-base font-semibold">
                {selected.healthBreakdown.searchPerformance === null
                  ? 'N/A (0/20)'
                  : `${selected.healthBreakdown.searchPerformance}/20`}
              </p>
            </div>
            <div className="border border-charcoal/12 bg-ivory-soft p-3 text-xs">
              <p className="text-muted">Content Quality</p>
              <p className="mt-1 text-base font-semibold">{selected.healthBreakdown.contentQuality}/20</p>
            </div>
            <div className="border border-charcoal/12 bg-ivory-soft p-3 text-xs">
              <p className="text-muted">Search Intent</p>
              <p className="mt-1 text-base font-semibold">
                {selected.healthBreakdown.searchIntentAlignment}/10
              </p>
            </div>
            <div className="border border-charcoal/12 bg-ivory-soft p-3 text-xs">
              <p className="text-muted">Internal Links</p>
              <p className="mt-1 text-base font-semibold">
                {selected.healthBreakdown.internalLinking}/10
              </p>
            </div>
            <div className="border border-charcoal/12 bg-ivory-soft p-3 text-xs">
              <p className="text-muted">Structured Data</p>
              <p className="mt-1 text-base font-semibold">
                {selected.healthBreakdown.structuredData}/10
              </p>
            </div>
            <div className="border border-charcoal/12 bg-ivory-soft p-3 text-xs">
              <p className="text-muted">Localization</p>
              <p className="mt-1 text-base font-semibold">
                {selected.healthBreakdown.localization}/5
              </p>
            </div>
          </div>
          <p className="mt-4 text-xs text-gold-accessible">{selected.healthBreakdown.disclaimer}</p>
          {selected.healthBreakdown.deductions.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-muted">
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
        </SurfaceCard>
      ) : null}
    </div>
  );
}
