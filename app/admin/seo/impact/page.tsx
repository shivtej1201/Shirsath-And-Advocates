import React from 'react';
import { buildBaselineGrowthDiffCatalog } from '@/lib/seo-intelligence/growth/diff-workflow';
import { evaluatePostPublicationImpact } from '@/lib/seo-intelligence/growth/impact-tracker';
import {
  buildVerifiedStatutorySourceLedger,
  generateInternalLinkRecommendations,
} from '@/lib/seo-intelligence/growth/sources-and-links';

export const dynamic = 'force-dynamic';

export default async function AdminSeoGrowthImpactPage() {
  const diffs = buildBaselineGrowthDiffCatalog();
  const measurements = diffs.map((diff) => evaluatePostPublicationImpact({ diff, windowDays: 28 }));
  const sources = buildVerifiedStatutorySourceLedger();
  const links = generateInternalLinkRecommendations(24);

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <h1 className="font-serif text-3xl font-medium text-[#171717]">
          Phase 4 · Measured Growth Impact, Source Verification &amp; Internal Links
        </h1>
        <p className="mt-1 text-xs text-[#6F6A62]">
          Tracks 7/14/28-day search impact after controlled change publication (`unmeasured_pending_provider`
          when GSC/Bing telemetry is disconnected), statutory/eCourts source verification ledger,
          and bilingual internal-linking queue.
        </p>
      </div>

      <section className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <h2 className="font-serif text-xl font-medium text-[#171717]">
          Post-Publication Impact &amp; Learning Tracker ({measurements.length})
        </h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="border-b border-[#171717]/12 bg-[#F2EADF]/60 text-[11px] uppercase text-[#6F6A62]">
              <tr>
                <th className="px-3 py-2">Diff Code</th>
                <th className="px-3 py-2">Canonical Path</th>
                <th className="px-3 py-2">Window</th>
                <th className="px-3 py-2">Measurement Status</th>
                <th className="px-3 py-2">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#171717]/8">
              {measurements.map((m) => (
                <tr key={m.diffCode}>
                  <td className="px-3 py-2 font-mono">{m.diffCode}</td>
                  <td className="px-3 py-2 font-mono text-[11px]">{m.canonicalPath}</td>
                  <td className="px-3 py-2">{m.windowDays}d</td>
                  <td className="px-3 py-2">
                    <span className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-900">
                      {m.measurementStatus}
                    </span>
                  </td>
                  <td className="px-3 py-2">{m.learningOutcome}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-[#171717]/12 bg-white p-5">
          <h2 className="font-serif text-xl font-medium text-[#171717]">
            Verified Statutory &amp; Court Source Ledger ({sources.length})
          </h2>
          <ul className="mt-3 space-y-2 text-xs">
            {sources.map((src) => (
              <li
                key={`${src.canonicalPath}-${src.sourceUrl}`}
                className="rounded border border-[#171717]/10 bg-[#FAF9F6] p-3"
              >
                <p className="font-semibold text-[#171717]">{src.sourceTitle}</p>
                <p className="mt-0.5 font-mono text-[11px] text-[#7D5F32]">
                  {src.canonicalPath} · {src.authorityTier}
                </p>
                <p className="mt-1 text-[#6F6A62]">{src.verificationNote}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-lg border border-[#171717]/12 bg-white p-5">
          <h2 className="font-serif text-xl font-medium text-[#171717]">
            Bilingual Internal Linking Queue ({links.length})
          </h2>
          <ul className="mt-3 space-y-2 text-xs">
            {links.slice(0, 10).map((lnk, idx) => (
              <li
                key={`${lnk.sourcePath}-${lnk.targetPath}-${idx}`}
                className="rounded border border-[#171717]/10 bg-[#FAF9F6] p-3"
              >
                <p className="font-mono text-[11px] text-[#171717]">
                  {lnk.sourcePath} → {lnk.targetPath}
                </p>
                <p className="mt-1 text-[#6F6A62]">
                  Anchor: &ldquo;{lnk.anchorText}&rdquo; · Score {lnk.priorityScore}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
