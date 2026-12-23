# Project Quick Reference (`docs/INFORMATION.md`)

> For the full architectural breakdown, see [PROJECT_REPORT.md](PROJECT_REPORT.md).  
> *(Note: An earlier brainstorming transcript for the `portfolio-websitea` prototype remains at `portfolio - ref/portfolio-websitea/information.md` for historical reference.)*

## What This Project Is

Nilanga Abhisheka Muthukumarana's developer portfolio built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**, styled as a **Mission Control Dashboard** (`#0a0a0a` default dark theme with an optional cool-slate light theme toggled via `ThemeToggle`).

## How It Works

1. `src/app/page.tsx` renders the single-page portfolio: `Navbar` → `HeroSection` → `SnapshotSection` (`TechGalaxy`) → `LazyProjectsSection` (`ProjectsSection`) → `ArchitectureSection` → `TimelineSection` → `GitHubSummarySection` → `ContactSection`, alongside the global `CommandPalette` sibling.
2. Heavy sections (`TechGalaxy` using `react-force-graph-2d`, and `ProjectsSection` using `framer-motion` layout animations) are deferred via `IntersectionObserver` + `next/dynamic` until scrolled near or prepared by anchor navigation (`portfolio:prepare-anchor`).
3. Project and personal content comes from JSON files in `public/data/` loaded via typed wrappers in `src/data/`.
4. `GitHubSummarySection` is an async Server Component that fetches GitHub's unauthenticated public REST API (`src/lib/github.ts`) with 1-hour Next.js ISR revalidation (`revalidate: 3600`) and graceful fallback UI on rate limits or errors.

## Where Key Functionality Lives

| Area | Files |
| :--- | :--- |
| **Root Layout, Theme Init & SEO** | `src/app/layout.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts` |
| **Design Tokens & Animations** | `src/app/globals.css` |
| **Navigation & Theme Toggle** | `src/components/shared/Navbar.tsx`, `src/components/shared/ThemeToggle.tsx`, `src/lib/theme.ts` |
| **Command Palette (`Ctrl+K` / `Cmd+K`)** | `src/components/shared/CommandPalette.tsx`, `src/lib/commandPalette.ts` |
| **Hero & Status Widget** | `src/sections/HeroSection.tsx` |
| **Skills Galaxy & Quick Reference** | `src/sections/SnapshotSection.tsx`, `src/components/tech/*`, `src/lib/galaxyUtils.ts`, `src/components/shared/SkillCardGrid.tsx` |
| **Projects & Detail Modal** | `src/sections/LazyProjectsSection.tsx`, `src/sections/ProjectsSection.tsx`, `src/components/shared/ProjectCard.tsx`, `src/components/shared/ProjectModal.tsx` |
| **Architecture Showcase** | `src/sections/ArchitectureSection.tsx` |
| **Career Timeline** | `src/sections/TimelineSection.tsx` |
| **GitHub Summary (1h ISR)** | `src/sections/GitHubSummarySection.tsx`, `src/lib/github.ts` |
| **Contact & Footer** | `src/sections/ContactSection.tsx` |

## How to Make Common Changes

- **Add or edit a project:** Edit `public/data/projects.json` (matching the `Project` interface in `src/types/index.ts`) and place cover images in `public/images/projects/` (`.webp`). Projects with `"architecture"` automatically appear in `ArchitectureSection`, and all projects appear automatically in `CommandPalette`.
- **Update bio, stats, focus, name, tagline, or social/résumé links:** Edit `public/data/personal.json`. `HeroSection.tsx`, `Navbar.tsx`, `CommandPalette.tsx`, `ContactSection.tsx`, and `GitHubSummarySection.tsx` (username derived from `links.github`) all read from this single source of truth.
- **Update skills or tech graph nodes:** Edit `src/data/skills.ts` and `src/data/techGraph.ts`.
- **Update category badge colors:** Edit `categoryColors` / `DEFAULT_CATEGORY_COLOR` in `src/data/projects.ts` (keep light-mode contrast `>= 4.5:1` and preserve `dark:text-[#...]`).
- **Update theme palette tokens:** Edit `src/app/globals.css` (`@theme inline` and `html.light` rules) and `src/lib/theme.ts`.
- **Update résumé:** Replace `public/resume.pdf`.

## Documentation Map

- [README.md](../README.md) — Setup, scripts, stack, and overview
- [PROJECT_REPORT.md](PROJECT_REPORT.md) — Comprehensive technical & feature report
- [TASKS.md](../TASKS.md) — Prioritized bugs, fixes, and roadmap
- [UI_UX_RECOMMENDATIONS.md](UI_UX_RECOMMENDATIONS.md) — UX evaluation & recommendations
- [MOBILE_QA.md](MOBILE_QA.md) — Mobile QA & historical Lighthouse notes
- [PERFORMANCE_AUDIT.md](PERFORMANCE_AUDIT.md) — Historical Lighthouse metrics, image audit, and diagnostics
- [archive/README.md](archive/README.md) — Archived early drafts and planning snapshots
- [ADMIN_VERCEL.md](ADMIN_VERCEL.md) — Future `/admin` persistence options
- [AGENTS.md](../AGENTS.md) — Instructions for AI coding agents
