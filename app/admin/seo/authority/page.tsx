import React from 'react';
import { AuthorityWorkspaceClient } from '@/components/admin/AuthorityWorkspaceClient';
import { getOptionalSeoSession } from '@/lib/seo-intelligence/auth';
import {
  auditEntityParityAgainstObserved,
  buildCanonicalAuthorityEntityGraph,
} from '@/lib/seo-intelligence/authority/entity-graph';
import { getBaselineNapListingsAndSources } from '@/lib/seo-intelligence/authority/nap-and-backlinks';
import { buildBaselineExternalActionsQueue } from '@/lib/seo-intelligence/authority/review-workflow';

export const dynamic = 'force-dynamic';

export default async function AdminSeoAuthorityPage() {
  const session = await getOptionalSeoSession();
  const graph = buildCanonicalAuthorityEntityGraph();
  const siteParity = auditEntityParityAgainstObserved({
    firmName: graph.verifiedFacts.firmName,
    principalAdvocate: graph.verifiedFacts.principalAdvocate,
    qualifications: graph.verifiedFacts.qualifications,
    postalPin: graph.verifiedFacts.verifiedPin,
    phone: graph.verifiedFacts.verifiedPhone,
    claimsStandaloneBranch: false,
  });
  const napAndSources = getBaselineNapListingsAndSources();
  const actions = buildBaselineExternalActionsQueue();

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7D5F32]">
              Phase 5 · Digital Authority &amp; Entity Intelligence
            </p>
            <h1 className="mt-1 font-serif text-3xl font-medium text-[#171717]">
              Entity Consistency, NAP Audits &amp; Trust Governance
            </h1>
            <p className="mt-1 text-xs text-[#6F6A62]">
              {graph.nodes.length} canonical entity nodes and {graph.edges.length} verified
              relationships anchored to one physical office address (`{graph.verifiedFacts.verifiedAddress}`).
            </p>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900">
            Site Entity Parity: {siteParity.parityScore}%
          </span>
        </div>
      </div>

      <section className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <h2 className="font-serif text-xl font-medium text-[#171717]">
          Third-Party NAP Consistency &amp; Pimpalner PIN Audits
        </h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="border-b border-[#171717]/12 bg-[#F2EADF]/60 text-[11px] uppercase text-[#6F6A62]">
              <tr>
                <th className="px-3 py-2">Directory / Platform</th>
                <th className="px-3 py-2">Observed PIN</th>
                <th className="px-3 py-2">Branch Claim</th>
                <th className="px-3 py-2">Discrepancy Status</th>
                <th className="px-3 py-2">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#171717]/8">
              {napAndSources.baselineNap.map((item) => (
                <tr key={item.directoryName}>
                  <td className="px-3 py-2 font-medium text-[#171717]">{item.directoryName}</td>
                  <td className="px-3 py-2 font-mono">{item.observedPin ?? 'N/A'}</td>
                  <td className="px-3 py-2">{item.claimsExternalBranch ? 'FLAGGED' : 'None'}</td>
                  <td className="px-3 py-2">
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        item.discrepancyStatus === 'consistent'
                          ? 'bg-emerald-50 text-emerald-900'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {item.discrepancyStatus}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-[#6F6A62]">{item.discrepancyNotes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <AuthorityWorkspaceClient
        initialActions={actions}
        canApprove={session.permissions?.canApproveChanges ?? false}
        persisted={session.configured}
      />

      <section className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <h2 className="font-serif text-xl font-medium text-[#171717]">
          Authoritative Legal Reference Sources ({napAndSources.officialSources.length})
        </h2>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {napAndSources.officialSources.map((src) => (
            <div key={src.sourceUrl} className="rounded border border-[#171717]/10 bg-[#FAF9F6] p-3 text-xs">
              <p className="font-semibold text-[#171717]">{src.sourceName}</p>
              <p className="mt-1 font-mono text-[11px] text-[#7D5F32]">{src.category}</p>
              <p className="mt-1 text-[#6F6A62]">{src.verificationNote}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
