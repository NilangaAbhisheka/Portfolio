# Mobile QA & Lighthouse Report

> **Historical Measurements Notice:** All Lighthouse scores below were captured on **December 11–12, 2026** against `fcf49e3` + `P3-01` (and earlier commits), **prior to** `P4-01` (Command Palette), `P4-03` (GitHub Summary), and `P4-04` (Light/Dark Theme Toggle). They are retained as historical baselines, not measurements of the current deployed release. Re-running Lighthouse after P4 is a recommended follow-up task.

**Production build audited:** `npm run build` + `npx next start -p 3000` (`fcf49e3` with uncommitted `P3-01` changes applied)
**Audit configuration:** Lighthouse `12.8.2`, Chrome `136.0.0.0`, default mobile (`412×823`, `4x` CPU slowdown, `150 ms` RTT, `1,638.4 kbps`)
**Last updated:** December 23, 2026

> Full metrics, desktop runs, image analysis, and diagnostics are in [PERFORMANCE_AUDIT.md](PERFORMANCE_AUDIT.md).

## Latest Mobile Lighthouse Baseline (5 independent runs, `fcf49e3` + `P3-01`)

| Run | Performance | Accessibility | Best Practices | SEO |
| :--- | :---: | :---: | :---: | :---: |
| Run 1 | 52 | 100 | 100 | 100 |
| Run 2 | 75 | 100 | 100 | 100 |
| Run 3 | 70 | 100 | 100 | 100 |
| Run 4 | 74 | 100 | 100 | 100 |
| Run 5 | 80 | 100 | 100 | 100 |
| **Median** | **74** | **100** | **100** | **100** |

**Median metrics (`fcf49e3` + `P3-01`):** FCP `1.12 s` · LCP `3.29 s` (Hero `<p>`) · TBT `765 ms` · CLS `0` · Speed Index `2.28 s` · TTFB `14 ms` · INP `N/A (lab)`.

### Historical `P2-03` Mobile Lighthouse Scores (5 independent runs, `88f9f58` + `P2-03`, Dec 11, 2026)

| Run | Performance | Accessibility | Best Practices | SEO |
| :--- | :---: | :---: | :---: | :---: |
| Run 1 | 77 | 100 | 100 | 100 |
| Run 2 | 69 | 100 | 100 | 100 |
| Run 3 | 76 | 100 | 100 | 100 |
| Run 4 | 78 | 100 | 100 | 100 |
| Run 5 | 71 | 100 | 100 | 100 |
| **Median** | **76** | **100** | **100** | **100** |

**Median metrics (Post-`P2-03`):** FCP `1.1 s` · LCP `3.2 s` (Hero `<p>`) · TBT `640 ms` · CLS `0` · Speed Index `2.2 s` · TTFB `20 ms` · INP `N/A (lab)`.

*(Historical baselines: `lighthouse-mobile.json` `41/91/96/100`; `lighthouse-prod-mobile.json` `78/100/96/100` at `375px` — raw JSON artifacts are ignored by `.gitignore` (`lighthouse*.json`) and not currently tracked, retained here as historical records; `154976d`+`P1-02` `61/95/100/100`; `88f9f58` pre-`P2-03` `66/100/100/100`, `TBT 1,620 ms`.)*

## Key Mobile Findings

1. **Source image storage optimized (`P3-01`, repository-only savings):** All 10 project covers were converted from `18.04 MiB` PNGs to `1.89 MiB` WebPs (`public/images/projects/*.webp`) and `public/og-image.png` was resized from `1731×909` (`1.23 MiB`) to `1200×630` (`261.3 KB`), cutting total raster image storage from `19.26 MiB` to `2.15 MiB` (`-88.8%`). This is a source-asset storage optimization rather than a runtime Lighthouse improvement: `LazyProjectsSection` already deferred project image requests (`0` initial image requests), and `/_next/image` continues serving AVIFs (`53.6 KB` at `w=1080`) on scroll.
2. **Initial JS & `TBT` (`1,620 ms -> 640–765 ms`):** Eager sections (`HeroSection`, `ArchitectureSection`, `TimelineSection`, `ContactSection`) use CSS animations + `useRevealOnScroll` (`src/hooks/useRevealOnScroll.ts`), keeping `framer-motion` (`121.5 KB` raw) and `react-force-graph-2d` (`186.5 KB` raw) deferred (`676.3 KB` raw / `170.3 KB` transfer initial JS on `fcf49e3` + `P3-01`; 5-run mobile median `74/100/100/100`, `FCP 1.12 s`, `LCP 3.29 s`, `TBT 765 ms`, `CLS 0`).
3. **Accessibility (`95` -> `100` in `P1-06`):** `View Projects` CTA in `HeroSection.tsx` was updated from `bg-[#3b82f6]` (`3.68:1`) to `bg-[#2563eb]` (`5.17:1`) / `hover:bg-[#1d4ed8]` (`6.70:1`). Re-running 3 mobile + 3 desktop Lighthouse Accessibility audits confirmed **100** across all 6 runs (`color-contrast: 1`).

## Mobile UX & Accessibility Fixes (Verified in Code)

- [x] `overflow-x-hidden` on `<main>` in `src/app/page.tsx`
- [x] Explicit `viewport` export in `src/app/layout.tsx`
- [x] `min-h-11` / `44×44` touch targets on `Navbar` mobile button, `TechGalaxy` filter pills, `ProjectsSection` filter buttons (`min-h-11 min-w-11` on `<768px`), and `ProjectCard` actions (`P2-02`)
- [x] Accessible search input labels (`aria-label`) in `ProjectsSection.tsx` and `TechGalaxy.tsx` (`P2-01`) and semantic stretched-button `ProjectCard` keyboard access (`P2-02`)
- [x] `TechGalaxyPanel.tsx` renders as bottom sheet on mobile (`md:right-6 md:bottom-6` on desktop)
- [x] `ProjectModal.tsx` uses `max-h-[92dvh]`, `overscroll-contain`, `role="dialog"`, `aria-modal="true"`, focus trap, and focus restoration

## Responsive Viewports Verified (Prior, P1-06 & P2-01/P2-02 Browser QA Runs)

- Verified `320×568`, `375×812`, `430×932`, `768×1024`, and `1440×900` with `0` horizontal overflow and `0` console/hydration errors (including `P1-06` `View Projects` CTA single-line rendering, `>= 40px` tap height, and click-to-scroll; `P2-01` keyboard search/clear; `P2-02` `44×44` mobile filter buttons wrapping cleanly across 3 rows at `320px`, `Enter`/`Space` modal activation, and `Escape` focus restoration).

Re-run audit:

```bash
npm run build && npx next start -p 3000
npx lighthouse http://localhost:3000 --output=json --output-path=./lh-mobile.json
```
