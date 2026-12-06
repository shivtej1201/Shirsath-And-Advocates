import React from 'react';
import { getTechnicalMonitorSnapshot } from '@/lib/seo-intelligence/technical-monitor';

export const dynamic = 'force-dynamic';

export default async function AdminSeoTechnicalPage() {
  const tech = getTechnicalMonitorSnapshot();

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <h1 className="font-serif text-3xl font-medium text-[#171717]">
          Technical SEO Monitor &amp; Repository Audit Gates
        </h1>
        <p className="mt-1 text-xs text-[#6F6A62]">
          Checked {tech.checkedPagesCount} canonical pages. Open baseline technical issues:{' '}
          <strong className="text-[#171717]">{tech.openIssuesCount}</strong>.
        </p>
      </div>

      <section className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <h2 className="font-serif text-xl font-medium text-[#171717]">
          Mandatory Quality &amp; Regulatory Audit Gates
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {tech.staticAuditGates.map((gate) => (
            <div
              key={gate.gate}
              className="rounded-md border border-[#171717]/10 bg-[#FAF9F6] p-3 text-xs"
            >
              <p className="font-semibold text-[#171717]">{gate.gate}</p>
              <p className="mt-1 font-mono text-[11px] text-[#7D5F32]">{gate.command}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <h2 className="font-serif text-xl font-medium text-[#171717]">
          Detected Technical Issues ({tech.issues.length})
        </h2>
        {tech.issues.length === 0 ? (
          <p className="mt-2 text-xs text-emerald-900">
            Zero structural canonical/title/meta/heading gaps found across all 742 canonical pages.
          </p>
        ) : (
          <ul className="mt-3 space-y-2 text-xs">
            {tech.issues.map((issue) => (
              <li key={`${issue.issueKey}-${issue.affectedPath}`} className="rounded bg-[#FAF9F6] p-3">
                <span className="font-mono font-semibold">{issue.affectedPath}</span> —{' '}
                {issue.issueType} ({issue.severity}, {issue.status})
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
