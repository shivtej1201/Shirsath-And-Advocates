# Future Custom-Domain Migration Notes (`shirsathassociates.in`)

**Current Active Production Domain:** `https://shirsath-and-advocates.vercel.app`  
**Future Custom Domain (Deferred / Unlaunched):** `https://shirsathassociates.in`  
**Scope:** Architectural portability checklist for executing a clean future cutover **without** rebuilding the SEO, GEO, AEO, or App Router architecture.  

> [!IMPORTANT]
> Custom-domain launch is **intentionally deferred** and explicitly out of scope for Phase 4. Do **not** switch `NEXT_PUBLIC_SITE_URL`, DNS, TLS, Vercel domains, or Resend sender identities until owner authorization is granted for domain launch.

---

## 1. Why the Current Architecture Migrates Without Rebuilding

Every URL-emitting surface in the repository derives its origin dynamically from `NEXT_PUBLIC_SITE_URL` -> `VERCEL_PROJECT_PRODUCTION_URL` -> `getSiteUrl()` (`lib/constants.ts` & `next.config.ts`):

| Layer | Dynamic Origin Source | Custom-Domain Cutover Behavior |
| :--- | :--- | :--- |
| XML Sitemap (`app/sitemap.ts`) | `getSiteUrl()` | All `742` `<loc>` and `xhtml:link` alternates automatically switch origin at build/request time. |
| Robots Manifest (`app/robots.ts`) | `getSiteUrl()` | `Sitemap:` directive automatically updates to `https://shirsathassociates.in/sitemap.xml`. |
| LLM Manifests (`app/llms.txt/route.ts`, `app/llms-full.txt/route.ts`) | `getSiteUrl()` + `isIndexingAllowed()` | Replaced former static `public/llms*.txt` files; `214` & `281` links automatically regenerate with `https://shirsathassociates.in` on rebuild without split-brain drift. |
| Canonicals, `hreflang`, OG (`lib/seo.ts`) | `getSiteUrl()` via `buildPageMetadata()` | All `742` pages emit self-canonicals and `en-IN`/`mr-IN`/`x-default` alternates under the new apex host. |
| JSON-LD Entity Graph (`lib/entities/entity-jsonld.ts`) | `getSiteUrl()` | `#organization`, `#website`, `#legal-service`, `ContactPoint`, `Person`, `AdministrativeArea`, `FAQPage`, `Article`, `BreadcrumbList` `@id`s and `url`s shift cleanly together. |
| Path Normalization & Legacy Redirects (`proxy.ts`) | Request-relative `pathname` (`resolveCanonicalRedirectTarget`) | `308` path redirects (`/en/*`, trailing slash, uppercase, legacy slugs) are host-agnostic and preserve `host`. |
| Security Headers & CSP (`next.config.ts`) | Dynamic `siteUrl` origin | CSP `connect-src` / headers use computed `siteUrl` with zero hardcoded apex dependency. |

---

## 2. Exact Code & Config Changes Needed When Custom Domain Launches

Only **minimal constant/env/test updates** will be needed when `https://shirsathassociates.in` is officially cut over:

1. **Vercel Production Environment & Domains:**
   - Set `NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in` in Vercel Production.
   - Attach `shirsathassociates.in` (primary) and `www.shirsathassociates.in` (308 redirect to apex) in Vercel Project Domains so `VERCEL_PROJECT_PRODUCTION_URL` becomes `shirsathassociates.in`.
   - Configure Vercel domain-level `308` redirect from `shirsath-and-advocates.vercel.app/*` -> `https://shirsathassociates.in/$1` (so `.vercel.app` equity consolidates to the apex domain via single-hop `308`).
2. **Codebase Constant Update (`lib/constants.ts` & Scripts):**
   - Update `CURRENT_DEPLOYED_PRODUCTION_ORIGIN` in `lib/constants.ts` (plus fallback default strings in `scripts/audit-*.ts|mjs` and `data/ai-visibility-benchmark.json`) from `https://shirsath-and-advocates.vercel.app` to `https://shirsathassociates.in`.
   - Tighten `lib/seo/llms-manifests.ts` `isAllowedVercelProductionHost()` to disallow `.vercel.app` again once `.vercel.app` is no longer the active production host (preventing accidental indexable `.vercel.app` manifests after cutover), and re-enable strict `.vercel.app` rejection in `tests/unit/sitemap-completeness.test.ts` if desired.
3. **Search Consoles & Email Infrastructure (External Owner Actions):**
   - **Google Search Console:** Verify DNS TXT ownership for `shirsathassociates.in`, submit `https://shirsathassociates.in/sitemap.xml`, and execute **Change of Address Tool** if `shirsath-and-advocates.vercel.app` was previously indexed in GSC.
   - **Bing Webmaster Tools:** Verify `shirsathassociates.in` DNS/meta ownership and submit sitemap.
   - **Resend Sender Identity & Key Rotation:** Rotate the compromised Resend key externally first, verify `shirsathassociates.in` SPF/DKIM/DMARC records in DNS + Resend dashboard, and update `CONTACT_FROM_EMAIL` to a verified `@shirsathassociates.in` address (keeping `CONTACT_EMAIL=shirsathassociates@gmail.com`).

---

## 3. Risks & Rollback Guardrails for Future Migration

- **Risk — Search Equity Split Between `.vercel.app` and `shirsathassociates.in`:** Avoid serving identical `200 OK` content on both hostnames simultaneously without host redirection. Enforce Vercel `308` host redirect from `.vercel.app` and `www.` to `https://shirsathassociates.in`, plus self-canonicalization + `robots.txt` sitemap update in the same cutover release.
- **Risk — Cached `/llms.txt` / `/sitemap.xml`:** Because `app/llms.txt/route.ts`, `app/llms-full.txt/route.ts`, `app/robots.ts`, and `app/sitemap.ts` build dynamically per Vercel deployment env, ensure `NEXT_PUBLIC_SITE_URL` is set **before** triggering the production build/deploy, and re-run `STRICT_PRODUCTION_HOST=true NEXT_PUBLIC_SITE_URL=https://shirsathassociates.in npx next build --webpack` + `node scripts/audit-us04-technical-seo.mjs` + `npm run audit:seo-production` prior to promoting live.
- **Rollback:** Reverting the custom domain alias/redirect in Vercel and restoring `NEXT_PUBLIC_SITE_URL=https://shirsath-and-advocates.vercel.app` cleanly restores `https://shirsath-and-advocates.vercel.app` without database or route schema changes.
