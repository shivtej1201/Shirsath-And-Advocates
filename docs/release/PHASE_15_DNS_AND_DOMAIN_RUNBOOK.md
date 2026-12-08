# Phase 15 — DNS, Domain & HTTPS Runbook

**Production Domain:** `https://shirsathassociates.in`  
**Audit Date:** `2026-12-08` (IST)

---

## 1. Current Observed Public DNS State

Direct local `nslookup` queries executed in Phase 15 across `shirsathassociates.in`:

| Query Executed | Exact Observed Result | Status |
|---|---|---|
| `nslookup shirsathassociates.in` (Apex `A`/`AAAA`) | `*** UnKnown can't find shirsathassociates.in: Non-existent domain` | `MISSING` |
| `nslookup www.shirsathassociates.in` (`CNAME`/`A`) | `*** UnKnown can't find www.shirsathassociates.in: Non-existent domain` | `MISSING` |
| `nslookup -type=NS shirsathassociates.in` | `*** UnKnown can't find shirsathassociates.in: Non-existent domain` | `MISSING` |
| `nslookup -type=TXT shirsathassociates.in` (SPF / DMARC / GSC) | `*** UnKnown can't find shirsathassociates.in: Non-existent domain` | `MISSING` |
| `nslookup -type=MX shirsathassociates.in` | `*** UnKnown can't find shirsathassociates.in: Non-existent domain` | `MISSING` |

*(No DNS modifications performed — requires Owner registrar/DNS provider authorization.)*

---

## 2. Canonical Hostname, HTTPS & HSTS Policy

- **Authoritative Canonical Host:** `https://shirsathassociates.in` (apex domain, no `www` prefix, HTTPS only).
- **Apex vs `www` Redirect Policy:** Configure Vercel Domains so `www.shirsathassociates.in` redirects permanently (`308`) to `https://shirsathassociates.in`.
- **TLS Certificate Readiness:** Provisioned automatically via Vercel Edge (`Let's Encrypt` / ACME HTTP-01 or DNS-01) once apex & `www` DNS resolve cleanly (`AWAITING_PROVIDER_CONFIGURATION`).
- **HTTPS Redirects & HSTS:**
  - Vercel enforces HTTP -> HTTPS (`308`) redirect at edge.
  - `next.config.ts` automatically emits **`Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`** and CSP **`upgrade-insecure-requests`** whenever resolved site origin is `https://` in non-dev runtime (verified live on local production build).

---

## 3. Required DNS Records Schedule (Do Not Fabricate Targets)

Exact record targets (IPs/CNAMEs/DKIM keys) must be copied verbatim from Vercel Domains and Resend Domains panels after project & domain registration:

| Record Type | Host / Name | Provider-Supplied Target / Value | Purpose | Verification Method | Status |
|---|---|---|---|---|---|
| `A` *(or `ALIAS`/`ANAME`)* | `@` (`shirsathassociates.in`) | `AWAITING_PROVIDER_CONFIGURATION` *(Vercel Project -> Domains apex IP)* | Route apex traffic to Vercel edge & issue TLS cert | `dig/nslookup shirsathassociates.in` + Vercel Domains `Valid Configuration` | `AWAITING_PROVIDER_CONFIGURATION` |
| `CNAME` | `www` | `AWAITING_PROVIDER_CONFIGURATION` *(Vercel Domains `www` target)* | Enable `www.shirsathassociates.in` -> `308 https://shirsathassociates.in` | `nslookup -type=CNAME www.shirsathassociates.in` + `curl -I https://www.shirsathassociates.in` (`308`) | `AWAITING_PROVIDER_CONFIGURATION` |
| `TXT` / `CNAME` *(DKIM)* | `AWAITING_PROVIDER_CONFIGURATION` *(Resend DKIM selector)* | `AWAITING_PROVIDER_CONFIGURATION` *(Resend Domains -> DKIM key)* | Authenticate `CONTACT_FROM_EMAIL` signatures via Resend | Resend Domains dashboard `Verified` badge + `nslookup -type=TXT` | `AWAITING_PROVIDER_CONFIGURATION` |
| `MX` / `TXT` *(SPF)* | `AWAITING_PROVIDER_CONFIGURATION` *(Resend bounce/return-path subdomain)* | `AWAITING_PROVIDER_CONFIGURATION` *(Resend SPF/MX records)* | Authorize Resend mail transport & bounce handling | Resend Domains dashboard `Verified` + header `spf=pass` | `AWAITING_PROVIDER_CONFIGURATION` |
| `TXT` *(DMARC)* | `_dmarc` (`_dmarc.shirsathassociates.in`) | `AWAITING_PROVIDER_CONFIGURATION` *(Owner policy starting `v=DMARC1; p=none;` then `quarantine`/`reject`)* | Domain spoofing protection & alignment telemetry | `nslookup -type=TXT _dmarc.shirsathassociates.in` | `AWAITING_PROVIDER_CONFIGURATION` |
| `TXT` *(GSC Verification)* | `@` | `AWAITING_PROVIDER_CONFIGURATION` *(Google Search Console `google-site-verification=...`)* | Verify `sc-domain:shirsathassociates.in` ownership | `nslookup -type=TXT shirsathassociates.in` + GSC property check | `AWAITING_PROVIDER_CONFIGURATION` |
| `TXT` / `CNAME` *(Bing)* | `@` or Bing XML/CNAME host | `AWAITING_PROVIDER_CONFIGURATION` *(Bing Webmaster validation token if not importing GSC)* | Verify `https://shirsathassociates.in` in Bing Webmaster Tools | Bing Webmaster verification check | `AWAITING_PROVIDER_CONFIGURATION` |
