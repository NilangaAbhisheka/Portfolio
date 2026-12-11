# Mobile QA & Lighthouse Report

**Production build:** `npm run build` + `npx next start -p 3000` (`154976d` + `P1-02`)
**Audit configuration:** Lighthouse `12.8.2`, Chrome `136.0.0.0`, default mobile (`412×823`, `4x` CPU slowdown, `150 ms` RTT, `1,638.4 kbps`)
**Last updated:** December 11, 2026

> Full metrics, desktop runs, image analysis, and diagnostics are in [PERFORMANCE_AUDIT.md](PERFORMANCE_AUDIT.md).

## Mobile Lighthouse scores (5 independent runs)

| Run | Performance | Accessibility | Best Practices | SEO |
| :--- | :---: | :---: | :---: | :---: |
| Run 1 | 44 | 95 | 100 | 92 |
| Run 2 | 61 | 95 | 100 | 100 |
| Run 3 | 61 | 95 | 100 | 92 |
| Run 4 | 65 | 95 | 100 | 100 |
| Run 5 | 69 | 95 | 100 | 100 |
| **Median** | **61** | **95** | **100** | **100** |

**Median metrics:** FCP `1.2 s` · LCP `3.4 s` (Hero `<p>`) · TBT `2,740 ms` · CLS `0` · Speed Index `3.0 s` · TTFB `20 ms` · INP `N/A (lab)`.

*(Historical baselines: `lighthouse-mobile.json` `41/91/96/100`; `lighthouse-prod-mobile.json` `78/100/96/100` at `375px` prior to Timeline/Navbar/Modal updates.)*

## Key Mobile Findings

1. **Images are well-optimized:** All 10 cover PNGs exist in `public/images/projects/`, are deferred by `LazyProjectsSection` (`0` initial image requests), and serve as `23.2–37.0 KB` `image/avif` via `/_next/image`.
2. **Main-thread JS (`TBT 2,740 ms`):** `HeroSection.tsx` loads `framer-motion` in the initial bundle; converting Hero animations to CSS (`TASKS.md` `P2-03`) is the top performance opportunity.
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
