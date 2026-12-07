# Phase 10 — Performance & Core Web Vitals Audit

**Department Status:** `PASS_WITH_WARNINGS` (Strong local lab latency & optimized JS chunks after `NotFoundView` remediation; **real-user field CrUX telemetry unavailable until production launch + GSC/CrUX collection**)

> [!NOTE]
> All timings below are repeatable **local Playwright Chromium lab measurements** collected against `npx next start -p 3125` (`phase10_live_audit_data.json`). **Real-user CrUX field metrics are `NOT_CONFIGURED` / unavailable pre-deployment and are never fabricated.**

## 1. Bundle & Asset Footprint (Post-Remediation Static Build Audit)
- **Client JS Disk Total (`100` chunks):** Reduced from `1,868.9 KB` pre-remediation to **`1,720.1 KB`** post-remediation (`-148.8 KB`) by removing `@/content` from client `NotFoundView.tsx`.
- **Largest Shared Layout Chunk (`app/[locale]/layout-*.js`):** `244.6 KB` raw on disk (~`70–85 KB` gzipped/transferred across typical route loads).
- **CSS Disk Total:** `81.9 KB` (`3` stylesheets -> ~`12.5 KB`–`20.3 KB` per route).
- **Source Maps Exposed:** **`0`** (`productionBrowserSourceMaps` off).
- **Fonts & Images:** Self-hosted `next/font/google` (`~84.2 KB` EN / `~237.2 KB` MR with Devanagari weights), `WebP` hero emblem & logo (`~68.3 KB` total homepage imagery).

## 2. Measured Local Lab Web Vitals & Network Transfer Table (`phase10_live_audit_data.json`)
| Viewport | Route | TTFB | FCP | LCP | CLS | DCL | Load | JS (KB) | CSS (KB) | Fonts (KB) | Total Transfer |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| desktop | `/` | 8 ms | 180 ms | 180 ms | 0.0001 | 39 ms | 250 ms | 266.1 KB | 13.4 KB | 84.8 KB | 527.4 KB |
| desktop | `/mr` | 11 ms | 228 ms | 228 ms | 0.0382 | 33 ms | 232 ms | 258.1 KB | 12.6 KB | 237.8 KB | 674.9 KB |
| desktop | `/about` | 17 ms | 212 ms | 212 ms | 0.0001 | 202 ms | 278 ms | 258.1 KB | 12.6 KB | 84.2 KB | 429.9 KB |
| desktop | `/advocates/chandan-d-shirsath` | 12 ms | 104 ms | 104 ms | 0.0001 | 36 ms | 155 ms | 258.4 KB | 20.4 KB | 84.2 KB | 512.3 KB |
| desktop | `/practice/property-law` | 5 ms | 116 ms | 116 ms | 0.0001 | 107 ms | 141 ms | 258.4 KB | 12.6 KB | 84.2 KB | 521.6 KB |
| desktop | `/practice/criminal-law/dhule` | 13 ms | 128 ms | 128 ms | 0.0003 | 110 ms | 145 ms | 258.4 KB | 12.6 KB | 84.2 KB | 624.1 KB |
| desktop | `/mr/practice/criminal-law/dhule` | 5 ms | 180 ms | 180 ms | 0 | 172 ms | 208 ms | 258.1 KB | 12.6 KB | 237.2 KB | 825 KB |
| desktop | `/areas-served/dhule/sakri` | 10 ms | 120 ms | 120 ms | 0.0001 | 108 ms | 148 ms | 258.4 KB | 12.6 KB | 84.2 KB | 575.4 KB |
| desktop | `/legal-resources/property-mutation-and-land-records` | 10 ms | 116 ms | 116 ms | 0.0001 | 107 ms | 145 ms | 259.8 KB | 12.6 KB | 84.2 KB | 579.3 KB |
| desktop | `/mr/legal-resources/property-mutation-and-land-records` | 5 ms | 228 ms | 228 ms | 0 | 23 ms | 67 ms | 258.1 KB | 12.6 KB | 237.2 KB | 761 KB |
| desktop | `/office` | 5 ms | 108 ms | 108 ms | 0.0001 | 27 ms | 147 ms | 259.5 KB | 18.8 KB | 84.2 KB | 493.6 KB |
| desktop | `/contact` | 4 ms | 120 ms | 120 ms | 0.0002 | 104 ms | 155 ms | 259.5 KB | 12.6 KB | 84.2 KB | 483.4 KB |
| desktop | `/mr/contact` | 4 ms | 128 ms | 128 ms | 0 | 24 ms | 163 ms | 259.5 KB | 12.6 KB | 208.5 KB | 613.7 KB |
| desktop | `/declaration` | 4 ms | 88 ms | 88 ms | 0.0204 | 78 ms | 112 ms | 258.4 KB | 12.6 KB | 84.2 KB | 458.4 KB |
| desktop | `/admin/login` | 73 ms | 120 ms | 120 ms | 0 | 83 ms | 157 ms | 206.7 KB | 10.5 KB | 0 KB | 217.2 KB |
| mobile | `/` | 9 ms | 152 ms | 152 ms | 0 | 63 ms | 205 ms | 219.7 KB | 13.4 KB | 84.8 KB | 436 KB |
| mobile | `/mr` | 8 ms | 184 ms | 200 ms | 0 | 216 ms | 218 ms | 215.6 KB | 12.6 KB | 237.8 KB | 590.4 KB |
| mobile | `/about` | 5 ms | 96 ms | 96 ms | 0 | 33 ms | 121 ms | 214.6 KB | 12.6 KB | 84.2 KB | 339.1 KB |
| mobile | `/advocates/chandan-d-shirsath` | 5 ms | 112 ms | 112 ms | 0 | 38 ms | 126 ms | 214.6 KB | 20.4 KB | 84.2 KB | 353.8 KB |
| mobile | `/practice/property-law` | 5 ms | 104 ms | 104 ms | 0 | 29 ms | 122 ms | 214.6 KB | 12.6 KB | 84.2 KB | 346.9 KB |
| mobile | `/practice/criminal-law/dhule` | 5 ms | 96 ms | 96 ms | 0 | 89 ms | 123 ms | 214.6 KB | 12.6 KB | 84.2 KB | 354.9 KB |
| mobile | `/mr/practice/criminal-law/dhule` | 6 ms | 168 ms | 168 ms | 0 | 160 ms | 197 ms | 214.3 KB | 12.6 KB | 237.2 KB | 513.9 KB |
| mobile | `/areas-served/dhule/sakri` | 10 ms | 116 ms | 116 ms | 0 | 40 ms | 137 ms | 214.6 KB | 12.6 KB | 84.2 KB | 354.1 KB |
| mobile | `/legal-resources/property-mutation-and-land-records` | 13 ms | 124 ms | 124 ms | 0 | 45 ms | 145 ms | 214.6 KB | 12.6 KB | 84.2 KB | 353 KB |
| mobile | `/mr/legal-resources/property-mutation-and-land-records` | 6 ms | 176 ms | 176 ms | 0 | 202 ms | 203 ms | 214.3 KB | 12.6 KB | 237.2 KB | 512.1 KB |
| mobile | `/office` | 6 ms | 104 ms | 104 ms | 0 | 94 ms | 129 ms | 216.2 KB | 18.8 KB | 84.2 KB | 402.6 KB |
| mobile | `/contact` | 7 ms | 84 ms | 84 ms | 0 | 80 ms | 145 ms | 260.4 KB | 12.6 KB | 84.2 KB | 440.1 KB |
| mobile | `/mr/contact` | 4 ms | 124 ms | 124 ms | 0 | 26 ms | 173 ms | 258.1 KB | 12.6 KB | 208.5 KB | 572.7 KB |
| mobile | `/declaration` | 4 ms | 76 ms | 76 ms | 0 | 71 ms | 105 ms | 256.8 KB | 12.6 KB | 84.2 KB | 393.7 KB |
| mobile | `/admin/login` | 10 ms | 56 ms | 56 ms | 0 | 49 ms | 93 ms | 206.7 KB | 10.5 KB | 0 KB | 217.2 KB |

## 3. Observations & Next-Phase Opportunities
- **Measured CLS Range:** All `15` mobile measurements recorded **`CLS: 0`**, and all `15` desktop measurements remained comfortably below `0.1` (`0` to `0.0382`, with `home-en` at `0.0001`, `home-mr` at `0.0382`, `declaration` at `0.0204`), with **`TTFB: 4–73 ms`** locally against production `next start`.
- **Route Transfer Reduction Post-Remediation:** Fixing `NotFoundView.tsx` cut mobile per-route JS transfer from `242.3 KB` (`about-en` baseline) to **`214.6 KB`** (`-27.7 KB`) alongside the `-148.8 KB` total disk reduction across chunks.
- Admin login (`/admin/login`) avoids loading public Devanagari fonts cleanly (`217.1 KB` total transfer).
- **Post-Launch Requirement (`P1`):** Measure throttled mid-tier mobile Lighthouse (`Slow 4G / 4x CPU`) against the live HTTPS Vercel Edge domain once deployed and collect real CrUX p75 telemetry.
