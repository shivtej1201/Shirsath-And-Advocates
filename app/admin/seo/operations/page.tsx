import React from 'react';
import { OperationsClient } from '@/components/admin/OperationsClient';
import { requireSeoAdminSession } from '@/lib/seo-intelligence/auth';
import { listAuditLogsFromDb } from '@/lib/seo-intelligence/db';
import { getAllProviderStatuses } from '@/lib/seo-intelligence/providers/status';
import {
  SEO_WORKER_JOB_NAMES,
  listRecentWorkerRuns,
} from '@/lib/seo-intelligence/workers/runner';
import {
  buildPhase9ProductionMonitoringSnapshot,
  evaluatePhase9ApprovalBlockers,
  inspectPhase9EnvironmentAndMigrationStatus,
} from '@/lib/seo/phase9-production-readiness';

export const dynamic = 'force-dynamic';

export default async function AdminSeoOperationsPage() {
  const session = await requireSeoAdminSession('canViewDashboard');
  const providers = await getAllProviderStatuses();
  const workerData = await listRecentWorkerRuns({ limit: 30 });
  const auditLogs = await listAuditLogsFromDb(25);
  const envMigrations = inspectPhase9EnvironmentAndMigrationStatus();
  const monitors = buildPhase9ProductionMonitoringSnapshot();
  const approvalBlockers = evaluatePhase9ApprovalBlockers();

  return (
    <div className="space-y-6">
      <div className="border border-charcoal/14 bg-white p-5">
        <h1 className="font-serif text-3xl font-medium text-charcoal">
          Operations, Providers, Workers &amp; Exports
        </h1>
        <p className="mt-1 text-xs text-muted">
          Encrypted provider connections, PostgreSQL idempotent workers, Vercel Cron schedules, and
          immutable RBAC audit logs.
        </p>
      </div>

      <OperationsClient
        providers={providers}
        initialRuns={workerData.runs}
        supportedJobs={SEO_WORKER_JOB_NAMES}
        canRunWorkers={session.permissions?.canRunWorkers ?? false}
        canManageProviders={session.permissions?.canManageProviders ?? false}
        canExportReports={session.permissions?.canExportReports ?? false}
        persisted={session.configured}
      />

      <section className="border border-charcoal/14 bg-white p-5">
        <h2 className="font-serif text-xl font-medium text-charcoal">
          Phase 9 Production Readiness, Migrations &amp; Monitoring ({monitors.length} Checks)
        </h2>
        <p className="mt-1 text-xs text-muted">
          Supabase Host: {envMigrations.supabaseUrlHost ?? 'NOT_CONFIGURED'} · Service Key:{' '}
          {envMigrations.supabaseServiceRoleConfigured ? 'CONFIGURED' : 'NOT_CONFIGURED'} · CRON_SECRET:{' '}
          {envMigrations.cronSecretConfigured ? 'CONFIGURED' : 'NOT_CONFIGURED'} · Validated SQL
          Migrations: {envMigrations.migrations.length} · Outstanding Human Approval Blockers:{' '}
          {approvalBlockers.length} (0 auto-published).
        </p>
        <div className="mt-3 grid gap-2 md:grid-cols-2 text-xs">
          {monitors.map((m) => (
            <div key={m.monitorKey} className="border border-charcoal/12 bg-ivory-soft p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-charcoal">{m.monitorName}</span>
                <span className="bg-ivory-deep px-2 py-0.5 text-[10px] font-semibold uppercase text-gold-accessible">
                  {m.status}
                </span>
              </div>
              <p className="mt-1 text-muted">{m.alertMessage}</p>
              <p className="mt-1 font-mono text-[10px] text-gold-accessible">Recovery: {m.recoveryAction}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border border-charcoal/14 bg-white p-5">
        <h2 className="font-serif text-xl font-medium text-charcoal">
          Immutable Audit Ledger ({auditLogs.length})
        </h2>
        {auditLogs.length === 0 ? (
          <p className="mt-2 text-xs text-muted">
            No persisted audit entries yet (logs are recorded automatically once Supabase is
            connected).
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="border-b border-charcoal/14 bg-ivory-deep/60 text-[11px] uppercase text-muted">
                <tr>
                  <th className="px-3 py-2">Timestamp</th>
                  <th className="px-3 py-2">Action</th>
                  <th className="px-3 py-2">Resource</th>
                  <th className="px-3 py-2">Request ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal/10">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-3 py-2 text-muted">{log.created_at}</td>
                    <td className="px-3 py-2 font-mono">{log.action}</td>
                    <td className="px-3 py-2">
                      {log.resource_type}
                      {log.resource_id ? ` · ${log.resource_id}` : ''}
                    </td>
                    <td className="px-3 py-2 font-mono text-[11px] text-[#6F6A62]">
                      {log.request_id ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
