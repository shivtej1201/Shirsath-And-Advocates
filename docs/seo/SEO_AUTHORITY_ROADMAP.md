# Shirsath & Associates — Priority Scoring & Post-Launch Authority Roadmap

- **Generated:** 2026-12-03
- **Companion Data:** [GSC_OPPORTUNITY_REPORT.csv](file:///f:/Chandansite/GSC_OPPORTUNITY_REPORT.csv), [SEO_INTENT_PAGE_MAPPING.csv](file:///f:/Chandansite/SEO_INTENT_PAGE_MAPPING.csv), [EXTERNAL_AUTHORITY_PLAN.md](file:///f:/Chandansite/EXTERNAL_AUTHORITY_PLAN.md)

---

## 1. Priority Scoring Framework (Phase 28)

Opportunities are prioritized cleanly on **Business Value + Search Demand + Intent Strength + Competition + Current Ranking + Authority Gap + Content Gap + AI Citation Potential − Effort − Risk**:

| Priority Band | Initiative | Value / Intent | Effort / Risk | Execution Window |
|---|---|---|---|---|
| **P0 (Immediate Release Blocker)** | Configure `SUPABASE_SERVICE_ROLE_KEY`, verified non-sandbox `CONTACT_FROM_EMAIL` (Resend SPF/DKIM/DMARC), custom firm domain (`NEXT_PUBLIC_SITE_URL`), Cloudflare SSL `Full (strict)` + `/api/*` bypass, and confirm `/api/ready = 200` + live Contact E2E | Critical (`100`) | Infra config / Low risk | Immediately before go-live |
| **P1 (Day 1 Post-Domain)** | Verify final custom domain in Google Search Console & Bing Webmaster Tools; submit `https://<FINAL-DOMAIN>/sitemap.xml` (`742` URLs); update `llms.txt` & `llms-full.txt` hosts from `vercel.app` to final custom domain | High (`94`) | Low effort / Zero risk | Within 24h of domain cutover |
| **P1 (Week 1 Local NAP Hygiene)** | Set up single Pimpalner main-office Google Business Profile (`424306`, service areas only) and reconcile third-party Justdial `424305` PIN discrepancy | High (`90`) | Low effort / Zero spam risk | Week 1 |
| **P2 (Weeks 2–4 Initial Telemetry)** | Export first real GSC Search Analytics data into [GSC_OPPORTUNITY_REPORT.csv](file:///f:/Chandansite/GSC_OPPORTUNITY_REPORT.csv); prioritize `QUICK_WIN` queries ranking Positions `2–20` across Tier 1 (`Dhule`, `Sakri`, `Shirpur`, `Shindkheda`, `Nandurbar`, `Shahada`) & Marathi (`/mr/`) pages | High (`86`) | Medium effort / Zero risk | Weeks 2–4 post-indexing |
| **P2 (Monthly AI Citation Benchmark)** | Run live external prompt probes on ChatGPT Search, Perplexity, Gemini, Google AI Overviews, and Claude against top `50` queries in `data/geo-query-benchmark.json` and log real citation % | Medium-High (`82`) | Medium effort / Zero risk | Monthly post-indexing |
| **P3 (Ongoing Earned Authority)** | Add `NEXT_PUBLIC_VERIFIED_SAME_AS` only after owner confirms official Bar association / regulatory profile URLs; track mobile CrUX LCP/INP/CLS post-Cloudflare | Medium (`74`) | Low effort / Strict compliance | Ongoing quarterly review |
