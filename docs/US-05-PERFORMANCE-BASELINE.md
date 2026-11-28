# US-05 Performance Baseline — Shirsath & Advocates

**Baseline Commit:** `9186a13`  
**Captured At:** `2026-11-28T06:00:08.720Z`  
**Audit Tool:** `scripts/audit-us05-performance.mjs` against production `next start` (`127.0.0.1:3105`)

## 1. Build & Asset Inventory (Before Optimization)

- **Total Static JS Chunks:** `1,155,660` bytes (`1,128.6 KB` uncompressed across `.next/static/chunks/`)
  - Largest chunks: `228,093` B, `226,523` B, `169,320` B, `155,378` B (`framer-motion`), `112,594` B, `107,373` B
- **Total Static CSS:** `77,305` bytes uncompressed (`10,328` bytes gzipped on wire)
- **Total Static Fonts:** `809,084` bytes across `23` `.woff2` files (`Cormorant_Garamond` normal+italic `400/500/600/700`, `Inter` `400/500/600`, `Noto_Serif_Devanagari` `400/500/600`, `Noto_Sans_Devanagari` `400/500/600`)
- **Compression & Cache Headers:**
  - `/` (`HTML`): `content-encoding: gzip`, `cache-control: s-maxage=31536000`
  - `/sitemap.xml` (`XML`): `content-encoding: gzip`, `cache-control: public, max-age=0, must-revalidate`
  - `/robots.txt` (`TEXT`): `content-encoding: gzip`, `cache-control: public, max-age=0, must-revalidate`
  - `/logo/sa-monogram.svg` (`SVG`): `content-encoding: none`, `cache-control: public, max-age=0`

## 2. Desktop Baseline (`1280x800`, Unthrottled)

| Route | Category | TTFB | FCP | LCP | INP | CLS | JS Transfer | Font Transfer | Total Transfer | Long Tasks (Max) | LCP Element |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| `/` | Homepage | 9ms | 268ms | 268ms | 40ms | 0 | 291,722 B | 374,524 B | 812,674 B | 0 (0ms) | `p` factualDescription |
| `/mr/` | Homepage | 7ms | 196ms | 196ms | 32ms | 0 | 291,722 B | 429,520 B | 877,404 B | 1 (72ms) | `h1` title |
| `/about/` | About | 4ms | 120ms | 120ms | 40ms | 0 | 291,722 B | 374,524 B | 742,556 B | 0 (0ms) | `h1` title |
| `/advocate/` | Advocate | 3ms | 120ms | 120ms | 24ms | 0 | 291,722 B | 374,524 B | 750,348 B | 0 (0ms) | `img` advocate portrait |
| `/practice/` | Practice | 4ms | 132ms | 132ms | 24ms | 0 | 291,722 B | 374,524 B | 757,101 B | 0 (0ms) | `p` practice lead |
| `/practice/criminal-law/` | Practice Detail | 5ms | 116ms | 116ms | 24ms | 0 | 291,722 B | 374,524 B | 771,371 B | 0 (0ms) | `p` shortSummary |
| `/criminal-lawyers-in-dhule/` | Practice Location | 3ms | 120ms | 120ms | 32ms | 0 | 291,722 B | 374,524 B | 763,097 B | 0 (0ms) | `p` subtitle |
| `/mr/criminal-lawyers-in-dhule/` | Practice Location | 4ms | 184ms | 184ms | 32ms | 0 | 291,722 B | 429,520 B | 826,442 B | 1 (59ms) | `h1` subtitle/title |
| `/areas-served/dhule/` | District | 4ms | 144ms | 144ms | 24ms | 0 | 291,722 B | 374,524 B | 754,703 B | 0 (0ms) | `h1` headline |
| `/office/` | Office | 6ms | 120ms | 132ms | 16ms | 0 | 291,722 B | 374,524 B | 748,836 B | 0 (0ms) | `img` office placeholder (`loading="lazy"`) |
| `/contact/` | Contact | 3ms | 168ms | 168ms | 16ms | 0 | 291,722 B | 374,524 B | 744,699 B | 1 (65ms) | `h1` contact title |
| `/declaration/` | Declaration | 5ms | 124ms | 124ms | 24ms | 0 | 291,722 B | 374,524 B | 746,100 B | 0 (0ms) | `h1` declaration title |

## 3. Throttled Mobile Baseline (`390x844`, ~1.6 Mbps / 100ms RTT + 4x CPU)

| Route | Category | TTFB | FCP | LCP | INP | CLS | JS Transfer | Font Transfer | Total Transfer | Long Tasks (TBT) |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| `/` | Homepage | 100ms | 1,108ms | 1,108ms | 64ms | 0 | 245,257 B | 374,524 B | 692,077 B | 3 (404ms) |
| `/mr/` | Homepage | 100ms | 1,536ms | 1,536ms | 48ms | 0.0003 | 245,257 B | 429,520 B | 764,163 B | 3 (227ms) |
| `/about/` | About | 100ms | 960ms | 960ms | 104ms | 0 | 245,257 B | 374,524 B | 663,534 B | 3 (207ms) |
| `/advocate/` | Advocate | 100ms | 984ms | 1,000ms | 112ms | 0 | 245,257 B | 374,524 B | 670,889 B | 4 (458ms) |
| `/practice/` | Practice | 100ms | 944ms | 944ms | 88ms | 0 | 245,257 B | 374,524 B | 676,839 B | 4 (399ms) |
| `/practice/criminal-law/` | Practice Detail | 100ms | 964ms | 964ms | 64ms | 0.0017 | 245,257 B | 374,524 B | 670,890 B | 2 (271ms) |
| `/criminal-lawyers-in-dhule/` | Practice Location | 100ms | 956ms | 956ms | 56ms | 0 | 245,257 B | 374,524 B | 676,603 B | 3 (216ms) |
| `/mr/criminal-lawyers-in-dhule/` | Practice Location | 100ms | 1,372ms | 1,372ms | 152ms | 0.0002 | 245,257 B | 429,520 B | 738,014 B | 4 (420ms) |
| `/areas-served/dhule/` | District | 100ms | 1,068ms | 1,068ms | 96ms | 0 | 245,257 B | 374,524 B | 669,801 B | 4 (214ms) |
| `/office/` | Office | 100ms | 1,296ms | 1,772ms | 112ms | 0 | 245,257 B | 374,524 B | 669,284 B | 4 (398ms) |
| `/contact/` | Contact | 100ms | 1,140ms | 1,140ms | 112ms | 0 | 291,722 B | 374,524 B | 711,565 B | 6 (937ms) |
| `/declaration/` | Declaration | 100ms | 928ms | 928ms | 104ms | 0 | 245,257 B | 374,524 B | 663,181 B | 4 (367ms) |

## 4. Key Identified Optimization Opportunities

1. **Remove `framer-motion` (`155 KB` chunk) from shared layout chrome:** `MobileMenu.tsx` imports `framer-motion` solely for a 200ms fade/slide drawer, pushing initial route JS transfer (`245–292 KB`) well above the `150 KB` compressed target and adding mobile CPU blocking time.
2. **Defer `QuickContactModal` bundle:** `QuickContact.tsx` eagerly bundles `QuickContactModal` and its icons into initial JS on all routes despite remaining closed until clicked.
3. **Prune unused font variants & scope Devanagari font classes:** `Cormorant_Garamond` loads unused `italic` and `700` weights (`23` font files / `809 KB` total), and Devanagari font variables attach to English `<html lang="en-IN">` routes unnecessarily.
4. **Fix missing `priority` & `sizes` on `/office/` hero image:** `/office/` image renders above the fold as LCP (`1,772ms` mobile throttled) with `loading="lazy"` instead of `priority` + realistic container dimensions (`614x409`) and `sizes`.
5. **Add static asset & API caching headers:** Static public files (`/logo/sa-monogram.svg` returned `max-age=0`) and `/api/*` (`Cache-Control: no-store` missing explicit header) benefit from explicit platform `Cache-Control` rules in `next.config.ts`.
