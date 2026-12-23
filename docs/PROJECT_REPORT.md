# Comprehensive Project Report — Mission Control Portfolio

**Repository:** `https://github.com/NilangaAbhisheka/Portfolio` (`origin/main`)  
**Application Root:** Workspace root (`/`)  
**Owner:** Nilanga Abhisheka Muthukumarana  
**Last Verified Against Source:** December 20, 2026

> **Scope Note:** This report documents the **active portfolio** at the repository root (`src/`, `public/`, `docs/`). An earlier, untracked prototype (`portfolio - ref/portfolio-websitea/`) also exists locally and is documented separately as historical reference in `portfolio - ref/comprehensive_project_report.md`.

---

## 1. Project Overview

A single-page developer portfolio styled as a **Mission Control Dashboard** (`#0a0a0a` dark theme, `#3b82f6` blue and `#06b6d4` cyan accents). Rather than a traditional résumé page or static template, it presents projects, system architectures, and technology relationships through interactive views and concise engineering rationale.

## 2. Project Objectives

- Communicate software engineering, backend, full-stack, and AI/ML capability within seconds of landing.
- Highlight system architecture thinking (diagrams + rationale + challenges + lessons learned) alongside project outcomes.
- Keep content maintainable via typed JSON data (`public/data/projects.json`, `public/data/personal.json`).
- Maintain strong mobile usability, SEO metadata, and fast initial load by viewport-gating heavy client visualizations.

## 3. Intended Audience

- Internship and graduate software engineering recruiters
- Engineering hiring managers evaluating full-stack, backend, and AI/ML project depth
- Freelance/collaboration contacts

## 4. Technology Stack

Verified from `package.json` and `package-lock.json`:

| Category | Package / Version | Usage in `src/` |
| :--- | :--- | :--- |
| **Framework** | `next` `16.2.9`, `react` `19.2.4`, `react-dom` `19.2.4` | App Router, static/client rendering, `next/image`, `next/font/google`, `next/dynamic` |
| **Language** | `typescript` `^5` | Strict mode (`tsconfig.json`), `@/*` path alias to `./src/*` |
| **Styling** | `tailwindcss` `^4`, `@tailwindcss/postcss` `^4`, `tw-animate-css` `^1.4.0` | CSS-first Tailwind v4 (`src/app/globals.css`) with `@theme inline` tokens |
| **UI Primitives** | `@base-ui/react` `^1.5.0`, `class-variance-authority` `^0.7.1`, `clsx` `^2.1.1`, `tailwind-merge` `^3.6.0` (plus `shadcn` `^4.11.0` in `devDependencies` for CLI + `@import "shadcn/tailwind.css"`) | `src/app/globals.css` (`@import "shadcn/tailwind.css"`); `src/components/ui/button.tsx` was removed in `P2-05` |
| **Animation** | `framer-motion` `^12.40.0` (deferred chunks only) | Deferred `ProjectsSection.tsx` filter/pagination `AnimatePresence`, `ProjectModal.tsx`, and `TechGalaxy` UI transitions; eager sections use CSS + `useRevealOnScroll.ts` |
| **Visualization** | `react-force-graph-2d` `^1.29.1` | Interactive 2D force-directed Skills Galaxy (`TechGalaxyCanvas.tsx`) |
| **Icons** | `lucide-react` `^1.17.0`, `react-icons` `^5.6.0` | UI icons (`lucide-react`) and brand icons (`FaGithub`, `FaLinkedin`) |
| **Testing** | `vitest` `^4.1.12`, `@testing-library/react` `^16.3.3`, `@testing-library/user-event` `^14.6.15`, `@testing-library/jest-dom` `^6.9.1`, `jsdom` `^25.0.1` | Unit/component tests (`tests/unit/`, `tests/components/`) + Chrome CDP smoke test (`tests/e2e/smoke.mjs`) |
| **Linting** | `eslint` `^9`, `eslint-config-next` `16.2.9` | Core Web Vitals + TypeScript ESLint rules |

## 5. Architecture

- **Entry & Layout:** `src/app/layout.tsx` configures `Inter` (`--font-sans`), `Geist_Mono` (`--font-geist-mono`), dark mode class, `Viewport`, and full SEO/OpenGraph/Twitter metadata (`metadataBase: https://nilangaabhisheka.vercel.app`).
- **Page Composition (`src/app/page.tsx`):** Server component composing `<Navbar />`, `<HeroSection />`, and a `.mc-grid-bg-soft` wrapper containing `<SnapshotSection />`, `<LazyProjectsSection />`, `<ArchitectureSection />`, `<TimelineSection />`, and `<ContactSection />`.
- **Lazy Loading Strategy:** Both `SnapshotSection` (`rootMargin: '0px'`, `threshold: 0.01`) and `LazyProjectsSection` (`rootMargin: '320px 0px'`, `threshold: 0`) use `IntersectionObserver` + `next/dynamic` so `react-force-graph-2d` and `ProjectsSection` are deferred until the user approaches them (or clicks a navigation anchor, which dispatches `portfolio:prepare-anchor`).
- **Data Flow:** JSON files in `public/data/` are imported via TypeScript modules (`src/data/projects.ts`, `src/data/personal.ts`) and merged with `src/data/skills.ts` and `src/data/techGraph.ts` inside `src/lib/galaxyUtils.ts` (`enrichNode`, `buildGalaxyGraph`).

## 6. Folder Structure

- `src/app/` — `layout.tsx`, `page.tsx`, `globals.css`, `robots.ts`, `sitemap.ts`, `favicon.ico`
- `src/sections/` — `HeroSection.tsx`, `SnapshotSection.tsx`, `LazyProjectsSection.tsx`, `ProjectsSection.tsx`, `ArchitectureSection.tsx`, `TimelineSection.tsx`, `ContactSection.tsx`
- `src/components/shared/` — `Navbar.tsx`, `ProjectCard.tsx`, `ProjectModal.tsx`, `SkillCard.tsx`, `SkillCardGrid.tsx`
- `src/components/tech/` — `TechGalaxy.tsx`, `TechGalaxyCanvas.tsx`, `TechGalaxyPanel.tsx`
- `src/data/` — `personal.ts`, `projects.ts`, `skills.ts`, `techGraph.ts`
- `src/hooks/` — `useGalaxyPerformance.ts`, `useRevealOnScroll.ts`
- `src/lib/` — `galaxyUtils.ts`, `skillCategoryMap.ts`, `utils.ts`
- `src/types/` — `index.ts`
- `tests/` — `setup.ts`, `unit/{dataIntegrity,galaxyUtils}.test.ts`, `components/{ArchitectureSection,Navbar,ProjectsSection}.test.tsx`, `e2e/smoke.mjs`
- `.github/workflows/` — `ci.yml`
- `public/` — `data/{personal,projects}.json`, `images/projects/*.webp` (10 files), `og-image.png` (`1200×630`), `resume.pdf`
- `docs/` — `PROJECT_REPORT.md`, `INFORMATION.md`, `UI_UX_RECOMMENDATIONS.md`, `ADMIN_VERCEL.md`, `MOBILE_QA.md`, `PERFORMANCE_AUDIT.md`, `archive/`

## 7. Component Responsibilities

- **`Navbar.tsx`**: Fixed top navigation with scroll-blur, active-section tracking, smooth-scroll anchor links (`Projects`, `Architecture`, `Tech Stack`, `Timeline`, `Contact`) with `portfolio:prepare-anchor` / `ResizeObserver` correction (`P2-07`), resume link from `personal.json`, and CSS-animated mobile drawer.
- **`HeroSection.tsx`**: Left column displays headline, role badge, tagline, and CTAs from `personal.json`; right column renders the CSS-animated "System Status" dashboard (`requestAnimationFrame` `CountUp`, `currentFocus`, availability, live local time).
- **`SnapshotSection.tsx` → `TechGalaxy.tsx` → `TechGalaxyCanvas.tsx` / `TechGalaxyPanel.tsx`**: Renders the force-directed tech stack graph with search, category pills, hover tooltip, click-to-open detail drawer/sheet, and `SkillCardGrid.tsx` quick-reference cards below.
- **`LazyProjectsSection.tsx` → `ProjectsSection.tsx` → `ProjectCard.tsx` / `ProjectModal.tsx`**: Searchable, filterable 3-column grid (9 initial visible, paginated in rows of 3) with a modal displaying full descriptions, ASCII architecture, highlights, challenges, lessons learned, and links.
- **`ArchitectureSection.tsx`**: Displays 2 initial expandable cards (paginated by 2) pairing `<pre>` ASCII diagrams with project descriptions, top 3 highlights, and technology tags.
- **`ContactSection.tsx`**: 4-card link grid (GitHub, LinkedIn, Email, Resume) and inline footer.
- **`TimelineSection.tsx`**: Vertical 2022–2026 career timeline (`05 / Career Timeline`) rendered between `ArchitectureSection` and `ContactSection` in `src/app/page.tsx`, using `useRevealOnScroll` + CSS `prefers-reduced-motion` support.

## 8. Feature Inventory

| Feature | Status | Evidence |
| :--- | :--- | :--- |
| Hero & System Status Widget | **Implemented & verified** | `src/sections/HeroSection.tsx` |
| Sticky Navbar + Mobile Drawer | **Implemented & verified** | `src/components/shared/Navbar.tsx` |
| Skills Galaxy + Detail Panel + Skill Cards | **Implemented & verified** | `src/sections/SnapshotSection.tsx`, `src/components/tech/*`, `src/components/shared/SkillCardGrid.tsx` |
| Project Grid, Search, Category Filter & Pagination | **Implemented & verified** | `src/sections/ProjectsSection.tsx`, `src/components/shared/ProjectCard.tsx` |
| Project Detail Modal | **Implemented & verified** | `src/components/shared/ProjectModal.tsx` |
| Architecture Showcase | **Implemented & verified** | `src/sections/ArchitectureSection.tsx` |
| Contact Links & Resume Download | **Implemented & verified** | `src/sections/ContactSection.tsx`, `public/resume.pdf` |
| SEO Metadata, `robots.txt`, `sitemap.xml`, OG Image | **Implemented & verified** | `src/app/layout.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts`, `public/og-image.png` |
| Career Timeline (`05 / Career Timeline`) | **Implemented & verified** | `src/sections/TimelineSection.tsx`, `src/app/page.tsx`, `src/components/shared/Navbar.tsx` |
| Hidden `/admin` Panel | **Planned, not implemented** | `docs/ADMIN_VERCEL.md`, `TASKS.md` |
| Command Palette (`Ctrl+K` / `Cmd+K`) | **Implemented & verified** | `src/components/shared/CommandPalette.tsx`, `src/lib/commandPalette.ts` |
| GitHub Language & Activity Summary (1h ISR) | **Implemented & verified** | `src/sections/GitHubSummarySection.tsx`, `src/lib/github.ts` (unauthenticated REST API: 60 req/hr policy limit, `per_page=100` cap, account-level `public_repos` incl. forks vs. non-fork primary language aggregation, caught failures cached as fallback for up to 1h under stale-while-revalidate) |
| Light/Dark Theme Toggle | **Implemented & verified** | `src/components/shared/ThemeToggle.tsx`, `src/lib/theme.ts`, `src/app/layout.tsx`, `src/app/globals.css` (dark default, `localStorage` persistence, pre-paint init script, `#galaxy-canvas` stays dark) |
| Hidden `/admin` Panel, Blog | **Planned, not implemented** | `TASKS.md` Phase 4 |

## 9. Data Architecture

- **`public/data/projects.json`**: Array of 10 `Project` objects (`cravesdt`, `spendwise`, `traceiq`, `warehouse-management`, `edumanager`, `storymancer`, `villageconnect`, `moviemind`, `motormart`, `eventgo`). 6 are marked `featured: true`. All 10 `coverImage` paths resolve to existing WebPs in `public/images/projects/`.
- **`public/data/personal.json`**: `PersonalDetails` object (`name`, `title`, `tagline`, `availability`, `currentFocus`, `stats`, `links`, `bio`).
- **`src/data/skills.ts` & `src/data/techGraph.ts`**: Define `skillCategories` (6 domains) and `techGraph` nodes/links. `galaxyUtils.ts` enriches graph nodes dynamically by matching technology names against `projects.json` and `skills.ts`.
- **Inline Data Note:** `HeroSection.tsx` and `Navbar.tsx` read name, badge, title, tagline, links, and `/resume.pdf` from `personal.json` (`P1-03`). `TimelineSection.tsx` still defines its timeline entries inline.

## 10. UI/UX Design System

Defined in `src/app/globals.css`:
- Background `#0a0a0a` (`--color-mc-bg`), surface `#111111` (`--color-mc-surface`), border `#262626` (`--color-mc-border`), primary text `#ffffff`, muted text `#a1a1aa`, primary accent `#3b82f6`, secondary accent `#06b6d4`.
- Typography: `Inter` for UI/body (`--font-sans`) and `Geist_Mono` (`--font-geist-mono`) for labels, badges, stats, and ASCII diagrams.
- Subtle 60px grid backgrounds (`.mc-grid-bg` on Hero, `.mc-grid-bg-soft` below).

## 11. Responsive Behavior

- `overflow-x-hidden` on `<main>`, explicit `Viewport` export, responsive grids (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3` for projects; `lg:grid-cols-2` for hero and architecture).
- `TechGalaxy` scales height (`420px` → `560px` → `680px`), uses a bottom-sheet modal on mobile (`TechGalaxyPanel.tsx`), and lowers particle/star counts on `<= 640px` (`useGalaxyPerformance.ts`).

## 12. SEO Implementation

- `src/app/layout.tsx`: `metadataBase: new URL('https://nilangaabhisheka.vercel.app')`, canonical URL (`https://nilangaabhisheka.vercel.app`), 10 keywords, OpenGraph (`url`, `1200×630` `/og-image.png`), Twitter `summary_large_image`, and `robots: { index: true, follow: true }`.
- `src/app/robots.ts`: Allows `/`, disallows `/admin/`, points to `https://nilangaabhisheka.vercel.app/sitemap.xml`.
- `src/app/sitemap.ts`: Single root URL entry (`https://nilangaabhisheka.vercel.app`, `priority: 1`). Verified live on `https://nilangaabhisheka.vercel.app` (Dec 20, 2026; Vercel Production deployment for commit `2b3e800`, `state: success`, `https://portfolio-4hj88assk-nilanga-abhisheka-s-projects.vercel.app`).

## 13. Accessibility Considerations

- Dec 11, 2026 Lighthouse audit (3 mobile + 3 desktop runs after `P1-06`) records **100** Accessibility (`color-contrast: 1`, `0` failing audits) after updating the `View Projects` CTA in `src/sections/HeroSection.tsx` from `bg-[#3b82f6]` (`3.68:1`) to `bg-[#2563eb]` (`5.17:1` resting) and `hover:bg-[#1d4ed8]` (`6.70:1` hover).
- `prefers-reduced-motion` is respected in `TechGalaxy` (`useGalaxyPerformance.ts`), `useRevealOnScroll.ts`, `HeroSection.tsx` (`CountUp`), and `src/app/globals.css` (disabling animations including `.animate-pulse`).
- `ProjectModal.tsx` portals to `document.body`, provides `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-describedby`, `Tab`/`Shift+Tab` focus trapping, `Escape`/button/backdrop close, focus restoration to the triggering control, scrollbar-width compensation, and `<main>` `inert` + `aria-hidden` restriction while open.
- **P2-01 & P2-02 accessibility improvements:** Search inputs in `ProjectsSection.tsx` (`"Search projects"`) and `TechGalaxy.tsx` (`"Search technologies"`) have explicit `aria-label` attributes; `ProjectCard.tsx` uses a semantic stretched `View details for <title>` `<button>` (`after:absolute after:inset-0`) with `relative z-10` sibling `GitHub`/`Live Demo` links (zero nested interactive elements, no `<article onClick>`, `focus-visible` ring); `ProjectsSection.tsx` category filter buttons use `type="button"`, `aria-pressed`, and `min-h-11 min-w-11` (`44×44` CSS px) on mobile (`md:min-h-0` on desktop). Validated via `npm ls`, `eslint`, `tsc --noEmit`, `npm run build`, and live Chromium QA across `320×568`–`1440×900`.

## 14. Performance Considerations

- Viewport-gating `TechGalaxy` (`SnapshotSection.tsx`, `rootMargin: '0px'`, `threshold: 0.01`) and `ProjectsSection` (`LazyProjectsSection.tsx`) defers `framer-motion` (`121.5 KB` raw), `react-force-graph-2d` (`186.5 KB` raw), and project cover images (`0` project images and `0` deferred chunks loaded at `scrollY = 0`; `/_next/image` serves AVIF when scrolled into view). In `P3-01`, source project covers were converted to `public/images/projects/*.webp` (`1.89 MiB` total, down from `18.04 MiB` PNG) and `public/og-image.png` was resized to `1200×630` (`261.3 KB`, `-88.8%` total raster image weight) — a repository source-asset storage optimization rather than a demonstrated runtime Lighthouse improvement.
- Eager initial-route sections (`HeroSection`, `ArchitectureSection`, `TimelineSection`, `ContactSection`) use CSS animations + progressive-enhancement `useRevealOnScroll` (`src/hooks/useRevealOnScroll.ts`, visible by default and `.reveal-pending` applied only after `IntersectionObserver` initializes) and `requestAnimationFrame` `CountUp`, keeping `framer-motion` out of the initial route payload (`P2-03`, committed in `fcf49e3`). As a deliberate trade-off to avoid keeping `AnimatePresence` in the initial bundle, `ArchitectureSection` `Show more` animates newly added cards in via `useRevealOnScroll`, while `Show fewer` unmounts collapsed cards immediately.
- Production Lighthouse medians (`12.8.2`, see [PERFORMANCE_AUDIT.md](PERFORMANCE_AUDIT.md)): latest (`fcf49e3` with uncommitted `P3-01` changes applied) **Mobile Perf `74`** (`LCP 3.29 s`, `TBT 765 ms`, `CLS 0`, `SI 2.28 s`) and **Desktop Perf `98`** (`LCP 0.82 s`, `TBT 95 ms`, `CLS 0.0053`, `SI 0.92 s`); historical `P2-03` (`88f9f58` + `P2-03`) recorded **Mobile Perf `76`** (`LCP 3.2 s`, `TBT 640 ms`), an initial 3-run **Desktop Perf `91`** median (`LCP 1.2 s`, `TBT 110 ms`), and a separate later set of 5 controlled warm desktop runs with a **Desktop Perf `92`** median (`LCP 1.0 s`, `TBT 210 ms`).
- **Remaining opportunities:** Opt-in Turbopack bundle inspection is available via `npm run analyze` (`next experimental-analyze`).

## 15. Deployment Architecture

- Configured for **Vercel** static/SSR Next.js deployment with `images.formats: ['image/avif', 'image/webp']` in `next.config.ts`.
- No database or external API is required at runtime; all data is bundled from `public/data/*.json`.

## 16. Current Limitations

- No `/admin` UI or persistence backend (content edits require Git commits to `public/data/*.json`).
- Automated Vitest + Testing Library unit/component tests (`npm test`, 15 tests) and a Chrome CDP browser smoke script (`npm run test:e2e`) are configured (`P2-06`), with GitHub Actions CI (`.github/workflows/ci.yml`) running lint, typecheck, `npm test`, and `npm run build` on `main`. `tests/e2e/smoke.mjs` requires a local Chrome/Chromium binary and is not run inside the default CI job.
- `README.md`, `TASKS.md`, and `docs/MOBILE_QA.md` had drifted behind the codebase (addressed in this documentation refresh).

## 17. Known Bugs and Technical Debt

- None open in active source code.

*(Resolved: P0 ESLint React 19 hook/immutability errors in `src/`, root `tsconfig.json`/`eslint.config.mjs` exclusions for `portfolio - ref/` and `.dist/`, `TimelineSection` integration (`P1-01`), lazy-section anchor navigation (`P2-07`), `HeroSection`/`Navbar` wiring to `personal.json` (`P1-03`), and `categoryColors` consolidation + unused `src/components/ui/button.tsx` removal (`P2-05`).)*

## 18. Future Improvement Opportunities

See [TASKS.md](../TASKS.md) and [docs/UI_UX_RECOMMENDATIONS.md](UI_UX_RECOMMENDATIONS.md) for the prioritized backlog and optional post-launch features (`P4-01`–`P4-04`).
