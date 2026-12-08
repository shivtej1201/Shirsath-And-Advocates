import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { describe, expect, it } from 'vitest';

const execFileAsync = promisify(execFile);

describe('Phase 18 — Disposable PostgreSQL 19 Migration, RLS, Grants, Triggers & Transaction Validation', () => {
  it('applies all 7 migrations cleanly, passes idempotency, enforces RLS/role denials, triggers immutability, and rolls back partial failures cleanly', async () => {
    const { stdout } = await execFileAsync(
      process.execPath,
      ['scripts/test-disposable-postgres.mjs'],
      {
        cwd: process.cwd(),
        encoding: 'utf8',
        timeout: 30_000,
      }
    );

    const parsed = JSON.parse(stdout) as {
      status: string;
      engine: string;
      migrationsAppliedInOrder: string[];
      idempotentReapplicationPassed: boolean;
      cleanDbMinimalPrereqsPassed: boolean;
      rlsEnabledTables: string[];
      rlsDenialChecksPassed: number;
      functionPrivilegeChecksPassed: number;
      foreignKeyChecksPassed: number;
      serviceRoleAccessPassed: boolean;
      immutabilityTriggerChecksPassed: number;
      checkConstraintChecksPassed: number;
      lifecycleAndRpcChecksPassed: number;
      partialFailureRollbackVerified: boolean;
      migrationRollbackStrategyVerified: boolean;
    };

    expect(parsed.status).toBe('PASS');
    expect(parsed.migrationsAppliedInOrder).toEqual([
      '202612010001_contact_enquiry_consent.sql',
      '202612060001_seo_command_center.sql',
      '202612060002_seo_growth_engine.sql',
      '202612060003_seo_digital_authority.sql',
      '202612070001_search_research_expansion.sql',
      '202612080001_bilingual_adjudication_and_workflow.sql',
      '202612080002_adjudication_transactions_and_locks.sql',
    ]);
    expect(parsed.idempotentReapplicationPassed).toBe(true);
    expect(parsed.cleanDbMinimalPrereqsPassed).toBe(true);
    expect(parsed.rlsEnabledTables).toEqual([
      'seo_bilingual_draft_workflows',
      'seo_bilingual_workflow_history',
      'seo_legal_finding_adjudication_history',
      'seo_legal_finding_adjudications',
    ]);
    expect(parsed.rlsDenialChecksPassed).toBe(36);
    expect(parsed.functionPrivilegeChecksPassed).toBe(14);
    expect(parsed.foreignKeyChecksPassed).toBeGreaterThanOrEqual(6);
    expect(parsed.serviceRoleAccessPassed).toBe(true);
    expect(parsed.immutabilityTriggerChecksPassed).toBe(4);
    expect(parsed.checkConstraintChecksPassed).toBe(5);
    expect(parsed.lifecycleAndRpcChecksPassed).toBe(15);
    expect(parsed.partialFailureRollbackVerified).toBe(true);
    expect(parsed.migrationRollbackStrategyVerified).toBe(true);
  }, 30_000);
});
