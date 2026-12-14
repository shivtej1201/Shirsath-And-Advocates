# Phase 12 — 30 / 60 / 90-Day Continuous Improvement Roadmap

**Firm:** Shirsath & Associates  
**Evaluated Deployment Origin:** `https://shirsath-and-advocates.vercel.app` (deferred domain `shirsathassociates.in` tracked as separate future migration)  
**Audit Baseline:** 2026-12-14  
**Condition:** External telemetry metrics (`GSC`, `Bing`, `GBP`, `CrUX`) remain `NOT VERIFIED` until owner-authorized deployment and credential connection.

---

## Days 1–30: Release Stabilization, Indexation & External NAP Cleanup

| Priority | Action Item | Dependencies | Verification / Success Criteria |
|---|---|---|---|
| **P0** | Free local `C:\` disk space (`~33 MB` free currently) for local PostgreSQL migration test runs | Local workstation storage | `phase18-disposable-postgres.test.ts` passes cleanly |
| **P0** | Revoke compromised Resend key externally; provision fresh server secrets (`RESEND_API_KEY`, `CRON_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `SEO_TOKEN_ENCRYPTION_KEY`) | Owner Vercel & Resend dashboards | Verified `/api/contact` enquiry delivery to `shirsathassociates@gmail.com` & `/api/ready` `200` |
| **P0** | Apply all `7` ordered Supabase SQL migrations upon owner authorization | Target Supabase project & backup/PITR confirmation | Schema tables, RLS, immutability triggers, and RPCs active |
| **P1** | Owner authorizes commit, push, and Vercel deployment of accumulated Sprint/Phase 2–12 work | Owner Git/deploy authorization | Live `/llms.txt` & `/llms-full.txt` match `shirsath-and-advocates.vercel.app`; `/admin/*` returns `404 noindex` |
| **P1** | Verify property in Google Search Console & Bing Webmaster Tools; submit `/sitemap.xml` (`742` URLs); enable read-only telemetry sync crons (`sync_inventory`, `gsc_sync`, `bing_sync`) | Live deploy + OAuth/API secrets | First real impression, click, CTR, position, and index coverage snapshots populated cleanly |
| **P1** | Owner fixes Justdial Pimpalner NAP drift (`424305` / `424204` -> `424306`; `7:00 AM` -> `08:00 AM - 7:00 PM`; verified categories) and audits genuine Pimpalner HQ GBP manually (no fake branch GBPs) | Owner manual directory logins | External Justdial snippet matches canonical Pimpalner NAP |

---

## Days 31–60: Legal Content Adjudication & Telemetry-Driven Refinement

| Priority | Action Item | Dependencies | Verification / Success Criteria |
|---|---|---|---|
| **P0** | Complete Advocate + Owner adjudication of the `13` pending findings (`P16-LEG-001..012`, `P16-PAR-001`, inc. Sec. 6B 3-witness correction) in [`PHASE_17_FINDING_ADJUDICATION_REGISTER.csv`](file:///f:/Chandansite/docs/legal/PHASE_17_FINDING_ADJUDICATION_REGISTER.csv) | Authenticated Advocate & Owner sign-off | Decision history recorded via immutable Postgres triggers |
| **P1** | Promote **existing-page statutory enrichments (`6` `P9_2-EXP-*` specs)** cleanly onto current topics (`property-disputes`, `property-mutation-and-land-records`, `criminal-complaints`, `limitation-and-jurisdiction-assessment`) ONLY AFTER Advocate adjudication | Dual Advocate + Owner approval | Zero sitemap inflation yet; statutory depth deepens existing canonical pages |
| **P1** | Audit first 30 days of GSC/Bing index coverage, crawl anomalies (`technical_audit`), and `canonical_or_hreflang` logs | Days 1–30 telemetry live | Resolve any real crawl exclusions without creating doorway URLs |
| **P2** | Re-run live `search_web` disambiguation checks & spot-check interactive `ChatGPT Search` / `Claude Search` / `Perplexity` on `20`-prompt suite (`Nashik S. D. Shirsat` collision monitoring) | Live indexation settled (`14–30` days post-deploy) | Replace `NOT_VERIFIED` SaaS rows with empirical citation observations |

---

## Days 61–90: Controlled Growth, Performance Tuning & Custom Domain Readiness Decision

| Priority | Action Item | Dependencies | Verification / Success Criteria |
|---|---|---|---|
| **P2** | Review GSC query/CTR data for `32` `Practice_x_District` pages; draft **only** data-backed district FAQs where real search questions appear; inspect high-impression/low-CTR titles cleanly | `60`-day GSC search query evidence | Measured CTR/clarity changes logged in `growth/impact-tracker` (`before/after` 28-day windows) |
| **P2** | Consider controlled publication of the `2` Phase 9.2 bilingual drafts (`Wills & Succession`, `Marriage Registration & Conjugal Rights`) ONLY if all 7 Phase 17 preconditions pass cleanly | Full `P16-LEG-001..004` + `P16-PAR-001` approval + technical build pass | Atomic sitemap update (`742 -> 746`) + updated `/llms*.txt` & Playwright check |
| **P2** | Review real-user CrUX / lab CWV for Marathi Devanagari font loading (`380.6 KB`); subset fonts only if mobile field INP/LCP degrades | Live CrUX / Analytics field telemetry | Mobile LCP/INP stays within good bounds |
| **P3** | Separate Owner Gate: Custom domain migration evaluation (`shirsathassociates.in`) via dedicated Phase (`308` host cutover plan, new GSC/Bing properties, regenerated manifests) | Separate explicit Owner domain authorization | Zero unintended premature custom-domain cutover during Phases 1–12 |
