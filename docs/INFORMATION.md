# Project Quick Reference (`docs/INFORMATION.md`)

> For the full architectural breakdown, see [PROJECT_REPORT.md](PROJECT_REPORT.md).  
> *(Note: An earlier brainstorming transcript for the `portfolio-websitea` prototype remains at `portfolio - ref/portfolio-websitea/information.md` for historical reference.)*

## What This Project Is

Nilanga Abhisheka Muthukumarana's developer portfolio built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**, styled as a dark **Mission Control Dashboard** (`#0a0a0a`).

## How It Works

1. `src/app/page.tsx` renders the single-page portfolio: `Navbar` → `HeroSection` → `SnapshotSection` (`TechGalaxy`) → `LazyProjectsSection` (`ProjectsSection`) → `ArchitectureSection` → `ContactSection`.
2. Heavy sections (`TechGalaxy` using `react-force-graph-2d`, and `ProjectsSection` using `framer-motion` layout animations) are deferred via `IntersectionObserver` + `next/dynamic` until scrolled near.
3. Content comes from static JSON files in `public/data/` loaded via typed wrappers in `src/data/`.

## Where Key Functionality Lives

| Area | Files |
| :--- | :--- |
| **Root Layout & SEO** | `src/app/layout.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts` |
| **Design Tokens & Animations** | `src/app/globals.css` |
| **Navigation** | `src/components/shared/Navbar.tsx` |
| **Hero & Status Widget** | `src/sections/HeroSection.tsx` |
| **Skills Galaxy & Quick Reference** | `src/sections/SnapshotSection.tsx`, `src/components/tech/*`, `src/lib/galaxyUtils.ts`, `src/components/shared/SkillCardGrid.tsx` |
| **Projects & Detail Modal** | `src/sections/LazyProjectsSection.tsx`, `src/sections/ProjectsSection.tsx`, `src/components/shared/ProjectCard.tsx`, `src/components/shared/ProjectModal.tsx` |
| **Architecture Showcase** | `src/sections/ArchitectureSection.tsx` |
| **Timeline (Currently Unwired)** | `src/sections/TimelineSection.tsx` |
| **Contact & Footer** | `src/sections/ContactSection.tsx` |

## How to Make Common Changes

- **Add or edit a project:** Edit `public/data/projects.json` (matching the `Project` interface in `src/types/index.ts`) and place cover images in `public/images/projects/`. Projects with `"architecture"` automatically appear in `ArchitectureSection`.
- **Update bio, stats, focus, or social links:** Edit `public/data/personal.json`. *(Note: `HeroSection.tsx` and `Navbar.tsx` currently hardcode name/tagline/resume path—see `TASKS.md` `P1-04`.)*
- **Update skills or tech graph nodes:** Edit `src/data/skills.ts` and `src/data/techGraph.ts`.
- **Update résumé:** Replace `public/resume.pdf`.

## Documentation Map

- [README.md](../README.md) — Setup, scripts, stack, and overview
- [PROJECT_REPORT.md](PROJECT_REPORT.md) — Comprehensive technical & feature report
- [TASKS.md](../TASKS.md) — Prioritized bugs, fixes, and roadmap
- [UI_UX_RECOMMENDATIONS.md](UI_UX_RECOMMENDATIONS.md) — UX evaluation & recommendations
- [MOBILE_QA.md](MOBILE_QA.md) — Mobile & Lighthouse audit notes
- [ADMIN_VERCEL.md](ADMIN_VERCEL.md) — Future `/admin` persistence options
- [AGENTS.md](../AGENTS.md) — Instructions for AI coding agents
