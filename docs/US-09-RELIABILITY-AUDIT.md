# US-09 — Production Observability & Reliability Audit

**Status:** PASS (Local Production Build & Verification Complete)  
**Platform Stack:** Cloudflare -> Vercel -> Next.js `16.4.6` (App Router) -> Resend  
**Verification Date:** 2026-11-28

---

## 1. Executive Summary

The Shirsath & Advocates bilingual website (`EN` at root `/` and `MR` at `/mr/`) has completed **US-09 — Production Observability & Reliability** hardening without introducing unauthorized persistent infrastructure (no database, Redis, CMS, external APM/error SaaS, queue worker, or CRM) and without modifying approved SEO indexation boundaries or the five pending owner approval gates.

All build, static analysis, unit/integration, E2E, dependency security, and cross-story regression audits (US-04 through US-09) passed with zero critical failures.

---

## 2. Architecture & Runtime Inventory

| Component | File | Purpose |
| --- | --- | --- |
| Error & Event Taxonomy | `lib/observability/errors.ts` | Defines `ERROR_CODES`, `OPERATIONAL_EVENTS`, and `errorCodeToHttpStatus()` |
| Request Correlation | `lib/observability/request-id.ts` | Validates incoming `x-request-id` (`^[a-zA-Z0-9_-]{1,64}$`) or generates a UUID v4 fallback |
| Redacted Structured Logger | `lib/observability/logger.ts` | Emits single-line JSON logs with deployment metadata and strict PII/secret redaction |
| Contact API Handler | `app/api/contact/route.ts` | Enforces origin checks, `application/json`, `16 KB` body limit, Zod validation, honeypot handling, IP rate limiting, bounded Resend dispatch, and correlated error responses |
| Contact UI Consumer | `components/contact/ContactForm.tsx` | Consumes backend `message` / fallback copy cleanly on error (`!response.ok \|\| !data?.ok`), preventing false success states |
| Email Transport Wrapper | `lib/email.ts` | Provides `isEmailConfigured()`, single-attempt Resend dispatch, and `AbortSignal.timeout(10000)` enforcement |
| In-Memory Rate Limiter | `lib/rate-limit.ts` | Sliding-window IP throttling with bounded stale-bucket pruning |
| Liveness Endpoint | `app/api/health/route.ts` | Stateless `GET /api/health` returning `200`, `requestId`, environment, and optional 7-char commit SHA |
| Readiness Endpoint | `app/api/ready/route.ts` | `GET /api/ready` verifying `isEmailConfigured()` (`200` ready / `503` degraded) without exposing variable names or secrets |
| Locale Error Boundary | `app/[locale]/error.tsx` | Branded bilingual EN/MR Next.js 16 `retry()` boundary emitting redacted `HTTP_REQUEST_FAILED` event |
| Root Error Boundary | `app/global-error.tsx` | Root HTML fallback boundary with bilingual recovery actions and zero stack/secret leakage |
| Environment Template | `.env.example` | Documents required/optional env vars with empty sensitive defaults |

---

## 3. Correlation & Privacy-Preserving Logging

### 3.1 Request Correlation (`x-request-id`)

- Header name: `x-request-id` (`REQUEST_ID_HEADER`).
- Caller-supplied IDs are accepted only if they match `/^[a-zA-Z0-9_-]{1,64}$/` (`MAX_REQUEST_ID_LENGTH = 64`).
- Missing or invalid IDs trigger `randomUUID()` generation via `generateRequestId()`.
- Every response from `/api/contact`, `/api/health`, and `/api/ready` echoes `x-request-id` in both response headers and JSON body (`requestId`).

### 3.2 Controlled Taxonomy (`lib/observability/errors.ts`)

- **Error Codes (`ERROR_CODES`):** `VALIDATION_ERROR`, `PAYLOAD_TOO_LARGE`, `UNSUPPORTED_MEDIA_TYPE`, `FORBIDDEN_ORIGIN`, `RATE_LIMITED`, `DELIVERY_UNAVAILABLE`, `DELIVERY_TIMEOUT`, `CONFIGURATION_ERROR`, `REQUEST_FAILED`.
- **Operational Events (`OPERATIONAL_EVENTS`):** `CONTACT_REQUEST_RECEIVED`, `CONTACT_VALIDATION_FAILED`, `CONTACT_RATE_LIMITED`, `CONTACT_DELIVERY_STARTED`, `CONTACT_DELIVERY_SUCCEEDED`, `CONTACT_DELIVERY_FAILED`, `CONTACT_DELIVERY_TIMEOUT`, `CONTACT_CONFIGURATION_ERROR`, `HTTP_REQUEST_FAILED`.

### 3.3 PII & Credential Redaction (`lib/observability/logger.ts`)

`redactSensitiveValue()` and `redactSensitiveString()` run before JSON serialization and replace sensitive fields with `[REDACTED]`:

- **Sensitive keys redacted:** `name`, `email`, `phone`, `subject`, `message`, `password`, `token`, `secret`, `apiKey` / `api_key`, `authorization`, `cookie` / `cookies`, `ip` / `clientIp`, `stack`, `rawBody`, `replyTo`, `to`, `from`, `RESEND_API_KEY`, `CONTACT_EMAIL`, `CONTACT_FROM_EMAIL`.
- **String patterns redacted:** `re_*` Resend keys, `Bearer <token>` headers, email addresses, and phone-number patterns.
- **Verified behavior:** `tests/unit/observability.test.ts` and `scripts/audit-us09-reliability.mjs` confirm zero raw PII, stack traces, or secrets appear in logs or error payloads (`piiRedacted: true`, `stackTraceLeakage: 0`, `secretLeakage: 0`).

---

## 4. Contact API Reliability & Error Contracts (`POST /api/contact`)

All `/api/contact` responses enforce:
- `Cache-Control: no-store, max-age=0`
- `X-Robots-Tag: noindex, nofollow`
- `x-request-id` response header and JSON `requestId`

| Condition | HTTP Status | `error` Code | `event` Logged | Additional Headers / Notes |
| --- | --- | --- | --- | --- |
| Disallowed cross-origin `Origin` / `Referer` | `403` | `FORBIDDEN_ORIGIN` | `CONTACT_VALIDATION_FAILED` | Rejects forged cross-site POSTs while allowing same-origin / server-to-server requests without browser `Origin` |
| Non-`application/json` `Content-Type` | `415` | `UNSUPPORTED_MEDIA_TYPE` | `CONTACT_VALIDATION_FAILED` | Checked prior to body parsing |
| Declared or actual body `> 16384` bytes (`16 KB`) | `413` | `PAYLOAD_TOO_LARGE` | `CONTACT_VALIDATION_FAILED` | Enforced via both `Content-Length` and UTF-8 byte length |
| Malformed JSON or Zod schema failure | `400` | `VALIDATION_ERROR` | `CONTACT_VALIDATION_FAILED` | Schema errors include safe `fieldErrors` only; localized `message` returned |
| Non-empty `honeypot` field | `200` | — | `CONTACT_REQUEST_RECEIVED` | Silently returns success without invoking `sendContactEmails()` |
| IP rate limit exceeded | `429` | `RATE_LIMITED` | `CONTACT_RATE_LIMITED` | Emits `Retry-After` seconds header |
| Missing email env config (`EmailConfigurationError`) | `503` | `CONFIGURATION_ERROR` | `CONTACT_CONFIGURATION_ERROR` | Client receives neutral localized retry message |
| Timeout (`EmailTimeoutError`, `10s` per call) | `503` | `DELIVERY_TIMEOUT` | `CONTACT_DELIVERY_TIMEOUT` | Single controlled attempt; no blind retries |
| Provider delivery failure (`EmailDeliveryError`) | `503` | `DELIVERY_UNAVAILABLE` | `CONTACT_DELIVERY_FAILED` | Safe client message; no Resend credentials exposed |
| Unexpected runtime exception | `500` | `REQUEST_FAILED` | `HTTP_REQUEST_FAILED` | Caught defensively without leaking stack trace |
| Delivery succeeded | `200` | — | `CONTACT_DELIVERY_SUCCEEDED` | Logs `durationMs`, `status: 200`, `dependency: 'resend'` |

---

## 5. Rate Limiting & Bounded Timeout Semantics

- **Rate Limiter (`lib/rate-limit.ts`):**
  - Window: `10 * 60 * 1000` ms (10 minutes, `DEFAULT_WINDOW_MS`).
  - Allowance: `5` submissions per client IP key (`DEFAULT_MAX_REQUESTS`), resolved in priority order from `x-forwarded-for`, `x-real-ip`, `cf-connecting-ip`.
  - Memory safety: `MAX_RATE_LIMIT_KEYS = 2000` triggers expired-timestamp pruning and oldest-key eviction to prevent unbounded heap growth.
  - **Architectural Limitation (Explicit):** Because this stack avoids Redis/database infrastructure by design, rate-limit buckets are best-effort per serverless worker instance, reset on cold starts/redeployments, and are not synchronized across concurrent Vercel edge/serverless instances. Cloudflare WAF/rate-limiting rules provide edge-level volumetric protection ahead of Vercel.
- **Timeout Handling (`lib/email.ts`):**
  - `DEFAULT_EMAIL_TIMEOUT_MS = 10_000` applied via `AbortSignal.timeout()` around React Email template rendering and each Resend `resend.emails.send()` request.
  - Single controlled dispatch attempt (no blind retries) prevents duplicate chamber notification or client acknowledgement emails if upstream latency occurs.

---

## 6. Health & Readiness Endpoints (`GET /api/health`, `GET /api/ready`)

- **`GET /api/health`:** Returns `200 OK` with `{ ok: true, status: "healthy", requestId, environment, commit? }`, `Cache-Control: no-store, max-age=0`, and `X-Robots-Tag: noindex, nofollow`.
- **`GET /api/ready`:** Returns `{ ok, status, requestId, checks: { emailTransport: "configured" | "unconfigured" } }` with `200` when configured (`isEmailConfigured() === true`) or `503` (`"degraded"`) when unconfigured, without disclosing env var names, email addresses, or API keys.
- **Crawl & Sitemap Isolation:** `app/robots.ts` sets `disallow: ['/api/']`; `app/sitemap.ts` outputs strictly the 38 approved EN/MR indexable URLs and contains zero `/api/` paths.

---

## 7. Branded Error Boundaries

- **`app/[locale]/error.tsx` & `app/global-error.tsx`:** Both follow Next.js 16 App Router conventions (`'use client'`, `retry` callback prop validated against `next/dist/docs` `error.md`).
- **Behavior:** Display calm, bilingual EN/MR recovery interfaces (`Try Again` / `Return to Home`), log only structured `HTTP_REQUEST_FAILED` JSON events with `route` and optional opaque Next.js `digest`, and render zero React stack traces, source paths, or environment values.
- **Performance Guardrail Verified:** `tests/unit/performance-budget.test.ts` continues to enforce `<= 9` UI runtime `'use client'` modules while validating separately that Next.js App Router `'use client'` files inside `app/` are strictly bounded to `error.tsx` / `global-error.tsx` (`<= 2`) and never applied to `page.tsx` or `layout.tsx`.

---

## 8. Security Headers & Local Environment Findings

Audited by `scripts/audit-us09-reliability.mjs` on local production runtime (`next start`):

| Header / Check | Result | Notes |
| --- | --- | --- |
| `content-security-policy` | `PASS` | `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'` |
| `x-content-type-options` | `PASS` | `nosniff` |
| `referrer-policy` | `PASS` | `strict-origin-when-cross-origin` |
| `permissions-policy` | `PASS` | `camera=(), microphone=(), geolocation=()` |
| `x-frame-options` | `PASS` | `DENY` |
| `strict-transport-security` | `WARN_LOCAL_HTTP_ONLY` | Intentionally suppressed on local HTTP (`127.0.0.1`); enabled automatically in `next.config.ts` when `isHttpsSite && !isDev` |
| Local Resend env check | `WARN` | `RESEND_API_KEY`, `CONTACT_EMAIL`, and `CONTACT_FROM_EMAIL` are unset locally; `/api/ready` cleanly returns `503` `degraded` |

---

## 9. Verification & Cross-Audit Matrix

All checks executed on final workspace state prior to commit:

| Check | Outcome | Observed Result |
| --- | --- | --- |
| `npm run typecheck` (`tsc --noEmit`) | `PASS` | Clean exit (`0` errors) |
| `npm run lint` (`eslint .`) | `PASS` | Clean exit (`0` errors/warnings) |
| `npm run test` (`vitest run`) | `PASS` | `16` test files passed, `86` tests passed (`0` failures) |
| `npm run build` (`next build`) | `PASS` | `75/75` static/SSG paths built cleanly + `/api/contact`, `/api/health`, `/api/ready`, `/robots.txt`, `/sitemap.xml` |
| `npx playwright test` | `PASS` | `62` tests (`36` passed, `26` intentionally scoped desktop/mobile skips, `0` failures) |
| `npm audit --omit=dev` | `PASS` | `0` vulnerabilities |
| `scripts/audit-us04-technical-seo.mjs` | `PASS` | `93` crawled URLs, `38` indexable, `8` noindex, `7` 404s, `0` canonical/hreflang/sitemap/robots/broken-link/orphan/host-leakage errors |
| `scripts/audit-us05-performance.mjs` | `PASS` | `0` failures, `0` warnings; `totalJsBytes: 1066269`, `totalCssBytes: 69218`, desktop `/` LCP `176ms` / CLS `0`, sampled mobile-390-throttled LCP `820–932ms` / CLS `0` / INP `48–72ms` |
| `scripts/audit-us06-compliance.mjs` | `PASS` | `38` indexable + `8` pending-regional audited, `0` violations (`5` preserved pending owner approval warnings) |
| `scripts/audit-us07-geo-entities.mjs` | `PASS` | `46` pages audited (`38` indexable, `8` noindex), `0` entity/canonical/location/credential/origin errors |
| `scripts/audit-us08-accessibility.mjs` | `PASS` | `40` pages audited, `0` critical/high/medium/low findings across keyboard, focus, forms, mobile, zoom, motion, language, contrast, ARIA |
| `scripts/audit-us09-reliability.mjs` | `PASS` | Health/readiness `PASS`, Contact API `validation`/`rateLimit`/`deliveryHandling`/`timeoutHandling` `PASS`, `requestId` `PASS`, structured/PII-redacted logging `PASS`, `0` stack/secret leakage |

---

## 10. Preserved Pending Owner Approval Gates

No pending gate was bypassed, fabricated, or activated during US-09:
1. Advocate enrolment number, Bar Council particulars & qualifications (`PENDING`)
2. Chamber street address, direct telephone, official email & timings (`PENDING`)
3. Final binding Professional Declaration wording (`PENDING`)
4. Advocate portrait & office photography — placeholder visuals remain active (`PENDING`)
5. Pune, Nashik, Nandurbar & inactive Dhule taluka regional approvals (`PENDING` / `noindex` or `404`)
