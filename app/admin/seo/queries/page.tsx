import React from 'react';
import { querySeedCatalogWithFilters } from '@/lib/seo-intelligence/inventory-service';
import { detectCannibalizationGroups } from '@/lib/seo-intelligence/cannibalization';

export const dynamic = 'force-dynamic';

export default async function AdminSeoQueriesPage() {
  const catalog = querySeedCatalogWithFilters({ limit: 150 });
  const cannibalizationGsc = detectCannibalizationGroups({
    providerCode: 'google_search_console',
    observations: [],
  });

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <h1 className="font-serif text-3xl font-medium text-[#171717]">
          Query Registry &amp; Cannibalization Detection
        </h1>
        <p className="mt-1 text-xs text-[#6F6A62]">
          Tracking {catalog.total.toLocaleString('en-IN')} English &amp; Marathi search queries
          mapped to canonical URLs across 4 districts and 8 practice areas. Live rank positions stay
          `not_observed` until GSC/Bing sync completes.
        </p>
      </div>

      <section className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <h2 className="font-serif text-xl font-medium text-[#171717]">
          Keyword Cannibalization Groups ({cannibalizationGsc.length})
        </h2>
        {cannibalizationGsc.length === 0 ? (
          <p className="mt-2 text-xs text-[#6F6A62]">
            No verified multi-URL impression splits detected yet — connect Google Search Console or
            Bing Webmaster to analyze live query impression overlap.
          </p>
        ) : null}
      </section>

      <div className="overflow-x-auto rounded-lg border border-[#171717]/12 bg-white shadow-xs">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="border-b border-[#171717]/12 bg-[#F2EADF]/60 text-[11px] uppercase tracking-wider text-[#6F6A62]">
            <tr>
              <th className="px-4 py-3 font-semibold">Query</th>
              <th className="px-3 py-3 font-semibold">Locale</th>
              <th className="px-3 py-3 font-semibold">Brand</th>
              <th className="px-3 py-3 font-semibold">Intent</th>
              <th className="px-3 py-3 font-semibold">Target Canonical Path</th>
              <th className="px-3 py-3 font-semibold">Ranking Bucket</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#171717]/8">
            {catalog.items.map((item, idx) => (
              <tr key={`${item.locale}-${item.normalizedQuery}-${idx}`}>
                <td className="px-4 py-2.5 text-[#171717]">{item.queryText}</td>
                <td className="px-3 py-2.5 uppercase text-[#6F6A62]">{item.locale}</td>
                <td className="px-3 py-2.5 text-[#6F6A62]">{item.brandClass}</td>
                <td className="px-3 py-2.5 text-[#6F6A62]">{item.searchIntent}</td>
                <td className="px-3 py-2.5 font-mono text-[11px] text-[#171717]">
                  {item.targetPath}
                </td>
                <td className="px-3 py-2.5">
                  <span className="rounded bg-[#F2EADF] px-2 py-0.5 text-[10px] font-medium text-[#7D5F32]">
                    not_observed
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
