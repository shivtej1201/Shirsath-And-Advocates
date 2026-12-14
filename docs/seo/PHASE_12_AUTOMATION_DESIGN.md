# Phase 12 — SEO Automation, Scheduling & Alerting Design

**Repository:** `F:\Chandansite` (`Shirsath-And-Associates`)  
**Principle:** Reuse existing lightweight Next.js API cron endpoints, PostgreSQL worker orchestration, `technical-monitor.ts`, and Node audit scripts cleanly. **Zero new infrastructure** (no Redis, no Celery, no external message queues, no extra database, no third-party SaaS dependencies).

---

## 1. Evaluation of Existing Automation Assets (Zero Duplication)

| Existing Component | Location | Capability Evaluated | Phase 12 Operational Role |
|---|---|---|---|
| **Vercel Cron Schedule** | [`vercel.json`](file:///f:/Chandansite/vercel.json) | `10` defined cron schedules (`/api/seo/cron/[job]`) | **Preserved as defined** — do NOT activate against production until Supabase migrations, `CRON_SECRET`, and GSC/Bing OAuth are authorized. |
| **Cron Ingress Endpoint** | [`app/api/seo/cron/[job]/route.ts`](file:///f:/Chandansite/app/api/seo/cron/%5Bjob%5D/route.ts) | Constant-time bearer `CRON_SECRET` validation (`401` without leaking variable names), job allowlist (`400`), `503 CONFIGURATION_ERROR` fail-closed when Supabase unconfigured | Safe, observable HTTP trigger for production cron activation once owner authorizes credentials. |
| **PostgreSQL Worker Runner** | [`lib/seo-intelligence/workers/runner.ts`](file:///f:/Chandansite/lib/seo-intelligence/workers/runner.ts) | Daily-bucketed `idempotencyKey` (`${job}:${trigger}:${YYYY-MM-DD}`), checkpoint persistence, cancellation checks, exponential backoff retries, SSRF URL guard | Handles durable idempotency inside existing Supabase Postgres (`seo_worker_runs`), eliminating any need for Redis/Celery. |
| **Technical Monitor Engine** | [`lib/seo-intelligence/technical-monitor.ts`](file:///f:/Chandansite/lib/seo-intelligence/technical-monitor.ts) | Expanded in Phase 12 with `runOperationalMonitoringChecks()` + `redactMonitorTelemetry()` alongside `reconcileTechnicalIssues()` | Single unified source for `P0/P1/P2` operational checks across sitemap count, held-draft isolation, origin hygiene, AI search bot rules, `llms*.txt`, hreflang/noindex parity, and orphan/metadata checks. |
| **Static & Playwright CLI Gates** | `package.json` (`audit:*`, `scripts/audit-*.mjs`) | Complete pre-release & post-build inspection (`742` pages, `816`-URL crawl, JSON-LD, accessibility, compliance, performance) | Zero-infrastructure CI/release-gate scripts runnable manually or via pre-merge CI. |

---

## 2. Safeguards: Idempotency, Safety, Observability & Secret Hygiene

1. **Idempotency & Concurrency:**
   - Worker jobs compute daily bucket keys (`computeWorkerIdempotencyKey`), preventing duplicate runs on the same day unless an explicit override key is passed.
   - Technical issues use conflict-safe upserts (`onConflict: 'issue_key,affected_path'`) and transition cleanly across `open -> resolved -> reopened`.
2. **Read-Only Default vs. Authorized Write Separation:**
   - `runOperationalMonitoringChecks()` and all CLI `audit:*` scripts are strictly **read-only** (`readOnly: true`): zero production database writes, zero sitemap/content edits, and zero email triggers.
   - Write operations in `workers/runner.ts` fail closed (`isSupabaseConfigured() === false` -> `503`) unless explicitly authorized with server-only `SUPABASE_SERVICE_ROLE_KEY`.
3. **Secret Hygiene & Redaction:**
   - `redactMonitorTelemetry()` strips bearer tokens, JWTs, and `re_*` API keys before emitting alert strings.
   - `verifyNoClientServiceRoleExposure()` scans `components/` and `lib/supabase/client.ts` (`38` files, `clean: true`).
   - Unauthorized `/api/seo/cron/[job]` requests return HTTP `401` without printing `CRON_SECRET` or internal stack details.
4. **Disabled Admin Endpoints Preserved:**
   - `/admin/**` and admin-only OAuth/worker cancel routes remain fail-closed (`404`/`410`). Stale alert recovery texts in `lib/seo/phase9-production-readiness.ts` pointing to `/admin/seo/operations` were remediated in Phase 12.

---

## 3. Pre-Activation Gate for Automated Production Scheduling

Automated crons in `vercel.json` **MUST NOT** run in live production until the owner explicitly completes:
1. Production deployment of current validated branch state (`b9b927b` + uncommitted local fixes).
2. Supabase project provisioning + sequential application of all `7` SQL migrations under `supabase/migrations/`.
3. Secure configuration of server-only secrets (`CRON_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `SEO_TOKEN_ENCRYPTION_KEY`, replaced `RESEND_API_KEY`, and GSC/Bing OAuth credentials).
4. Verification that external bot/WAF policies allow `Googlebot`, `Bingbot`, `OAI-SearchBot`, `Claude-SearchBot`, and `PerplexityBot` cleanly.
