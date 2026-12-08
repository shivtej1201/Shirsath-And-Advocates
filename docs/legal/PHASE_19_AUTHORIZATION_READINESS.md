# Phase 19 — Production Authentication & Authorization Readiness

**Auth Provider:** Supabase Auth (`@supabase/ssr`) | **Allowlist Table:** `public.seo_admin_users`  
**Code Controls:** [auth.ts](file:///f:/Chandansite/lib/seo-intelligence/auth.ts), [route.ts](file:///f:/Chandansite/app/api/seo/expansion/adjudication/route.ts), [layout.tsx](file:///f:/Chandansite/app/admin/seo/layout.tsx)  
**Account Provisioning State:** **0 accounts created locally or remotely** (`AWAITING_OWNER_ACTION`)

---

## 1. Production Security & Role Architecture Matrix

| Control Layer | Production Configuration Requirement | Verification & Fail-Closed Behaviour |
|---|---|---|
| **Supabase Auth** | Enable Email/Password authentication on production project; confirm **email verification required** and **anonymous sign-ins disabled** for admin login. Redirect URLs restricted cleanly to `https://shirsathassociates.in/admin/*`. | Cookie session checked server-side via `supabaseAuth.auth.getUser()`; anonymous (`is_anonymous: true`), unconfirmed (`email_confirmed_at: null`), or expired sessions fail closed (`401` on API, `307 -> /admin/login` on pages). |
| **`seo_admin_users` Allowlist** | Empty by default after migration (`0` hardcoded emails or seed identities in code). | Unknown emails receive `403 FORBIDDEN`; inactive accounts (`active = false`) receive `403 FORBIDDEN`. |
| **Role Hierarchy & Separation** | Distinct human accounts assigned `owner` (Firm Owner), `reviewer` (Reviewing Advocate), and optional `admin` / `analyst`. | Role read strictly from `seo_admin_users.role`; `authUser.user_metadata.role` and request body role keys rejected/ignored (`400` / `403`). |
| **Reviewer Identity Binding** | First login binds `auth_user_id`; mismatched UID against an existing `auth_user_id` is blocked immediately (`403`). | Prevents UID/email impersonation across separate Auth identities (`phase18-auth-tx-security.test.ts`). |
| **RLS Policies & Table Grants** | All `49` public tables enable `ROW LEVEL SECURITY` with `REVOKE ALL FROM PUBLIC, anon, authenticated` and `GRANT ALL TO service_role`. | Verified `36 / 36` CRUD & RPC denials on disposable PG `19.0`; zero PII tables (`clients`, `enquiries`, `consent_events`) accessible to browser roles. |
| **RPC Execution Permissions** | `rpc_adjudicate_legal_finding` and `rpc_transition_bilingual_draft_workflow` (`SECURITY DEFINER`, `SET search_path = ''`) execute strictly via `service_role`. | Verified `14 / 14` `has_function_privilege` checks deny `PUBLIC`, `anon`, and `authenticated` cleanly. |
| **Unauthorized Denial** | `/admin/seo*` enforces server layout check; `/api/seo/expansion/adjudication` rejects unauthenticated, cross-origin (`Origin`/`Referer`), oversized (`> 32 KB`), non-JSON (`415`), and rate-limited (`429`) requests. | `X-Robots-Tag: noindex, nofollow` + `Cache-Control: no-store, max-age=0` on every admin response. |

---

## 2. Owner-Operated Procedure for Provisioning Real Authorized Reviewers

Perform **strictly after** explicit Owner authorization and successful execution of migrations `001`–`007`:

1. **Create Verified Identities in Supabase Auth:**
   - Firm Owner creates verified email accounts in **Supabase Dashboard -> Authentication -> Users** (with email confirmation verified) for:
     1. Distinct Firm Owner (`role = 'owner'`)
     2. Distinct Enrolled Reviewing Advocate (`role = 'reviewer'`)
   - **Invariant:** The Firm Owner email/UID and the Reviewing Advocate email/UID MUST belong to **separate real individuals** (`seo_finding_distinct_advocate_owner_chk` blocks matching UUIDs at the DB constraint layer).
2. **Allowlist Each Verified Account in `public.seo_admin_users`:**
   Execute parameterized SQL referencing `auth.users` by confirmed email:
   ```sql
   INSERT INTO public.seo_admin_users (auth_user_id, email, display_name, role, active)
   SELECT id, lower(email), '<EXACT_VERIFIED_NAME>', '<owner_or_reviewer>', true
   FROM auth.users
   WHERE lower(email) = lower('<VERIFIED_EMAIL>')
     AND email_confirmed_at IS NOT NULL
   ON CONFLICT (email) DO UPDATE
   SET
     auth_user_id = COALESCE(public.seo_admin_users.auth_user_id, EXCLUDED.auth_user_id),
     role = EXCLUDED.role,
     active = true,
     updated_at = timezone('utc', now());
   ```
3. **Post-Provisioning Check:**
   - Sign into `/admin/login` with each real account cleanly; verify Advocate cannot execute `owner`-lane approvals (`403 OWNER_ROLE_REQUIRED`) and Owner cannot approve findings already adjudicated by the same user (`409 SELF_APPROVAL_FORBIDDEN`).
