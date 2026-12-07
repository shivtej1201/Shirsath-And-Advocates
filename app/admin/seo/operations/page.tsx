import React from 'react';
import { OperationsClient } from '@/components/admin/OperationsClient';
import { getOptionalSeoSession } from '@/lib/seo-intelligence/auth';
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
  const session = await getOptionalSeoSession();
  const providers = await getAllProviderStatuses();
  const workerData = await listRecentWorkerRuns({ limit: 30 });
  const auditLogs = await listAuditLogsFromDb(25);
  const envMigrations = inspectPhase9EnvironmentAndMigrationStatus();
  const monitors = buildPhase9ProductionMonitoringSnapshot();
  const approvalBlockers = evaluatePhase9ApprovalBlockers();

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <h1 className="font-serif text-3xl font-medium text-[#171717]">
          Operations, Providers, Workers &amp; Exports
        </h1>
        <p className="mt-1 text-xs text-[#6F6A62]">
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

      <section className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <h2 className="font-serif text-xl font-medium text-[#171717]">
          Phase 9 Production Readiness, Migrations &amp; Monitoring ({monitors.length} Checks)
        </h2>
        <p className="mt-1 text-xs text-[#6F6A62]">
          Supabase Host: {envMigrations.supabaseUrlHost ?? 'NOT_CONFIGURED'} · Service Key:{' '}
          {envMigrations.supabaseServiceRoleConfigured ? 'CONFIGURED' : 'NOT_CONFIGURED'} · CRON_SECRET:{' '}
          {envMigrations.cronSecretConfigured ? 'CONFIGURED' : 'NOT_CONFIGURED'} · Validated SQL
          Migrations: {envMigrations.migrations.length} · Outstanding Human Approval Blockers:{' '}
          {approvalBlockers.length} (0 auto-published).
        </p>
        <div className="mt-3 grid gap-2 md:grid-cols-2 text-xs">
          {monitors.map((m) => (
            <div key={m.monitorKey} className="rounded border border-[#171717]/10 bg-[#FBF9F5] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#171717]">{m.monitorName}</span>
                <span className="rounded bg-[#F2EADF] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#7D5F32]">
                  {m.status}
                </span>
              </div>
              <p className="mt-1 text-[#6F6A62]">{m.alertMessage}</p>
              <p className="mt-1 font-mono text-[10px] text-[#7D5F32]">Recovery: {m.recoveryAction}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <h2 className="font-serif text-xl font-medium text-[#171717]">
          Immutable Audit Ledger ({auditLogs.length})
        </h2>
        {auditLogs.length === 0 ? (
          <p className="mt-2 text-xs text-[#6F6A62]">
            No persisted audit entries yet (logs are recorded automatically once Supabase is
            connected).
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="border-b border-[#171717]/12 bg-[#F2EADF]/60 text-[11px] uppercase text-[#6F6A62]">
                <tr>
                  <th className="px-3 py-2">Timestamp</th>
                  <th className="px-3 py-2">Action</th>
                  <th className="px-3 py-2">Resource</th>
                  <th className="px-3 py-2">Request ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#171717]/8">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-3 py-2 text-[#6F6A62]">{log.created_at}</td>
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
