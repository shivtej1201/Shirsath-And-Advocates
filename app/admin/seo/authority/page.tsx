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
              Phase 5 · Digital Authority, Entity Graph &amp; Trust Governance
            </p>
            <h1 className="mt-1 font-serif text-3xl font-medium text-[#171717]">
              Entity Consistency, NAP Audits &amp; Official Source Verification
            </h1>
            <p className="mt-1 text-xs text-[#6F6A62]">
              {graph.nodes.length} canonical entity nodes (`firm`, `3 advocates`, `8 practices`,
              `4 districts`, `39 locations`, `26 legal topics`, `1 central office`) and{' '}
              {graph.edges.length} verified relationships anchored on `{graph.verifiedFacts.verifiedAddress}`
              (last verified: {graph.verifiedFacts.verifiedAt.slice(0, 10)}).
            </p>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900">
            Entity Parity: {siteParity.parityScore}% · Mismatches: {siteParity.mismatches.length}
          </span>
        </div>
      </div>

      <section aria-label="Digital authority telemetry overview" className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-lg border border-[#171717]/12 bg-white p-4 text-xs">
          <p className="text-[#6F6A62]">Verified Mentions</p>
          <p className="mt-1 text-xl font-semibold text-[#171717]">0</p>
          <p className="mt-0.5 text-[10px] text-[#6F6A62]">Pending custom-domain crawl</p>
        </div>
        <div className="rounded-lg border border-[#171717]/12 bg-white p-4 text-xs">
          <p className="text-[#6F6A62]">Unverified Mentions</p>
          <p className="mt-1 text-xl font-semibold text-[#171717]">0</p>
          <p className="mt-0.5 text-[10px] text-[#6F6A62]">Verified vs unverified isolated</p>
        </div>
        <div className="rounded-lg border border-[#171717]/12 bg-white p-4 text-xs">
          <p className="text-[#6F6A62]">NAP Discrepancies</p>
          <p className="mt-1 text-xl font-semibold text-amber-800">
            {napAndSources.baselineNap.filter((n) => n.discrepancyStatus !== 'consistent').length}
          </p>
          <p className="mt-0.5 text-[10px] text-[#6F6A62]">Checked 2026-12-06</p>
        </div>
        <div className="rounded-lg border border-[#171717]/12 bg-white p-4 text-xs">
          <p className="text-[#6F6A62]">Referring Domains / Lost / Suspicious</p>
          <p className="mt-1 text-xl font-semibold text-[#171717]">0 / 0 / 0</p>
          <p className="mt-0.5 text-[10px] text-[#6F6A62]">Awaiting external sync</p>
        </div>
        <div className="rounded-lg border border-[#171717]/12 bg-white p-4 text-xs">
          <p className="text-[#6F6A62]">Official Legal Sources</p>
          <p className="mt-1 text-xl font-semibold text-emerald-900">
            {napAndSources.officialSources.length}
          </p>
          <p className="mt-0.5 text-[10px] text-[#6F6A62]">Verified 2026-12-06</p>
        </div>
        <div className="rounded-lg border border-[#171717]/12 bg-white p-4 text-xs">
          <p className="text-[#6F6A62]">Pending Approvals</p>
          <p className="mt-1 text-xl font-semibold text-[#7D5F32]">{actions.length}</p>
          <p className="mt-0.5 text-[10px] text-[#6F6A62]">Human owner gated</p>
        </div>
      </section>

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
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Last Checked</th>
                <th className="px-3 py-2">Evidence &amp; Notes</th>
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
                  <td className="px-3 py-2 font-mono text-[11px] text-[#6F6A62]">
                    {item.lastCheckedAt.slice(0, 10)}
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
          Reputation &amp; Accuracy Observations ({napAndSources.reputationObservations.length})
        </h2>
        <div className="mt-3 space-y-2 text-xs">
          {napAndSources.reputationObservations.map((obs) => (
            <div key={obs.riskKey} className="rounded border border-amber-700/25 bg-amber-50/70 p-3">
              <p className="font-semibold text-[#171717]">
                [{obs.classification}] {obs.description}
              </p>
              <p className="mt-1 font-mono text-[11px] text-[#6F6A62]">
                Status: {obs.verificationStatus} · Detected: {obs.detectedAt.slice(0, 10)} · Evidence:{' '}
                {obs.evidenceUrl ?? 'N/A'}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <h2 className="font-serif text-xl font-medium text-[#171717]">
          Official Legal-Source Freshness Registry ({napAndSources.officialSources.length})
        </h2>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {napAndSources.officialSources.map((src) => (
            <div
              key={src.sourceUrl}
              className="rounded border border-[#171717]/10 bg-[#FAF9F6] p-3 text-xs"
            >
              <p className="font-semibold text-[#171717]">{src.sourceName}</p>
              <p className="mt-1 font-mono text-[11px] text-[#7D5F32]">
                {src.category} · Verified {src.lastVerifiedAt.slice(0, 10)}
              </p>
              <p className="mt-1 text-[#171717]">{src.topic}</p>
              <p className="mt-1 text-[11px] text-[#6F6A62]">{src.nonEndorsementNotice}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
