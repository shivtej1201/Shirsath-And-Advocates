import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { GET as cronGet } from '@/app/api/seo/cron/[job]/route';
import { POST as workerTriggerPost } from '@/app/api/seo/workers/route';
import {
  InMemoryWorkerRunStore,
  SEO_WORKER_JOB_NAMES,
  computeRetryBackoffMs,
  computeWorkerIdempotencyKey,
  executeSeoWorkerJob,
  requestWorkerRunCancellation,
} from '@/lib/seo-intelligence/workers/runner';

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
});

describe('Command Center Stage 9 — Workers, Idempotency, Checkpoints, Cancellation & Cron', () => {
  it('validates vercel.json cron routes map cleanly to /api/seo/cron/[job]', () => {
    const raw = fs.readFileSync(path.join(process.cwd(), 'vercel.json'), 'utf8');
    const parsed = JSON.parse(raw) as { crons: Array<{ path: string; schedule: string }> };

    expect(Array.isArray(parsed.crons)).toBe(true);
    expect(parsed.crons.length).toBeGreaterThanOrEqual(7);

    const paths = parsed.crons.map((c) => c.path);
    for (const jobName of SEO_WORKER_JOB_NAMES) {
      expect(paths).toContain(`/api/seo/cron/${jobName}`);
    }
  });

  it('deduplicates repeated worker runs sharing an idempotency key', async () => {
    const store = new InMemoryWorkerRunStore();
    let invocations = 0;

    const key = computeWorkerIdempotencyKey({
      jobName: 'sync_inventory',
      triggerSource: 'cron',
      windowKey: '2026-12-07',
    });

    const first = await executeSeoWorkerJob({
      jobName: 'sync_inventory',
      triggerSource: 'cron',
      idempotencyKey: key,
      store,
      handlers: {
        sync_inventory: async (ctx) => {
          invocations += 1;
          await ctx.updateProgress({
            progressPct: 50,
            rowsProcessed: 371,
            checkpoint: { chunk: 4 },
          });
          return { rowsProcessed: 742, checkpoint: { completed: true } };
        },
      },
    });

    const second = await executeSeoWorkerJob({
      jobName: 'sync_inventory',
      triggerSource: 'cron',
      idempotencyKey: key,
      store,
      handlers: {
        sync_inventory: async () => {
          invocations += 1;
          return { rowsProcessed: 742, checkpoint: {} };
        },
      },
    });

    expect(invocations).toBe(1);
    expect(first.deduplicated).toBe(false);
    expect(first.run.status).toBe('completed');
    expect(first.run.rowsProcessed).toBe(742);
    expect(second.deduplicated).toBe(true);
    expect(second.run.id).toBe(first.run.id);
  });

  it('retries transient failures with exponential backoff, preserves checkpoints, and stops cleanly when cancelled', async () => {
    const store = new InMemoryWorkerRunStore();
    const backoffDelays: number[] = [];
    let attemptCount = 0;

    expect(computeRetryBackoffMs(1, 500)).toBe(500);
    expect(computeRetryBackoffMs(2, 500)).toBe(1000);
    expect(computeRetryBackoffMs(3, 500)).toBe(2000);

    const retried = await executeSeoWorkerJob({
      jobName: 'technical_audit',
      triggerSource: 'manual',
      idempotencyKey: 'retry-check-1',
      maxRetries: 2,
      baseBackoffMs: 250,
      sleepFn: async (ms) => {
        backoffDelays.push(ms);
      },
      store,
      handlers: {
        technical_audit: async () => {
          attemptCount += 1;
          if (attemptCount < 2) {
            throw Object.assign(new Error('Temporary timeout'), { code: 'ETIMEDOUT' });
          }
          return { rowsProcessed: 742, checkpoint: { recoveredOnAttempt: attemptCount } };
        },
      },
    });

    expect(attemptCount).toBe(2);
    expect(backoffDelays).toEqual([250]);
    expect(retried.run.status).toBe('completed');
    expect(retried.run.retryCount).toBe(1);
    expect(retried.run.checkpoint.recoveredOnAttempt).toBe(2);

    const cancelStore = new InMemoryWorkerRunStore();
    const cancelledResult = await executeSeoWorkerJob({
      jobName: 'url_inspection_batch',
      triggerSource: 'manual',
      idempotencyKey: 'cancel-check-1',
      store: cancelStore,
      handlers: {
        url_inspection_batch: async (ctx) => {
          await ctx.updateProgress({
            progressPct: 40,
            rowsProcessed: 10,
            checkpoint: { nextCursor: 10 },
          });
          await requestWorkerRunCancellation({ runId: ctx.runId, store: cancelStore });
          const cancelled = await ctx.isCancelled();
          expect(cancelled).toBe(true);
          return {
            rowsProcessed: 10,
            checkpoint: { nextCursor: 10, aborted: true },
            abortedByCancellation: true,
          };
        },
      },
    });

    expect(cancelledResult.run.status).toBe('cancelled');
    expect(cancelledResult.run.checkpoint.nextCursor).toBe(10);
  });

  it('skips gsc_sync and bing_sync cleanly without inventing metrics when unconfigured, and sync_inventory handles all 742 pages', async () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;

    const store = new InMemoryWorkerRunStore();
    const syncRun = await executeSeoWorkerJob({
      jobName: 'sync_inventory',
      triggerSource: 'cron',
      idempotencyKey: 'dry-sync-742',
      store,
    });
    expect(syncRun.run.status).toBe('completed');
    expect(syncRun.run.rowsProcessed).toBe(742);

    const gscRun = await executeSeoWorkerJob({
      jobName: 'gsc_sync',
      triggerSource: 'cron',
      idempotencyKey: 'dry-gsc-skip',
      store,
    });
    expect(gscRun.run.status).toBe('completed');
    expect(gscRun.run.rowsProcessed).toBe(0);
    expect(gscRun.run.checkpoint.status).toBe('skipped_not_configured');

    const bingRun = await executeSeoWorkerJob({
      jobName: 'bing_sync',
      triggerSource: 'cron',
      idempotencyKey: 'dry-bing-skip',
      store,
    });
    expect(bingRun.run.status).toBe('completed');
    expect(bingRun.run.rowsProcessed).toBe(0);
    expect(bingRun.run.checkpoint.status).toBe('skipped_not_configured');
  });

  it('fails closed on unauthenticated worker triggers and invalid CRON_SECRET headers', async () => {
    process.env.CRON_SECRET = 'super-secret-cron-token-12345';

    const unauthCron = await cronGet(
      new Request('https://shirsath-and-advocates.vercel.app/api/seo/cron/sync_inventory'),
      { params: Promise.resolve({ job: 'sync_inventory' }) }
    );
    expect(unauthCron.status).toBe(401);
    expect(unauthCron.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');

    const wrongCron = await cronGet(
      new Request('https://shirsath-and-advocates.vercel.app/api/seo/cron/sync_inventory', {
        headers: { Authorization: 'Bearer wrong-token' },
      }),
      { params: Promise.resolve({ job: 'sync_inventory' }) }
    );
    expect(wrongCron.status).toBe(401);

    const invalidJobCron = await cronGet(
      new Request('https://shirsath-and-advocates.vercel.app/api/seo/cron/nonexistent_job', {
        headers: { Authorization: 'Bearer super-secret-cron-token-12345' },
      }),
      { params: Promise.resolve({ job: 'nonexistent_job' }) }
    );
    expect(invalidJobCron.status).toBe(400);

    const unauthWorkerPost = await workerTriggerPost(
      new Request('https://shirsath-and-advocates.vercel.app/api/seo/workers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Host: 'shirsath-and-advocates.vercel.app',
          Origin: 'https://shirsath-and-advocates.vercel.app',
        },
        body: JSON.stringify({ jobName: 'sync_inventory' }),
      })
    );
    expect([401, 503]).toContain(unauthWorkerPost.status);
    expect(unauthWorkerPost.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');

    const crossOriginWorkerPost = await workerTriggerPost(
      new Request('https://shirsath-and-advocates.vercel.app/api/seo/workers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Host: 'shirsath-and-advocates.vercel.app',
          Origin: 'https://evil-attacker.example',
        },
        body: JSON.stringify({ jobName: 'sync_inventory' }),
      })
    );
    expect(crossOriginWorkerPost.status).toBe(403);
    expect(crossOriginWorkerPost.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
  });
});
