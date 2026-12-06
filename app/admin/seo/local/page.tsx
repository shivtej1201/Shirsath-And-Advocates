import React from 'react';
import { getLocalSeoIntelligenceSummary } from '@/lib/seo-intelligence/local-intelligence';

export const dynamic = 'force-dynamic';

export default async function AdminSeoLocalPage() {
  const local = getLocalSeoIntelligenceSummary();

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <h1 className="font-serif text-3xl font-medium text-[#171717]">
          Local District &amp; Single-Office NAP Intelligence
        </h1>
        <p className="mt-1 text-xs text-[#6F6A62]">
          {local.districts.length} districts and {local.locations.length} approved service
          locations coordinated through one central office (`{local.singleOfficeRule.verifiedAddress}`, PIN{' '}
          <strong className="text-[#171717]">{local.singleOfficeRule.verifiedPin}</strong>).
        </p>
        <div className="mt-3 rounded border border-amber-700/30 bg-amber-50 px-3 py-2 text-xs text-amber-950">
          External audit note: {local.singleOfficeRule.knownExternalDiscrepancy}
        </div>
      </div>

      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {local.districts.map((d) => (
          <div key={d.districtSlug} className="rounded-lg border border-[#171717]/12 bg-white p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7D5F32]">
              {d.districtSlug}
            </p>
            <h2 className="mt-1 font-serif text-xl font-medium text-[#171717]">
              {d.districtNameEn} · {d.districtNameMr}
            </h2>
            <p className="mt-2 text-xs text-[#171717]">Lead: {d.assignedAdvocateEn}</p>
            <p className="mt-0.5 text-xs text-[#6F6A62]">
              {d.indexableLocationCount}/{d.locationCount} indexable locations
            </p>
            <p className="mt-2 text-[11px] text-[#6F6A62]">{d.externalNotes}</p>
          </div>
        ))}
      </section>

      <div className="overflow-x-auto rounded-lg border border-[#171717]/12 bg-white shadow-xs">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="border-b border-[#171717]/12 bg-[#F2EADF]/60 text-[11px] uppercase text-[#6F6A62]">
            <tr>
              <th className="px-4 py-3 font-semibold">Location (EN / MR)</th>
              <th className="px-3 py-3 font-semibold">District</th>
              <th className="px-3 py-3 font-semibold">Responsible Advocate</th>
              <th className="px-3 py-3 font-semibold">EN Path</th>
              <th className="px-3 py-3 font-semibold">MR Path</th>
              <th className="px-3 py-3 font-semibold">Indexable</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#171717]/8">
            {local.locations.map((loc) => (
              <tr key={loc.locationSlug}>
                <td className="px-4 py-2.5 text-[#171717]">
                  {loc.nameEn} · {loc.nameMr}
                </td>
                <td className="px-3 py-2.5 uppercase text-[#6F6A62]">{loc.districtSlug}</td>
                <td className="px-3 py-2.5 text-[#171717]">{loc.assignedAdvocateEn}</td>
                <td className="px-3 py-2.5 font-mono text-[11px]">{loc.enHref}</td>
                <td className="px-3 py-2.5 font-mono text-[11px]">{loc.mrHref}</td>
                <td className="px-3 py-2.5">{loc.indexable ? 'Indexable' : 'Noindex'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
