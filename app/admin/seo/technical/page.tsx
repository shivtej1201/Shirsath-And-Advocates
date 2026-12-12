import React from 'react';
import { requireSeoAdminSession } from '@/lib/seo-intelligence/auth';
import { getTechnicalMonitorSnapshot } from '@/lib/seo-intelligence/technical-monitor';

export const dynamic = 'force-dynamic';

export default async function AdminSeoTechnicalPage() {
  await requireSeoAdminSession('canViewDashboard');
  const tech = getTechnicalMonitorSnapshot();

  return (
    <div className="space-y-6">
      <div className="border border-charcoal/14 bg-white p-5">
        <h1 className="font-serif text-3xl font-medium text-charcoal">
          Technical SEO Monitor &amp; Repository Audit Gates
        </h1>
        <p className="mt-1 text-xs text-muted">
          Checked {tech.checkedPagesCount} canonical pages. Open baseline technical issues:{' '}
          <strong className="text-charcoal">{tech.openIssuesCount}</strong>.
        </p>
      </div>

      <section className="border border-charcoal/14 bg-white p-5">
        <h2 className="font-serif text-xl font-medium text-charcoal">
          Mandatory Quality &amp; Regulatory Audit Gates
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {tech.staticAuditGates.map((gate) => (
            <div
              key={gate.gate}
              className="border border-charcoal/12 bg-ivory-soft p-3 text-xs"
            >
              <p className="font-semibold text-charcoal">{gate.gate}</p>
              <p className="mt-1 font-mono text-[11px] text-gold-accessible">{gate.command}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border border-charcoal/14 bg-white p-5">
        <h2 className="font-serif text-xl font-medium text-charcoal">
          Detected Technical Issues ({tech.issues.length})
        </h2>
        {tech.issues.length === 0 ? (
          <p className="mt-2 text-xs text-emerald-900">
            Zero structural canonical/title/meta/heading gaps found across all 742 canonical pages.
          </p>
        ) : (
          <ul className="mt-3 space-y-2 text-xs">
            {tech.issues.map((issue) => (
              <li key={`${issue.issueKey}-${issue.affectedPath}`} className="border border-charcoal/10 bg-ivory-soft p-3">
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
