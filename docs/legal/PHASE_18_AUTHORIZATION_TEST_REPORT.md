# Phase 18 — Server-Side Reviewer Identity & Authorization Test Report

**Auth Module:** [auth.ts](file:///f:/Chandansite/lib/seo-intelligence/auth.ts)  
**Protected Endpoint:** [route.ts](file:///f:/Chandansite/app/api/seo/expansion/adjudication/route.ts)  
**Test Evidence:** [phase18-auth-tx-security.test.ts](file:///f:/Chandansite/tests/unit/phase18-auth-tx-security.test.ts), [phase17-adjudication-gates.test.ts](file:///f:/Chandansite/tests/unit/phase17-adjudication-gates.test.ts)  

---

## 1. Identity & Authorization Architecture Proof

1. **Trusted Server Session Source:** `authenticateSeoAdmin` resolves the caller strictly via `@supabase/ssr` cookie session (`createClient().auth.getUser()`), never trusting request headers, cookies directly, query parameters, or JSON body fields.
2. **Server-Side Allowlist Role Source:** Role authorization is queried via server-only `service_role` client from `public.seo_admin_users` (`owner`, `admin`, `analyst`, `reviewer` with `active = true`). Client-controlled Supabase `authUser.user_metadata.role` is completely ignored.
3. **UID & Email Binding Hardening (Added Phase 18):**
   - Rejects anonymous sessions (`is_anonymous === true`) and unconfirmed emails (`email_confirmed_at === null`) with `401 UNAUTHORIZED`.
   - Rejects UID mismatches where `seo_admin_users.auth_user_id` is already bound to a different Supabase user UID even if the email matches (`403 FORBIDDEN`).
4. **Cross-Origin CSRF Protection:** `verifyAdminOrigin` validates both `Origin` and `Referer` headers on state-changing verbs (`POST`/`PATCH`/`PUT`/`DELETE`) against trusted site/host origins (`403 FORBIDDEN_ORIGIN`).

---

## 2. Adversarial Identity & Role Test Outcomes (`PASS`)

| Attack / Edge Case Tested | Enforced Outcome |
|---|---|
| Unauthenticated `GET` / `PATCH` | `401 UNAUTHORIZED` + `noindex, nofollow` + `no-store` |
| Expired / throwing session (`getUser()` throws) | `401 UNAUTHORIZED` |
| Anonymous auth user (`is_anonymous: true`) | `401 UNAUTHORIZED` |
| Unverified email (`email_confirmed_at: null`) | `401 UNAUTHORIZED` |
| Session UID mismatch against pre-bound `auth_user_id` | `403 FORBIDDEN` |
| Non-allowlisted authenticated user | `403 FORBIDDEN` |
| `analyst` with spoofed `user_metadata.role = 'owner'` | `403 INSUFFICIENT_ROLE` |
| Client body spoofing `role`, `actorUserId`, `advocateReviewerUserId`, etc. | `400 VALIDATION_ERROR` (Zod `.strict()`) |
| `reviewer` attempting `reviewLane: 'owner'` | `403 OWNER_ROLE_REQUIRED` |
| `owner` attempting owner lane on finding they approved as advocate (same `id` or `email`) | `409 SELF_APPROVAL_FORBIDDEN` |
| Cross-origin `Origin` or `Referer` on `PATCH` | `403 FORBIDDEN_ORIGIN` |
| Disallowed HTTP verbs (`POST`, `PUT`, `DELETE`) | `405 METHOD_NOT_ALLOWED` (`Allow: GET, PATCH`) |
