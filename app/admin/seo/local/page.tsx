import React from 'react';
import { ADMIN_TABLE_BODY_CLASSES, ADMIN_TABLE_HEAD_CLASSES } from '@/components/common/FormPrimitives';
import { requireSeoAdminSession } from '@/lib/seo-intelligence/auth';
import { getLocalSeoIntelligenceSummary } from '@/lib/seo-intelligence/local-intelligence';

export const dynamic = 'force-dynamic';

export default async function AdminSeoLocalPage() {
  await requireSeoAdminSession('canViewDashboard');
  const local = getLocalSeoIntelligenceSummary();

  return (
    <div className="space-y-6">
      <div className="border border-charcoal/14 bg-white p-5">
        <h1 className="font-serif text-3xl font-medium text-charcoal">
          Local District &amp; Single-Office NAP Intelligence
        </h1>
        <p className="mt-1 text-xs text-muted">
          {local.districts.length} districts and {local.locations.length} approved service
          locations coordinated through one central office ({local.singleOfficeRule.verifiedAddress}, PIN{' '}
          <strong className="text-charcoal">{local.singleOfficeRule.verifiedPin}</strong>).
        </p>
        <div className="mt-3 border-l-2 border-amber-700 bg-amber-50 px-3 py-2 text-xs text-amber-950">
          External audit note: {local.singleOfficeRule.knownExternalDiscrepancy}
        </div>
      </div>

      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {local.districts.map((d) => (
          <div key={d.districtSlug} className="border border-charcoal/14 bg-white p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-accessible">
              {d.districtSlug}
            </p>
            <h2 className="mt-1 font-serif text-xl font-medium text-charcoal">
              {d.districtNameEn} · {d.districtNameMr}
            </h2>
            <p className="mt-2 text-xs text-charcoal">Lead: {d.assignedAdvocateEn}</p>
            <p className="mt-0.5 text-xs text-muted">
              {d.indexableLocationCount}/{d.locationCount} indexable locations
            </p>
            <p className="mt-2 text-[11px] text-muted">{d.externalNotes}</p>
          </div>
        ))}
      </section>

      <div className="overflow-x-auto border border-charcoal/14 bg-white">
        <table className="w-full min-w-[700px] border-collapse text-left text-xs">
          <caption className="sr-only">Approved districts and service locations intelligence table</caption>
          <thead className={ADMIN_TABLE_HEAD_CLASSES}>
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">Location (EN / MR)</th>
              <th scope="col" className="px-3 py-3 font-semibold">District</th>
              <th scope="col" className="px-3 py-3 font-semibold">Responsible Advocate</th>
              <th scope="col" className="px-3 py-3 font-semibold">EN Path</th>
              <th scope="col" className="px-3 py-3 font-semibold">MR Path</th>
              <th scope="col" className="px-3 py-3 font-semibold">Indexable</th>
            </tr>
          </thead>
          <tbody className={ADMIN_TABLE_BODY_CLASSES}>
            {local.locations.map((loc) => (
              <tr key={loc.locationSlug}>
                <td className="px-4 py-2.5 text-charcoal">
                  {loc.nameEn} · {loc.nameMr}
                </td>
                <td className="px-3 py-2.5 uppercase text-muted">{loc.districtSlug}</td>
                <td className="px-3 py-2.5 text-charcoal">{loc.assignedAdvocateEn}</td>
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
