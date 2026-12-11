# Mobile QA & Lighthouse Report

**Viewport tested:** 375×667 (iPhone SE class)  
**Production build:** `next start`  
**Last updated:** December 11, 2026

## Lighthouse scores (mobile, verified from saved JSON reports)

| Report File | Performance | Accessibility | Best Practices | SEO | Notes |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `lighthouse-mobile.json` | 41 | 91 | 96 | 100 | Pre-tuning baseline |
| `lighthouse-prod-mobile.json` | **78** | **100** | **96** | **100** | Post-tuning production run (prior to adding cover images) |

*(Note: A previous edit of this document cited `85` as a best-run score; the committed `lighthouse-prod-mobile.json` in the repo records `78`. Target remains `90+`.)*

## Galaxy performance optimizations (Verified in Code)

- [x] **Viewport gate** — `src/sections/SnapshotSection.tsx` loads `TechGalaxy` only when within `400px` of viewport
- [x] **Code split** — `TechGalaxyCanvas` loaded via `next/dynamic` (`ssr: false`) inside `TechGalaxy.tsx`
- [x] **Lazy projects** — `src/sections/LazyProjectsSection.tsx` defers `ProjectsSection` + Framer Motion until within `320px` of viewport
- [x] **Simulation pause** — `TechGalaxyCanvas.tsx` pauses animation on `IntersectionObserver` exit and after engine stop
- [x] **Mobile profile** — `src/hooks/useGalaxyPerformance.ts` lowers stars (`18`), cooldown ticks (`50`), and disables link particles (`0`) on mobile (`<= 640px`)
- [x] **Reduced motion** — `TechGalaxy.tsx` renders static `CORE STACK` fallback when `prefers-reduced-motion: reduce`
- [x] **Hero LCP** — `HeroSection.tsx` renders name/headline immediately without entrance fade delay
- [x] **Navbar** — `Navbar.tsx` uses CSS animations (`.nav-enter`, `.nav-drawer-enter` in `globals.css`) instead of Framer Motion

## Mobile UX fixes (Verified in Code)

- [x] `overflow-x-hidden` on `<main>` in `src/app/page.tsx`
- [x] Explicit `viewport` export in `src/app/layout.tsx`
- [x] `min-h-11` / `h-11 w-11` (44px) touch targets on `Navbar` mobile button and `TechGalaxy` filter pills *(note: `ProjectsSection` filter pills still use `py-1.5`)*
- [x] `TechGalaxyPanel.tsx` renders as bottom sheet on mobile (`md:right-6 md:bottom-6` on desktop)
- [x] `ProjectModal.tsx` uses `max-h-[92dvh]` and `overscroll-contain`

## Remaining Performance & UX gaps

1. **Re-run Lighthouse with cover images present** — All 10 `/images/projects/*.png` files now exist in `public/images/projects/`; re-running Lighthouse is needed to measure the updated score.
2. **Framer Motion on Hero dashboard** — `HeroSection.tsx` still uses nested `motion.div` variants on the right-hand Status widget; replacing with CSS transitions would trim initial JS.
3. **Unused 3D packages** — `package.json` includes `react-force-graph`, `three`, and `three-forcegraph` which are not imported in `src/`.
4. **Bundle analysis** — Run `@next/bundle-analyzer` to inspect remaining chunks.

Re-run audit:

```bash
npm run build && npx next start -p 3000
npx lighthouse http://localhost:3000 --form-factor=mobile --screenEmulation.width=375
```
