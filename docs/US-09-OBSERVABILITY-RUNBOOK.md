# US-09 — Production Observability & Troubleshooting Runbook

**Target Stack:** Cloudflare -> Vercel -> Next.js `16.4.6` -> Resend  
**Security Rule:** Never log, paste, or expose live `RESEND_API_KEY`, `CONTACT_EMAIL`, `CONTACT_FROM_EMAIL`, or submitter PII in tickets, dashboards, or public responses.

---

## 1. Quick Diagnostic Reference

| Surface | Path / Header | Expected Healthy Behavior |
| --- | --- | --- |
| Liveness probe | `GET /api/health` | `200 OK`, `{ ok: true, status: "healthy", requestId, environment }`, `Cache-Control: no-store, max-age=0`, `X-Robots-Tag: noindex, nofollow` |
| Readiness probe | `GET /api/ready` | `200 OK` (`status: "ready"`, `emailTransport: "configured"`) or `503` (`status: "degraded"`, `emailTransport: "unconfigured"`) |
| Contact submission | `POST /api/contact` | Returns `{ ok: true, message, requestId }` (`200`) or safe localized error (`400`/`403`/`413`/`415`/`429`/`503`/`500`) |
| Trace correlation | `x-request-id` header & JSON `requestId` | Echoed on every API response; query directly in Vercel Runtime Logs (`"requestId":"..."`) |

### Controlled Error Codes & Events

- `ERROR_CODES`: `VALIDATION_ERROR` (`400`), `FORBIDDEN_ORIGIN` (`403`), `PAYLOAD_TOO_LARGE` (`413`), `UNSUPPORTED_MEDIA_TYPE` (`415`), `RATE_LIMITED` (`429`), `DELIVERY_UNAVAILABLE` (`503`), `DELIVERY_TIMEOUT` (`503`), `CONFIGURATION_ERROR` (`503`), `REQUEST_FAILED` (`500`).
- `OPERATIONAL_EVENTS`: `CONTACT_REQUEST_RECEIVED`, `CONTACT_VALIDATION_FAILED`, `CONTACT_RATE_LIMITED`, `CONTACT_DELIVERY_STARTED`, `CONTACT_DELIVERY_SUCCEEDED`, `CONTACT_DELIVERY_FAILED`, `CONTACT_DELIVERY_TIMEOUT`, `CONTACT_CONFIGURATION_ERROR`, `HTTP_REQUEST_FAILED`.

---

## 2. Incident Playbook: Contact Form / API Submission Failed

**Symptoms:** User sees `"Unable to Submit Enquiry"` (EN) or `"चौकशी पाठवता आली नाही"` (MR), or HTTP `4xx`/`5xx` on `POST /api/contact`.

1. **Correlate the Request:**
   - Capture the `x-request-id` header or JSON `requestId` returned by `POST /api/contact` (if reported by monitoring or reproducible).
   - In **Vercel Dashboard -> Logs**, filter by `"route":"/api/contact"` or the captured `requestId`.
2. **Identify the Exact Event & HTTP Status:**
   - **`CONTACT_CONFIGURATION_ERROR` (`503` / `CONFIGURATION_ERROR`):**
     - Call `GET /api/ready`. Expect `503` (`emailTransport: "unconfigured"`).
     - Verify in Vercel Project Settings -> Environment Variables (correct target scope: Production vs Preview) that `RESEND_API_KEY`, `CONTACT_EMAIL`, and `CONTACT_FROM_EMAIL` are set and non-empty. Trigger a redeploy if variables were added after the active deployment.
   - **`CONTACT_DELIVERY_TIMEOUT` (`503` / `DELIVERY_TIMEOUT`):**
     - `lib/email.ts` enforces a `10s` timeout (`DEFAULT_EMAIL_TIMEOUT_MS = 10_000`) per call with **zero automatic retries** to prevent duplicate chamber/client emails.
     - Check Resend status page and Vercel function outbound network status; advise the user to submit once more after confirming upstream recovery.
   - **`CONTACT_DELIVERY_FAILED` (`503` / `DELIVERY_UNAVAILABLE`):**
     - Check Resend Dashboard -> API Logs for rejected sender domain / SPF-DKIM verification / key revocation / quota exhaustion matching the timestamp.
     - Confirm `CONTACT_FROM_EMAIL` uses the domain verified in Resend.
   - **`CONTACT_RATE_LIMITED` (`429` / `RATE_LIMITED`):**
     - Expected throttling when an IP exceeds `5` requests per `10` minutes (`Retry-After` header returned). Wait for the `Retry-After` interval.
     - Remember rate limiting is in-memory per serverless instance (`MAX_RATE_LIMIT_KEYS = 2000`); inspect Cloudflare Analytics/WAF logs if sustained bot traffic spans instances.
   - **`FORBIDDEN_ORIGIN` (`403`) / `UNSUPPORTED_MEDIA_TYPE` (`415`) / `PAYLOAD_TOO_LARGE` (`413`) / `VALIDATION_ERROR` (`400`):**
     - `403` means cross-site `Origin`/`Referer` did not match the active deployment host or `NEXT_PUBLIC_SITE_URL` (`getSiteUrl()`). Check `NEXT_PUBLIC_SITE_URL` in Vercel env config and custom domain aliasing.
     - `415`/`413`/`400` are client input rejections (`Content-Type` must be `application/json`; body `<= 16 KB`).
   - **`HTTP_REQUEST_FAILED` (`500` / `REQUEST_FAILED`):**
     - Inspect preceding Vercel runtime logs for the same invocation / timestamp to identify unexpected runtime exceptions before response serialization.

---

## 3. Incident Playbook: Site Returns 500 or Unexpected Interruption

**Symptoms:** Visitor encounters `"Unable to Display Page"` (`app/[locale]/error.tsx`), root fallback `"We encountered a temporary interruption"` (`app/global-error.tsx`), HTTP `500`, or Cloudflare `52x`/`5xx`.

1. **Check Runtime Liveness:**
   - Request `GET https://<domain>/api/health`.
   - If Cloudflare returns an error before Vercel responds, check Cloudflare DNS/SSL/Origin reachability and WAF logs.
   - If `/api/health` returns `200`, the Next.js server runtime is up and the fault is scoped to a specific page, middleware (`proxy.ts`), or upstream configuration.
2. **Locate the `HTTP_REQUEST_FAILED` Event & `digest`:**
   - Search Vercel Runtime Logs for `"event":"HTTP_REQUEST_FAILED"` or the Next.js error `digest` hash emitted by the error boundary.
   - Determine which route failed (`route` field) and whether a recent code/env change introduced a missing runtime requirement or bad redirect.
3. **Mitigate Safely:**
   - If caused by a newly promoted production deployment, immediately promote the previous known-good Vercel deployment (rollback) before debugging offline.
   - Validate local reproduction with `npm run build && node scripts/audit-us09-reliability.mjs` before re-deploying.

---

## 4. Incident Playbook: Health or Readiness Endpoint Fails

**Symptoms:** Uptime monitor receives non-`200` on `/api/health` or `503` on `/api/ready`.

1. **`GET /api/health` Failing (non-`200` or timeout):**
   - Verify whether Cloudflare Edge is returning a cached error or blocking automated monitor user-agents; confirm Cloudflare does **not** cache `/api/*` (`Cache-Control: no-store, max-age=0` must pass through).
   - Check Vercel deployment status and project edge/serverless region health.
2. **`GET /api/ready` Returning `503` (`status: "degraded"`):**
   - Means `isEmailConfigured()` returned `false` (one or more of `RESEND_API_KEY`, `CONTACT_EMAIL`, `CONTACT_FROM_EMAIL` is unset or whitespace-only in that deployment environment).
   - Note: `503` on `/api/ready` in **local dev/audit without secrets** is expected and does **not** affect static page serving (`/` and all 38 indexable pages remain operational).
   - In production, populate all three server env vars in Vercel Production scope and redeploy so `/api/ready` returns `200` (`status: "ready"`).

---

## 5. Production Deployment Verification Steps

After setting real production values in Vercel and verifying DNS/Cloudflare SSL (`Full (strict)` recommended):

1. Check `/api/health` returns `200` with matching `commit` and `"environment":"production"`.
2. Check `/api/ready` returns `200` with `"status":"ready"` and `Cache-Control: no-store, max-age=0`.
3. Run the production read-only verification audit against HTTPS (leave `CONTACT_SMOKE_TEST=false` unless intentionally testing a real inbox):
   ```powershell
   $env:BASE_URL="https://<your-production-domain>"
   $env:CONTACT_SMOKE_TEST="false"
   node scripts/audit-us09-reliability.mjs
   ```
4. Confirm `Strict-Transport-Security` header is active over HTTPS (`next.config.ts` emits it automatically for HTTPS non-dev deployments) and verify `/robots.txt` still contains `Disallow: /api/` and `/sitemap.xml` excludes `/api/*`.
