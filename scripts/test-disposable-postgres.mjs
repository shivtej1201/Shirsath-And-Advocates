/**
 * Phase 18 Disposable PostgreSQL 19 Migration, RLS, Grants, Immutability Trigger & Transaction Validator
 *
 * Spins up a completely isolated, ephemeral PostgreSQL 19 cluster under os.tmpdir() on an unused
 * loopback TCP port, runs all migrations, checks idempotency, clean DB isolation, constraints,
 * RLS & role denials (anon/authenticated vs service_role), append-only triggers, transactional
 * RPCs, rollback on partial failure, and migration teardown rollback, then destroys the temp cluster.
 *
 * NEVER connects to or touches production Supabase or any external database.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

const PG_BIN_DIR = process.env.PG_BIN_DIR || 'C:\\Program Files\\PostgreSQL\\19\\bin';
const INITDB = path.join(PG_BIN_DIR, process.platform === 'win32' ? 'initdb.exe' : 'initdb');
const PG_CTL = path.join(PG_BIN_DIR, process.platform === 'win32' ? 'pg_ctl.exe' : 'pg_ctl');
const PSQL = path.join(PG_BIN_DIR, process.platform === 'win32' ? 'psql.exe' : 'psql');
const MIGRATIONS_DIR = path.resolve(process.cwd(), 'supabase', 'migrations');

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Disposable PostgreSQL validation failed: ${message}`);
  }
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (!address || typeof address === 'string') {
        server.close(() => reject(new Error('Could not resolve ephemeral port')));
        return;
      }
      const port = address.port;
      server.close(() => resolve(port));
    });
  });
}

function runPsqlSql(port, database, sql) {
  try {
    return execFileSync(
      PSQL,
      ['-h', '127.0.0.1', '-p', String(port), '-U', 'postgres', '-d', database, '-X', '-q', '-t', '-A', '-v', 'ON_ERROR_STOP=1'],
      { input: sql, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }
    ).trim();
  } catch (err) {
    const stderr = err?.stderr ? String(err.stderr) : '';
    throw new Error(`psql error on ${database}: ${stderr || err.message}`);
  }
}

function runPsqlFile(port, database, filePath) {
  try {
    return execFileSync(
      PSQL,
      ['-h', '127.0.0.1', '-p', String(port), '-U', 'postgres', '-d', database, '-X', '-q', '-v', 'ON_ERROR_STOP=1', '-f', filePath],
      { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }
    );
  } catch (err) {
    const stderr = err?.stderr ? String(err.stderr) : '';
    throw new Error(`psql file error on ${path.basename(filePath)}: ${stderr || err.message}`);
  }
}

async function main() {
  assert(fs.existsSync(INITDB) && fs.existsSync(PG_CTL) && fs.existsSync(PSQL), `PostgreSQL binaries missing in ${PG_BIN_DIR}`);

  const migrationFiles = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort();
  assert(migrationFiles.length === 7, `Expected 7 migrations in order, found ${migrationFiles.length}`);

  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'shirsath-pg19-disposable-'));
  const pgData = path.join(tempRoot, 'data');
  const pgLog = path.join(tempRoot, 'postgres.log');
  const port = await getFreePort();
  let started = false;

  const report = {
    engine: 'PostgreSQL 19 (Local Disposable Cluster)',
    port,
    migrationsAppliedInOrder: migrationFiles,
    idempotentReapplicationPassed: false,
    cleanDbMinimalPrereqsPassed: false,
    rlsEnabledTables: [],
    rlsDenialChecksPassed: 0,
    functionPrivilegeChecksPassed: 0,
    foreignKeyChecksPassed: 0,
    serviceRoleAccessPassed: false,
    immutabilityTriggerChecksPassed: 0,
    checkConstraintChecksPassed: 0,
    lifecycleAndRpcChecksPassed: 0,
    partialFailureRollbackVerified: false,
    migrationRollbackStrategyVerified: false,
  };

  try {
    execFileSync(INITDB, ['-D', pgData, '-U', 'postgres', '-A', 'trust', '-E', 'UTF8', '--no-sync'], {
      stdio: 'ignore',
    });

    execFileSync(
      PG_CTL,
      ['-D', pgData, '-l', pgLog, '-o', `-p ${port} -h 127.0.0.1`, '-w', 'start'],
      { stdio: 'ignore' }
    );
    started = true;

    // 1. Create Supabase-compatible roles in disposable cluster
    runPsqlSql(
      port,
      'postgres',
      `
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN CREATE ROLE anon NOLOGIN; END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN CREATE ROLE authenticated NOLOGIN; END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN CREATE ROLE service_role NOLOGIN BYPASSRLS; END IF;
      END $$;
      CREATE DATABASE shirsath_full_chain;
      CREATE DATABASE shirsath_clean_min;
      `
    );

    runPsqlSql(
      port,
      'shirsath_full_chain',
      `GRANT USAGE ON SCHEMA public TO service_role;`
    );

    // 2. Apply all 7 migrations in order to shirsath_full_chain
    for (const file of migrationFiles) {
      runPsqlFile(port, 'shirsath_full_chain', path.join(MIGRATIONS_DIR, file));
    }

    // 3. Reapply Phase 17 & 18 migrations to prove idempotency
    runPsqlFile(
      port,
      'shirsath_full_chain',
      path.join(MIGRATIONS_DIR, '202612080001_bilingual_adjudication_and_workflow.sql')
    );
    runPsqlFile(
      port,
      'shirsath_full_chain',
      path.join(MIGRATIONS_DIR, '202612080002_adjudication_transactions_and_locks.sql')
    );
    report.idempotentReapplicationPassed = true;

    // 4. Verify RLS enabled across Phase 17 & 18 tables + check constraints + FKs
    const rlsTablesRaw = runPsqlSql(
      port,
      'shirsath_full_chain',
      `
      SELECT relname || ':' || relrowsecurity::text
      FROM pg_class
      WHERE relnamespace = 'public'::regnamespace
        AND relname IN (
          'seo_bilingual_draft_workflows',
          'seo_legal_finding_adjudications',
          'seo_legal_finding_adjudication_history',
          'seo_bilingual_workflow_history'
        )
      ORDER BY relname;
      `
    );
    const rlsLines = rlsTablesRaw.split(/\r?\n/).filter(Boolean);
    assert(rlsLines.length === 4 && rlsLines.every((l) => l.endsWith(':true')), `Expected 4 RLS-enabled tables, got ${rlsLines.join(', ')}`);
    report.rlsEnabledTables = rlsLines.map((l) => l.split(':')[0]);

    // 5. Verify check constraints, FK rules, and state restrictions via PL/pgSQL assertions
    const checksResult = runPsqlSql(
      port,
      'shirsath_full_chain',
      `
      DO $$
      DECLARE
        v_caught integer := 0;
        v_author uuid := '11111111-1111-4111-8111-111111111101';
        v_advocate uuid := '11111111-1111-4111-8111-111111111102';
        v_owner uuid := '11111111-1111-4111-8111-111111111103';
        v_analyst uuid := '11111111-1111-4111-8111-111111111104';
      BEGIN
        INSERT INTO public.seo_admin_users (id, auth_user_id, email, display_name, role, active)
        VALUES
          (v_author, v_author, 'author@shirsathlegal.in', 'Author', 'admin', true),
          (v_advocate, v_advocate, 'advocate@shirsathlegal.in', 'Advocate Reviewer', 'reviewer', true),
          (v_owner, v_owner, 'owner@shirsathlegal.in', 'Firm Owner', 'owner', true),
          (v_analyst, v_analyst, 'analyst@shirsathlegal.in', 'Analyst', 'analyst', true);

        -- Check 1: Invalid workflow state blocked
        BEGIN
          INSERT INTO public.seo_bilingual_draft_workflows (target_id, target_kind, current_state, version_reviewed, content_hash)
          VALUES ('BAD_TARGET', 'draft_topic', 'INVALID_STATE', 'v1', 'sha256-0');
          RAISE EXCEPTION 'Expected invalid current_state to fail CHECK';
        EXCEPTION WHEN check_violation THEN
          v_caught := v_caught + 1;
        END;

        -- Check 2: is_public_indexable=true blocked when state <> PUBLISHED
        BEGIN
          INSERT INTO public.seo_bilingual_draft_workflows (target_id, target_kind, current_state, version_reviewed, content_hash, is_public_indexable)
          VALUES ('BAD_TARGET_2', 'draft_topic', 'OWNER_APPROVED', 'v1', 'sha256-0', true);
          RAISE EXCEPTION 'Expected is_public_indexable=true in non-PUBLISHED state to fail CHECK';
        EXCEPTION WHEN check_violation THEN
          v_caught := v_caught + 1;
        END;

        -- Check 3: in_sitemap=true blocked when state <> PUBLISHED
        BEGIN
          INSERT INTO public.seo_bilingual_draft_workflows (target_id, target_kind, current_state, version_reviewed, content_hash, in_sitemap)
          VALUES ('BAD_TARGET_3', 'draft_topic', 'DRAFT', 'v1', 'sha256-0', true);
          RAISE EXCEPTION 'Expected in_sitemap=true in non-PUBLISHED state to fail CHECK';
        EXCEPTION WHEN check_violation THEN
          v_caught := v_caught + 1;
        END;

        -- Seed valid workflow row
        INSERT INTO public.seo_bilingual_draft_workflows (target_id, target_kind, current_state, version_reviewed, content_hash, author_user_id)
        VALUES ('P9_2-DRAFT-WILLS-SUCCESSION', 'draft_topic', 'DRAFT', 'p18-v1', 'sha256-hash1', v_author);

        -- Check 4: owner_decision='APPROVED' without advocate APPROVED blocked
        BEGIN
          INSERT INTO public.seo_legal_finding_adjudications (
            finding_id, target_id, category, severity, affected_sections_en, affected_sections_mr,
            statutory_source, source_verification_status, existing_wording, proposed_wording,
            content_hash_reviewed, advocate_decision, owner_decision
          ) VALUES (
            'P16-LEG-BAD-1', 'P9_2-DRAFT-WILLS-SUCCESSION', 'cat', 'P1', 'en', 'mr',
            'src', 'stat', 'old', 'new', 'sha256-hash1', 'PENDING', 'APPROVED'
          );
          RAISE EXCEPTION 'Expected owner APPROVED without advocate APPROVED to fail CHECK';
        EXCEPTION WHEN check_violation THEN
          v_caught := v_caught + 1;
        END;

        -- Check 5: distinct advocate/owner user ID enforced in SQL constraint
        BEGIN
          INSERT INTO public.seo_legal_finding_adjudications (
            finding_id, target_id, category, severity, affected_sections_en, affected_sections_mr,
            statutory_source, source_verification_status, existing_wording, proposed_wording,
            content_hash_reviewed, advocate_decision, advocate_reviewer_user_id, owner_decision, owner_reviewer_user_id
          ) VALUES (
            'P16-LEG-BAD-2', 'P9_2-DRAFT-WILLS-SUCCESSION', 'cat', 'P1', 'en', 'mr',
            'src', 'stat', 'old', 'new', 'sha256-hash1', 'APPROVED', v_owner, 'APPROVED', v_owner
          );
          RAISE EXCEPTION 'Expected identical advocate and owner UUID to fail CHECK';
        EXCEPTION WHEN check_violation THEN
          v_caught := v_caught + 1;
        END;

        RAISE NOTICE 'CHECK_COUNT=%', v_caught;
        IF v_caught <> 5 THEN
          RAISE EXCEPTION 'Expected 5 constraint violations caught, got %', v_caught;
        END IF;
      END $$;
      SELECT '5';
      `
    );
    report.checkConstraintChecksPassed = Number(checksResult);

    // 6. Verify transactional RPC lifecycle, locking checks, immutability triggers & partial rollback
    const lifecycleResult = runPsqlSql(
      port,
      'shirsath_full_chain',
      `
      DO $$
      DECLARE
        v_author uuid := '11111111-1111-4111-8111-111111111101';
        v_advocate uuid := '11111111-1111-4111-8111-111111111102';
        v_owner uuid := '11111111-1111-4111-8111-111111111103';
        v_analyst uuid := '11111111-1111-4111-8111-111111111104';
        v_res record;
        v_checks integer := 0;
        v_imm integer := 0;
      BEGIN
        -- Analyst rejected
        BEGIN
          PERFORM * FROM public.rpc_adjudicate_legal_finding(
            'P16-LEG-001','P9_2-DRAFT-WILLS-SUCCESSION','Stat','P1','EN','MR','ISA','VER','old','prop',
            'sha256-hash1','sha256-hash1',1,'advocate','APPROVED',v_analyst,'EN ok','MR ok','Analyst cannot approve','req-analyst-1'
          );
          RAISE EXCEPTION 'Analyst approval should fail';
        EXCEPTION WHEN OTHERS THEN
          IF SQLERRM NOT LIKE 'INSUFFICIENT_ROLE:%' THEN RAISE; END IF;
          v_checks := v_checks + 1;
        END;

        -- Author cannot self-adjudicate as advocate
        BEGIN
          PERFORM * FROM public.rpc_adjudicate_legal_finding(
            'P16-LEG-001','P9_2-DRAFT-WILLS-SUCCESSION','Stat','P1','EN','MR','ISA','VER','old','prop',
            'sha256-hash1','sha256-hash1',1,'advocate','APPROVED',v_author,'EN ok','MR ok','Author self-adjudication','req-author-1'
          );
          RAISE EXCEPTION 'Author self-adjudication should fail';
        EXCEPTION WHEN OTHERS THEN
          IF SQLERRM NOT LIKE 'SELF_APPROVAL_FORBIDDEN:%' THEN RAISE; END IF;
          v_checks := v_checks + 1;
        END;

        -- 1. Advocate REVISION_REQUIRED -> version 2
        SELECT * INTO v_res FROM public.rpc_adjudicate_legal_finding(
          'P16-LEG-001','P9_2-DRAFT-WILLS-SUCCESSION','Stat','P1','EN','MR','ISA','VER','old','prop',
          'sha256-hash1','sha256-hash1',1,'advocate','REVISION_REQUIRED',v_advocate,NULL,NULL,'Needs Sec 213 repeal clarification','req-adv-rev-1'
        );
        IF v_res.adjudication_version <> 2 OR v_res.final_remediation_status <> 'REVISION_REQUIRED' THEN
          RAISE EXCEPTION 'Expected version 2 REVISION_REQUIRED';
        END IF;
        v_checks := v_checks + 1;

        -- 2. Stale version 1 rejected (CONCURRENT_MODIFICATION)
        BEGIN
          PERFORM * FROM public.rpc_adjudicate_legal_finding(
            'P16-LEG-001','P9_2-DRAFT-WILLS-SUCCESSION','Stat','P1','EN','MR','ISA','VER','old','prop',
            'sha256-hash1','sha256-hash1',1,'advocate','APPROVED',v_advocate,'EN ok','MR ok','Stale version attempt','req-stale-ver'
          );
          RAISE EXCEPTION 'Expected stale expected_version to fail';
        EXCEPTION WHEN OTHERS THEN
          IF SQLERRM NOT LIKE 'CONCURRENT_MODIFICATION:%' THEN RAISE; END IF;
          v_checks := v_checks + 1;
        END;

        -- 3. Replay requestId rejected
        BEGIN
          PERFORM * FROM public.rpc_adjudicate_legal_finding(
            'P16-LEG-001','P9_2-DRAFT-WILLS-SUCCESSION','Stat','P1','EN','MR','ISA','VER','old','prop',
            'sha256-hash1','sha256-hash1',2,'advocate','APPROVED',v_advocate,'EN ok','MR ok','Replay request attempt','req-adv-rev-1'
          );
          RAISE EXCEPTION 'Expected replayed request_id to fail';
        EXCEPTION WHEN OTHERS THEN
          IF SQLERRM NOT LIKE 'REPLAYED_REQUEST:%' THEN RAISE; END IF;
          v_checks := v_checks + 1;
        END;

        -- 4. Stale content hash rejected
        BEGIN
          PERFORM * FROM public.rpc_adjudicate_legal_finding(
            'P16-LEG-001','P9_2-DRAFT-WILLS-SUCCESSION','Stat','P1','EN','MR','ISA','VER','old','prop',
            'sha256-oldhash','sha256-hash1',2,'advocate','APPROVED',v_advocate,'EN ok','MR ok','Stale hash attempt','req-stale-hash'
          );
          RAISE EXCEPTION 'Expected stale content hash to fail';
        EXCEPTION WHEN OTHERS THEN
          IF SQLERRM NOT LIKE 'STALE_CONTENT_REVISION:%' THEN RAISE; END IF;
          v_checks := v_checks + 1;
        END;

        -- 5. Advocate REJECTED -> version 3
        SELECT * INTO v_res FROM public.rpc_adjudicate_legal_finding(
          'P16-LEG-001','P9_2-DRAFT-WILLS-SUCCESSION','Stat','P1','EN','MR','ISA','VER','old','prop',
          'sha256-hash1','sha256-hash1',2,'advocate','REJECTED',v_advocate,NULL,NULL,'Rejected insufficient draft note','req-adv-rej-2'
        );
        IF v_res.adjudication_version <> 3 OR v_res.final_remediation_status <> 'REJECTED' THEN
          RAISE EXCEPTION 'Expected version 3 REJECTED';
        END IF;
        v_checks := v_checks + 1;

        -- 6. Advocate APPROVED -> version 4 (APPROVED_PENDING_OWNER)
        SELECT * INTO v_res FROM public.rpc_adjudicate_legal_finding(
          'P16-LEG-001','P9_2-DRAFT-WILLS-SUCCESSION','Stat','P1','EN','MR','ISA','VER','old','prop',
          'sha256-hash1','sha256-hash1',3,'advocate','APPROVED',v_advocate,'Repealing Act 2025 EN approved','रिपीलिंग अ‍ॅक्ट २०२५ MR मंजूर','Verified statutory repeal language','req-adv-app-3'
        );
        IF v_res.adjudication_version <> 4 OR v_res.final_remediation_status <> 'APPROVED_PENDING_OWNER' THEN
          RAISE EXCEPTION 'Expected version 4 APPROVED_PENDING_OWNER';
        END IF;
        v_checks := v_checks + 1;

        -- 7. Same advocate cannot sign owner lane even if role were owner (tested via reviewer rejection first)
        BEGIN
          PERFORM * FROM public.rpc_adjudicate_legal_finding(
            'P16-LEG-001','P9_2-DRAFT-WILLS-SUCCESSION','Stat','P1','EN','MR','ISA','VER','old','prop',
            'sha256-hash1','sha256-hash1',4,'owner','APPROVED',v_advocate,NULL,NULL,'Advocate impersonating owner','req-own-imp-1'
          );
          RAISE EXCEPTION 'Expected OWNER_ROLE_REQUIRED to fail';
        EXCEPTION WHEN OTHERS THEN
          IF SQLERRM NOT LIKE 'OWNER_ROLE_REQUIRED:%' THEN RAISE; END IF;
          v_checks := v_checks + 1;
        END;

        -- 8. Distinct Owner APPROVED -> version 5 (OWNER_APPROVED_READY_FOR_REMEDIATION)
        SELECT * INTO v_res FROM public.rpc_adjudicate_legal_finding(
          'P16-LEG-001','P9_2-DRAFT-WILLS-SUCCESSION','Stat','P1','EN','MR','ISA','VER','old','prop',
          'sha256-hash1','sha256-hash1',4,'owner','APPROVED',v_owner,NULL,NULL,'Owner approved advocate verified wording','req-own-app-4'
        );
        IF v_res.adjudication_version <> 5 OR v_res.final_remediation_status <> 'OWNER_APPROVED_READY_FOR_REMEDIATION' THEN
          RAISE EXCEPTION 'Expected version 5 OWNER_APPROVED_READY_FOR_REMEDIATION';
        END IF;
        v_checks := v_checks + 1;

        -- 9. Workflow RPC blocked on READY_FOR_PUBLICATION because P16-LEG-001 is not REMEDIATION_APPLIED
        BEGIN
          PERFORM * FROM public.rpc_transition_bilingual_draft_workflow(
            'P9_2-DRAFT-WILLS-SUCCESSION','READY_FOR_PUBLICATION','p18-v1','sha256-hash1','sha256-hash1',1,v_owner,
            'Trying premature ready for publication','[]'::jsonb,'{}'::jsonb,'{}'::jsonb,'[]'::jsonb,'[]'::jsonb,ARRAY['req-wf-block'],false,false,'req-wf-block'
          );
          RAISE EXCEPTION 'Expected UNRESOLVED_LEGAL_FINDINGS to fail';
        EXCEPTION WHEN OTHERS THEN
          IF SQLERRM NOT LIKE 'UNRESOLVED_LEGAL_FINDINGS:%' THEN RAISE; END IF;
          v_checks := v_checks + 1;
        END;

        -- 10. Valid workflow transition + workflow history immutability check
        PERFORM * FROM public.rpc_transition_bilingual_draft_workflow(
          'P9_2-DRAFT-WILLS-SUCCESSION','READY_FOR_ADVOCATE_REVIEW','p18-v1','sha256-hash1','sha256-hash1',1,v_author,
          'Submitting to advocate review queue','[]'::jsonb,NULL,NULL,'[]'::jsonb,'[]'::jsonb,ARRAY['req-wf-1'],false,false,'req-wf-1'
        );
        v_checks := v_checks + 1;

        -- 11. Full finding lifecycle including Owner REVISION_REQUIRED & Owner REJECTED on P16-LEG-002
        PERFORM * FROM public.rpc_adjudicate_legal_finding(
          'P16-LEG-002','P9_2-DRAFT-WILLS-SUCCESSION','Stat','P2','EN','MR','RegVIII','VER','old2','prop2',
          'sha256-hash1','sha256-hash1',1,'advocate','APPROVED',v_advocate,'Reg VIII EN','Reg VIII MR','Advocate cleared P16-LEG-002','req-leg2-adv-1'
        );
        SELECT * INTO v_res FROM public.rpc_adjudicate_legal_finding(
          'P16-LEG-002','P9_2-DRAFT-WILLS-SUCCESSION','Stat','P2','EN','MR','RegVIII','VER','old2','prop2',
          'sha256-hash1','sha256-hash1',2,'owner','REVISION_REQUIRED',v_owner,NULL,NULL,'Owner requested Sec 388(2) note','req-leg2-own-rev'
        );
        IF v_res.final_remediation_status <> 'REVISION_REQUIRED' THEN
          RAISE EXCEPTION 'Expected Owner REVISION_REQUIRED';
        END IF;
        v_checks := v_checks + 1;

        PERFORM * FROM public.rpc_adjudicate_legal_finding(
          'P16-LEG-002','P9_2-DRAFT-WILLS-SUCCESSION','Stat','P2','EN','MR','RegVIII','VER','old2','prop2',
          'sha256-hash1','sha256-hash1',3,'advocate','APPROVED',v_advocate,'Reg VIII EN v2','Reg VIII MR v2','Advocate updated wording','req-leg2-adv-2'
        );
        SELECT * INTO v_res FROM public.rpc_adjudicate_legal_finding(
          'P16-LEG-002','P9_2-DRAFT-WILLS-SUCCESSION','Stat','P2','EN','MR','RegVIII','VER','old2','prop2',
          'sha256-hash1','sha256-hash1',4,'owner','REJECTED',v_owner,NULL,NULL,'Owner rejected amendment scope','req-leg2-own-rej'
        );
        IF v_res.final_remediation_status <> 'REJECTED' THEN
          RAISE EXCEPTION 'Expected Owner REJECTED';
        END IF;
        v_checks := v_checks + 1;

        -- 12. Foreign key constraint violation prevents orphaned child findings
        BEGIN
          INSERT INTO public.seo_legal_finding_adjudications (
            finding_id, target_id, category, severity, affected_sections_en, affected_sections_mr,
            statutory_source, source_verification_status, existing_wording, proposed_wording, content_hash_reviewed
          ) VALUES (
            'ORPHAN-FINDING', 'NON_EXISTENT_TARGET', 'cat', 'P1', 'en', 'mr', 'src', 'stat', 'a', 'b', 'sha256-0'
          );
          RAISE EXCEPTION 'Expected foreign key violation on orphan target_id';
        EXCEPTION WHEN foreign_key_violation THEN
          v_checks := v_checks + 1;
        END;

        -- Immutability trigger checks (UPDATE & DELETE on both history tables)
        BEGIN
          UPDATE public.seo_legal_finding_adjudication_history SET decision_reason = 'tampered';
          RAISE EXCEPTION 'Expected UPDATE on finding history to fail';
        EXCEPTION WHEN OTHERS THEN
          IF SQLERRM NOT LIKE '%immutable%' THEN RAISE; END IF;
          v_imm := v_imm + 1;
        END;

        BEGIN
          DELETE FROM public.seo_legal_finding_adjudication_history;
          RAISE EXCEPTION 'Expected DELETE on finding history to fail';
        EXCEPTION WHEN OTHERS THEN
          IF SQLERRM NOT LIKE '%immutable%' THEN RAISE; END IF;
          v_imm := v_imm + 1;
        END;

        BEGIN
          UPDATE public.seo_bilingual_workflow_history SET comments = 'tampered';
          RAISE EXCEPTION 'Expected UPDATE on workflow history to fail';
        EXCEPTION WHEN OTHERS THEN
          IF SQLERRM NOT LIKE '%immutable%' THEN RAISE; END IF;
          v_imm := v_imm + 1;
        END;

        BEGIN
          DELETE FROM public.seo_bilingual_workflow_history;
          RAISE EXCEPTION 'Expected DELETE on workflow history to fail';
        EXCEPTION WHEN OTHERS THEN
          IF SQLERRM NOT LIKE '%immutable%' THEN RAISE; END IF;
          v_imm := v_imm + 1;
        END;

        IF v_checks <> 15 OR v_imm <> 4 THEN
          RAISE EXCEPTION 'Unexpected check counts: checks=%, imm=%', v_checks, v_imm;
        END IF;
      END $$;
      SELECT '15|4';
      `
    );
    const [lcCount, immCount] = lifecycleResult.split('|').map(Number);
    report.lifecycleAndRpcChecksPassed = lcCount;
    report.immutabilityTriggerChecksPassed = immCount;

    const fkCountRaw = runPsqlSql(
      port,
      'shirsath_full_chain',
      `
      SELECT count(*)::text
      FROM information_schema.table_constraints
      WHERE constraint_schema = 'public'
        AND constraint_type = 'FOREIGN KEY'
        AND table_name IN (
          'seo_bilingual_draft_workflows',
          'seo_legal_finding_adjudications',
          'seo_legal_finding_adjudication_history',
          'seo_bilingual_workflow_history'
        );
      `
    );
    report.foreignKeyChecksPassed = Number(fkCountRaw);
    assert(report.foreignKeyChecksPassed >= 6, `Expected >= 6 FK constraints across Phase 17/18 tables, got ${fkCountRaw}`);

    const fnPrivOut = runPsqlSql(
      port,
      'shirsath_full_chain',
      `
      DO $$
      DECLARE
        v_ok integer := 0;
        v_fn text;
        v_sig text;
      BEGIN
        FOREACH v_fn IN ARRAY ARRAY[
          'public.prevent_finding_adjudication_history_mutation()',
          'public.prevent_bilingual_workflow_history_mutation()',
          'public.rpc_adjudicate_legal_finding(text,text,text,text,text,text,text,text,text,text,text,text,integer,text,text,uuid,text,text,text,text)',
          'public.rpc_transition_bilingual_draft_workflow(text,text,text,text,text,integer,uuid,text,jsonb,jsonb,jsonb,jsonb,jsonb,text[],boolean,boolean,text)'
        ] LOOP
          IF NOT has_function_privilege('anon', v_fn, 'EXECUTE')
             AND NOT has_function_privilege('authenticated', v_fn, 'EXECUTE')
             AND NOT has_function_privilege('public', v_fn, 'EXECUTE') THEN
            v_ok := v_ok + 3;
          ELSE
            RAISE EXCEPTION 'Unexpected EXECUTE grant on % for public/anon/authenticated', v_fn;
          END IF;
        END LOOP;

        FOREACH v_sig IN ARRAY ARRAY[
          'public.rpc_adjudicate_legal_finding(text,text,text,text,text,text,text,text,text,text,text,text,integer,text,text,uuid,text,text,text,text)',
          'public.rpc_transition_bilingual_draft_workflow(text,text,text,text,text,integer,uuid,text,jsonb,jsonb,jsonb,jsonb,jsonb,text[],boolean,boolean,text)'
        ] LOOP
          IF has_function_privilege('service_role', v_sig, 'EXECUTE') THEN
            v_ok := v_ok + 1;
          ELSE
            RAISE EXCEPTION 'Missing service_role EXECUTE grant on %', v_sig;
          END IF;
        END LOOP;

        IF v_ok <> 14 THEN
          RAISE EXCEPTION 'Unexpected function privilege check count %', v_ok;
        END IF;
      END $$;
      SELECT '14';
      `
    );
    report.functionPrivilegeChecksPassed = Number(fnPrivOut);

    // 7. Verify transaction rollback on partial failure leaves ZERO partial approval state
    const rollbackTestOut = runPsqlSql(
      port,
      'shirsath_full_chain',
      `
      BEGIN;
        SELECT * FROM public.rpc_adjudicate_legal_finding(
          'P16-LEG-001','P9_2-DRAFT-WILLS-SUCCESSION','Stat','P1','EN','MR','ISA','VER','old','prop',
          'sha256-hash1','sha256-hash1',5,'owner','REJECTED','11111111-1111-4111-8111-111111111103'::uuid,NULL,NULL,
          'Simulated partial transaction','req-tx-partial-1'
        );
      ROLLBACK;
      SELECT
        adjudication_version::text || '|' || final_remediation_status || '|' ||
        (SELECT count(*)::text FROM public.seo_legal_finding_adjudication_history WHERE request_id = 'req-tx-partial-1') || '|' ||
        (SELECT count(*)::text FROM public.seo_audit_logs WHERE request_id = 'req-tx-partial-1')
      FROM public.seo_legal_finding_adjudications
      WHERE finding_id = 'P16-LEG-001';
      `
    );
    assert(
      rollbackTestOut.endsWith('5|OWNER_APPROVED_READY_FOR_REMEDIATION|0|0'),
      `Partial transaction rollback state mismatch: ${rollbackTestOut}`
    );
    report.partialFailureRollbackVerified = true;

    // 8. Verify RLS & REVOKE ALL denials for anon and authenticated vs service_role access
    const rlsDenialsOut = runPsqlSql(
      port,
      'shirsath_full_chain',
      `
      DO $$
      DECLARE
        v_role text;
        v_tbl text;
        v_denied integer := 0;
      BEGIN
        FOREACH v_role IN ARRAY ARRAY['anon', 'authenticated'] LOOP
          FOREACH v_tbl IN ARRAY ARRAY[
            'seo_bilingual_draft_workflows',
            'seo_legal_finding_adjudications',
            'seo_legal_finding_adjudication_history',
            'seo_bilingual_workflow_history'
          ] LOOP
            -- SELECT blocked
            BEGIN
              EXECUTE format('SET LOCAL ROLE %I', v_role);
              EXECUTE format('SELECT count(*) FROM public.%I', v_tbl);
              RAISE EXCEPTION 'Role % was unexpectedly allowed SELECT on %', v_role, v_tbl;
            EXCEPTION WHEN insufficient_privilege THEN
              v_denied := v_denied + 1;
            END;
            RESET ROLE;

            -- INSERT blocked
            BEGIN
              EXECUTE format('SET LOCAL ROLE %I', v_role);
              EXECUTE format('INSERT INTO public.%I DEFAULT VALUES', v_tbl);
              RAISE EXCEPTION 'Role % was unexpectedly allowed INSERT on %', v_role, v_tbl;
            EXCEPTION WHEN insufficient_privilege THEN
              v_denied := v_denied + 1;
            END;
            RESET ROLE;

            -- UPDATE blocked
            BEGIN
              EXECUTE format('SET LOCAL ROLE %I', v_role);
              EXECUTE format('UPDATE public.%I SET target_id = target_id', v_tbl);
              RAISE EXCEPTION 'Role % was unexpectedly allowed UPDATE on %', v_role, v_tbl;
            EXCEPTION WHEN insufficient_privilege THEN
              v_denied := v_denied + 1;
            END;
            RESET ROLE;

            -- DELETE blocked
            BEGIN
              EXECUTE format('SET LOCAL ROLE %I', v_role);
              EXECUTE format('DELETE FROM public.%I', v_tbl);
              RAISE EXCEPTION 'Role % was unexpectedly allowed DELETE on %', v_role, v_tbl;
            EXCEPTION WHEN insufficient_privilege THEN
              v_denied := v_denied + 1;
            END;
            RESET ROLE;
          END LOOP;

          -- RPC function EXECUTE strictly blocked for anon and authenticated
          BEGIN
            EXECUTE format('SET LOCAL ROLE %I', v_role);
            PERFORM * FROM public.rpc_adjudicate_legal_finding(
              'P16-LEG-001','P9_2-DRAFT-WILLS-SUCCESSION','Stat','P1','EN','MR','ISA','VER','old','prop',
              'sha256-hash1','sha256-hash1',5,'owner','APPROVED','11111111-1111-4111-8111-111111111103'::uuid,NULL,NULL,'Bypass','req-anon-rpc'
            );
            RAISE EXCEPTION 'Role % executed rpc_adjudicate_legal_finding', v_role;
          EXCEPTION WHEN insufficient_privilege THEN
            v_denied := v_denied + 1;
          END;
          RESET ROLE;

          BEGIN
            EXECUTE format('SET LOCAL ROLE %I', v_role);
            PERFORM * FROM public.rpc_transition_bilingual_draft_workflow(
              'P9_2-DRAFT-WILLS-SUCCESSION','PUBLISHED','v1','h','h',1,'11111111-1111-4111-8111-111111111103'::uuid,'Bypass','[]'::jsonb,NULL,NULL,'[]'::jsonb,'[]'::jsonb,ARRAY['r'],true,true,'req-anon-wf'
            );
            RAISE EXCEPTION 'Role % executed rpc_transition_bilingual_draft_workflow', v_role;
          EXCEPTION WHEN insufficient_privilege THEN
            v_denied := v_denied + 1;
          END;
          RESET ROLE;
        END LOOP;

        IF v_denied <> 36 THEN
          RAISE EXCEPTION 'Expected 36 role denials (2 roles x 18 checks), got %', v_denied;
        END IF;
      END $$;
      SELECT '36';
      `
    );
    report.rlsDenialChecksPassed = Number(rlsDenialsOut);

    const srOut = runPsqlSql(
      port,
      'shirsath_full_chain',
      `
      BEGIN;
        SET LOCAL ROLE service_role;
        SELECT count(*) FROM public.seo_bilingual_draft_workflows;
      COMMIT;
      `
    );
    assert(srOut.endsWith('1'), `Expected service_role read count 1, got ${srOut}`);
    report.serviceRoleAccessPassed = true;

    // 9. Test Clean Disposable DB + Migration Rollback Strategy
    runPsqlSql(
      port,
      'shirsath_clean_min',
      `
      GRANT USAGE ON SCHEMA public TO service_role;
      CREATE TABLE public.seo_admin_users (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        auth_user_id uuid UNIQUE,
        email text NOT NULL UNIQUE,
        display_name text,
        role text NOT NULL,
        active boolean NOT NULL DEFAULT true,
        last_login_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
        updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
      );
      CREATE TABLE public.seo_audit_logs (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        actor_user_id uuid REFERENCES public.seo_admin_users(id) ON DELETE SET NULL,
        action text NOT NULL,
        resource_type text NOT NULL,
        resource_id text,
        metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
        request_id text,
        created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
      );
      `
    );
    runPsqlFile(
      port,
      'shirsath_clean_min',
      path.join(MIGRATIONS_DIR, '202612080001_bilingual_adjudication_and_workflow.sql')
    );
    runPsqlFile(
      port,
      'shirsath_clean_min',
      path.join(MIGRATIONS_DIR, '202612080002_adjudication_transactions_and_locks.sql')
    );
    report.cleanDbMinimalPrereqsPassed = true;

    // Verify documented rollback SQL executes cleanly and removes Phase 17/18 objects
    const rollbackCheck = runPsqlSql(
      port,
      'shirsath_clean_min',
      `
      DROP FUNCTION IF EXISTS public.rpc_transition_bilingual_draft_workflow(text, text, text, text, text, integer, uuid, text, jsonb, jsonb, jsonb, jsonb, jsonb, text[], boolean, boolean, text);
      DROP FUNCTION IF EXISTS public.rpc_adjudicate_legal_finding(text, text, text, text, text, text, text, text, text, text, text, text, integer, text, text, uuid, text, text, text, text);
      DROP TRIGGER IF EXISTS trg_bilingual_workflow_history_immutable ON public.seo_bilingual_workflow_history;
      DROP FUNCTION IF EXISTS public.prevent_bilingual_workflow_history_mutation();
      DROP TABLE IF EXISTS public.seo_bilingual_workflow_history;
      DROP TRIGGER IF EXISTS trg_finding_adjudication_history_immutable ON public.seo_legal_finding_adjudication_history;
      DROP FUNCTION IF EXISTS public.prevent_finding_adjudication_history_mutation();
      DROP TABLE IF EXISTS public.seo_legal_finding_adjudication_history;
      DROP TABLE IF EXISTS public.seo_legal_finding_adjudications;
      DROP TABLE IF EXISTS public.seo_bilingual_draft_workflows;
      SELECT count(*)::text
      FROM pg_class
      WHERE relnamespace = 'public'::regnamespace
        AND relname IN (
          'seo_bilingual_draft_workflows',
          'seo_legal_finding_adjudications',
          'seo_legal_finding_adjudication_history',
          'seo_bilingual_workflow_history'
        );
      `
    );
    assert(rollbackCheck === '0', `Expected 0 tables after migration rollback, got ${rollbackCheck}`);
    report.migrationRollbackStrategyVerified = true;

    console.log(JSON.stringify({ status: 'PASS', ...report }, null, 2));
  } finally {
    if (started) {
      try {
        execFileSync(PG_CTL, ['-D', pgData, '-m', 'immediate', '-w', 'stop'], {
          stdio: 'ignore',
        });
      } catch {
        // best-effort shutdown before temp dir cleanup
      }
    }
    fs.rmSync(tempRoot, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
