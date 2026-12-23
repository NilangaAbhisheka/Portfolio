# Portfolio — Reconciled Task List & Roadmap

**Repository:** `https://github.com/NilangaAbhisheka/Portfolio` (`origin/main`)  
**Last Reconciled:** December 23, 2026
**Source Documents Reconciled:** `TASKS.md`, `docs/archive/portfolio-implementation-roadmap.md`, and `portfolio - ref/portfolio-websitea/task_list.md` *(marked historical for the `portfolio-websitea` prototype)*.

### Priority Scale
- **P0 — Critical:** Blocks tooling, correctness, or production quality.
- **P1 — High:** Important fixes, inconsistencies, accessibility, or performance gaps.
- **P2 — Medium:** Maintainability, UX polish, or documentation/data hygiene.
- **P3 — Low:** Minor cleanup or nice-to-have improvements.
- **P4 — Optional / Experimental:** Post-launch enhancements.

---

## 1. Critical Bugs (P0)

| ID | Description | Impact / Reason | Relevant Files | Dependencies | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **P0-01** | Fix ESLint React 19 hook/immutability errors in `src/` | `npx eslint src` failed with 4 errors (`react-hooks/immutability`, `react-hooks/set-state-in-effect`) and 1 warning | `src/components/tech/TechGalaxyCanvas.tsx`, `src/sections/HeroSection.tsx`, `src/sections/ProjectsSection.tsx`, `src/components/shared/ProjectCard.tsx` | None | `npx eslint src` exits `0` with 0 errors and 0 warnings | **Done** |
| **P0-02** | Exclude `portfolio - ref/` and `.dist/` from root `tsconfig.json` and `eslint.config.mjs` (and `.gitignore`) | Root `tsc --noEmit` and `npm run lint` scanned the untracked `portfolio - ref/` prototype, producing 8,463 ESLint problems and `TS2307` errors | `tsconfig.json`, `eslint.config.mjs`, `.gitignore` | None | `npx tsc --noEmit` and `npm run lint` only check the main app and exit `0` | **Done** |

## 2. High-Priority Fixes (P1)

| ID | Description | Impact / Reason | Relevant Files | Dependencies | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **P1-01** | Integrate `TimelineSection` (`05 / Career Timeline`) into `page.tsx` and `Navbar.tsx` with active-section tracking and `prefers-reduced-motion` support | Restores `04 -> 05 -> 06` section sequence and connects career milestones (2022–2026) | `src/app/page.tsx`, `src/components/shared/Navbar.tsx`, `src/sections/TimelineSection.tsx` | None | Timeline renders once between Architecture and Contact; Navbar links and highlights `#timeline`; lint/build/responsive QA pass | **Done** |
| **P1-02** | Remove unused 3D dependencies (`react-force-graph`, `three`, `three-forcegraph`) and move `shadcn` (`^4.11.0`) to `devDependencies` (used at build time via `@import "shadcn/tailwind.css"` and CLI) | Removed 85 unused transitive 3D/VR/AR packages (`npm uninstall`); `react-force-graph-2d` (`^1.29.1`) retained for Tech Galaxy | `package.json`, `package-lock.json` | None | `npm ls --depth=0`, `npm run lint`, `tsc --noEmit`, `npm run build`, and Tech Galaxy browser check pass | **Done** |
| **P1-03** | Wire `HeroSection` and `Navbar` to `personal.json` | Name, badge, tagline, and `/resume.pdf` were hardcoded in `HeroSection.tsx` and `Navbar.tsx`, bypassing `public/data/personal.json` | `public/data/personal.json`, `src/types/index.ts`, `src/sections/HeroSection.tsx`, `src/components/shared/Navbar.tsx` | None | All personal text and resume URLs read from `personal.json`; lint/build/browser checks pass | **Done** |

## 3. Accessibility Improvements (P1–P2)

| ID | Description | Priority | Impact / Reason | Relevant Files | Dependencies | Acceptance Criteria | Status |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| **P1-04** | Add dialog semantics (`role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-describedby`), focus trap/restoration, and `<main>` `inert`/`aria-hidden` + scrollbar compensation to `ProjectModal` | **P1** | Screen readers and keyboard users need proper dialog containment, background restriction, and focus return on close | `src/components/shared/ProjectModal.tsx` | None | Dialog attributes present; Tab/Shift+Tab trapped inside modal; Escape/button/backdrop close; focus returns to trigger; browser-verified at `320×568`–`1440×900` | **Done** |
| **P1-06** | Fix `View Projects` CTA color contrast (`#ffffff` on `#2563eb` = `5.17:1` resting, `#ffffff` on `#1d4ed8` = `6.70:1` hover; both pass WCAG AA `4.5:1`) | **P1** | `HeroSection.tsx` primary CTA previously failed `color-contrast` (`3.68:1` on `#3b82f6`) | `src/sections/HeroSection.tsx` | None | Resting `bg-[#2563eb]` / hover `bg-[#1d4ed8]`; 3 mobile + 3 desktop Lighthouse Accessibility runs all `100` (`color-contrast: 1`); browser-verified at `320×568`–`1440×900` | **Done** |
| **P2-01** | Add `aria-label` to search inputs (`"Search projects"`, `"Search technologies"`) and `aria-hidden="true"` on decorative search icons | **P2** | Inputs previously relied only on `placeholder` text | `src/sections/ProjectsSection.tsx`, `src/components/tech/TechGalaxy.tsx` | None | Both `<input>` elements have descriptive `aria-label` attributes; keyboard search/clear verified | **Done** |
| **P2-02** | Improve `ProjectCard` keyboard semantics (stretched-link `View details for <title>` `<button>` with `relative z-10` sibling links, removing `<article onClick>`) and `ProjectsSection` mobile filter/card tap targets (`min-h-11 min-w-11` / `44×44` on mobile, `aria-pressed`) | **P2** | `<article onClick>` lacked keyboard semantics; mobile filter pills (`py-1.5`) were `< 44px` | `src/components/shared/ProjectCard.tsx`, `src/sections/ProjectsSection.tsx` | None | Zero nested interactive elements; Enter/Space open modal and Escape restores focus; 44×44 mobile targets & `0` overflow verified at `320×568`–`1440×900` | **Done** |

## 4. Performance Improvements (P1–P2)

| ID | Description | Priority | Impact / Reason | Relevant Files | Dependencies | Acceptance Criteria | Status |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| **P1-05** | Production Lighthouse re-audit (Dec 11, 2026; `lighthouse@12.8.2`, Chrome `136`, `next start -p 3000`; 5 mobile runs median `61/95/100/100`, 3 desktop runs median `88/95/100/100`; all 10 `/_next/image` AVIFs verified) | **P1** | Establishes accurate baseline with cover images and `P1-02` changes | `docs/PERFORMANCE_AUDIT.md`, `docs/MOBILE_QA.md`, `docs/PROJECT_REPORT.md` | None | 5 mobile + 3 desktop runs, medians, image audit, and report documented | **Done** |
| **P2-03** | Remove `framer-motion` from eager initial sections (`HeroSection`, `ArchitectureSection`, `TimelineSection`, `ContactSection`) using CSS + progressive-enhancement `useRevealOnScroll` (visible by default), switch `CountUp` to `requestAnimationFrame`, and tighten `SnapshotSection` `rootMargin` (`0px`, `threshold: 0.01`) | **P2** | Cut initial JS transfer `223.2 KB -> 170.2 KB`, mobile `scriptEvaluation` `3,586 ms -> 1,418 ms`, mobile TBT median `1,620 ms -> 640 ms` (`-60.5%`), and raised mobile Perf median `66 -> 76` | `src/hooks/useRevealOnScroll.ts`, `src/app/globals.css`, `src/sections/HeroSection.tsx`, `src/sections/ArchitectureSection.tsx`, `src/sections/TimelineSection.tsx`, `src/sections/ContactSection.tsx`, `src/sections/SnapshotSection.tsx` | None | Initial HTML/network free of `framer-motion` and `TechGalaxy`; 5 mobile + 5 controlled desktop LH runs, normal-motion `P2-07` & Architecture QA, and local Chrome `136` CDP `prefers-reduced-motion: reduce` verification all pass | **Done** |
| **P3-01** | Optimize source images (`public/images/projects/*.png` → `.webp`, `public/og-image.png` `1731×909` → `1200×630`) & add Turbopack-native `npm run analyze` (`next experimental-analyze`) | **P3** | Cut repo image storage `19.26 MiB -> 2.15 MiB` (`-88.8%`); verified `676.3 KB` raw (`170.3 KB` transfer) initial JS with `framer-motion` (`121.5 KB`) & `react-force-graph-2d` (`186.5 KB`) deferred | `package.json`, `public/data/projects.json`, `public/images/projects/*.webp`, `public/og-image.png`, `docs/PERFORMANCE_AUDIT.md`, `docs/MOBILE_QA.md`, `docs/PROJECT_REPORT.md` | P1-02 | All 10 WebP covers & `1200×630` `og-image.png` verified; `next experimental-analyze` opt-in; Lighthouse & `320×568`–`1440×900` QA pass | **Done** |

## 5. SEO & Deployment Improvements (P2–P3)

| ID | Description | Priority | Impact / Reason | Relevant Files | Dependencies | Acceptance Criteria | Status |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| **P2-04** | Update canonical, `metadataBase`, `openGraph.url`, `robots.ts`, and `sitemap.ts` from `https://nilanga.dev` to live `https://nilangaabhisheka.vercel.app` | **P2** | `https://nilanga.dev` did not resolve, while live `https://nilangaabhisheka.vercel.app` served stale `nilanga.dev` canonical/sitemap tags | `src/app/layout.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts`, `docs/PROJECT_REPORT.md` | Owner deployment | Verified Dec 20, 2026 on Production deployment `2b3e800` (`vercel[bot]`, `state: success`, `https://portfolio-4hj88assk-nilanga-abhisheka-s-projects.vercel.app`): live HTTPS redirect, canonical, `og:url`, OG/Twitter images (`1200×630`), `robots.txt`, `sitemap.xml`, and `/favicon.ico` all pass with no stale `nilanga.dev` metadata | **Done** |
| **P3-02** | Update `"name": "portfolio-temp"` in `package.json` and `package-lock.json` to `"nilanga-portfolio"` | **P3** | Leftover temporary scaffolding name | `package.json`, `package-lock.json` | None | `package.json` and `package-lock.json` declare `nilanga-portfolio`; lint, typecheck, tests, and build pass | **Done** |

## 6. Code Quality & Maintainability (P2–P3)

| ID | Description | Priority | Impact / Reason | Relevant Files | Dependencies | Acceptance Criteria | Status |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| **P2-05** | Consolidate `categoryColors` (+ `DEFAULT_CATEGORY_COLOR`) into `src/data/projects.ts` and remove unused `src/components/ui/button.tsx` | **P2** | Eliminates duplicate `categoryColors` maps in `ProjectCard.tsx` and `ProjectModal.tsx` and removes dead `button.tsx` primitive | `src/data/projects.ts`, `src/components/shared/ProjectCard.tsx`, `src/components/shared/ProjectModal.tsx`, `tests/unit/dataIntegrity.test.ts` | None | Single shared `categoryColors` constant; `button.tsx` removed; `npm test`, lint, typecheck, and build pass | **Done** |
| **P2-06** | Add Vitest + Testing Library unit/component test suite (15 tests across `dataIntegrity`, `galaxyUtils`/`skillCategoryMap`, `ProjectsSection`/`ProjectModal`, `ArchitectureSection`, `Navbar`), Chrome CDP browser smoke test (`tests/e2e/smoke.mjs`), and GitHub Actions CI (`.github/workflows/ci.yml`) | **P2** | Automated regression checks for JSON/asset integrity, pure utilities, interactive UI/accessibility, and CI build verification | `vitest.config.mts`, `tests/`, `.github/workflows/ci.yml`, `package.json` | P0-01, P0-02 | `npm test` (15/15), `npm run test:e2e`, ESLint, `tsc --noEmit`, `npm run build`, and CI workflow configured | **Done** |
| **P2-07** | Fix initial anchor-scroll undershoot when lazy sections expand mid-scroll (Root cause: `SnapshotSection` & `LazyProjectsSection` expanded document height during smooth scroll; fixed via `portfolio:prepare-anchor` event + `ResizeObserver` re-scroll with `scrollend`/`wheel`/`touchstart` cleanup; browser-verified across `320×568`, `375×812`, `430×932`, `768×1024`, `1440×900` for `#skills`, `#projects`, `#architecture`, `#timeline`, `#contact`, direct hash load, `hashchange`, and wheel cancel) | **P2** | Clicking `#timeline` (or `#architecture`/`#contact`) from `y = 0` undershot on the first click because `LazyProjectsSection` (`min-h-[50vh]`) and `SnapshotSection` expanded document height as they mounted | `src/sections/LazyProjectsSection.tsx`, `src/sections/SnapshotSection.tsx`, `src/components/shared/Navbar.tsx` | None | First click from `y = 0` lands accurately on `#timeline`, `#architecture`, and `#contact` | **Done** |
| **P3-03** | Archive the three tracked root-level historical documents (`portfolio.txt`, `Portfolio Website Project Report.txt`, `portfolio-implementation-roadmap.md`) into `docs/archive/` with an index (`docs/archive/README.md`) | **P3** | Keeps workspace root uncluttered while preserving historical snapshots; raw `lighthouse-*.json` files remain gitignored (`lighthouse*.json`) and were not archived | `docs/archive/` | None | All three tracked files moved byte-for-byte into `docs/archive/`, index links verified, and references repaired (`lighthouse-*.json` not tracked/archived) | **Done** |

## 7. Completed Baseline (Verified in Source)

- **Core Layout & SEO:** `src/app/layout.tsx`, `src/app/globals.css`, `src/app/robots.ts`, `src/app/sitemap.ts`, `public/og-image.png`
- **Navbar & Mobile Drawer:** `src/components/shared/Navbar.tsx`
- **Hero & Status Widget:** `src/sections/HeroSection.tsx`
- **Skills Galaxy & Quick Reference:** `src/sections/SnapshotSection.tsx`, `src/components/tech/*`, `src/components/shared/SkillCardGrid.tsx`
- **Projects, Search, Filter & Modal:** `src/sections/LazyProjectsSection.tsx`, `src/sections/ProjectsSection.tsx`, `src/components/shared/ProjectCard.tsx`, `src/components/shared/ProjectModal.tsx`, `public/data/projects.json`, `public/images/projects/*.webp` (all 10)
- **Architecture Showcase:** `src/sections/ArchitectureSection.tsx`
- **Contact & Resume:** `src/sections/ContactSection.tsx`, `public/data/personal.json`, `public/resume.pdf`

## 8. New Features & Optional Experiments (P4 — Post-Launch)

| ID | Description | Priority | Reason / Impact | Relevant Files | Dependencies | Acceptance Criteria | Status |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| **P4-01** | Command palette (`Ctrl+K` / `Cmd+K`, zero extra dependencies) | **P4** | Fast keyboard navigation to sections, project modals, and résumé/social quick actions | `src/components/shared/CommandPalette.tsx`, `src/lib/commandPalette.ts`, `src/app/page.tsx`, `src/components/shared/Navbar.tsx`, `src/sections/LazyProjectsSection.tsx`, `src/sections/ProjectsSection.tsx`, `src/app/globals.css`, `tests/unit/commandPalette.test.ts`, `tests/components/CommandPalette.test.tsx`, `tests/e2e/smoke.mjs` | P1-01 | Opens via `Ctrl+K`/`Cmd+K` or header trigger; filters & groups commands; navigates lazily, opens existing `ProjectModal`, respects reduced motion; 25/25 unit/component tests + CDP smoke test pass | **Done** |
| **P4-02** | Hidden `/admin` panel with Vercel persistence | **P4** | Browser-based editing of `projects.json` / `personal.json` (requires KV/Supabase/GitHub API on Vercel) | `src/app/admin/`, `docs/ADMIN_VERCEL.md` | Owner persistence decision | Auth gate works; edits persist in production | **Planned** |
| **P4-03** | Server-fetched GitHub language & activity summary (unauthenticated public REST API, 1h ISR cache) | **P4** | Real public repository snapshot without fake status widgets, client-side fetch storms, or secrets | `src/lib/github.ts`, `src/sections/GitHubSummarySection.tsx`, `src/app/page.tsx`, `tests/unit/github.test.ts`, `tests/components/GitHubSummarySection.test.tsx` | None | Server-rendered with `revalidate: 3600` (60 req/hr unauthenticated limit; first 100 repos; account count incl. forks distinct from non-fork language aggregation; caught errors cache fallback up to 1h); strict URL/username validation; 38/38 unit/component tests + build (`/` ISR `1h`) + CDP smoke test pass | **Done** |
| **P4-04** | Optional light/dark theme toggle (zero extra dependencies) | **P4** | Dark remains default; deliberate cool-slate light mode with persisted user choice and pre-paint init script | `src/lib/theme.ts`, `src/components/shared/ThemeToggle.tsx`, `src/app/layout.tsx`, `src/app/globals.css`, `src/components/shared/Navbar.tsx`, `src/data/projects.ts`, `tests/unit/theme.test.ts`, `tests/components/ThemeToggle.test.tsx`, `tests/unit/dataIntegrity.test.ts`, `tests/e2e/smoke.mjs` | None | Dark default; persists light/dark across reload; `#galaxy-canvas` stays dark; WCAG AA light-mode category badges (`>= 5.15:1`) & non-wrapping desktop navbar; 46/46 unit/component tests + build + CDP smoke test pass | **Done** |
