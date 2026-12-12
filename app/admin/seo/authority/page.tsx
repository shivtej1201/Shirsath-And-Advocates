import React from 'react';
import { AuthorityWorkspaceClient } from '@/components/admin/AuthorityWorkspaceClient';
import { ADMIN_TABLE_BODY_CLASSES, ADMIN_TABLE_HEAD_CLASSES } from '@/components/common/FormPrimitives';
import { requireSeoAdminSession } from '@/lib/seo-intelligence/auth';
import {
  auditEntityParityAgainstObserved,
  buildCanonicalAuthorityEntityGraph,
} from '@/lib/seo-intelligence/authority/entity-graph';
import { getBaselineNapListingsAndSources } from '@/lib/seo-intelligence/authority/nap-and-backlinks';
import { buildBaselineExternalActionsQueue } from '@/lib/seo-intelligence/authority/review-workflow';

export const dynamic = 'force-dynamic';

export default async function AdminSeoAuthorityPage() {
  const session = await requireSeoAdminSession('canViewDashboard');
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
      <div className="border border-charcoal/14 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-accessible">
              Phase 5 · Digital Authority, Entity Graph &amp; Trust Governance
            </p>
            <h1 className="mt-1 font-serif text-3xl font-medium text-charcoal">
              Entity Consistency, NAP Audits &amp; Official Source Verification
            </h1>
            <p className="mt-1 text-xs text-muted">
              {graph.nodes.length} canonical entity nodes (firm, 3 advocates, 8 practices, 4
              districts, 39 locations, 26 legal topics, 1 central office) and {graph.edges.length}{' '}
              verified relationships anchored on {graph.verifiedFacts.verifiedAddress} (last
              verified: {graph.verifiedFacts.verifiedAt.slice(0, 10)}).
            </p>
          </div>
          <span className="border border-emerald-700/20 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900">
            Entity Parity: {siteParity.parityScore}% · Mismatches: {siteParity.mismatches.length}
          </span>
        </div>
      </div>

      <section aria-label="Digital authority telemetry overview" className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <div className="border border-charcoal/14 bg-white p-4 text-xs">
          <p className="text-muted">Verified Mentions</p>
          <p className="mt-1 text-xl font-semibold text-charcoal">0</p>
          <p className="mt-0.5 text-[10px] text-muted">Pending custom-domain crawl</p>
        </div>
        <div className="border border-charcoal/14 bg-white p-4 text-xs">
          <p className="text-muted">Unverified Mentions</p>
          <p className="mt-1 text-xl font-semibold text-charcoal">0</p>
          <p className="mt-0.5 text-[10px] text-muted">Verified vs unverified isolated</p>
        </div>
        <div className="border border-charcoal/14 bg-white p-4 text-xs">
          <p className="text-muted">NAP Discrepancies</p>
          <p className="mt-1 text-xl font-semibold text-amber-800">
            {napAndSources.baselineNap.filter((n) => n.discrepancyStatus !== 'consistent').length}
          </p>
          <p className="mt-0.5 text-[10px] text-muted">Checked 2026-12-06</p>
        </div>
        <div className="border border-charcoal/14 bg-white p-4 text-xs">
          <p className="text-muted">Referring Domains / Lost / Suspicious</p>
          <p className="mt-1 text-xl font-semibold text-charcoal">0 / 0 / 0</p>
          <p className="mt-0.5 text-[10px] text-muted">Awaiting external sync</p>
        </div>
        <div className="border border-charcoal/14 bg-white p-4 text-xs">
          <p className="text-muted">Official Legal Sources</p>
          <p className="mt-1 text-xl font-semibold text-emerald-900">
            {napAndSources.officialSources.length}
          </p>
          <p className="mt-0.5 text-[10px] text-muted">Verified 2026-12-06</p>
        </div>
        <div className="border border-charcoal/14 bg-white p-4 text-xs">
          <p className="text-muted">Pending Approvals</p>
          <p className="mt-1 text-xl font-semibold text-gold-accessible">{actions.length}</p>
          <p className="mt-0.5 text-[10px] text-muted">Human owner gated</p>
        </div>
      </section>

      <section className="border border-charcoal/14 bg-white p-5">
        <h2 className="font-serif text-xl font-medium text-charcoal">
          Third-Party NAP Consistency &amp; Pimpalner PIN Audits
        </h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <caption className="sr-only">Third-party NAP consistency and Pimpalner PIN audit table</caption>
            <thead className={ADMIN_TABLE_HEAD_CLASSES}>
              <tr>
                <th scope="col" className="px-3 py-2 font-semibold">Directory / Platform</th>
                <th scope="col" className="px-3 py-2 font-semibold">Observed PIN</th>
                <th scope="col" className="px-3 py-2 font-semibold">Branch Claim</th>
                <th scope="col" className="px-3 py-2 font-semibold">Status</th>
                <th scope="col" className="px-3 py-2 font-semibold">Last Checked</th>
                <th scope="col" className="px-3 py-2 font-semibold">Evidence &amp; Notes</th>
              </tr>
            </thead>
            <tbody className={ADMIN_TABLE_BODY_CLASSES}>
              {napAndSources.baselineNap.map((item) => (
                <tr key={item.directoryName}>
                  <td className="px-3 py-2 font-medium text-charcoal">{item.directoryName}</td>
                  <td className="px-3 py-2 font-mono">{item.observedPin ?? 'N/A'}</td>
                  <td className="px-3 py-2">{item.claimsExternalBranch ? 'FLAGGED' : 'None'}</td>
                  <td className="px-3 py-2">
                    <span
                      className={`px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        item.discrepancyStatus === 'consistent'
                          ? 'border border-emerald-700/20 bg-emerald-50 text-emerald-900'
                          : 'border border-amber-700/25 bg-amber-100 text-amber-900'
                      }`}
                    >
                      {item.discrepancyStatus}
                    </span>
                  </td>
                  <td className="px-3 py-2 font-mono text-[11px] text-muted">
                    {item.lastCheckedAt.slice(0, 10)}
                  </td>
                  <td className="px-3 py-2 text-muted">{item.discrepancyNotes}</td>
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

      <section className="border border-charcoal/14 bg-white p-5">
        <h2 className="font-serif text-xl font-medium text-charcoal">
          Reputation &amp; Accuracy Observations ({napAndSources.reputationObservations.length})
        </h2>
        <div className="mt-3 space-y-2 text-xs">
          {napAndSources.reputationObservations.map((obs) => (
            <div key={obs.riskKey} className="border-l-2 border-amber-700 bg-amber-50/70 p-3">
              <p className="font-semibold text-charcoal">
                [{obs.classification}] {obs.description}
              </p>
              <p className="mt-1 font-mono text-[11px] text-muted">
                Status: {obs.verificationStatus} · Detected: {obs.detectedAt.slice(0, 10)} · Evidence:{' '}
                {obs.evidenceUrl ?? 'N/A'}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="border border-charcoal/14 bg-white p-5">
        <h2 className="font-serif text-xl font-medium text-charcoal">
          Official Legal-Source Freshness Registry ({napAndSources.officialSources.length})
        </h2>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {napAndSources.officialSources.map((src) => (
            <div
              key={src.sourceUrl}
              className="border border-charcoal/12 bg-ivory-soft p-3 text-xs"
            >
              <p className="font-semibold text-charcoal">{src.sourceName}</p>
              <p className="mt-1 font-mono text-[11px] text-gold-accessible">
                {src.category} · Verified {src.lastVerifiedAt.slice(0, 10)}
              </p>
              <p className="mt-1 text-charcoal">{src.topic}</p>
              <p className="mt-1 text-[11px] text-muted">{src.nonEndorsementNotice}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
