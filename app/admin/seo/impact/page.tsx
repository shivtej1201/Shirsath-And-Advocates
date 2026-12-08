import React from 'react';
import { buildBaselineGrowthDiffCatalog } from '@/lib/seo-intelligence/growth/diff-workflow';
import { discoverGrowthOpportunities } from '@/lib/seo-intelligence/growth/discovery-and-intent';
import { evaluatePostPublicationImpact } from '@/lib/seo-intelligence/growth/impact-tracker';
import {
  analyzeInternalLinkHealth,
  buildVerifiedStatutorySourceLedger,
  generateInternalLinkRecommendations,
} from '@/lib/seo-intelligence/growth/sources-and-links';

export const dynamic = 'force-dynamic';

export default async function AdminSeoGrowthImpactPage() {
  const signals = discoverGrowthOpportunities(20);
  const diffs = buildBaselineGrowthDiffCatalog();
  const measurements = diffs.map((diff) => evaluatePostPublicationImpact({ diff, windowDays: 28 }));
  const sources = buildVerifiedStatutorySourceLedger();
  const links = generateInternalLinkRecommendations(24);
  const linkHealth = analyzeInternalLinkHealth();

  return (
    <div className="space-y-6">
      <div className="border border-charcoal/14 bg-white p-5">
        <h1 className="font-serif text-3xl font-medium text-charcoal">
          Phase 4 · Discovery Signals, Internal Linking &amp; Measured Impact Attribution
        </h1>
        <p className="mt-1 text-xs text-muted">
          Fair before/after impact evaluation (`unmeasured_pending_provider` until GSC/Bing
          telemetry connects), multi-signal Stage 1 opportunity discovery ({signals.length} signals),
          Stage 5 statutory/Marathi verification, and Stage 7 internal link graph diagnostics.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-4">
        <div className="border border-charcoal/14 bg-white p-4 text-xs">
          <p className="text-muted">Checked Canonical Pages</p>
          <p className="mt-1 text-2xl font-semibold text-charcoal">{linkHealth.totalCheckedPages}</p>
        </div>
        <div className="border border-charcoal/14 bg-white p-4 text-xs">
          <p className="text-muted">Orphan Pages</p>
          <p className="mt-1 text-2xl font-semibold text-charcoal">{linkHealth.orphanCount}</p>
        </div>
        <div className="border border-charcoal/14 bg-white p-4 text-xs">
          <p className="text-muted">Weak Inbound Pages</p>
          <p className="mt-1 text-2xl font-semibold text-charcoal">{linkHealth.weakInboundCount}</p>
        </div>
        <div className="border border-charcoal/14 bg-white p-4 text-xs">
          <p className="text-muted">Broken Internal References</p>
          <p className="mt-1 text-2xl font-semibold text-emerald-900">
            {linkHealth.brokenReferencesCount}
          </p>
        </div>
      </section>

      <section className="border border-charcoal/14 bg-white p-5">
        <h2 className="font-serif text-xl font-medium text-charcoal">
          Post-Publication Impact &amp; Causal Evidence Guard ({measurements.length})
        </h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="border-b border-charcoal/14 bg-ivory-deep/60 text-[11px] uppercase text-muted">
              <tr>
                <th className="px-3 py-2">Diff Code</th>
                <th className="px-3 py-2">Canonical Path</th>
                <th className="px-3 py-2">Window</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Causal Confidence</th>
                <th className="px-3 py-2">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal/10">
              {measurements.map((m) => (
                <tr key={m.diffCode}>
                  <td className="px-3 py-2 font-mono">{m.diffCode}</td>
                  <td className="px-3 py-2 font-mono text-[11px]">{m.canonicalPath}</td>
                  <td className="px-3 py-2">{m.windowDays}d</td>
                  <td className="px-3 py-2">
                    <span className="border border-amber-700/20 bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-900">
                      {m.measurementStatus}
                    </span>
                  </td>
                  <td className="px-3 py-2 font-mono text-[11px] text-muted">
                    {m.causalConfidence}
                  </td>
                  <td className="px-3 py-2">{m.learningOutcome}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="border border-charcoal/14 bg-white p-5">
          <h2 className="font-serif text-xl font-medium text-charcoal">
            Verified Statutory &amp; Court Source Ledger ({sources.length})
          </h2>
          <ul className="mt-3 space-y-2 text-xs">
            {sources.map((src) => (
              <li
                key={`${src.canonicalPath}-${src.sourceUrl}`}
                className="border border-charcoal/12 bg-ivory-soft p-3"
              >
                <p className="font-semibold text-charcoal">{src.sourceTitle}</p>
                <p className="mt-0.5 font-mono text-[11px] text-gold-accessible">
                  {src.canonicalPath} · {src.jurisdiction}
                  {src.marathiAccuracyChecked ? ' · MR Verified' : ''}
                </p>
                <p className="mt-1 text-muted">{src.verificationNote}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="border border-charcoal/14 bg-white p-5">
          <h2 className="font-serif text-xl font-medium text-charcoal">
            Bilingual Internal Linking Queue ({links.length})
          </h2>
          <ul className="mt-3 space-y-2 text-xs">
            {links.slice(0, 10).map((lnk, idx) => (
              <li
                key={`${lnk.sourcePath}-${lnk.targetPath}-${idx}`}
                className="border border-charcoal/12 bg-ivory-soft p-3"
              >
                <p className="font-mono text-[11px] text-charcoal">
                  {lnk.sourcePath} → {lnk.targetPath}
                </p>
                <p className="mt-1 text-muted">
                  Anchor: &ldquo;{lnk.anchorText}&rdquo; · {lnk.issueType} · Score{' '}
                  {lnk.priorityScore}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
