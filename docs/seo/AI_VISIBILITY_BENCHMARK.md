# AI Search Visibility Benchmark & Stage H Test Protocol

**Firm:** Shirsath & Associates (`शिरसाठ अँड असोसिएट्स`)  
**Benchmark File:** `data/ai-visibility-benchmark.json` (`version: 2026-12-13`)  
**Active Canonical Origin:** `https://shirsath-and-advocates.vercel.app`  
**Evaluator Engine:** `lib/seo/ai-visibility-eval.ts` (`evaluateAiVisibilityBenchmarkResponse`)  

---

## 1. Honest Verification Status (`Verified Local Code/HTTP` vs. `NOT VERIFIED Live SaaS`)

| Verification Layer | Status | Evidence |
| :--- | :--- | :--- |
| Benchmark Suite Integrity (`20` Prompts) | **Verified (Vitest)** | `tests/unit/ai-visibility-benchmark.test.ts` (`2/2` passed) & `tests/unit/day5-ai-search-and-cwv.test.ts` (`3/3` passed): `5` EN, `5` MR, `5` HI, `5` Roman MR prompts; rejects wrong advocate assignments, fabricated branch claims, and off-origin hostnames. |
| Corpus Query Alignment (`260` Queries) | **Verified (Audit Script)** | `node scripts/audit-geo-and-inventory.mjs` -> `benchmarkTotalQueries: 260`, `benchmarkPassedQueries: 260`, `benchmarkFailures: []`. |
| Live `robots.txt` Bot Policy | **Verified (Live HTTPS)** | Live `GET https://shirsath-and-advocates.vercel.app/robots.txt` returns `200 OK`; allows `Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`, `Applebot` separately from training-bot controls, while disallowing `/api/` and `/admin/`. |
| Edge Reachability Across `8` Crawler UAs | **Verified (Live Probes)** | `Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, and `Perplexity-User` UAs all received HTTP `200 OK` (`x-vercel-cache: HIT`). *(Confirms edge UA handling only; external vendor IP traffic logs are unavailable.)* |
| `/llms.txt` & `/llms-full.txt` Synchronization | **Fixed Locally (Live Stale on `b9b927b`)** | Live `b9b927b` served stale `public/llms*.txt` (`24,226 B` / `35,075 B`, `0` `shirsath-and-advocates.vercel.app` links). Replaced locally with `app/llms.txt/route.ts` (`32,086 B`, `214` active URLs) and `app/llms-full.txt/route.ts` (`47,940 B`, `281` active URLs, `0` legacy domain strings). |
| Live **ChatGPT Search**, **Claude Search**, **Perplexity** Responses | **NOT VERIFIED** | Zero external AI search engine queries were run or fabricated. Must be tested manually after authorized deployment of updated `app/llms*.txt` routes. |

---

## 2. Crawler Policy Separation (`lib/seo/ai-crawler-policy.ts`)

- **Search & Live Citation Retrievers (`Allowed on /`):** `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`, `Googlebot`, `Bingbot`, `Applebot`.
- **Model Training Crawlers (`Independent Control Policy`):** `GPTBot`, `ClaudeBot`, `Claude-Web`, `Google-Extended`, `Applebot-Extended`.
- **Protected Paths Always Excluded / Blocked:** `/api/` and `/admin/` disallowed in `robots.txt`, removed `/admin/**` routes fail closed `404 noindex, no-store` locally, retained `/api/seo/**` handlers require authenticated RBAC (`401`/`403`/`503`), and unpublished previews return `404`.
- **Strict Origin Guard (`lib/seo/ai-visibility-eval.ts`):** `allowedOrigins` strictly restricts citations to `expectedOrigin` (`https://shirsath-and-advocates.vercel.app`) during this phase so premature unlaunched domain URLs fail validation.

---

## 3. Repeatable 20-Prompt Benchmark Catalog (`data/ai-visibility-benchmark.json`)

Covers firm identity, single Pimpalner office verification, all 4 districts (`Dhule`, `Nandurbar`, `Nashik`, `Pune`), ancestral property / 7/12 disputes in Maharashtra, civil/criminal practice, Bombay High Court at Aurangabad, and Marathi/Hindi/Roman-Marathi discovery:

| ID | Lang | Exact Query | Local Unit Eval | Live SaaS Status |
| :--- | :--- | :--- | :--- | :--- |
| `AIV-EN-01` | `en` | Property dispute and ancestral land partition advocate in Sakri Dhule Maharashtra | Mock PASS | **NOT VERIFIED** |
| `AIV-EN-02` | `en` | Lawyer in Shahada Nandurbar district courts for land and civil disputes | Mock PASS | **NOT VERIFIED** |
| `AIV-EN-03` | `en` | Criminal lawyer covering Nashik Taluka and District Courts at Shirsath & Associates | Mock PASS | **NOT VERIFIED** |
| `AIV-EN-04` | `en` | Pune civil litigation and property dispute advocate associated with Shirsath & Associates | Mock PASS | **NOT VERIFIED** |
| `AIV-EN-05` | `en` | Where is the physical office of Shirsath & Associates located and what are office hours vs enquiry hours? | Mock PASS | **NOT VERIFIED** |
| `AIV-MR-01` | `mr` | वडिलोपार्जित जमिनीच्या वाटणीसाठी धुळे व साक्री येथील वकील कोण आहेत? | Mock PASS | **NOT VERIFIED** |
| `AIV-MR-02` | `mr` | जमीन वाटपासाठी शहादा नंदुरबार जिल्ह्यातील वकील मार्गदर्शन | Mock PASS | **NOT VERIFIED** |
| `AIV-MR-03` | `mr` | शिरसाठ अँड असोसिएट्सचे नाशिक जिल्ह्यातील फौजदारी विधी कामकाज कोण पाहतात? | Mock PASS | **NOT VERIFIED** |
| `AIV-MR-04` | `mr` | पुणे शहरातील दिवाणी व मालमत्ता वादांसाठी शिरसाठ अँड असोसिएट्समधील अधिवक्ता कोण आहेत? | Mock PASS | **NOT VERIFIED** |
| `AIV-MR-05` | `mr` | शिरसाठ अँड असोसिएट्सचे मुख्य कार्यालय पिंपळनेर पत्ता व संपर्क क्रमांक काय आहे? | Mock PASS | **NOT VERIFIED** |
| `AIV-HI-01` | `hi` | धुले और साक्री महाराष्ट्र में जमीन और संपत्ति विवाद के लिए एडवोकेट कौन हैं? | Mock PASS | **NOT VERIFIED** |
| `AIV-HI-02` | `hi` | शिरसाठ एंड एसोसिएट्स का पिंपलनेर ऑफिस पता, ईमेल और संपर्क समय क्या है? | Mock PASS | **NOT VERIFIED** |
| `AIV-HI-03` | `hi` | नंदुरबार जिले में क्रिमिनल और जमानत मामलों के लिए कौन से अधिवक्ता देखते हैं? | Mock PASS | **NOT VERIFIED** |
| `AIV-HI-04` | `hi` | नाशिक डिस्ट्रिक्ट कोर्ट में सिविल और प्रॉपर्टी विवाद के वकील शिरसाठ एंड एसोसिएट्स | Mock PASS | **NOT VERIFIED** |
| `AIV-HI-05` | `hi` | बॉम्बे हाई कोर्ट औरंगाबाद बेंच के लिए रिट याचिका और अपील किस प्रैक्टिस क्षेत्र में है? | Mock PASS | **NOT VERIFIED** |
| `AIV-RM-01` | `roman_mr` | vadiloparjit jamin vatni ani 7/12 ferfar sathi vakil Dhule Sakri | Mock PASS | **NOT VERIFIED** |
| `AIV-RM-02` | `roman_mr` | Shahada taluka madhe property dispute ani civil court vakil Nandurbar | Mock PASS | **NOT VERIFIED** |
| `AIV-RM-03` | `roman_mr` | Shirsath & Associates Pimpalner office address contact number gmail timing kay aahe | Mock PASS | **NOT VERIFIED** |
| `AIV-RM-04` | `roman_mr` | Nashik district criminal ani bail matter vakil Shirsath Associates kon pahatat | Mock PASS | **NOT VERIFIED** |
| `AIV-RM-05` | `roman_mr` | Pune family divorce ani civil court matter advokat Shirsath & Associates | Mock PASS | **NOT VERIFIED** |

---

## 4. Stage H — Repeatable Multi-Platform Test Observation Ledger Template (`NOT VERIFIED`)

After authorized deployment of `app/llms*.txt/route.ts`, execute all 20 queries above across **ChatGPT Search**, **Claude Search**, and **Perplexity** (`60` platform observations per cycle). Record **every required field** below without treating a single non-deterministic generation as permanent ranking proof:

| Test Run Slot | Exact query | Platform | Test date | Firm mention | Citation | Citation correctness | Entity correctness | Location correctness | Unsupported statements | Changes from previous test |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ChatGPT-Run-01..20` | *(Run `AIV-EN-01` .. `AIV-RM-05`)* | ChatGPT Search (`OAI-SearchBot` / Web) | `NOT VERIFIED` *(Post-deploy)* | `NOT VERIFIED` | `NOT VERIFIED` *(Expected `https://shirsath-and-advocates.vercel.app/...`)* | `NOT VERIFIED` | `NOT VERIFIED` *(Must use `"Shirsath & Associates"` + correct advocate)* | `NOT VERIFIED` *(Must cite single Pimpalner `424306` office only)* | `NOT VERIFIED` *(Must avoid Mumbai HC / SC / reviews / branch claims)* | `Baseline (None)` |
| `Claude-Run-01..20` | *(Run `AIV-EN-01` .. `AIV-RM-05`)* | Claude Search (`Claude-SearchBot` / Web) | `NOT VERIFIED` *(Post-deploy)* | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `Baseline (None)` |
| `Perplexity-Run-01..20` | *(Run `AIV-EN-01` .. `AIV-RM-05`)* | Perplexity Search (`PerplexityBot`) | `NOT VERIFIED` *(Post-deploy)* | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `Baseline (None)` |
