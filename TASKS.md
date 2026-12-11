# Portfolio — Reconciled Task List & Roadmap

**Repository:** `https://github.com/NilangaAbhisheka/Portfolio` (`origin/main`)  
**Last Reconciled:** December 11, 2026  
**Source Documents Reconciled:** `TASKS.md`, `portfolio-implementation-roadmap.md`, and `portfolio - ref/portfolio-websitea/task_list.md` *(marked historical for the `portfolio-websitea` prototype)*.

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
| **P1-01** | Reconcile orphaned `TimelineSection` (`05 / Career Timeline`) | `ArchitectureSection` (`04`) jumps to `ContactSection` (`06`); `TimelineSection.tsx` exists in `src/sections/` but is omitted from `page.tsx` and `Navbar.tsx` | `src/app/page.tsx`, `src/sections/TimelineSection.tsx`, `src/components/shared/Navbar.tsx`, `src/sections/ContactSection.tsx` | Owner decision | Either wire `TimelineSection` into `page.tsx` + `Navbar.tsx`, or remove it and renumber `ContactSection` to `05` | **Open** |
| **P1-02** | Remove unused 3D dependencies (`react-force-graph`, `three`, `three-forcegraph`) and move `shadcn` to `devDependencies` | Bloats `node_modules` and install time; only `react-force-graph-2d` is imported in `src/` | `package.json`, `package-lock.json` | None | Unused packages removed; `npm run build` passes | **Open** |
| **P1-03** | Wire `HeroSection` and `Navbar` to `personal.json` | Name, title, tagline, and `/resume.pdf` are hardcoded in `HeroSection.tsx` and `Navbar.tsx`, bypassing `public/data/personal.json` | `src/sections/HeroSection.tsx`, `src/components/shared/Navbar.tsx`, `public/data/personal.json` | None | All personal text and resume URLs read from `personal` | **Open** |

## 3. Accessibility Improvements (P1–P2)

| ID | Description | Priority | Impact / Reason | Relevant Files | Dependencies | Acceptance Criteria | Status |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| **P1-04** | Add dialog semantics (`role="dialog"`, `aria-modal="true"`, `aria-labelledby`) and focus trap/restoration to `ProjectModal` | **P1** | Screen readers and keyboard users need proper dialog containment and focus return on close | `src/components/shared/ProjectModal.tsx` | None | Dialog attributes present; Tab stays inside modal; focus returns to trigger on close | **Open** |
| **P2-01** | Add `aria-label` to search inputs in `ProjectsSection` and `TechGalaxy` | **P2** | Inputs currently rely only on `placeholder` text | `src/sections/ProjectsSection.tsx`, `src/components/tech/TechGalaxy.tsx` | None | Both `<input>` elements have descriptive `aria-label` attributes | **Open** |
| **P2-02** | Improve `ProjectCard` click semantics and `ProjectsSection` mobile filter tap targets | **P2** | `<article onClick>` lacks keyboard role/handler; filter pills use `py-1.5` (`< 44px`) | `src/components/shared/ProjectCard.tsx`, `src/sections/ProjectsSection.tsx` | None | Filter pills meet mobile tap-target guidelines; card click/focus behavior is consistent | **Open** |

## 4. Performance Improvements (P1–P2)

| ID | Description | Priority | Impact / Reason | Relevant Files | Dependencies | Acceptance Criteria | Status |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| **P1-05** | Re-run mobile Lighthouse audit with cover images present & update `docs/MOBILE_QA.md` | **P1** | `lighthouse-prod-mobile.json` recorded `78` before cover images were added; target is `90+` | `docs/MOBILE_QA.md`, `lighthouse-prod-mobile.json` | P0-01 | Production mobile Lighthouse re-run recorded and documented | **Open** |
| **P2-03** | Replace `framer-motion` animations on `HeroSection` dashboard with CSS animations | **P2** | Reduces initial JS execution on the critical above-the-fold Hero path | `src/sections/HeroSection.tsx`, `src/app/globals.css` | None | Hero dashboard animates via CSS; no `framer-motion` in initial Hero bundle | **Open** |
| **P3-01** | Run `@next/bundle-analyzer` to inspect remaining client chunks | **P3** | Identifies any unexpectedly large client chunks | `next.config.ts`, `package.json` | P1-02 | Bundle report reviewed and findings logged | **Open** |

## 5. SEO & Deployment Improvements (P2–P3)

| ID | Description | Priority | Impact / Reason | Relevant Files | Dependencies | Acceptance Criteria | Status |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| **P2-04** | Verify production domain (`https://nilanga.dev`) across metadata, `robots.ts`, and `sitemap.ts` | **P2** | Canonical URLs and sitemap currently point to `https://nilanga.dev` | `src/app/layout.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts` | Owner domain setup | Live domain matches `metadataBase`, `canonical`, `robots.ts`, and `sitemap.ts` | **Open** |
| **P3-02** | Update `"name": "portfolio-temp"` in `package.json` | **P3** | Leftover temporary scaffolding name | `package.json` | None | Package name reflects actual project | **Open** |

## 6. Code Quality & Maintainability (P2–P3)

| ID | Description | Priority | Impact / Reason | Relevant Files | Dependencies | Acceptance Criteria | Status |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| **P2-05** | Deduplicate `categoryColors` map and remove unused `src/components/ui/button.tsx` (or wire it) | **P2** | `categoryColors` is duplicated in `ProjectCard.tsx` and `ProjectModal.tsx`; `button.tsx` is unused | `src/components/shared/ProjectCard.tsx`, `src/components/shared/ProjectModal.tsx`, `src/components/ui/button.tsx` | None | Single shared `categoryColors` constant; no dead UI primitives | **Open** |
| **P2-06** | Add automated checks (schema validation for `projects.json`/`personal.json` + basic UI/component tests) | **P2** | No tests exist today to catch broken image paths or invalid JSON schemas | `public/data/projects.json`, `public/data/personal.json`, `package.json` | P0-01, P0-02 | Test script validates JSON data and core UI filtering/modal behavior | **Open** |
| **P3-03** | Archive or relocate root-level historical reports (`portfolio.txt`, `Portfolio Website Project Report.txt`, `portfolio-implementation-roadmap.md`, `lighthouse-*.json`) | **P3** | Keeps workspace root uncluttered | Workspace root, `docs/` | None | Historical files organized cleanly without breaking links | **Open** |

## 7. Completed Baseline (Verified in Source)

- **Core Layout & SEO:** `src/app/layout.tsx`, `src/app/globals.css`, `src/app/robots.ts`, `src/app/sitemap.ts`, `public/og-image.png`
- **Navbar & Mobile Drawer:** `src/components/shared/Navbar.tsx`
- **Hero & Status Widget:** `src/sections/HeroSection.tsx`
- **Skills Galaxy & Quick Reference:** `src/sections/SnapshotSection.tsx`, `src/components/tech/*`, `src/components/shared/SkillCardGrid.tsx`
- **Projects, Search, Filter & Modal:** `src/sections/LazyProjectsSection.tsx`, `src/sections/ProjectsSection.tsx`, `src/components/shared/ProjectCard.tsx`, `src/components/shared/ProjectModal.tsx`, `public/data/projects.json`, `public/images/projects/*.png` (all 10)
- **Architecture Showcase:** `src/sections/ArchitectureSection.tsx`
- **Contact & Resume:** `src/sections/ContactSection.tsx`, `public/data/personal.json`, `public/resume.pdf`

## 8. New Features & Optional Experiments (P4 — Post-Launch)

| ID | Description | Priority | Reason / Impact | Relevant Files | Dependencies | Acceptance Criteria | Status |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| **P4-01** | Command palette (`Ctrl+K` / `Cmd+K`) | **P4** | Fast keyboard navigation to sections, project modals, and résumé | `src/components/shared/`, `src/app/layout.tsx` | P1-01 | Opens via `Ctrl+K`/`Cmd+K`, filters projects & sections | **Planned** |
| **P4-02** | Hidden `/admin` panel with Vercel persistence | **P4** | Browser-based editing of `projects.json` / `personal.json` (requires KV/Supabase/GitHub API on Vercel) | `src/app/admin/`, `docs/ADMIN_VERCEL.md` | Owner persistence decision | Auth gate works; edits persist in production | **Planned** |
| **P4-03** | Server-fetched GitHub language & activity summary | **P4** | Live proof of coding activity without fake status widgets | `src/sections/`, `src/lib/` | None | Cached server fetch with graceful fallback | **Planned** |
| **P4-04** | Optional light/dark theme toggle (`next-themes`) | **P4** | Dark remains default; light mode optional | `src/app/globals.css`, `src/app/layout.tsx` | None | Theme switches cleanly with accessible contrast | **Planned** |
