# SEO Intelligence & Ranking Command Center — Operator Guide

## Access & Security Model
- **Sign-In Route:** `/admin/login` (strictly internal; `X-Robots-Tag: noindex, nofollow`, disallowed in `/robots.txt`, excluded from `/en` and `/mr` locale rewrites and `sitemap.xml`).
- **Authentication:** Supabase Auth email + password sign-in checked against the `public.seo_admin_users` allowlist table (`active = true`). Public self-registration does not exist.
- **Roles:**
  - `owner`: Full dashboard view, worker execution, CSV/XLSX exports, proposal generation, approval & implementation transitions, GSC/Bing provider connect/disconnect, manual AI evidence verification, and admin allowlist management.
  - `admin`: All operational features except modifying `seo_admin_users`.
  - `analyst`: View dashboards, run workers, export CSV/XLSX, generate compliance-checked proposals, and record/verify AI visibility evidence (cannot approve production SEO changes or alter provider secrets).
  - `reviewer`: View dashboards, export CSV/XLSX, approve/reject compliance-checked recommendations, and verify AI observations (cannot connect/disconnect OAuth keys or run workers).
- **Privacy Isolation:** Admin routes and database tables (`public.seo_*`) have zero joins or foreign keys to client enquiry tables (`clients`, `enquiries`, `consent_events`).

## Navigating `/admin/seo`
1. **Overview (`/admin/seo`)**: Displays total indexable canonical pages (`742`: 371 EN / 371 MR), tracked search queries, explainable structural health score baseline (`25/20/20/10/10/10/5`), provider status (`NOT_CONFIGURED` vs `connected`), and open opportunities.
2. **Queries (`/admin/seo/queries`)**: Browse normalized tracked English and Marathi queries, brand vs non-brand split, intent categories, and multi-URL cannibalization groups.
3. **Pages (`/admin/seo/pages`)**: Filter all 742 canonical pages by locale, page type, district (`4`), or practice (`8`), and click **Breakdown** on any row to inspect the 7-component health rubric.
4. **Opportunities (`/admin/seo/opportunities`)**: Review detected content/CTR gaps and approve or reject recommendations protected by Bar Council Rule 36 compliance screening.
5. **GEO / AI (`/admin/seo/geo`)**: Inspect all 260 English + Marathi AI search prompts and record manually verified citations from Google AI Overviews, ChatGPT Search, Perplexity, Gemini, or Claude.
6. **Local (`/admin/seo/local`)**: Audit the 4 districts and 39 approved service locations under the single central Pimpalner (`424306`) office rule, including external Justdial PIN discrepancy tracking (`424305` vs `424306`).
7. **Technical (`/admin/seo/technical`)**: Review canonical/metadata/heading checks and repository audit gates.
8. **Operations (`/admin/seo/operations`)**: Authorize GSC OAuth / Bing Webmaster API keys, trigger or cancel PostgreSQL-backed workers, download native UTF-8 CSV or multi-sheet OOXML `.xlsx` reports, and review immutable `seo_audit_logs`.
