# Phase 15 — Contact Flow & Resend Email Readiness

**Project:** Shirsath & Associates  
**Status:** Code & UI Verified Locally (Mocked) | Live End-to-End DB + Resend Domain Dispatch **`BLOCKED_EXTERNAL` (`NOT_TESTED`)**

---

## 1. End-to-End Contact Pipeline Review (`PASS` on Local Code)

| Component | Verified Implementation Details | Status |
|---|---|---|
| **Zod Schemas (`lib/validation.ts`)** | `createContactSchema(locale)` validates `name` (`2–100`), `email` (`<=160`, RFC format), `phone` (`7–20`, `^[+\d\s()-]{7,20}$`), `subject`/`purpose` (`<=150`), `preferredLanguage` (`en \| mr`), `message` (`10–2000`), `consent` (`=== true` required), `honeypot` (`<=200`). Localized EN & MR error copy. | **PASS** |
| **Input Sanitization (`sanitizeContactPayload`)** | `sanitizeText()` strips ASCII control characters and neutralizes `<` / `>`; client `ContactForm` also sets `aria-invalid` & error focus (`accessibility.spec.ts`). | **PASS** |
| **Origin & Payload Guards (`app/api/contact/route.ts`)** | Enforces `POST` + `application/json` (`415` otherwise), `16 KB` body size cap (`413`), allowed Origin/Referer (`403 FORBIDDEN_ORIGIN`), silent honeypot accept (`200` with zero DB/email calls), strips spoofed client `reference`/`status` fields. | **PASS** |
| **Server-Side Rate Limiting (`lib/rate-limit.ts`)** | Sliding window default `5` requests / `600,000 ms` (`CONTACT_RATE_LIMIT_MAX` / `CONTACT_RATE_LIMIT_WINDOW_MS` bounded), `extractClientIp` capped at `64` hex/digit IP chars; returns `429 RATE_LIMITED` + `Retry-After`. *(Per-isolate memory accepted risk `P10-SEC-003` — no Redis introduced.)* | **PASS (`ACCEPTED_RISK`)** |
| **PostgreSQL Consent & Persistence (`lib/supabase/enquiries.ts`)** | Calls atomic RPC `submit_website_enquiry` before any Resend email send: upserts `clients`, deduplicates identical 10-minute `submission_hash` (`SHA-256`), assigns sequential `ENQ-YYYY-XXXXXX`, writes `status = 'RECEIVED'`, and writes immutable `GRANTED` row in `consent_events` (`notice_version = 'v1'`, `consent_text_version = 'v1'`). | **PASS** *(Local SQL/Mock)* |
| **Email Templates (`emails/*.tsx`, `lib/email.ts`)** | Uses React Email `@react-email/render` (`ContactAdminEmail`, `ContactAcknowledgementEmail`), `10,000 ms` timeout (`AbortSignal.timeout`), neutralizes XSS tags, omits fabricated claims, enforces Pimpalner (`424306`) address in acknowledgement footer. | **PASS** |
| **Resend Integration & Error Handling (`dispatchTrackedContactEmails`)** | Sends office notification (`to: CONTACT_EMAIL`, `replyTo: visitor.email`) and visitor acknowledgement (`to: visitor.email`) independently, updating `enquiries` (`COMPLETED` if both `SENT`, `EMAIL_PARTIAL` + error code if either `FAILED`). | **PASS** *(Mocked)* |
| **Success & Failure Integrity (`ContactForm.tsx`, `app/api/contact/route.ts`)** | When Supabase config missing (`503`) or DB persistence throws (`500`), returns non-2xx JSON and UI displays error (`submitState = 'error'`) — **never false success**. If DB persists (`200 { ok: true, reference }`) and Resend fails, enquiry & consent remain saved with `EMAIL_PARTIAL` DB state and `CONTACT_DELIVERY_FAILED` warning log. | **PASS** |
| **Logging & PII Hygiene (`lib/observability/logger.ts`)** | Redacts `RESEND_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, JWTs, emails, and phone numbers in logs (`ENQ-YYYY-XXXXXX` preserved for correlation). | **PASS** |

---

## 2. Production Sender & Email Readiness Checklist (`P14-MAIL-001`)

- **Current Local Defect:** `.env.local` has `CONTACT_FROM_EMAIL` set to a Resend `*.resend.dev` sandbox sender (`INVALID` for public production client acknowledgements) and `CONTACT_EMAIL` set to a personal/non-firm mailbox. Notice `isEmailConfigured()` (`lib/email.ts:79-89`) structurally accepts `*.resend.dev` so `/api/ready` returns `emailTransport: "configured"` locally despite sandbox recipient limits.
- **Required Owner / DNS Actions (Do Not Invent Addresses Without Owner Input):**
  - [ ] Confirm official firm-controlled sending domain (`shirsathassociates.in`) in **Resend -> Domains**.
  - [ ] Provision exact Resend-supplied **SPF**, **DKIM**, and **DMARC** DNS records in domain registrar (`PHASE_15_DNS_AND_DOMAIN_RUNBOOK.md`) and verify status is **Verified** in Resend Dashboard.
  - [ ] Obtain Owner-confirmed sender address (e.g., an Owner-authorized mailbox on verified `shirsathassociates.in`, formatted as `Shirsath & Associates <authorized-sender@shirsathassociates.in>`) and configure `CONTACT_FROM_EMAIL` in Vercel Production env.
  - [ ] Obtain Owner confirmation of the target office destination mailbox for `CONTACT_EMAIL` in Vercel Production env.
  - [ ] Confirm ops monitoring alerts on `CONTACT_DELIVERY_FAILED` structured logs / `enquiries.status = 'EMAIL_PARTIAL'` so any post-persistence Resend outage triggers manual follow-up.
  - [ ] Only after deployment & authorization, run **1 controlled smoke test** submission against live `/contact` verifying DB `enquiries` + `consent_events` + `office_email_status='SENT'` + `client_email_status='SENT'`.
