# Phase 20 — Domain DNS, TLS & Verified Email Readiness Checklist

**Canonical Production Origin:** `https://shirsathassociates.in`  
**Observed Live DNS State Today (`2026-12-08`):** `nslookup shirsathassociates.in` and `nslookup www.shirsathassociates.in` both returned **`Non-existent domain`**.  
**Authorization Status:** Zero DNS, registrar, Resend, Google, or Bing changes performed.

---

## 1. Domain & Edge TLS Checklist

| Item | Required Target / Action | Verification Method (Post-Authorization) | Current State |
|---|---|---|---|
| **Apex Domain (`shirsathassociates.in`)** | Registrar delegation active; configure Apex `A` record (or `ALIAS`/`ANAME` if registrar supports) pointing to Vercel Project Domains target | `nslookup shirsathassociates.in` resolves to Vercel edge IP | `NOT_CONFIGURED` |
| **WWW Subdomain (`www.shirsathassociates.in`)** | Configure `CNAME` pointing to Vercel CNAME target; configure Vercel domain rule to issue single-hop `308` -> `https://shirsathassociates.in` | `curl -sI https://www.shirsathassociates.in/` returns `308` -> `https://shirsathassociates.in/` | `NOT_CONFIGURED` |
| **TLS Certificate & HSTS** | Vercel automatic Let's Encrypt issuance after DNS propagation; Production Next build emits `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` | `curl -sI https://shirsathassociates.in/` passes TLS + HSTS header check | `PENDING_OWNER_ACTION` |
| **HTTP -> HTTPS Upgrade** | Vercel edge redirects `http://shirsathassociates.in/` and `http://www.shirsathassociates.in/` permanently to HTTPS apex | `curl -sI http://shirsathassociates.in/` returns HTTPS apex redirect | `PENDING_OWNER_ACTION` |

---

## 2. Transactional Contact Email Readiness (Resend)

Local inspection of `.env.local` confirmed `CONTACT_FROM_EMAIL` currently uses a Resend sandbox (`*.resend.dev`) value and `CONTACT_EMAIL` uses a personal inbox. Sandbox addresses and freemail domains (`isValidResendSenderAddress()` in [lib/email.ts](../../../lib/email.ts)) must **not** be used in Production.

| Check | Required Action | Responsible | Current State |
|---|---|---|---|
| **Resend Domain Registration** | Add `shirsathassociates.in` in Resend Dashboard -> Domains (region matching firm latency/compliance preference) | Deployment Operator / Owner | `NOT_CONFIGURED` |
| **SPF Record** | Add Resend-issued SPF `TXT` record on `shirsathassociates.in` (merge safely if existing SPF exists) | DNS Operator | `NOT_CONFIGURED` |
| **DKIM Records** | Add exact Resend DKIM `TXT`/`CNAME` records and click **Verify** until Resend reports `Verified` | DNS Operator | `NOT_CONFIGURED` |
| **DMARC Policy** | Publish `_dmarc.shirsathassociates.in` `TXT` record (`v=DMARC1; p=none; ...` initially, tightening after monitoring) | DNS Operator | `NOT_CONFIGURED` |
| **Production Sender (`CONTACT_FROM_EMAIL`)** | Firm Owner selects official verified address (e.g. `Shirsath & Associates <enquiries@shirsathassociates.in>`) and saves in Vercel Production | Firm Owner | `PENDING_OWNER_ACTION` |
| **Office Recipient (`CONTACT_EMAIL`)** | Firm Owner confirms live office inbox for incoming client enquiries (`enquiries.status = COMPLETED`) | Firm Owner | `PENDING_OWNER_ACTION` |
| **Withheld Public Email Policy** | Keep `NEXT_PUBLIC_VERIFIED_OFFICE_EMAIL` unset unless Owner explicitly approves publishing an office email on public UI | Firm Owner | Withheld per policy |

---

## 3. Search Engine Verification (Post-Launch / Optional Pre-Deploy)

1. **Google Search Console (`sc-domain:shirsathassociates.in`):**
   - Add Google-issued DNS `TXT` verification record at registrar -> verify Domain Property -> submit `https://shirsathassociates.in/sitemap.xml` (`742` URLs) **only after** live deployment passes smoke checks.
   - To enable SEO Command Center live sync later: configure `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_OAUTH_REDIRECT_URI=https://shirsathassociates.in/api/seo/providers/gsc/callback`, and `SEO_TOKEN_ENCRYPTION_KEY`, then complete read-only OAuth sign-in.
2. **Bing Webmaster Tools (`https://shirsathassociates.in`):**
   - Verify domain via DNS CNAME/TXT or XML verification -> submit `https://shirsathassociates.in/sitemap.xml` -> optionally configure `BING_WEBMASTER_API_KEY` & `BING_WEBMASTER_SITE_URL` + `SEO_TOKEN_ENCRYPTION_KEY` in Vercel Production.
