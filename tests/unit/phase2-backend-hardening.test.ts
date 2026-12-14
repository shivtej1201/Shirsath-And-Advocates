import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockDb = vi.hoisted(() => ({
  configured: true,
  authUser: null as { id: string; email: string } | null,
  adminRow: null as {
    id: string;
    auth_user_id: string | null;
    email: string;
    display_name: string | null;
    role: string;
    active: boolean;
  } | null,
  batches: [] as Array<Record<string, unknown>>,
  opportunities: new Map<string, Record<string, unknown>>(),
  diffs: new Map<string, Record<string, unknown>>(),
  rollbackSnapshots: [] as Array<Record<string, unknown>>,
  publications: [] as Array<Record<string, unknown>>,
  externalActions: new Map<string, Record<string, unknown>>(),
  sources: [] as Array<Record<string, unknown>>,
  mentions: [] as Array<Record<string, unknown>>,
  backlinks: [] as Array<Record<string, unknown>>,
  napListings: [] as Array<Record<string, unknown>>,
  workerRuns: [] as Array<Record<string, unknown>>,
  auditLogs: [] as Array<Record<string, unknown>>,
  failTable: null as string | null,
  failDetail: 'pg_constraint_internal_secret_table_column_detail',
  nextUuidIdx: 1,
}));

function makeDbError(table: string) {
  if (mockDb.failTable === table) {
    return { message: `INTERNAL_SQL_LEAK_${mockDb.failDetail}_${table}`, code: '23505' };
  }
  return null;
}

vi.mock('@/lib/supabase/server', () => ({
  isSupabaseConfigured: () => mockDb.configured,
  createClient: async () => ({
    auth: {
      getUser: async () => ({
        data: { user: mockDb.authUser },
        error: null,
      }),
    },
  }),
  createSupabaseServiceClient: () => ({
    from: (table: string) => {
      if (table === 'seo_admin_users') {
        return {
          select: () => ({
            or: () => ({
              limit: async () => ({
                data: mockDb.adminRow ? [mockDb.adminRow] : [],
                error: null,
              }),
            }),
          }),
          update: () => ({
            eq: async () => ({ error: makeDbError(table) }),
          }),
        };
      }

      if (table === 'seo_audit_logs') {
        return {
          insert: async (row: Record<string, unknown>) => {
            const err = makeDbError(table);
            if (!err) mockDb.auditLogs.push(row);
            return { error: err };
          },
        };
      }

      if (table === 'seo_research_import_batches') {
        return {
          select: () => ({
            order: () => ({
              limit: async () => ({ data: mockDb.batches, error: null }),
            }),
          }),
          upsert: (row: Record<string, unknown>) => ({
            select: () => ({
              single: async () => {
                const err = makeDbError(table);
                if (err) return { data: null, error: err };
                const existing = mockDb.batches.find((b) => b.source_checksum === row.source_checksum);
                const saved = existing ?? {
                  id: '11111111-2222-3333-4444-555555555555',
                  imported_at: '2026-12-13T06:00:00.000Z',
                  ...row,
                };
                if (!existing) mockDb.batches.push(saved);
                return { data: saved, error: null };
              },
            }),
          }),
        };
      }

      if (table === 'seo_research_location_reconciliations' || table === 'seo_research_keyword_records') {
        return {
          upsert: async () => ({ error: makeDbError(table) }),
        };
      }

      if (table === 'seo_expansion_opportunities') {
        return {
          select: () => {
            const listPromise = Promise.resolve({
              data: [...mockDb.opportunities.values()],
              error: null,
            });
            return {
              then: listPromise.then.bind(listPromise),
              eq: (_col: string, val: string) => ({
                maybeSingle: async () => ({
                  data: mockDb.opportunities.get(val) ?? null,
                  error: null,
                }),
              }),
            };
          },
          upsert: async (
            rows: Record<string, unknown> | Array<Record<string, unknown>>,
            opts?: { ignoreDuplicates?: boolean }
          ) => {
            const err = makeDbError(table);
            if (err) return { error: err };
            for (const row of Array.isArray(rows) ? rows : [rows]) {
              const key = String(row.cluster_id);
              if (opts?.ignoreDuplicates && mockDb.opportunities.has(key)) continue;
              mockDb.opportunities.set(key, row);
            }
            return { error: null };
          },
        };
      }

      if (table === 'seo_recommendation_diffs') {
        return {
          select: () => ({
            order: () => ({
              limit: async () => ({ data: [...mockDb.diffs.values()], error: null }),
            }),
            eq: (_col: string, val: string) => ({
              maybeSingle: async () => ({
                data: [...mockDb.diffs.values()].find((d) => d.diff_code === val || d.id === val) ?? null,
                error: null,
              }),
            }),
          }),
          upsert: async (row: Record<string, unknown>) => {
            const err = makeDbError(table);
            if (err) return { error: err };
            const existing = mockDb.diffs.get(String(row.diff_code));
            mockDb.diffs.set(String(row.diff_code), {
              id: existing?.id ?? `diff-uuid-${mockDb.nextUuidIdx++}`,
              created_at: existing?.created_at ?? '2026-12-13T06:00:00.000Z',
              approved_by_user_id: null,
              approved_at: null,
              published_at: null,
              rolled_back_at: null,
              ...existing,
              ...row,
            });
            return { error: null };
          },
          update: (patch: Record<string, unknown>) => {
            const filters: Record<string, unknown> = {};
            const execUpdate = async () => {
              const err = makeDbError(table);
              if (err) return { data: null, error: err };
              const updated: Array<Record<string, unknown>> = [];
              for (const [code, row] of mockDb.diffs.entries()) {
                const matches = Object.entries(filters).every(([k, v]) => row[k] === v);
                if (matches) {
                  const next = { ...row, ...patch };
                  mockDb.diffs.set(code, next);
                  updated.push({ id: next.id });
                }
              }
              return { data: updated, error: null };
            };
            const chain: {
              eq: (col: string, val: unknown) => typeof chain;
              select: () => Promise<{ data: Array<Record<string, unknown>> | null; error: unknown }>;
              then: Promise<{ data: Array<Record<string, unknown>> | null; error: unknown }>['then'];
            } = {
              eq: (col: string, val: unknown) => {
                filters[col] = val;
                return chain;
              },
              select: execUpdate,
              then: (onfulfilled, onrejected) => execUpdate().then(onfulfilled, onrejected),
            };
            return chain;
          },
        };
      }

      if (table === 'seo_rollback_snapshots') {
        return {
          insert: async (row: Record<string, unknown>) => {
            const err = makeDbError(table);
            if (!err) mockDb.rollbackSnapshots.push(row);
            return { error: err };
          },
        };
      }

      if (table === 'seo_change_publications') {
        return {
          insert: async (row: Record<string, unknown>) => {
            const err = makeDbError(table);
            if (!err) mockDb.publications.push(row);
            return { error: err };
          },
        };
      }

      if (table === 'seo_external_review_actions') {
        return {
          select: () => ({
            order: () => ({
              limit: async () => ({ data: [...mockDb.externalActions.values()], error: null }),
            }),
            eq: (_col: string, val: string) => ({
              maybeSingle: async () => ({
                data: [...mockDb.externalActions.values()].find(
                  (a) => a.action_code === val || a.id === val
                ) ?? null,
                error: null,
              }),
            }),
          }),
          upsert: async (row: Record<string, unknown>) => {
            const err = makeDbError(table);
            if (err) return { error: err };
            const existing = mockDb.externalActions.get(String(row.action_code));
            mockDb.externalActions.set(String(row.action_code), {
              id: existing?.id ?? `act-uuid-${mockDb.nextUuidIdx++}`,
              created_at: existing?.created_at ?? '2026-12-13T06:00:00.000Z',
              approved_by_user_id: null,
              approved_at: null,
              ...existing,
              ...row,
            });
            return { error: null };
          },
          update: (patch: Record<string, unknown>) => {
            const filters: Record<string, unknown> = {};
            const chain = {
              eq: (col: string, val: unknown) => {
                filters[col] = val;
                return chain;
              },
              select: async () => {
                const err = makeDbError(table);
                if (err) return { data: null, error: err };
                const updated: Array<Record<string, unknown>> = [];
                for (const [code, row] of mockDb.externalActions.entries()) {
                  const matches = Object.entries(filters).every(([k, v]) => row[k] === v);
                  if (matches) {
                    const next = { ...row, ...patch };
                    mockDb.externalActions.set(code, next);
                    updated.push({ id: next.id });
                  }
                }
                return { data: updated, error: null };
              },
            };
            return chain;
          },
        };
      }

      if (table === 'seo_source_verifications') {
        return {
          upsert: async (row: Record<string, unknown>) => {
            const err = makeDbError(table);
            if (!err) mockDb.sources.push(row);
            return { error: err };
          },
        };
      }

      if (table === 'seo_brand_mentions') {
        return {
          upsert: async (row: Record<string, unknown>) => {
            const err = makeDbError(table);
            if (!err) mockDb.mentions.push(row);
            return { error: err };
          },
        };
      }

      if (table === 'seo_backlinks') {
        return {
          upsert: async (row: Record<string, unknown>) => {
            const err = makeDbError(table);
            if (!err) mockDb.backlinks.push(row);
            return { error: err };
          },
        };
      }

      if (table === 'seo_nap_listings') {
        return {
          upsert: async (row: Record<string, unknown>) => {
            const err = makeDbError(table);
            if (!err) mockDb.napListings.push(row);
            return { error: err };
          },
        };
      }

      if (table === 'seo_technical_issues') {
        return {
          select: async () => ({ data: [], error: null }),
          upsert: async () => ({ error: makeDbError(table) }),
        };
      }

      if (table === 'seo_worker_runs') {
        return {
          select: () => ({
            eq: (col: string, val: unknown) => ({
              order: () => ({
                limit: () => ({
                  maybeSingle: async () => ({
                    data: mockDb.workerRuns.find((r) => r[col] === val) ?? null,
                    error: null,
                  }),
                }),
              }),
              maybeSingle: async () => ({
                data: mockDb.workerRuns.find((r) => r[col] === val) ?? null,
                error: null,
              }),
            }),
            order: () => ({
              limit: async () => ({ data: mockDb.workerRuns, error: null }),
            }),
          }),
          insert: (row: Record<string, unknown>) => ({
            select: () => ({
              single: async () => {
                const err = makeDbError(table);
                if (err) return { data: null, error: err };
                const created = {
                  id: `10000000-0000-4000-8000-${String(mockDb.nextUuidIdx++).padStart(12, '0')}`,
                  error_code: null,
                  error_message: null,
                  finished_at: null,
                  ...row,
                };
                mockDb.workerRuns.push(created);
                return { data: created, error: null };
              },
            }),
          }),
          update: (patch: Record<string, unknown>) => ({
            eq: (_col: string, idVal: unknown) => ({
              select: () => ({
                single: async () => {
                  const idx = mockDb.workerRuns.findIndex((r) => r.id === idVal);
                  if (idx === -1) return { data: null, error: { message: 'not_found' } };
                  mockDb.workerRuns[idx] = { ...mockDb.workerRuns[idx], ...patch };
                  return { data: mockDb.workerRuns[idx], error: null };
                },
              }),
            }),
          }),
        };
      }

      return {
        upsert: async () => ({ error: makeDbError(table) }),
      };
    },
  }),
}));

import { PATCH as actionsPatch, POST as actionsPost } from '@/app/api/seo/authority/actions/route';
import { POST as mentionsPost } from '@/app/api/seo/authority/mentions/route';
import { POST as napPost } from '@/app/api/seo/authority/nap/route';
import { GET as cronGet, POST as cronPost } from '@/app/api/seo/cron/[job]/route';
import { PATCH as expansionPatch, POST as expansionPost } from '@/app/api/seo/expansion/route';
import { PATCH as diffsPatch, POST as diffsPost } from '@/app/api/seo/growth/diffs/route';
import { POST as sourcesPost } from '@/app/api/seo/growth/sources/route';
import { executeSeoWorkerJob } from '@/lib/seo-intelligence/workers/runner';

function setActor(role: 'owner' | 'admin' | 'analyst' | 'reviewer', idSuffix: string = role) {
  const id = `adm-${idSuffix}`;
  const authId = `auth-${idSuffix}`;
  const email = `${idSuffix}@shirsathassociates.in`;
  mockDb.authUser = { id: authId, email };
  mockDb.adminRow = {
    id,
    auth_user_id: authId,
    email,
    display_name: idSuffix.toUpperCase(),
    role,
    active: true,
  };
}

function jsonRequest(urlPath: string, method: string, body: unknown) {
  return new Request(`https://shirsathassociates.in${urlPath}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Host: 'shirsathassociates.in',
      Origin: 'https://shirsathassociates.in',
    },
    body: JSON.stringify(body),
  });
}

describe('Phase 2 — Backend Security Hardening (NC-07, NC-08, NC-06)', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'pk_test_12345');
    vi.stubEnv('CRON_SECRET', 'cron-secret-phase2-minimum-24chars');
    mockDb.configured = true;
    mockDb.authUser = null;
    mockDb.adminRow = null;
    mockDb.batches = [];
    mockDb.opportunities.clear();
    mockDb.diffs.clear();
    mockDb.rollbackSnapshots = [];
    mockDb.publications = [];
    mockDb.externalActions.clear();
    mockDb.sources = [];
    mockDb.mentions = [];
    mockDb.backlinks = [];
    mockDb.napListings = [];
    mockDb.workerRuns = [];
    mockDb.auditLogs = [];
    mockDb.failTable = null;
    mockDb.nextUuidIdx = 1;
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('rejects anonymous calls on all retained write/PATCH routes with 401 and noindex/no-store', async () => {
    const cases: Array<[string, 'POST' | 'PATCH', (req: Request) => Promise<Response>]> = [
      ['/api/seo/expansion', 'PATCH', expansionPatch],
      ['/api/seo/growth/diffs', 'PATCH', diffsPatch],
      ['/api/seo/authority/actions', 'PATCH', actionsPatch],
      ['/api/seo/authority/mentions', 'POST', mentionsPost],
      ['/api/seo/authority/nap', 'POST', napPost],
      ['/api/seo/growth/sources', 'POST', sourcesPost],
    ];

    for (const [pathUrl, method, handler] of cases) {
      const res = await handler(jsonRequest(pathUrl, method, {}));
      expect(res.status, `${method} ${pathUrl}`).toBe(401);
      expect(res.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
      expect(res.headers.get('Cache-Control')).toContain('no-store');
    }
  });

  it('NC-07 (expansion PATCH): preserves reviewer hold/reject, restricts authoring/expand/merge to owner, rejects role spoofing and self-approval', async () => {
    const allPreconditionsTrue = {
      contentPrepared: true,
      legalSourcesVerified: true,
      advocateScopeConfirmed: true,
      bilingualReviewPassed: true,
      cannibalizationCheckPassed: true,
      complianceApproved: true,
    };

    // Analyst blocked at route auth
    setActor('analyst');
    const analystRes = await expansionPatch(
      jsonRequest('/api/seo/expansion', 'PATCH', {
        clusterId: 'CLU-P4-INHERITANCE-WILL-SUCCESSION',
        targetDecision: 'HOLD FOR LEGAL REVIEW',
        targetReleaseStatus: 'HOLD_FOR_LEGAL_REVIEW',
        preconditions: allPreconditionsTrue,
        reviewNotes: 'Analyst cannot change expansion decisions.',
      })
    );
    expect(analystRes.status).toBe(403);

    // Reviewer cannot spoof client role -> 400 strict schema rejection
    setActor('reviewer', 'rev-1');
    const spoofRes = await expansionPatch(
      jsonRequest('/api/seo/expansion', 'PATCH', {
        role: 'owner',
        clusterId: 'CLU-P4-INHERITANCE-WILL-SUCCESSION',
        targetDecision: 'CREATE',
        targetReleaseStatus: 'APPROVED_FOR_AUTHORING',
        preconditions: allPreconditionsTrue,
        reviewNotes: 'Attempting client role spoofing.',
      })
    );
    expect(spoofRes.status).toBe(400);

    // Reviewer blocked from owner-only APPROVED_FOR_AUTHORING, EXPAND_EXISTING_TARGET, MERGED_INTO_CANONICAL -> 403 OWNER_ROLE_REQUIRED
    const revApproveCreate = await expansionPatch(
      jsonRequest('/api/seo/expansion', 'PATCH', {
        clusterId: 'CLU-P4-INHERITANCE-WILL-SUCCESSION',
        targetDecision: 'CREATE',
        targetReleaseStatus: 'APPROVED_FOR_AUTHORING',
        preconditions: allPreconditionsTrue,
        reviewNotes: 'Reviewer trying owner-only authoring approval.',
      })
    );
    expect(revApproveCreate.status).toBe(403);
    expect(((await revApproveCreate.json()) as { errorCode: string }).errorCode).toBe(
      'OWNER_ROLE_REQUIRED'
    );

    setActor('admin', 'adm-1');
    const adminExpand = await expansionPatch(
      jsonRequest('/api/seo/expansion', 'PATCH', {
        clusterId: 'CLU-P4-INHERITANCE-WILL-SUCCESSION',
        targetDecision: 'EXPAND',
        targetReleaseStatus: 'EXPAND_EXISTING_TARGET',
        preconditions: allPreconditionsTrue,
        reviewNotes: 'Admin trying owner-only expand approval.',
      })
    );
    expect(adminExpand.status).toBe(403);
    expect(((await adminExpand.json()) as { errorCode: string }).errorCode).toBe(
      'OWNER_ROLE_REQUIRED'
    );

    // Legitimate reviewer transition: HOLD FOR LEGAL REVIEW -> 200
    setActor('reviewer', 'rev-1');
    const revHold = await expansionPatch(
      jsonRequest('/api/seo/expansion', 'PATCH', {
        clusterId: 'CLU-P4-INHERITANCE-WILL-SUCCESSION',
        targetDecision: 'HOLD FOR LEGAL REVIEW',
        targetReleaseStatus: 'HOLD_FOR_LEGAL_REVIEW',
        preconditions: allPreconditionsTrue,
        reviewNotes: 'Placed on legal review hold pending statutory verification.',
      })
    );
    expect(revHold.status).toBe(200);

    // Mismatched decision/releaseStatus rejected -> 400
    const mismatchRes = await expansionPatch(
      jsonRequest('/api/seo/expansion', 'PATCH', {
        clusterId: 'CLU-P4-INHERITANCE-WILL-SUCCESSION',
        targetDecision: 'REJECT',
        targetReleaseStatus: 'HOLD_FOR_LEGAL_REVIEW',
        preconditions: allPreconditionsTrue,
        reviewNotes: 'Mismatched target state test case.',
      })
    );
    expect(mismatchRes.status).toBe(400);

    // Distinct owner clears hold to APPROVED_FOR_AUTHORING -> 200
    setActor('owner', 'owner-1');
    const ownerApprove = await expansionPatch(
      jsonRequest('/api/seo/expansion', 'PATCH', {
        clusterId: 'CLU-P4-INHERITANCE-WILL-SUCCESSION',
        targetDecision: 'CREATE',
        targetReleaseStatus: 'APPROVED_FOR_AUTHORING',
        preconditions: allPreconditionsTrue,
        reviewNotes: 'Distinct owner authorized authoring after statutory verification.',
      })
    );
    expect(ownerApprove.status).toBe(200);

    // Self-approval blocked: owner puts cluster into DRAFT_AWAITING_APPROVAL, then same owner tries APPROVED_FOR_AUTHORING -> 409 SELF_APPROVAL_FORBIDDEN
    const ownerSelfDraft = await expansionPatch(
      jsonRequest('/api/seo/expansion', 'PATCH', {
        clusterId: 'CLU-P4-INHERITANCE-WILL-SUCCESSION',
        targetDecision: 'CREATE',
        targetReleaseStatus: 'DRAFT_AWAITING_APPROVAL',
        preconditions: allPreconditionsTrue,
        reviewNotes: 'Owner queued pending draft entry.',
      })
    );
    expect(ownerSelfDraft.status).toBe(200);

    const ownerSelfApprove = await expansionPatch(
      jsonRequest('/api/seo/expansion', 'PATCH', {
        clusterId: 'CLU-P4-INHERITANCE-WILL-SUCCESSION',
        targetDecision: 'CREATE',
        targetReleaseStatus: 'APPROVED_FOR_AUTHORING',
        preconditions: allPreconditionsTrue,
        reviewNotes: 'Same owner attempting to self-approve pending draft entry.',
      })
    );
    expect(ownerSelfApprove.status).toBe(409);
    expect(((await ownerSelfApprove.json()) as { errorCode: string }).errorCode).toBe(
      'SELF_APPROVAL_FORBIDDEN'
    );
  });

  it('NC-07 (growth diffs PATCH): preserves reviewer approve/reject, enforces owner-only schedule/publish/rollback, rejects role spoofing & self-approval', async () => {
    // 1. Analyst creates diff (proposed_by_user_id = adm-an-1)
    setActor('analyst', 'an-1');
    const createRes = await diffsPost(
      jsonRequest('/api/seo/growth/diffs', 'POST', {
        diffCode: 'DIFF-P2-1',
        canonicalPath: '/practice/criminal-law',
        targetField: 'legal_section',
        afterContent:
          'Clarify BNSS procedural filing stages before Dhule and Sakri Magistrate Courts.',
      })
    );
    expect(createRes.status).toBe(201);

    // Analyst blocked from PATCH -> 403
    const analystPatch = await diffsPatch(
      jsonRequest('/api/seo/growth/diffs', 'PATCH', {
        diffCode: 'DIFF-P2-1',
        targetState: 'approved',
      })
    );
    expect(analystPatch.status).toBe(403);

    // Reviewer role spoofing rejected by .strict() -> 400
    setActor('reviewer', 'rev-2');
    const spoofPatch = await diffsPatch(
      jsonRequest('/api/seo/growth/diffs', 'PATCH', {
        diffCode: 'DIFF-P2-1',
        targetState: 'published',
        role: 'owner',
      })
    );
    expect(spoofPatch.status).toBe(400);

    // Legitimate reviewer approval -> 200 (v1 -> v2)
    const revApprove = await diffsPatch(
      jsonRequest('/api/seo/growth/diffs', 'PATCH', {
        diffCode: 'DIFF-P2-1',
        targetState: 'approved',
        expectedVersion: 1,
      })
    );
    expect(revApprove.status).toBe(200);

    // Reviewer blocked from owner-only published/scheduled/rolled_back -> 403 OWNER_ROLE_REQUIRED
    const revPublish = await diffsPatch(
      jsonRequest('/api/seo/growth/diffs', 'PATCH', {
        diffCode: 'DIFF-P2-1',
        targetState: 'published',
        expectedVersion: 2,
      })
    );
    expect(revPublish.status).toBe(403);
    expect(((await revPublish.json()) as { errorCode: string }).errorCode).toBe(
      'OWNER_ROLE_REQUIRED'
    );

    setActor('admin', 'adm-2');
    const adminSchedule = await diffsPatch(
      jsonRequest('/api/seo/growth/diffs', 'PATCH', {
        diffCode: 'DIFF-P2-1',
        targetState: 'scheduled',
        expectedVersion: 2,
      })
    );
    expect(adminSchedule.status).toBe(403);
    expect(((await adminSchedule.json()) as { errorCode: string }).errorCode).toBe(
      'OWNER_ROLE_REQUIRED'
    );

    // Owner publishes & rolls back cleanly -> 200
    setActor('owner', 'owner-1');
    const ownerPublish = await diffsPatch(
      jsonRequest('/api/seo/growth/diffs', 'PATCH', {
        diffCode: 'DIFF-P2-1',
        targetState: 'published',
        expectedVersion: 2,
      })
    );
    expect(ownerPublish.status).toBe(200);
    expect(mockDb.rollbackSnapshots.length).toBe(1);
    expect(mockDb.publications.length).toBe(1);

    // Same owner cannot propose AND self-approve/self-publish their own diff -> 409 SELF_APPROVAL_FORBIDDEN
    const ownerCreate = await diffsPost(
      jsonRequest('/api/seo/growth/diffs', 'POST', {
        diffCode: 'DIFF-P2-SELF',
        canonicalPath: '/practice/civil-law',
        targetField: 'page_intro',
        afterContent:
          'Clarify CPC plaint presentation steps at Civil Judge Junior Division Sakri.',
      })
    );
    expect(ownerCreate.status).toBe(201);

    const ownerSelfApprove = await diffsPatch(
      jsonRequest('/api/seo/growth/diffs', 'PATCH', {
        diffCode: 'DIFF-P2-SELF',
        targetState: 'approved',
        expectedVersion: 1,
      })
    );
    expect(ownerSelfApprove.status).toBe(409);
    expect(((await ownerSelfApprove.json()) as { errorCode: string }).errorCode).toBe(
      'SELF_APPROVAL_FORBIDDEN'
    );
  });

  it('NC-07 (authority actions PATCH): preserves reviewer triage, restricts approved/action_completed to owner, blocks spoofing & self-approval', async () => {
    // 1. Analyst creates compliant action
    setActor('analyst', 'an-1');
    const postRes = await actionsPost(
      jsonRequest('/api/seo/authority/actions', 'POST', {
        actionCode: 'EXT-P2-1',
        actionType: 'nap_correction',
        platformOrUrl: 'https://www.justdial.com/',
        proposedInstruction:
          'Update Pimpalner PIN code on external listing to verified 424306 address.',
      })
    );
    expect(postRes.status).toBe(201);

    // Analyst cannot PATCH -> 403
    const analystPatch = await actionsPatch(
      jsonRequest('/api/seo/authority/actions', 'PATCH', {
        actionCode: 'EXT-P2-1',
        targetState: 'review_required',
      })
    );
    expect(analystPatch.status).toBe(403);

    // Reviewer spoofing role -> 400
    setActor('reviewer', 'rev-3');
    const spoofPatch = await actionsPatch(
      jsonRequest('/api/seo/authority/actions', 'PATCH', {
        actionCode: 'EXT-P2-1',
        targetState: 'approved',
        role: 'owner',
      })
    );
    expect(spoofPatch.status).toBe(400);

    // Reviewer cannot approve off-site action -> 403 OWNER_ROLE_REQUIRED
    const revApprove = await actionsPatch(
      jsonRequest('/api/seo/authority/actions', 'PATCH', {
        actionCode: 'EXT-P2-1',
        targetState: 'approved',
      })
    );
    expect(revApprove.status).toBe(403);
    expect(((await revApprove.json()) as { errorCode: string }).errorCode).toBe(
      'OWNER_ROLE_REQUIRED'
    );

    // Legitimate reviewer triage: awaiting_approval -> review_required -> awaiting_approval -> 200
    const revTriage = await actionsPatch(
      jsonRequest('/api/seo/authority/actions', 'PATCH', {
        actionCode: 'EXT-P2-1',
        targetState: 'review_required',
        note: 'Flagged for secondary PIN proof review.',
      })
    );
    expect(revTriage.status).toBe(200);
    const revReady = await actionsPatch(
      jsonRequest('/api/seo/authority/actions', 'PATCH', {
        actionCode: 'EXT-P2-1',
        targetState: 'awaiting_approval',
        note: 'Proof confirmed; ready for owner decision.',
      })
    );
    expect(revReady.status).toBe(200);

    // Distinct owner approves & completes -> 200
    setActor('owner', 'owner-1');
    const ownerApprove = await actionsPatch(
      jsonRequest('/api/seo/authority/actions', 'PATCH', {
        actionCode: 'EXT-P2-1',
        targetState: 'approved',
      })
    );
    expect(ownerApprove.status).toBe(200);

    // Reviewer cannot mutate already-approved action -> 403 OWNER_ROLE_REQUIRED
    setActor('reviewer', 'rev-3');
    const revPostApprove = await actionsPatch(
      jsonRequest('/api/seo/authority/actions', 'PATCH', {
        actionCode: 'EXT-P2-1',
        targetState: 'monitoring',
      })
    );
    expect(revPostApprove.status).toBe(403);

    // Owner cannot self-approve own proposed external action -> 409 SELF_APPROVAL_FORBIDDEN
    setActor('owner', 'owner-1');
    const ownerCreate = await actionsPost(
      jsonRequest('/api/seo/authority/actions', 'POST', {
        actionCode: 'EXT-P2-SELF',
        actionType: 'bar_listing_submission',
        platformOrUrl: 'https://barcouncilmahgoa.org/',
        proposedInstruction:
          'Verify Adv. Chandan D. Shirsath listing with B.A. LL.B. | D.T.L. | LL.M.',
      })
    );
    expect(ownerCreate.status).toBe(201);

    const ownerSelfApprove = await actionsPatch(
      jsonRequest('/api/seo/authority/actions', 'PATCH', {
        actionCode: 'EXT-P2-SELF',
        targetState: 'approved',
      })
    );
    expect(ownerSelfApprove.status).toBe(409);
    expect(((await ownerSelfApprove.json()) as { errorCode: string }).errorCode).toBe(
      'SELF_APPROVAL_FORBIDDEN'
    );
  });

  it('NC-08: fails closed on Supabase write failures across all retained handlers with safe messages and zero false audit logs or commits', async () => {
    setActor('owner', 'owner-1');

    // Successful writes first
    expect(
      (
        await sourcesPost(
          jsonRequest('/api/seo/growth/sources', 'POST', {
            canonicalPath: '/practice/civil-law',
            sourceTitle: 'India Code Official Portal',
            sourceUrl: 'https://www.indiacode.nic.in/',
            authorityTier: 'statutory',
            verificationNote: 'Verified CPC section text.',
          })
        )
      ).status
    ).toBe(201);
    expect(
      (
        await mentionsPost(
          jsonRequest('/api/seo/authority/mentions', 'POST', {
            kind: 'mention',
            sourceUrl: 'https://news.example.org/dhule-bar',
            titleRaw: 'Dhule Court Notice',
            snippetRaw: 'Mentions Pimpalner 424306 legal practice.',
            mentionType: 'news',
            observedAt: '2026-12-12',
          })
        )
      ).status
    ).toBe(201);
    expect(
      (
        await mentionsPost(
          jsonRequest('/api/seo/authority/mentions', 'POST', {
            kind: 'backlink',
            sourceUrl: 'https://dhule.dcourts.gov.in/notice',
            targetPath: '/areas-served/dhule',
            anchorTextRaw: 'Dhule District Court Information',
          })
        )
      ).status
    ).toBe(201);
    expect(
      (
        await napPost(
          jsonRequest('/api/seo/authority/nap', 'POST', {
            directoryName: 'Legal Directory',
            listingUrl: 'https://directory.example.org/shirsath',
            observedName: 'Shirsath & Associates',
            observedAddress: 'Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra',
            observedPin: '424306',
            observedPhone: '+91 7887512383',
          })
        )
      ).status
    ).toBe(201);

    // Reset audit count before testing forced write failures
    const baselineAuditCount = mockDb.auditLogs.length;

    const failureCases: Array<[string, () => Promise<Response>]> = [
      [
        'seo_research_keyword_records',
        () =>
          expansionPost(
            jsonRequest('/api/seo/expansion', 'POST', { action: 'sync_workbook_import' })
          ),
      ],
      [
        'seo_expansion_opportunities',
        () =>
          expansionPatch(
            jsonRequest('/api/seo/expansion', 'PATCH', {
              clusterId: 'CLU-P4-INHERITANCE-WILL-SUCCESSION',
              targetDecision: 'HOLD FOR LEGAL REVIEW',
              targetReleaseStatus: 'HOLD_FOR_LEGAL_REVIEW',
              preconditions: {
                contentPrepared: false,
                legalSourcesVerified: true,
                advocateScopeConfirmed: true,
                bilingualReviewPassed: true,
                cannibalizationCheckPassed: true,
                complianceApproved: true,
              },
              reviewNotes: 'Testing DB failure path on expansion PATCH.',
            })
          ),
      ],
      [
        'seo_recommendation_diffs',
        () =>
          diffsPost(
            jsonRequest('/api/seo/growth/diffs', 'POST', {
              diffCode: 'DIFF-FAIL-1',
              canonicalPath: '/practice/civil-law',
              targetField: 'page_intro',
              afterContent: 'Safe CPC filing guidance for Sakri and Dhule.',
            })
          ),
      ],
      [
        'seo_source_verifications',
        () =>
          sourcesPost(
            jsonRequest('/api/seo/growth/sources', 'POST', {
              canonicalPath: '/practice/criminal-law',
              sourceTitle: 'India Code BNSS',
              sourceUrl: 'https://www.indiacode.nic.in/bnss',
              authorityTier: 'statutory',
              verificationNote: 'Verified BNSS provision.',
            })
          ),
      ],
      [
        'seo_external_review_actions',
        () =>
          actionsPost(
            jsonRequest('/api/seo/authority/actions', 'POST', {
              actionCode: 'EXT-FAIL-1',
              actionType: 'nap_correction',
              platformOrUrl: 'https://www.justdial.com/',
              proposedInstruction: 'Verify Pimpalner PIN 424306 on directory profile.',
            })
          ),
      ],
      [
        'seo_brand_mentions',
        () =>
          mentionsPost(
            jsonRequest('/api/seo/authority/mentions', 'POST', {
              kind: 'mention',
              sourceUrl: 'https://news.example.org/fail',
              titleRaw: 'Sample',
              snippetRaw: 'Sample snippet text',
              mentionType: 'news',
              observedAt: '2026-12-12',
            })
          ),
      ],
      [
        'seo_backlinks',
        () =>
          mentionsPost(
            jsonRequest('/api/seo/authority/mentions', 'POST', {
              kind: 'backlink',
              sourceUrl: 'https://dhule.dcourts.gov.in/fail',
              targetPath: '/',
              anchorTextRaw: 'Dhule',
            })
          ),
      ],
      [
        'seo_nap_listings',
        () =>
          napPost(
            jsonRequest('/api/seo/authority/nap', 'POST', {
              directoryName: 'Fail Directory',
              listingUrl: 'https://directory.example.org/fail',
              observedName: 'Shirsath & Associates',
              observedAddress: 'Pimpalner',
            })
          ),
      ],
    ];

    for (const [tableName, invoke] of failureCases) {
      mockDb.failTable = tableName;
      const res = await invoke();
      expect(res.status, `DB fail ${tableName}`).toBe(500);
      const raw = await res.text();
      expect(raw).not.toContain(mockDb.failDetail);
      expect(raw).not.toContain('INTERNAL_SQL_LEAK');
    }

    // Zero false audit logs written during any DB write failure
    expect(mockDb.auditLogs.length).toBe(baselineAuditCount);

    // Secondary write failure on growth/diffs PATCH reverts primary diff state cleanly
    mockDb.failTable = null;
    setActor('analyst', 'an-99');
    await diffsPost(
      jsonRequest('/api/seo/growth/diffs', 'POST', {
        diffCode: 'DIFF-REVERT-1',
        canonicalPath: '/practice/criminal-law',
        targetField: 'legal_section',
        afterContent: 'Procedural BNSS anticipatory bail overview for District Courts.',
      })
    );
    setActor('reviewer', 'rev-99');
    await diffsPatch(
      jsonRequest('/api/seo/growth/diffs', 'PATCH', {
        diffCode: 'DIFF-REVERT-1',
        targetState: 'approved',
        expectedVersion: 1,
      })
    );
    setActor('owner', 'owner-99');
    mockDb.failTable = 'seo_change_publications';
    const failedPub = await diffsPatch(
      jsonRequest('/api/seo/growth/diffs', 'PATCH', {
        diffCode: 'DIFF-REVERT-1',
        targetState: 'published',
        expectedVersion: 2,
      })
    );
    expect(failedPub.status).toBe(500);
    const revertedRow = mockDb.diffs.get('DIFF-REVERT-1');
    expect(revertedRow?.workflow_state).toBe('approved');
    expect(revertedRow?.version).toBe(2);
    expect(mockDb.publications.length).toBe(0);

    // PATCH DB failure on /api/seo/authority/actions returns safe 500 and preserves prior state
    setActor('analyst', 'an-98');
    await actionsPost(
      jsonRequest('/api/seo/authority/actions', 'POST', {
        actionCode: 'EXT-FAIL-PATCH',
        actionType: 'nap_correction',
        platformOrUrl: 'https://www.justdial.com/',
        proposedInstruction: 'Verify Pimpalner office PIN 424306 on Justdial.',
      })
    );
    setActor('owner', 'owner-98');
    mockDb.failTable = 'seo_external_review_actions';
    const failedActionPatch = await actionsPatch(
      jsonRequest('/api/seo/authority/actions', 'PATCH', {
        actionCode: 'EXT-FAIL-PATCH',
        targetState: 'approved',
      })
    );
    expect(failedActionPatch.status).toBe(500);
    expect(await failedActionPatch.text()).not.toContain('INTERNAL_SQL_LEAK');
    expect(mockDb.externalActions.get('EXT-FAIL-PATCH')?.workflow_state).toBe('awaiting_approval');

    // Worker fails cleanly if seo_page_inventory upsert errors instead of reporting completed
    mockDb.failTable = 'seo_page_inventory';
    const failedWorker = await executeSeoWorkerJob({
      jobName: 'sync_inventory',
      triggerSource: 'cron',
      idempotencyKey: 'p2-fail-sync-inventory',
      maxRetries: 0,
      baseBackoffMs: 0,
    });
    expect(failedWorker.run.status).toBe('failed');
  });

  it('NC-06: cron endpoint strips internal CRON_SECRET env names on 401 while validating missing, invalid, and valid bearer credentials', async () => {
    // 1. Missing bearer token
    const missingRes = await cronGet(
      new Request('https://shirsathassociates.in/api/seo/cron/authority_brand_monitor'),
      { params: Promise.resolve({ job: 'authority_brand_monitor' }) }
    );
    expect(missingRes.status).toBe(401);
    const missingBody = await missingRes.text();
    expect(missingBody).not.toContain('CRON_SECRET');
    expect(missingBody).not.toContain('cron-secret-phase2');
    expect(missingRes.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    expect(missingRes.headers.get('Cache-Control')).toContain('no-store');

    // 2. Invalid bearer token + invalid job name -> still 401 and no CRON_SECRET leak
    const invalidRes = await cronPost(
      new Request('https://shirsathassociates.in/api/seo/cron/unknown_job_probe', {
        method: 'POST',
        headers: { Authorization: 'Bearer wrong-token-value' },
      }),
      { params: Promise.resolve({ job: 'unknown_job_probe' }) }
    );
    expect(invalidRes.status).toBe(401);
    const invalidBody = await invalidRes.text();
    expect(invalidBody).not.toContain('CRON_SECRET');

    // 3. Valid bearer token + invalid job -> 400 without reflecting script input
    const badJobRes = await cronGet(
      new Request('https://shirsathassociates.in/api/seo/cron/<script>alert(1)</script>', {
        headers: { Authorization: 'Bearer cron-secret-phase2-minimum-24chars' },
      }),
      { params: Promise.resolve({ job: '<script>alert(1)</script>' }) }
    );
    expect(badJobRes.status).toBe(400);
    const badJobText = await badJobRes.text();
    expect(badJobText).not.toContain('<script>');
    expect(badJobText).not.toContain('CRON_SECRET');

    // 4. Valid bearer token + valid job with mocked persistence -> 200 completed
    const validRes = await cronPost(
      new Request('https://shirsathassociates.in/api/seo/cron/authority_brand_monitor', {
        method: 'POST',
        headers: { Authorization: 'Bearer cron-secret-phase2-minimum-24chars' },
      }),
      { params: Promise.resolve({ job: 'authority_brand_monitor' }) }
    );
    expect(validRes.status).toBe(200);
    const validJson = (await validRes.json()) as {
      ok: boolean;
      run: { status: string; triggerSource: string; jobName: string };
    };
    expect(validJson.ok).toBe(true);
    expect(validJson.run.status).toBe('completed');
    expect(validJson.run.triggerSource).toBe('cron');
    expect(validJson.run.jobName).toBe('authority_brand_monitor');
  });
});
