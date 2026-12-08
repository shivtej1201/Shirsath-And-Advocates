# Phase 18 — Operational & Application Security Verification Report

**Scope:** Authentication, Authorization, PostgreSQL RLS, API Validation, CSRF, Rate/Size Limits, History Immutability, Headers, Previews, and Data Hygiene  
**Verification Evidence:** [phase18-auth-tx-security.test.ts](file:///f:/Chandansite/tests/unit/phase18-auth-tx-security.test.ts), [phase18-disposable-postgres.test.ts](file:///f:/Chandansite/tests/unit/phase18-disposable-postgres.test.ts), [phase17-adjudication-gates.test.ts](file:///f:/Chandansite/tests/unit/phase17-adjudication-gates.test.ts), and Playwright E2E `indexation-activation.spec.ts` & `admin-command-center.spec.ts`.

---

## 1. Security Verification Matrix (`10 / 10` Controls Verified)

| Security Control | Verified Mechanism & Observed Outcome |
|---|---|
| **1. Authentication & Session Integrity** | Cookie session verified server-side via `@supabase/ssr` `getUser()`; expired, throwing, `is_anonymous: true`, and `email_confirmed_at: null` sessions fail closed (`401 UNAUTHORIZED`). UID mismatch vs `seo_admin_users.auth_user_id` rejected (`403 FORBIDDEN`). |
| **2. Role & Identity Isolation** | Role loaded strictly from allowlisted `seo_admin_users`; `authUser.user_metadata.role` ignored; client body identity/role spoofing rejected (`400 VALIDATION_ERROR` via Zod `.strict()`); `analyst` blocked (`403`); `reviewer` blocked from owner lane (`403`); self-approval blocked (`409`). |
| **3. PostgreSQL RLS & Role Privileges** | Validated on disposable PG 19 (`relrowsecurity = true` on all `4` workflow/finding/history tables; `REVOKE ALL FROM PUBLIC, anon, authenticated`; `36/36` CRUD/RPC denials + `14/14` `has_function_privilege` checks passed). |
| **4. API Schema Validation** | Strictly typed Zod discriminated union (`PatchAdjudicationSchema.strict()`); `400 VALIDATION_ERROR` on invalid JSON or unexpected keys; `404` on unknown targets; `405` (`Allow: GET, PATCH`) on `POST`/`PUT`/`DELETE`. |
| **5. CSRF / Origin Protection** | `verifyAdminOrigin` rejects mismatched `Origin` and `Referer` headers on state-changing admin routes with `403 FORBIDDEN_ORIGIN`. |
| **6. Rate-Limit & Request-Size Guards** | `PATCH /api/seo/expansion/adjudication` enforces `Content-Type: application/json` (`415 UNSUPPORTED_MEDIA_TYPE`), `<= 32 KB` body limit (`413 PAYLOAD_TOO_LARGE`), and `checkRateLimit` (`60` req / `60s` per user -> `429 RATE_LIMITED` + `Retry-After`). |
| **7. Audit History Immutability** | PostgreSQL `BEFORE UPDATE OR DELETE` triggers block all mutations on `seo_legal_finding_adjudication_history` and `seo_bilingual_workflow_history` (`4/4` blocks verified). |
| **8. No-Store & Noindex Headers** | Admin routes (`/admin/seo/drafts*`) and APIs emit `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store, max-age=0`. |
| **9. Preview Access Control** | Playwright live server check confirms `/admin/seo/drafts` and `/admin/seo/drafts/[draftId]` fail closed when unauthenticated (`307 -> /admin/login` + `noindex, nofollow`). `/api/seo/expansion/adjudication` returns `401`/`503` unauthenticated (`405` on `POST`). `/robots.txt` disallows `/admin/` and `/api/`. |
| **10. Sensitive Data Exposure & Client Bounds** | `seo_*` tables remain isolated from `clients`/`enquiries`/`consent_events`; `DraftBilingualPreview` keeps `isSafeHttpsExternalUrl` and `<` JSON-LD escaping; `performance-budget.test.ts` confirms `components/admin/LegalFindingAdjudicationPanel.tsx` respects admin-only `"use client"` bounds (`0` public leak). |
