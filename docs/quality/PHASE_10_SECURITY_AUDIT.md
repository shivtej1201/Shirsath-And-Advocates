# Phase 10 — Security, Privacy & Configuration Audit

**Department Status:** `BLOCKED` (Runtime API/RBAC/header controls pass local fail-closed verification; live Supabase DB activation, remote migration audit & RLS live testing are **blocked pending missing `SUPABASE_SERVICE_ROLE_KEY`**)

## 1. Security & Privacy Verification Matrix
| Security Control | Status | Observed Evidence |
|---|---|---|
| Service-role secret isolation | **PASS** | `0` client references to `SUPABASE_SERVICE_ROLE_KEY`; `verifyNoClientServiceRoleExposure` clean; `0` client `.js.map` files |
| Login UI error hygiene (`P10-SEC-002`) | **PASS (Remediated)** | `/admin/login` no longer renders missing env key names (`SUPABASE_SERVICE_ROLE_KEY`) to unauthenticated users |
| API auth & fail-closed checks | **PASS** | All `37 / 37` API route handlers enforce RBAC/Origin/Cron auth or intentional public health/contact schemas |
| Database RLS & SQL migrations (`001`–`005`) | **LOCAL_PASS / REMOTE_BLOCKED** | All `5` migrations enable RLS, run `REVOKE ALL`, enforce `service_role` policies, `0` destructive SQL statements (`static`), awaiting live apply |
| Contact form & XSS handling | **PASS** | Rejects malformed HTML/XSS + unconsented requests (`400 VALIDATION_ERROR`), sanitizes control chars/angle brackets (`sanitizeText`, `escapeHtml`), strict origin/JSON checks |
| Draft non-exposure | **PASS** | Phase 9.2 draft paths return HTTP `404` with `private, no-cache, no-store` |
| Security HTTP headers | **PASS** | `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `no-store`, `X-Robots-Tag: noindex, nofollow` verified |
| NPM Dependency Audit | **PASS_WITH_WARNINGS** | `0` critical/high/moderate advisories; `1` low transitive `minimatch` (`P10-ARCH-002`) |
| Distributed Rate Limiting (`P10-SEC-003`) | **WARNING (`P3`)** | `/api/contact` in-memory `Map` rate limiter resets across cold serverless instances |

## 2. Live Runtime Security Probe Transcript (`phase10_live_audit_data.json`)
| Endpoint Probe | HTTP Status | `X-Robots-Tag` | `Cache-Control` | CSP Present |
|---|---:|---|---|---|
| `GET /api/health` | `200` | `noindex, nofollow` | `no-store, max-age=0` | `True` |
| `GET /api/ready (fail-closed unconfigured DB)` | `503` | `noindex, nofollow` | `no-store, max-age=0` | `True` |
| `GET /api/seo/overview (unauth)` | `503` | `noindex, nofollow` | `no-store, max-age=0` | `True` |
| `GET /api/seo/expansion (unauth)` | `503` | `noindex, nofollow` | `no-store, max-age=0` | `True` |
| `PUT /api/seo/expansion (method disallowed)` | `405` | `noindex, nofollow` | `no-store, max-age=0` | `True` |
| `POST /api/seo/cron/sync_inventory (no secret)` | `401` | `noindex, nofollow` | `no-store, max-age=0` | `True` |
| `GET /admin/seo (unauth)` | `307` | `noindex, nofollow` | `no-store, max-age=0` | `True` |
| `GET /robots.txt` | `200` | `none` | `public, max-age=0, must-revalidate` | `True` |
| `GET Draft Wills & Succession EN (must be 404)` | `404` | `none` | `private, no-cache, no-store, max-age=0, must-revalidate` | `True` |
| `GET Draft Marriage & Conjugal MR (must be 404)` | `404` | `none` | `private, no-cache, no-store, max-age=0, must-revalidate` | `True` |
| `POST /api/contact (XSS + invalid email + unconsented fail-closed)` | `400` | `noindex, nofollow` | `no-store, max-age=0` | `None` |

## 3. SQL Migration RLS Summary (`supabase/migrations/`)
| Migration File | Tables Created | RLS Statements | `REVOKE ALL` | Destructive SQL |
|---|---:|---:|---:|---|
| `202612010001_contact_enquiry_consent.sql` | 5 | 5 | 7 | `False` |
| `202612060001_seo_command_center.sql` | 18 | 1 | 1 | `False` |
| `202612060002_seo_growth_engine.sql` | 8 | 1 | 1 | `False` |
| `202612060003_seo_digital_authority.sql` | 10 | 1 | 1 | `False` |
| `202612070001_search_research_expansion.sql` | 4 | 1 | 1 | `False` |
