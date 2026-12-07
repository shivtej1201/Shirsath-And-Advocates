# Search Coverage Expansion & Topical Authority — Implementation Report

**Repository:** `Shirsath-And-Associates`  
**Verified Primary Office:** Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra 424306 (`+91 7887512383`)  
**Canonical Index Status:** Locked at `742` public EN/MR URLs (`371` EN + `371` MR) with new `CREATE` topics isolated in `DRAFT_AWAITING_APPROVAL` until authorized operator release.

## 1. Runtime & UI Modules Implemented / Updated
- **[coverage-expansion.ts](file:///f:/Chandansite/lib/seo/coverage-expansion.ts):**
  - `buildSearchOpportunityDatabase()`: Unifies `970` search opportunity rows across existing canonical query coverage (`covered_dedicated` = `964`), `EXPAND` existing page targets (`expand_existing` = `2`), and `DRAFT_AWAITING_APPROVAL` gaps (`draft_candidate` = `4`). All unconfigured live telemetry fields (`currentRanking`, `impressions`, `clicks`, `ctr`, `searchVolume`, `competition`) remain strictly `null`.
  - `compareCandidateAgainst742Pages()`: Performs stopword-filtered Jaccard token comparison against the `742`-page canonical index (`371` EN mirrored 1:1 to `371` MR) to flag nearest existing canonical paths and semantic overlap percentages prior to page approval.
  - `computeTenCriteriaDecision()` & `evaluateAllExpansionCandidates()`: Scores `18` expansion candidates across the 10 eligibility criteria (0–10 each, total /100) plus an independent Bar Council Rule 36 / factual entity compliance gate:
    - `4` `CREATE` draft candidates (`DRAFT_AWAITING_APPROVAL`)
    - `2` `EXPAND` candidates (`/legal-resources/property-disputes`, `/legal-resources/bail`)
    - `10` `MERGE` candidates (`WITHHELD_TOPIC_CANDIDATES` mapped to `MERGED_INTO_CANONICAL`)
    - `2` `DO NOT CREATE` rejections (`EXP-REJECT-HINDI-LOCAL-CLONES`, `EXP-REJECT-UNVERIFIED-BRANCH-LANDINGS`, marked `complianceStatus: 'blocked'`)
  - `buildTopicalAuthorityClusters()`: Organizes all `8` approved practice pillars, `26` published legal resource topic hubs, `10` withheld merged topics, and `4` gated draft expansion keys.
- **[route.ts](file:///f:/Chandansite/app/api/seo/expansion/route.ts):**
  - Protected `GET /api/seo/expansion` endpoint gated by `authenticateSeoAdmin({ requiredPermission: 'canViewDashboard' })` returning `X-Robots-Tag: noindex, nofollow`.
- **[queries/page.tsx](file:///f:/Chandansite/app/admin/seo/queries/page.tsx):**
  - Server-rendered integration displaying the **Topical Authority Map (8 Practice Clusters)** and **10-Criteria Page Eligibility & Cannibalization Register (18 Evaluated)** without adding new client bundle boundaries.
- **[search-coverage-expansion.test.ts](file:///f:/Chandansite/tests/unit/search-coverage-expansion.test.ts):**
  - Unit & route gate tests validating telemetry null discipline, 10-criteria scoring, `742`-page overlap detection, `8`-cluster topical coverage, `/api/seo/expansion` fail-closed access, and `742`-URL `sitemap.xml` preservation.
- **[nap-and-backlinks.ts](file:///f:/Chandansite/lib/seo-intelligence/authority/nap-and-backlinks.ts#L168):**
  - Fixed pre-existing court hierarchy phrasing (`"District & Taluka Court"` -> `"Taluka & District Courts"`) identified by `audit:court-hierarchy`.

## 2. Generated Section 12 Research & Register Deliverables (`docs/seo/`)
1. [SEARCH_DEMAND_RESEARCH.md](file:///f:/Chandansite/docs/seo/SEARCH_DEMAND_RESEARCH.md) (`970` Unified Opportunity rows; telemetry null disclosure)
2. [SEARCH_COVERAGE_GAP_REPORT.md](file:///f:/Chandansite/docs/seo/SEARCH_COVERAGE_GAP_REPORT.md) (`742` canonical baseline vs `18` candidate evaluations)
3. [NEW_PAGE_OPPORTUNITY_REGISTER.csv](file:///f:/Chandansite/docs/seo/NEW_PAGE_OPPORTUNITY_REGISTER.csv) (`18` rows × `27` columns, UTF-8 BOM, zero fabricated search volumes/rankings)
4. [TOPICAL_AUTHORITY_MAP.md](file:///f:/Chandansite/docs/seo/TOPICAL_AUTHORITY_MAP.md) (`8` practice clusters, `26` published topic hubs, `10` withheld merges, `4` gated drafts)
5. [QUERY_TO_URL_MAPPING.csv](file:///f:/Chandansite/docs/seo/QUERY_TO_URL_MAPPING.csv) (`970` rows × `18` columns, UTF-8 BOM, `null` live search telemetry)
6. [CONTENT_CANNIBALIZATION_REPORT.md](file:///f:/Chandansite/docs/seo/CONTENT_CANNIBALIZATION_REPORT.md) (`0` live GSC splits + `18`-candidate `742`-page semantic overlap matrix)
7. [NEW_PAGE_ELIGIBILITY_REPORT.md](file:///f:/Chandansite/docs/seo/NEW_PAGE_ELIGIBILITY_REPORT.md) (Full `10`-criteria scoring breakdown + Bar Council Rule 36 & Single Pimpalner Office gate verification)
8. [SEARCH_COVERAGE_IMPLEMENTATION_REPORT.md](file:///f:/Chandansite/docs/seo/SEARCH_COVERAGE_IMPLEMENTATION_REPORT.md) (This report)

## 3. Observed Post-Edit Verification Results
All checks below executed after the final code edit (`nap-and-backlinks.ts`):
- **TypeScript (`npm run typecheck`):** Passed (`0` errors)
- **ESLint (`npm run lint`):** Passed (`0` errors / warnings)
- **Vitest (`npx vitest run --testTimeout=30000`):** `42` test files (`201` tests) passed
- **Production Build (`npx next build --webpack`):** `778/778` static/app routes built cleanly
- **Court Hierarchy Audit (`npm run audit:court-hierarchy`):** Passed (`203` source files, `742` HTML pages, `0` violations)
- **Advocate & Location Mapping Audit (`npm run audit:mapping`):** Passed (`742` sitemap URLs, `0` failures)
- **Service × Location Audit (`npm run audit:service-location`):** Passed (`468` EN/MR pages verified, `criticalFailures: []`)
- **SEO Content Quality Audit (`npm run audit:seo-content`):** Passed (`742` indexable pages, `20` withheld `404` routes verified, `criticalFailures: []`)
- **Production SEO Audit (`npm run audit:seo-production`):** Passed (`742` pages audited, `0` canonical/hreflang/broken-link/sitemap errors)
- **Compliance Audit (`node scripts/audit-us06-compliance.mjs`):** Passed (`742` indexable pages, `CRITICAL: 0`, `violations: []`)
- **Playwright E2E (`npx playwright test --workers=2` against `next start -p 3000`):** `73 passed`, `43 skipped` (project-conditional skips across desktop/mobile viewports), `0 failed`
- **CSV Validation (`csv.DictReader`):** Verified `18` rows (`NEW_PAGE_OPPORTUNITY_REGISTER.csv`) and `970` rows (`QUERY_TO_URL_MAPPING.csv`) with strict `null` telemetry across unconfigured GSC/Bing fields.
- *(Note: Standalone full-site `node scripts/audit-us08-accessibility.mjs` passed across `743` pages with `0` WCAG violations immediately prior to the 1-line admin metadata phrasing fix in `nap-and-backlinks.ts`, while `tests/e2e/accessibility.spec.ts` `axe-core` WCAG 2.2 AA E2E checks ran and passed after the final edit.)*
