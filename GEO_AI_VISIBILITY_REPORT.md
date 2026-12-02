# Shirsath & Associates — GEO & AI Visibility Report

- **Generated:** 2026-12-02
- **Workspace Root:** `f:\Chandansite`
- **Benchmark Dataset:** `data/geo-query-benchmark.json` (`100` English + `100` Marathi = `200` target queries)
- **GEO Audit Status:** **PASS in Workspace (`200/200` query coverage)** — **Pending Production Deployment**

---

## 1. Strategic Grounding (Google Search, AI Overviews, Bing & AI Answer Engines)

- Google explicitly states that AI Search features (AI Overviews / AI Mode) rely on **core technical SEO, crawlability, indexation, helpful people-first content, and reliable verifiable facts** — and explicitly confirms `llms.txt` is **not** used by Google Search for ranking.
- Accordingly, GEO improvements prioritized **verifiable entity grounding, SSR extractability, bottom-up court hierarchy clarity, explicit non-branch disclosures, and authoritative `.gov.in` / `.nic.in` citations** in server-rendered HTML and JSON-LD, treating `/llms.txt` and `/llms-full.txt` strictly as an optional AI-agent discovery layer.

---

## 2. Structural & Entity Enhancements Implemented

1. **RSC Entity Quick Facts & Authoritative Citations (`components/seo/EntitySummaryAndSources.tsx`):**
   - Pure React Server Components (zero extra client bundle JavaScript added) rendered across core informational hubs: `about`, `office`, `advocates`, `advocates/[slug]`, `areas`, `areas-served/[district]`, `practice`, `practice/[slug]`, `legal-resources`, and `legal-resources/[topic]`.
   - Exposes structured factual anchors (principal advocate, qualifications, Pimpalner office address, helpline `+91 7887512383`, `08:00 AM – 7:00 PM` hours vs `24/7` general enquiry availability, district advocate coverage, and non-branch disclosure) alongside verified Indian judiciary links (`bombayhighcourt.nic.in`, `services.ecourts.gov.in`, district `.dcourts.gov.in` portals, `indiacode.nic.in`).
2. **Schema.org JSON-LD Graph Hardening (`lib/entities/entity-jsonld.ts`):**
   - Unified `WebPage` schema publication/review dates (`datePublished: '2026-12-01'`), `citation` properties referencing official statutory/judicial domains, consistent `@id` entity graphs (`Organization` / `LegalService`, `Person`, `BreadcrumbList`), and unambiguous Pimpalner physical office coordinates without fabricating unverified branch addresses.
3. **SSR FAQ DOM Availability (`components/home/FaqSection.tsx`):**
   - Preserved accessible accordion toggle (`aria-expanded`), while rendering answer text in initial SSR HTML (`hidden={!isOpen}`) so crawlers and answer engines reliably index all bilingual Q&A pairs without requiring JS clicks.
4. **Court Hierarchy Discipline (`Taluka -> District -> Bombay High Court, Bench at Aurangabad`):**
   - Enforced across `SITE_ENTITY`, navigation, resource pages, and AI discovery manifests; verified by `npm run audit:court-hierarchy` (`0` violations across `112` source files and `694` HTML pages).

---

## 3. Bilingual Query Benchmark Coverage (`docs/GEO_AUDIT_METRICS.json`)

| Metric | Observed Value | Status |
|---|---|---|
| Total Benchmark Queries Tested (`EN` + `MR`) | `200` | PASS |
| Queries Matched to Grounded Canonical Pages & Facts | `200 / 200` (`100%`) | PASS |
| Benchmark Failures | `0` (`benchmarkFailures: []`) | PASS |
| Unit/Integration GEO Quality Gates (`tests/unit/geo-ai-discoverability.test.ts`) | Verified in `30`-file Vitest run (`153/153` tests pass) | PASS |

---

## 4. Next External Steps for Answer-Engine & Local Grounding

1. Commit, push, and deploy updated codebase to Vercel Production.
2. Connect final custom domain (`NEXT_PUBLIC_SITE_URL`) and submit `sitemap.xml` to Google Search Console and Bing Webmaster Tools (critical for Microsoft Copilot grounding).
3. Configure verified Google Business Profile URL (`NEXT_PUBLIC_GOOGLE_MAPS_URL`) and verified social/directory URLs (`NEXT_PUBLIC_VERIFIED_SAME_AS`) when available so JSON-LD `sameAs` links to authoritative third-party entities.
