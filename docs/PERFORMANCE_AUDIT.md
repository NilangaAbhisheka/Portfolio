# Production Performance & Lighthouse Audit (`docs/PERFORMANCE_AUDIT.md`)

> **Historical Measurements Notice:** All Lighthouse scores below were captured on **December 11–12, 2026** **prior to** `P4-01` (Command Palette), `P4-03` (GitHub Summary), and `P4-04` (Light/Dark Theme Toggle). They do not represent measurements of the current deployed release; a fresh Lighthouse audit is a recommended follow-up task.

**Audit Date:** December 12, 2026
**Latest Audited Target (`P3-01`):** `fcf49e3` + uncommitted `P3-01` image optimization & `analyze` script (`npm run build`, Next.js `16.2.9` Turbopack, `npx next start -p 3000`)
**Prior Baseline Targets:** `88f9f58` + `P2-03` (`fcf49e3`), `154976d` + `P1-02` (`P1-05`) (historical baselines retained below)
**Lighthouse Version:** `12.8.2`
**Browser:** Chrome `136.0.0.0` (headless)
**Target URL:** `http://localhost:3000`

---

## 1. Methodology & Configuration

- **Mobile (5 independent runs):** Default Lighthouse mobile configuration — `formFactor: mobile`, `412×823` screen emulation (`deviceScaleFactor: 1.75`), simulated Moto G Power (2022) CPU slowdown `4x`, `150 ms` RTT, `1,638.4 kbps` throughput.
- **Desktop (3 independent runs):** Lighthouse `--preset=desktop` — `formFactor: desktop`, `1350×940` screen emulation (`deviceScaleFactor: 1`), `40 ms` RTT, `10,240 kbps` throughput, `1x` CPU.
- **Medians:** Calculated as the true median across all runs (no cherry-picking).

---

## 2. Mobile Lighthouse Results (5 Runs)

| Run | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS | Speed Index | TTFB |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Run 1 | 44 | 95 | 100 | 92 | 3.4 s | 4.1 s | 2,740 ms | 0 | 7.9 s | 1,050 ms |
| Run 2 | 61 | 95 | 100 | 100 | 1.1 s | 3.4 s | 2,800 ms | 0 | 3.0 s | 20 ms |
| Run 3 | 61 | 95 | 100 | 92 | 1.8 s | 2.5 s | 4,070 ms | 0 | 6.5 s | 20 ms |
| Run 4 | 65 | 95 | 100 | 100 | 1.2 s | 3.4 s | 1,410 ms | 0 | 3.0 s | 20 ms |
| Run 5 | 69 | 95 | 100 | 100 | 1.1 s | 3.4 s | 1,040 ms | 0 | 2.8 s | 40 ms |
| **Median** | **61** | **95** | **100** | **100** | **1.2 s** | **3.4 s** | **2,740 ms** | **0** | **3.0 s** | **20 ms** |

- **INP:** Not available in standard Lighthouse lab runs; **TBT** (`2,740 ms` median) is reported as the lab responsiveness proxy. Field INP requires CrUX / RUM data after deployment.
- **Mobile LCP Element:** `<p class="text-lg text-[#a1a1aa] leading-relaxed max-w-md">` in `src/sections/HeroSection.tsx` (text-based LCP).
- **Mobile CLS:** `0` across all 5 runs.
- **SEO `92` on Runs 1 & 3:** `robots-txt` audit intermittently failed on `localhost:3000` under load; Runs 2, 4, 5 scored `100`.
- **Accessibility `95` across all runs:** `color-contrast` failed on the `View Projects` CTA in `src/sections/HeroSection.tsx` (`#ffffff` on `#3b82f6` = `3.67:1`, below `4.5:1`).

---

## 3. Desktop Lighthouse Results (3 Runs)

| Run | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS | Speed Index | TTFB |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Run 1 | 98 | 95 | 100 | 92 | 0.3 s | 0.8 s | 100 ms | 0.005 | 1.1 s | 10 ms |
| Run 2 | 88 | 95 | 100 | 100 | 0.9 s | 1.0 s | 180 ms | 0.005 | 2.2 s | 80 ms |
| Run 3 | 83 | 95 | 100 | 100 | 1.2 s | 1.4 s | 170 ms | 0.005 | 2.5 s | 100 ms |
| **Median** | **88** | **95** | **100** | **100** | **0.9 s** | **1.0 s** | **170 ms** | **0.005** | **2.2 s** | **80 ms** |

- **Desktop LCP Element:** `<h1 class="text-3xl ...">Nilanga Abhisheka\nMuthukumarana</h1>` in `src/sections/HeroSection.tsx`.

---

## 4. Image Performance Investigation

- **Availability:** All 10 cover PNGs referenced in `public/data/projects.json` exist in `public/images/projects/`.
- **Raw vs. Optimized (`/_next/image`, `next.config.ts` `formats: ['image/avif', 'image/webp']`):**
  - Raw source PNGs are `1536×1024` or `1672×941` (`1,638.9 KB` – `2,091.9 KB` each).
  - Served via `/_next/image?url=...&w=640&q=75` (`Accept: image/avif,image/webp,image/png`), all 10 return **HTTP `200`**, **`image/avif`**, and **`23.2 KB` – `37.0 KB`** (`~98.5%` byte reduction).
- **Initial Load Impact:** `0` image requests occur on initial load (`LazyProjectsSection` defers `ProjectsSection` until within `320px` of viewport). Project images do **not** bottleneck initial FCP/LCP.
- **No blind `priority` needed:** All project cards sit below the fold behind `LazyProjectsSection`; keeping lazy loading is optimal. (`ProjectModal` uses `priority` only when opened.)

---

## 5. Bottlenecks & Diagnostics (Mobile)

1. **High Main-Thread JS & TBT (`2,740 ms` median; `unused-javascript` + `bootup-time`):**
   - **Evidence:** `bootup-time` shows `30dmhue5h5mfb.js` (`8,174 ms` total, `1,693 ms` scripting) and `3peubv2924kx4.js` (`6,399 ms` total, `5,003 ms` scripting); `unused-javascript` flags `~75 KB` across top 3 chunks (`61%` / `32%` / `53%` unused on initial load).
   - **Root Cause:** `HeroSection.tsx` imports `framer-motion` in the initial bundle (nested `motion.div` variants, `CountUp` `setInterval` ticks, infinite `ONLINE` dot pulse, `ArrowDown` bounce).
   - **Proposed Fix (`P2-03`, low risk):** Replace `framer-motion` animations in `HeroSection.tsx` with CSS keyframes/transitions (matching `Navbar.tsx`).
2. **Render-Blocking Stylesheet (`render-blocking-resources`):**
   - **Evidence:** `_next/static/chunks/00bilwsjhi1zc.css` (`10.8 KB`, `1,453 ms` simulated blocking).
   - **Root Cause:** Single global Tailwind CSS bundle blocks FCP/LCP on slow 4G emulation; minor given `10.8 KB` size.
3. **Hero CTA Color Contrast (`a11y 95`):**
   - **Evidence:** `View Projects` `<a>` in `src/sections/HeroSection.tsx` uses `bg-[#3b82f6]` with `#ffffff` text (`3.67:1` < `4.5:1`).
   - **Proposed Fix (`P1-06`, trivial/low risk):** Change resting background to `bg-[#2563eb]` (matching `ProjectsSection.tsx` active pills, `5.17:1` contrast) and `hover:bg-[#1d4ed8]`.

---

## 6. Historical Comparison

| Audit | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS | Notes |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `lighthouse-mobile.json` (Pre-tuning) | 41 | 91 | 96 | 100 | 1.3 s | 11.2 s | 3,250 ms | 0.013 | Earlier codebase |
| `lighthouse-prod-mobile.json` (June 2026) | 78 | 100 | 96 | 100 | 1.3 s | 3.6 s | 400 ms | 0 | `375px` screen, prior to Timeline/Modal/Navbar updates |
| Dec 11, 2026 Mobile Median (`154976d` + `P1-02`, 5 runs) | 61 | 95 | 100 | 100 | 1.2 s | 3.4 s | 2,740 ms | 0 | `412×823` default LH mobile, pre-`P1-06` |
| Dec 11, 2026 Mobile Median (`88f9f58` baseline, 5 runs) | 66 | 100 | 100 | 100 | 1.2 s | 2.4 s | 1,620 ms | 0 | `412×823` default LH mobile, post-`P1-06` |
| **Dec 11, 2026 Mobile Median (Post-`P2-03`, 5 runs)** | **76** | **100** | **100** | **100** | **1.1 s** | **3.2 s** | **640 ms** | **0** | `412×823` default LH mobile (`SI 2.2 s`) |

### Post-`P2-03` Individual Runs (`88f9f58` + `P2-03`)

- **Mobile (5 runs):** Perf `[77, 69, 76, 78, 71]` (Median **76**), A11y **100**, BP **100**, SEO **100** | FCP `[1.1, 1.2, 1.1, 1.1, 1.2 s]` (**1.1 s**) | LCP `[3.2, 3.3, 3.4, 3.2, 3.2 s]` (**3.2 s**) | TBT `[640, 1130, 640, 610, 970 ms]` (**640 ms**, `-60.5%` vs `1,620 ms`) | CLS **0** | SI `[2.3, 2.2, 2.0, 2.0, 2.2 s]` (**2.2 s**).
- **Desktop (3 runs, initial):** Perf `[68, 91, 98]` (Median **91**), A11y **100**, BP **100**, SEO **100** | FCP `[1.2, 0.9, 0.3 s]` (**0.9 s**) | LCP `[1.3, 1.2, 0.7 s]` (**1.2 s**) | TBT `[590, 100, 110 ms]` (**110 ms**) | CLS **0.005** | SI `[1.9, 2.1, 0.9 s]` (**1.9 s**).
- **Desktop (5 controlled warm runs, post-progressive-enhancement):** Perf `[84, 100, 94, 79, 92]` (Median **92**), A11y **100** | FCP `[0.6, 0.3, 0.7, 0.5, 0.4 s]` (**0.5 s**) | LCP `[1.0, 0.7, 1.2, 1.0, 0.9 s]` (**1.0 s**) | TBT `[320, 30, 110, 420, 210 ms]` (**210 ms**) | CLS **0.005** | TTFB `20–50 ms`. Desktop variance (`79–100`) reflects host CPU TBT scheduling (`30–420 ms`), not cold-start TTFB.
- **Mobile LCP Breakdown (`<p class="text-lg ...">`):** Simulated LCP increased from `2.4 s` (pre-`P2-03` median) to `3.2 s` (post-`P2-03` median), while median `elementRenderDelay` improved (`1,012 ms` → `867 ms`), resource load delay/duration remained N/A (text LCP), and the LCP element remained unchanged. The cause of the simulated LCP increase is inconclusive from the available Lighthouse JSON data.
- **Chunk & Network Proof:** Initial `<script>` tags on `/` dropped from `10` (`798.9 KB` raw / `223.2 KB` transfer) to `8` (`675.6 KB` raw / `170.2 KB` transfer). Both `framer-motion` (`02597tofpuv0b.js`, `121.5 KB`) and `TechGalaxy` (`2j0l0wocx25o1.js`, `29.1 KB`) are absent at `scrollY = 0` and load only on scroll or anchor navigation (`SnapshotSection` `rootMargin: '0px'`, `threshold: 0.01`). Mobile `scriptEvaluation` dropped `3,586 ms -> 1,418 ms`.

*(Note: Differences vs. `lighthouse-prod-mobile.json` reflect both `412×823` vs. `375px` configuration, Lighthouse `12.8.2` scoring, and newly added `TimelineSection` / `Navbar` scroll tracking / `ProjectModal` portal code. Raw `lighthouse-mobile.json` and `lighthouse-prod-mobile.json` files are ignored by `.gitignore` (`lighthouse*.json`) and are not currently present in the tracked repository; the metrics above are retained as historical audit records.)*

---

## 7. Prioritized Recommendations

1. **[P1 / Implemented & Verified in `P1-06`] Fix `View Projects` CTA contrast (`HeroSection.tsx`):** Updated `bg-[#3b82f6] hover:bg-[#2563eb]` to `bg-[#2563eb] hover:bg-[#1d4ed8]` (`5.17:1` resting, `6.70:1` hover). Re-verified via 3 mobile + 3 desktop Lighthouse Accessibility runs: all 6 scored **100** (`color-contrast: 1`).
2. **[P2 / Implemented & Verified in `P2-03`] Remove `framer-motion` from eager sections & tighten `SnapshotSection` `rootMargin`:** Converted `HeroSection.tsx`, `ArchitectureSection.tsx`, `TimelineSection.tsx`, and `ContactSection.tsx` to CSS animations + `useRevealOnScroll`, switched `CountUp` to `requestAnimationFrame`, and set `SnapshotSection` to `rootMargin: '0px', threshold: 0.01`. Cut initial JS transfer by `53.1 KB` and mobile TBT median by `60.5%` (`1,620 ms -> 640 ms`), raising mobile Perf median `66 -> 76`.
3. **[P3 / Implemented & Verified in `P3-01`] Optimize source images & add Turbopack bundle analysis:** Converted all 10 `public/images/projects/*.png` (`18.04 MiB`) to `.webp` (`1.89 MiB`, `quality: 88`) and resized `public/og-image.png` (`1731×909`, `1.23 MiB` → `1200×630`, `261.3 KB`), reducing total raster image storage from `19.26 MiB` to `2.15 MiB` (`-88.8%`). This is a repository source-asset storage reduction rather than a demonstrated runtime Lighthouse improvement (`LazyProjectsSection` already deferred all cover images). Added opt-in `"analyze": "next experimental-analyze"` to `package.json` (Turbopack-native; `@next/bundle-analyzer` requires Webpack). On `fcf49e3` + uncommitted `P3-01`: 5 mobile Lighthouse runs `[52, 75, 70, 74, 80]` (Median **74**, `FCP 1.12 s`, `LCP 3.29 s`, `TBT 765 ms`, `CLS 0`, `SI 2.28 s`), 3 desktop runs `[98, 98, 99]` (Median **98**, `FCP 0.38 s`, `LCP 0.82 s`, `TBT 95 ms`, `CLS 0.0053`, `SI 0.92 s`); `676.3 KB` raw (`170.3 KB` transfer) initial JS; `Render Delay = 2,804.6 ms` on mobile LCP stems from main-thread hydration (`react-dom` + app) and style/layout rather than font blocking (`next/font/google` `woff2` preloaded by `262 ms`).
