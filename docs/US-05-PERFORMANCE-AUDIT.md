# US-05 Performance, Core Web Vitals & Runtime Audit Report

**Target Branch / Commit Context:** Baseline `9186a13` → Post-Optimization US-05  
**Post-Optimization Audit Timestamp:** `2026-11-28T06:06:38.226Z`  
**Status:** **PASS**

---

## 1. Executive Summary

All core routes of the Shirsath & Advocates website comfortably beat all production Core Web Vitals targets on both Desktop (`1280x800`) and Throttled Mobile (`390x844`, ~1.6 Mbps / 100ms RTT / 4x CPU):
- **LCP:** `120–208ms` desktop; `836–1,192ms` throttled mobile (target `<= 2,500ms`)
- **INP:** `16–24ms` desktop; `16–112ms` throttled mobile (target `<= 200ms`)
- **CLS:** `0.0000` across almost all routes (`<= 0.0017` max mobile) (target `<= 0.10`)
- **Initial JS Reduction:** Removing `framer-motion` from `MobileMenu.tsx`, dynamically deferring `QuickContactModal`, pruning unused font weights/italic styles, adding explicit `priority` + natural dimensions to `/office/` image, and configuring static/API cache headers cut total build JS by `-129,761 B` (`-11.2%`), cut font disk footprint by `-131,764 B` (`-16.3%`, `23 -> 18` files), trimmed standard mobile JS transfer by `-48,480 B` (`245.3 KB -> 196.8 KB`, `-19.8%` on `/`), reduced `/office/` throttled mobile LCP by `-752ms` (`1,772ms -> 1,020ms`, `-42.4%`), and dropped throttled mobile TBT by `-56.4%` to `-75.2%` across tested pages.

---

## 2. Baseline

Full raw before-optimization measurements recorded before any performance code changes are preserved in [`docs/US-05-PERFORMANCE-BASELINE.md`](./US-05-PERFORMANCE-BASELINE.md).

---

## 3. Methodology

- **Tooling:** Custom Playwright + Chromium CDP script (`scripts/audit-us05-performance.mjs`) run against isolated production builds (`npm run build && next start`).
- **Route Matrix (12 representative URLs):** `/`, `/mr/`, `/about/`, `/advocate/`, `/practice/`, `/practice/criminal-law/`, `/criminal-lawyers-in-dhule/`, `/mr/criminal-lawyers-in-dhule/`, `/areas-served/dhule/`, `/office/`, `/contact/`, `/declaration/`.
- **Desktop Profile:** `1280x800`, unthrottled Chromium + real interaction probe (FAQ / Quick Contact click + Escape).
- **Mobile Profile:** `390x844`, Chromium CDP Fast-3G/slower-4G network (`1.6 Mbps` down, `750 Kbps` up, `100ms` RTT) + `4x` CPU slowdown + real touch-capable interaction probe.
- **Responsive Matrix:** `320px`, `360px`, `375px`, `390px`, `414px`, `768px`, `1024px`, `1280px`, `1440px` checked for horizontal overflow (`0` issues) and mobile drawer functionality across `320–414px`.

---

## 4. Route Performance Summary (After Optimization)

### Desktop Performance (`1280x800`)

| Route | Category | TTFB | FCP | LCP | INP | CLS | DCL | Load | JS Transfer | Total Transfer | LCP Element |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| `/` | Homepage | 10ms | 208ms | 208ms | 16ms | 0 | 56ms | 208ms | 243,242 B | 723,951 B | `p` factualDescription |
| `/mr/` | Homepage | 7ms | 192ms | 192ms | 24ms | 0 | 42ms | 171ms | 243,242 B | 788,693 B | `h1` title |
| `/about/` | About | 3ms | 120ms | 120ms | 16ms | 0 | 33ms | 119ms | 248,161 B | 658,948 B | `h1` title |
| `/advocate/` | Advocate | 3ms | 128ms | 128ms | 16ms | 0 | 39ms | 119ms | 248,161 B | 666,584 B | `img` advocate portrait |
| `/practice/` | Practice | 4ms | 124ms | 124ms | 16ms | 0 | 30ms | 117ms | 248,161 B | 673,424 B | `p` lead |
| `/practice/criminal-law/` | Practice Detail | 3ms | 124ms | 124ms | 16ms | 0 | 39ms | 126ms | 248,161 B | 687,620 B | `p` overview |
| `/criminal-lawyers-in-dhule/` | Practice Location | 6ms | 124ms | 124ms | 16ms | 0 | 38ms | 125ms | 248,161 B | 679,388 B | `p` intro |
| `/mr/criminal-lawyers-in-dhule/` | Practice Location | 4ms | 168ms | 168ms | 16ms | 0 | 32ms | 163ms | 248,161 B | 742,726 B | `h1` heading |
| `/areas-served/dhule/` | District | 4ms | 140ms | 140ms | 16ms | 0 | 39ms | 129ms | 248,161 B | 671,020 B | `h1` headline |
| `/office/` | Office | 4ms | 128ms | 128ms | 16ms | 0 | 32ms | 125ms | 248,161 B | 665,210 B | `img` office placeholder |
| `/contact/` | Contact | 3ms | 156ms | 156ms | 16ms | 0 | 36ms | 157ms | 248,161 B | 661,086 B | `h1` contact |
| `/declaration/` | Declaration | 5ms | 132ms | 132ms | 16ms | 0 | 39ms | 72ms | 248,161 B | 662,464 B | `h1` declaration |

---

## 5. Mobile Performance (`390x844`, Throttled 4x CPU + ~1.6 Mbps / 100ms RTT)

| Route | Category | TTFB | FCP | LCP | INP | CLS | JS Transfer | Font Transfer | Total Transfer | Long Tasks (TBT) |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| `/` | Homepage | 100ms | 1,032ms | 1,032ms | 80ms | 0.0005 | 196,777 B | 334,920 B | 604,992 B | 2 (105ms) |
| `/mr/` | Homepage | 100ms | 1,160ms | 1,160ms | 112ms | 0.0003 | 196,777 B | 389,916 B | 674,801 B | 4 (302ms) |
| `/about/` | About | 100ms | 836ms | 836ms | 24ms | 0 | 201,696 B | 334,920 B | 578,673 B | 1 (125ms) |
| `/advocate/` | Advocate | 100ms | 992ms | 992ms | 48ms | 0 | 201,696 B | 334,920 B | 585,876 B | 1 (127ms) |
| `/practice/` | Practice | 100ms | 1,032ms | 1,032ms | 64ms | 0 | 201,696 B | 334,920 B | 591,908 B | 3 (148ms) |
| `/practice/criminal-law/` | Practice Detail | 100ms | 992ms | 992ms | 24ms | 0.0017 | 201,696 B | 334,920 B | 585,998 B | 2 (197ms) |
| `/criminal-lawyers-in-dhule/` | Practice Location | 100ms | 964ms | 964ms | 40ms | 0 | 201,696 B | 334,920 B | 591,667 B | 2 (155ms) |
| `/mr/criminal-lawyers-in-dhule/` | Practice Location | 100ms | 1,192ms | 1,192ms | 40ms | 0.0002 | 201,696 B | 389,916 B | 653,078 B | 2 (243ms) |
| `/areas-served/dhule/` | District | 100ms | 864ms | 864ms | 40ms | 0 | 201,696 B | 334,920 B | 584,918 B | 1 (126ms) |
| `/office/` | Office | 100ms | 1,020ms | 1,020ms | 40ms | 0 | 201,696 B | 334,920 B | 584,396 B | 2 (170ms) |
| `/contact/` | Contact | 100ms | 920ms | 920ms | 32ms | 0 | 248,161 B | 334,920 B | 626,701 B | 4 (409ms) |
| `/declaration/` | Declaration | 100ms | 852ms | 852ms | 16ms | 0 | 201,696 B | 334,920 B | 578,317 B | 1 (91ms) |

---

## 6. Desktop Performance Analysis

Desktop performance is sub-210ms LCP across every single route (`120–208ms`), with `0ms` TBT on 10 of 12 routes and `16–24ms` INP across all interactions (`TTFB 3–10ms` served from Next SSG prerendered output).

---

## 7. Bundle Analysis & Client Boundaries

- **Server/Client Boundaries (`9` `"use client"` components; `0` pages/layouts):**
  - Core pages, metadata, JSON-LD, Practice/Location views, Header shell, Footer, Hero, IntroSection, PracticeOverview, OfficePreview remain pure Server Components.
  - Client boundary strictly limited to interactive leaves: `DesktopNav`, `MobileMenu`, `LanguageSwitcher`, `QuickContact`, `QuickContactModal` (lazy-loaded), `ContactForm` (only on `/contact/`), `FaqSection` (only on `/`, `/mr/`), `EntryDisclaimerGate`, and `NotFoundView`.
- **Bundle Breakdown:**
  - `framer-motion` (`14.14.0`, `226.5 KB` chunk removed from client build): **Removed from `MobileMenu.tsx`**; replaced by GPU-composited CSS keyframes (`drawerBackdropIn`, `drawerPanelSlideIn`) with full `prefers-reduced-motion` compliance.
  - `react-hook-form` + `zod` + `@hookform/resolvers` (`~46 KB` route diff on `/contact/`): Scoped solely to `/contact/` and `/mr/contact/`.
  - `QuickContactModal` + icons: Deferred dynamically via `next/dynamic(..., { ssr: false })` inside `QuickContact.tsx`, preloading on hover/focus.
  - Shared Next.js + React 19 runtime (`chunks/3lbm-r_1xmrrq.js` `228 KB`, `0r5gk9agduxqm.js` `169 KB`, `3kztwx804gt0j.js` `155 KB`, `0cz1d0mv5g_q7.js` `112 KB`, `0c6ob_wa6bxx_.js` `107 KB`): Framework base runtime (`196.8 KB` compressed wire transfer on `/` mobile). Total JS on disk reduced from `1,155,660` B to `1,025,899` B (`-129,761` B).
- **CSS Bundle:** Single compressed stylesheet `67,411` B uncompressed → `10,103` B gzipped over HTTP.

---

## 8. Image Analysis

- `public/logo/sa-monogram.svg` (`795` B): Explicit `42x42` (`Header`, `priority`) and `44x44` (`Footer`, `loading="lazy"`).
- `public/images/advocate/advocate-placeholder.png` (`18,394` B, natural `512x640`): Rendered via `<Image width={512} height={640} priority sizes="(max-width: 1024px) 100vw, 440px" />` on `/advocate/` (eager decode, accurate `4:5` natural dims).
- `public/images/office/office-placeholder.png` (`24,078` B, natural `614x409`): Updated `/office/` `<Image width={614} height={409} priority sizes="(max-width: 1024px) 100vw, 480px" />` — fixed `loading="lazy"` LCP regression on `/office/`, dropping throttled mobile LCP from `1,772ms` to `1,020ms`.
- All images carry explicit width/height and verified `alt` attributes (`0` decoded/size/broken image errors).

---

## 9. Font Analysis

- **Cormorant Garamond:** Pruned unused `700` weight and unused `italic` style down to `weight: ['400', '500', '600'], style: ['normal'], display: 'swap'`.
- **Inter:** Pruned unused `600` weight down to `weight: ['400', '500'], display: 'swap'`.
- **Noto Serif Devanagari & Noto Sans Devanagari:** Pruned `Noto_Sans_Devanagari` to `['400', '500']` and scoped Devanagari CSS font variables in `app/[locale]/layout.tsx` to `locale === 'mr'`, adding CSS fallback tokens (`var(--font-devanagari-sans, system-ui)`, `var(--font-devanagari-serif, Georgia)`).
- **Result:** `.next/static/media` `.woff2` count reduced from `23` (`809,084` B) to `18` (`677,320` B); wired font transfer dropped `374,524 B -> 334,920 B` on EN routes (`5 -> 4` font files) and `429,520 B -> 389,916 B` on MR routes.

---

## 10. Runtime Performance & Proxy / API Audit

- Zero polling timers, zero continuous JS animations, zero scroll listeners, zero heavy computations on interaction.
- `proxy.ts` excludes `/api`, `/_next/static`, `/_next/image`, `/favicon`, `/images`, `/logo`, `/robots.txt`, and `/sitemap.xml` via `config.matcher` so proxy runs only on HTML/route navigation.
- `/api/contact/route.ts` uses bounded `16 KB` body checks, IP rate limiting, Zod validation, and explicit `Cache-Control: no-store, max-age=0`.

---

## 11. Caching & Compression

- Static Next chunks: `public, max-age=31536000, immutable` (Next default)
- Public assets (`/images/:path*`, `/logo/:path*`, `/favicon/:path*`): Configured `Cache-Control: public, max-age=604800, stale-while-revalidate=86400` (up from `max-age=0`)
- `/api/:path*`: Configured `Cache-Control: no-store, max-age=0`
- Production `next start` serves `gzip` compression on HTML (`/`), XML (`/sitemap.xml`), and TEXT (`/robots.txt`). Tiny `795`-byte SVGs skip gzip cleanly below minimum compression threshold.

---

## 12. Third-Party Dependencies

- **Required Runtime:** `next`, `react`, `react-dom`, `lucide-react` (tree-shaken), `zod`, `react-hook-form`, `@hookform/resolvers` (`/contact/` only), `resend`, `@react-email/render` (server-side API only).
- **Optional (Disabled by Default):** GA4 `<Script strategy="afterInteractive">` only renders when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is explicitly configured (`0` third-party requests by default).
- **Unused in Client Bundles After US-05:** `framer-motion` (`14.14.0`, no longer imported anywhere in `app/`, `components/`, or `lib/`, so `0` bytes are shipped to visitors).

---

## 13. Accessibility & SEO Regression Validation

- **Playwright Full Suite:** `22` passed, `14` scoped skips, `0` failed (Entry Disclaimer, Mobile Header `320–414px` focus/inert/drawer, Quick Contact keyboard Escape/focus restore, Contact Form, 38-route SEO, `/en/` 308 redirects, 404s).
- **US-04 Technical SEO Audit:** Re-run post-optimization (`scripts/audit-us04-technical-seo.mjs`) — `92` URLs audited, `38` sitemap URLs, `0` canonical/hreflang/sitemap/robots/breadcrumb/JSON-LD/host-leakage errors, `/areas-served/pune/` verified `200` + `noindex`.

---

## 14. Before / After Comparison Summary

| Metric | Before (Baseline) | After (US-05) | Change | Target | Status |
| :--- | ---: | ---: | ---: | :--- | :--- |
| Desktop LCP (Range across 12 routes) | `116–268ms` | `120–208ms` | Upper bound `-60ms` (`-22.4%`) | `<= 2,500ms` | **PASS** |
| Throttled Mobile LCP (`/` Homepage) | `1,108ms` | `1,032ms` | `-76ms` (`-6.9%`) | `<= 2,500ms` | **PASS** |
| Throttled Mobile LCP (`/mr/` Homepage) | `1,536ms` | `1,160ms` | `-376ms` (`-24.5%`) | `<= 2,500ms` | **PASS** |
| Throttled Mobile LCP (`/office/`) | `1,772ms` | `1,020ms` | **`-752ms` (`-42.4%`)** | `<= 2,500ms` | **PASS** |
| Throttled Mobile INP (Max observed) | `152ms` | `112ms` (`/`: `80ms`, subpages `16–64ms`) | `-40ms` max (`-26.3%`) | `<= 200ms` | **PASS** |
| CLS (Max Desktop / Mobile) | `0` / `0.0017` | `0` / `0.0017` | Stable | `<= 0.1` | **PASS** |
| Total Build Static JS (`disk`) | `1,155,660 B` | `1,025,899 B` | **`-129,761 B` (`-11.2%`)** | Minimized | **PASS** |
| Mobile Initial JS Transfer (`/`) | `245,257 B` | `196,777 B` | **`-48,480 B` (`-19.8%`)** | Framework floor | **PASS** |
| Mobile TBT (`/`) | `404ms` | `105ms` | **`-299ms` (`-74.0%`)** | Low blocking | **PASS** |
| Mobile TBT (`/contact/`) | `937ms` | `409ms` | **`-528ms` (`-56.4%`)** | Low blocking | **PASS** |
| Total Build Static CSS (`disk` / wire) | `77,305 B` / `10,328 B` | `67,411 B` / `10,103 B` | `-9,894 B` disk (`-12.8%`) | Minimized | **PASS** |
| Total Build Font Assets / `.woff2` Count | `809,084 B` (`23` files) | `677,320 B` (`18` files) | **`-131,764 B` (`-16.3%`)** | Pruned | **PASS** |
| Font Transfer on EN Routes | `374,524 B` (`5` files) | `334,920 B` (`4` files) | `-39,604 B` (`-10.6%`) | Pruned | **PASS** |
| Third-Party Runtime Requests | `0` | `0` | `0` | `0` | **PASS** |
| Public Asset Cache (`sa-monogram.svg`) | `public, max-age=0` | `public, max-age=604800, stale-while-revalidate=86400` | Cache enabled | Cached | **PASS** |

---

## 15. Remaining Issues & Deferred Optimizations

- **Remaining / Noted:** Compressed framework baseline JS on standard React 19 + Next.js 16 App Router pages is `196.8 KB` on `/` mobile (down from `245.3 KB`, `-19.8%`). All application-level unnecessary JS (`framer-motion` + `QuickContactModal`) has been removed/deferred cleanly without distorting framework architecture or sacrificing accessibility/SEO.
- **Deferred (Optional Future Consideration):** Uninstalling the now-unreferenced `framer-motion` entry from `package.json` if zero future motion choreography is desired, and replacing placeholder `.png` graphics in `public/images/` with final photography (ideally compressed WebP/AVIF `< 40 KB`) prior to production launch.

---

## 16. Final Verdict

**PASS** — Measured baseline captured, targeted runtime/bundle/font/LCP/caching improvements verified with before/after measurements, full regression suite (`typecheck`, `lint`, `60` Vitest tests including `tests/unit/performance-budget.test.ts`, `73`-path `next build`, `22` Playwright E2E tests, `npm audit`, US-04 technical SEO audit, and US-05 performance audit) passed cleanly with zero critical errors or warnings.
