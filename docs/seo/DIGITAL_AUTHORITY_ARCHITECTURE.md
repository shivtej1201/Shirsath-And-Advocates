# Shirsath & Associates — Phase 5 Digital Authority, Reputation & Trust Intelligence Architecture (Stage 0)

- **Document Stage:** Phase 5 Stage 0 — Existing Platform Inspection & Integrated Architecture Blueprint
- **Prepared:** 2026-12-06
- **Current Verdict:** **`BLOCKED — PREREQUISITE COMMAND CENTER & PHASE 4 GROWTH ENGINE NOT YET IMPLEMENTED`**
- **Companion Stage 0 Blueprints:**
  - Command Center: [SEO_INTELLIGENCE_ARCHITECTURE.md](file:///f:/Chandansite/docs/seo/SEO_INTELLIGENCE_ARCHITECTURE.md)
  - Phase 4 Growth Engine: [SEO_GROWTH_ENGINE_ARCHITECTURE.md](file:///f:/Chandansite/docs/seo/SEO_GROWTH_ENGINE_ARCHITECTURE.md)

---

## 1. Stage 0 Inspection Result Across Existing Authority & Entity Layers

Direct inspection of existing registries, schemas, external compliance audits, and application files establishes:

1. **Completed Entity, Source, NAP & All-Page Baseline (`742` Canonical Pages):**
   - Authoritative office truth lives in [lib/office.ts](file:///f:/Chandansite/lib/office.ts) & [lib/site-entity.ts](file:///f:/Chandansite/lib/site-entity.ts): **Shirsath & Associates** (`शिरसाठ अँड असोसिएट्स`), single office at **Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra 424306**, Mobile/WhatsApp `+91 7887512383`, Office Hours `08:00 AM – 7:00 PM, All days` distinct from general `24/7` enquiry availability, and `hasStandaloneBranchOfficesOutsideMainOffice: false`.
   - Centralized Entity Graph & Source Registries exist in [lib/entities/canonical-entities.ts](file:///f:/Chandansite/lib/entities/canonical-entities.ts), [lib/seo/entity-registry.ts](file:///f:/Chandansite/lib/seo/entity-registry.ts), [lib/content-sources.ts](file:///f:/Chandansite/lib/content-sources.ts), and [lib/seo/legal-source-registry.ts](file:///f:/Chandansite/lib/seo/legal-source-registry.ts) (`3` published advocates across `4` districts / `39` locations, `8` practice domains, `26` legal topics + `32` topic×location guides with Schema.org `Article`, `WebPage`, `BreadcrumbList`, `FAQPage`, `Person`, `Organization`, `LegalService`).
   - Known real external baseline already documented in [LOCAL_ENTITY_COMPLIANCE.md](file:///f:/Chandansite/LOCAL_ENTITY_COMPLIANCE.md), [EXTERNAL_AUTHORITY_PLAN.md](file:///f:/Chandansite/EXTERNAL_AUTHORITY_PLAN.md), and [EXTERNAL_AI_CITATION_LOG.csv](file:///f:/Chandansite/EXTERNAL_AI_CITATION_LOG.csv):
     - A third-party `Justdial` listing returned in `2026-12-03` search grounding displays PIN **`424305`** (Nizampur/Amkhel sub-office) versus owner-verified **`424306`** (`Pimpalner Sub Office`).
     - Branded web presence awaits custom firm domain cutover, single-office Google Business Profile setup, and authorized `sameAs` allowlist configuration (`NEXT_PUBLIC_VERIFIED_SAME_AS`).
2. **Prerequisite Infrastructure Status (Gap Found):**
   - Neither the **SEO Intelligence Command Center** (`Stages 1–11`) nor **Phase 4 Growth Engine** (`Stages 1–12`) has been built in code yet (`/admin/seo/*`, `/api/seo/*`, `seo_*` database migrations, OAuth provider adapters, and worker queue do not exist on disk).
   - Phase 5 requires *"Integrate everything with the existing SEO Intelligence ecosystem"* and *"Do not skip stages"*, so implementation starts strictly after owner approval and executes cleanly in platform order: **Command Center -> Phase 4 Growth Engine -> Phase 5 Digital Authority**.

---

## 2. Integrated Database Extension (`supabase/migrations/202612060003_seo_digital_authority.sql`)

Builds cleanly on `202612060001` (Command Center) + `202612060002` (Phase 4) under strict `service_role` RLS (zero access to `clients`/`enquiries`/`consent_events`):

1. `seo_entity_canonical_nodes` & `seo_entity_canonical_edges` (`Module G`): Synchronizes the immutable entity graph (`Firm -> 3 Advocates -> 8 Practice Areas -> 4 Districts -> 39 Locations -> Pimpalner Office -> Verified Sources -> Legal Topics`), comparing website JSON-LD, page copy, `llms*.txt`, and external mentions to flag entity mismatches without altering verified code autonomously.
2. `seo_brand_mentions` (`Module A`): Stores publicly observable mentions of firm, advocates, practices, regions, or office across search snippets, legal directories, judiciary portals, govt sites, and news — enforcing strict distinction (`unverified_snippet` vs `verified_mention`, context, factual consistency flags, untrusted-input sanitization).
3. `seo_nap_listings` (`Module B` & `Module E`): Tracks directory/citation profiles against approved Pimpalner NAP (`424306`, `+91 7887512383`, `08:00 AM - 7:00 PM` distinct from `24/7`, no fake branch claims). Pre-seeds verified external observations (e.g., Justdial `424305` PIN discrepancy) into owner-review state without inventing reviews or fake local profiles.
4. `seo_backlinks` (`Module C`): Tracks publicly observable/provider-supplied backlinks (`referring_domain`, `referring_url`, `destination_path`, `anchor_text`, `rel_attributes`, `first_seen`, `last_seen`, `status` active/lost/broken, category from `relevant_legal_reference|gov_judiciary|professional_directory|editorial|local_citation|general_directory|irrelevant|suspicious|unverified`, risk class). Explicitly ignores third-party DA/DR scores as ranking signals and rejects paid/PBN/spam links.
5. `seo_authority_sources` (`Module D`): Extends verified institutional catalog (`India Code`, `Maharashtra Govt`, `Mahabhulekh`, `eCourts`, `*.dcourts.gov.in`, `Bombay High Court`, Bar Councils) with supported legal propositions, last verification date, staleness/availability check status, and non-endorsement guardrails.
6. `seo_reputation_risks` (`Module F`): Flags suspicious impersonations, misattributed statements, wrong advocate info, outdated credentials, or misleading external claims under strict non-defamation classification (`informational | correction_required | verification_required | potential_impersonation | potentially_harmful | false_positive`) requiring human verification before any action.
7. `seo_external_change_events` (`Module I`): Tracks periodic URL reachability/content hash diffs for monitored directories, backlinks, and official legal source URLs without bypassing auth, paywalls, or robots restrictions.
8. `seo_authority_opportunities` & `seo_external_review_actions` (`Module H` & `Module K`): 10-state human review & approval workflow (`detected | unverified | verified | review_required | correction_recommended | awaiting_approval | approved | rejected | action_completed | monitoring`) storing evidence, source URL, before/after correction draft, reviewer ID, approval timestamp, and action history. **Zero automated modification of external sites, zero auto-replies, zero unsolicited link outreach.**

---

## 3. Integrated Dashboards, Workers & Security Boundaries

- **Dashboard Views Inside `/admin/seo` (`Module J`):**
  - `/admin/seo/authority` — Unifies Brand Mentions, Referring Domains/Backlinks quality & risk review, NAP Consistency (`Pimpalner 424306` rule), Entity Integrity Graph checks, Official Legal Sources Verification, Reputation Risk Triage, and External Action Approval Queue — always displaying data source and last verification timestamp.
  - `/admin/seo/operations` — Adds Module M authority/backlink/NAP/entity/reputation CSV & OOXML `.xlsx` exports plus Module N idempotent worker tasks (mention verification check, NAP audit sync, backlink provider sync, external URL availability/source freshness checker, entity-graph parity checker — all running safely without Redis/Celery).
- **Security & Trust Boundary (`Module L`):**
  - **All scraped/fetched external HTML, snippets, and backlink anchors are strictly treated as untrusted text** (HTML-escaped, zero `dangerouslySetInnerHTML`, zero remote script execution, SSRF URL allowlist/private-IP blocking on external URL checkers).
  - Preserves Bar Council Rule 36 compliance across every automated recommendation and blocks paid-link / review-solicitation / fake-branch patterns at validation level.

---

## 4. Phased Delivery Roadmap (Stages 1–12 Following Command Center + Phase 4)

| Phase 5 Stage | Dependency | Scope & Deliverables | Verification Gate |
|---|---|---|---|
| **Stage 0** (Current) | Website 742 pages + Stage 0 Docs | Repository/entity audit + `DIGITAL_AUTHORITY_ARCHITECTURE.md` | Verified disk state (`BLOCKED` until prerequisite approval) |
| **Stage 1–4** | Command Center `202612060001` & Phase 4 `202612060002` | `202612060003_seo_digital_authority.sql`, entity graph DB sync, Brand Mention tracker, Pimpalner NAP validator, Backlink classifier | Migration/unit tests: unverified != verified, PIN `424305` vs `424306` detected, spam link rules rejected |
| **Stage 5–8** | Stage 1–4 | Official legal-source freshness registry, Local Presence check (`no fake branches`), Reputation Risk classifier, Full Entity Graph parity engine (`site vs schema vs llms vs external`) | Unit tests: entity mismatch detection, SSRF guard, zero fake credentials/reviews |
| **Stage 9–11** | Stage 5–8 | 10-state external action approval queue, `/admin/seo/authority` & CSV/XLSX reports, scheduled idempotent workers | Playwright UI + worker idempotency/cancellation + untrusted-HTML XSS prevention tests |
| **Stage 12** | All above | Security audit, compliance audit, full `742`-page regression + final reports (`DIGITAL_AUTHORITY_IMPLEMENTATION_REPORT.md`, `ENTITY_CONSISTENCY_REPORT.md`, `BACKLINK_INTELLIGENCE_REPORT.md`, `LOCAL_PRESENCE_AUDIT.md`, `DIGITAL_REPUTATION_QA_REPORT.md`) | Full Vitest + Playwright + 9 SEO/A11y/Compliance gates PASS (`Stage 12 Live External API Sync` marked pending owner credentials) |
