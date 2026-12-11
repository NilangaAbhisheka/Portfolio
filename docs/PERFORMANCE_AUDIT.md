# Production Performance & Lighthouse Audit (`docs/PERFORMANCE_AUDIT.md`)

**Audit Date:** December 11, 2026
**Build Target:** `main` at `154976d` + uncommitted `P1-02` dependency cleanup (`npm run build`, Next.js `16.2.9` Turbopack, `npx next start -p 3000`)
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
| **Dec 11, 2026 Mobile Median (5 runs)** | **61** | **95** | **100** | **100** | **1.2 s** | **3.4 s** | **2,740 ms** | **0** | `412×823` default LH mobile, `154976d` + `P1-02` |

*(Note: Differences vs. `lighthouse-prod-mobile.json` reflect both `412×823` vs. `375px` configuration, Lighthouse `12.8.2` scoring, and newly added `TimelineSection` / `Navbar` scroll tracking / `ProjectModal` portal code.)*

---

## 7. Prioritized Recommendations

1. **[P1 / Implemented & Verified in `P1-06`] Fix `View Projects` CTA contrast (`HeroSection.tsx`):** Updated `bg-[#3b82f6] hover:bg-[#2563eb]` to `bg-[#2563eb] hover:bg-[#1d4ed8]` (`5.17:1` resting, `6.70:1` hover). Re-verified via 3 mobile + 3 desktop Lighthouse Accessibility runs: all 6 scored **100** (`color-contrast: 1`).
2. **[P2 / Low Risk] Remove `framer-motion` from `HeroSection.tsx` (`P2-03`):** Convert Hero dashboard/pulse/bounce animations to CSS to cut initial JS scripting and improve mobile TBT/Performance toward `90+`.
3. **[P3 / Low Risk] Compress raw `public/images/projects/*.png` sources:** Even though `/_next/image` serves `23–37 KB` AVIFs, shrinking the `1.6–2.1 MB` source PNGs reduces repo size and build/optimization CPU.
4. **[P3 / Low Risk] Run `@next/bundle-analyzer` (`P3-01`):** Inspect remaining `unused-javascript` chunks.
