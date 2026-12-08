# Phase 17 — Security & Authorization Verification Report

**Protected Route:** [route.ts](file:///f:/Chandansite/app/api/seo/expansion/adjudication/route.ts) (`/api/seo/expansion/adjudication`)  
**Admin Drafts UI:** [page.tsx](file:///f:/Chandansite/app/admin/seo/drafts/page.tsx) & [DraftBilingualPreview.tsx](file:///f:/Chandansite/components/seo/DraftBilingualPreview.tsx)  

---

## 1. Access Control, Headers & Fail-Closed Guarantees

| Surface | Requirement | Observed Enforcement |
|---|---|---|
| `GET /api/seo/expansion/adjudication` | Active allowlisted SEO admin (`canViewDashboard`) | Returns `401` unauthenticated, `403` non-allowlisted user, `503 CONFIGURATION_ERROR` fail-closed when Supabase is unconfigured; sets `X-Robots-Tag: noindex, nofollow` & `Cache-Control: no-store`. |
| `PATCH /api/seo/expansion/adjudication` | Active reviewer/owner (`canApproveChanges`) + same-origin | Enforces `authenticateSeoAdmin`, strict Zod schema (`PatchAdjudicationSchema` with `.strict()`), and `503 CONFIGURATION_ERROR` fail-closed on unconfigured DB. |
| `POST`, `PUT`, `DELETE /api/seo/expansion/adjudication` | Disallowed write/delete verbs | Strictly return `405 METHOD_NOT_ALLOWED` with `Allow: GET, PATCH` + `noindex, nofollow`. |
| `/admin/seo/drafts` & `/admin/seo/drafts/[draftId]` | Admin login redirect + non-indexable headers | Unauthenticated GET returns `307 -> /admin/login` with `X-Robots-Tag: noindex, nofollow`. |

---

## 2. Anti-Tampering, XSS & Data Hygiene Safeguards

- **Strict Input Schema Validation:** Client-supplied spoofed properties (e.g., `role: 'owner'`, `isPublicIndexable: true`, `advocateDecision`) are stripped/rejected upfront by Zod `.strict()` with `400 VALIDATION_ERROR`.
- **Safe URL & JSON-LD Handling:** Draft preview components preserve `isSafeHttpsExternalUrl` (`https:`/`mailto:`/`/` only, blocking `javascript:`/`data:`) and `serializeSafePreviewJsonLd` (`<` escaped to `\u003c`).
- **RLS & Privileged Client Isolation:** New migration tables enable PostgreSQL RLS, revoke `PUBLIC`/`anon`/`authenticated` access, grant exclusively to `service_role`, and trigger immutability on `seo_legal_finding_adjudication_history`.
- **Audit Logging:** Every finding adjudication and workflow transition logs `'LEGAL_FINDING_ADJUDICATED'` or `'BILINGUAL_DRAFT_WORKFLOW_TRANSITIONED'` into `seo_audit_logs`.
- **Secrets Hygiene:** No secrets, tokens, `.env.local` values, or raw stack traces are emitted in API responses, tests, CSV exports, or documentation.
