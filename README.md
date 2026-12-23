# Nilanga Abhisheka Muthukumarana — Portfolio

A **Mission Control Dashboard** developer portfolio built with Next.js 16 (App Router), React 19, TypeScript, and Tailwind CSS v4. Designed to present full-stack, backend, enterprise, and AI/ML engineering work with interactive data visualizations and architectural breakdowns.

## Features

- **Hero & System Status Widget** (`src/sections/HeroSection.tsx`): Positioning headline, CTAs (`View Projects`, `Download Resume`), and an animated engineering status panel showing project/technology stats, current focus, availability, and local clock.
- **Interactive Skills Galaxy** (`src/sections/SnapshotSection.tsx`, `src/components/tech/TechGalaxy.tsx`): Viewport-gated `react-force-graph-2d` visualization grouping technologies by domain around a `CORE STACK` hub, with search, category filters, mobile bottom-sheet / desktop detail panel, reduced-motion fallback, and a linked `SkillCardGrid`.
- **Projects Showcase & Modal** (`src/sections/LazyProjectsSection.tsx`, `src/sections/ProjectsSection.tsx`): Lazy-loaded, searchable, filterable grid of 10 projects across 8 categories (`Full Stack`, `AI/ML`, `Backend`, `Frontend`, `Mobile`, `Enterprise`, `SaaS`, `Academic`), pagination, and a detail modal (`ProjectModal.tsx`) with overview, ASCII architecture, key features, challenges, and lessons learned.
- **Architecture Showcase** (`src/sections/ArchitectureSection.tsx`): Expandable cards pairing ASCII system diagrams with design rationale and tech stacks.
- **Career Timeline** (`src/sections/TimelineSection.tsx`): Vertical 2022–2026 milestone timeline (`#timeline`) with `prefers-reduced-motion` support.
- **GitHub Summary** (`src/sections/GitHubSummarySection.tsx`, `src/lib/github.ts`): Server-rendered open-source snapshot using GitHub's unauthenticated public REST API (60 req/hr policy limit per IP; 1h Next.js ISR revalidation), displaying account-level public repo count (incl. forks), primary language distribution across up to the first 100 returned non-fork owned repos (or forks if none exist), and 4 recently pushed repositories. Because fetch errors (`403`/`429`/`5xx`, timeouts, invalid JSON) are caught to render fallback UI, a failed regeneration caches that fallback until the next 1h revalidation.
- **Contact & Footer** (`src/sections/ContactSection.tsx`): Direct links to GitHub, LinkedIn, Email, and `/resume.pdf`.
- **Command Palette** (`src/components/shared/CommandPalette.tsx`, `src/lib/commandPalette.ts`): Zero-dependency `Ctrl+K` / `Cmd+K` keyboard dialog (plus desktop/mobile header triggers) for searching and jumping to sections, opening any project's detail modal (handling lazy mounting), and accessing résumé/GitHub/LinkedIn links from `personal.json`.
- **Theme Toggle** (`src/components/shared/ThemeToggle.tsx`, `src/lib/theme.ts`): Zero-dependency light/dark toggle in the navbar defaulting to dark, persisting explicit selection in `localStorage` with a pre-paint `<head>` script to prevent flashing, and applying a cool-slate light palette via `html.light` CSS tokens (while keeping the `#galaxy-canvas` starfield dark).
- **SEO & Crawling** (`src/app/layout.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts`): OpenGraph/Twitter metadata, `og-image.png`, `robots.txt` (disallowing `/admin/`), and `sitemap.xml`.

## Tech Stack

Verified from `package.json`:

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js `16.2.9` (App Router), React `19.2.4`, TypeScript `^5` |
| **Styling & UI** | Tailwind CSS `^4`, `@tailwindcss/postcss`, `tw-animate-css`, `shadcn` `^4.11.0`, `@base-ui/react` `^1.5.0`, `clsx`, `tailwind-merge`, `class-variance-authority` |
| **Animations** | Framer Motion `^12.40.0` |
| **Visualization** | `react-force-graph-2d` `^1.29.1` |
| **Icons** | `lucide-react` `^1.17.0`, `react-icons` `^5.6.0` |
| **Testing & CI** | Vitest `^4.1.12`, Testing Library (`react`, `user-event`, `jest-dom`), `jsdom` `^25.0.1`, Chrome CDP smoke script, GitHub Actions CI |
| **Linting** | ESLint `^9`, `eslint-config-next` `16.2.9` |

## Project Structure

```text
Portfolio/                        # Git & Next.js application root (origin/main)
├── .github/workflows/            # ci.yml (lint, typecheck, test, build)
├── docs/                         # Canonical project documentation & archive/
├── public/
│   ├── data/                     # personal.json, projects.json (source of truth)
│   ├── images/projects/          # 10 project cover WebPs
│   ├── og-image.png              # Social preview image (1200x630)
│   └── resume.pdf                # Downloadable resume
├── src/
│   ├── app/                      # layout.tsx, page.tsx, globals.css, robots.ts, sitemap.ts
│   ├── components/
│   │   ├── shared/               # Navbar, CommandPalette, ThemeToggle, ProjectCard, ProjectModal, SkillCard, SkillCardGrid
│   │   └── tech/                 # TechGalaxy, TechGalaxyCanvas, TechGalaxyPanel
│   ├── data/                     # personal.ts, projects.ts, skills.ts, techGraph.ts
│   ├── hooks/                    # useGalaxyPerformance.ts, useRevealOnScroll.ts
│   ├── lib/                      # commandPalette.ts, galaxyUtils.ts, github.ts, skillCategoryMap.ts, theme.ts, utils.ts
│   ├── sections/                 # HeroSection, SnapshotSection, LazyProjectsSection, ProjectsSection, ArchitectureSection, TimelineSection, GitHubSummarySection, ContactSection
│   └── types/                    # index.ts
├── tests/                        # unit/, components/, e2e/smoke.mjs, setup.ts
├── vitest.config.mts             # Vitest configuration
├── AGENTS.md                     # AI coding agent instructions
├── TASKS.md                      # Reconciled task list & roadmap
└── portfolio - ref/              # Local-only (untracked) earlier prototype (`portfolio-websitea/`) & historical docs
```

## Getting Started

### Prerequisites

- Node.js 20+ (per `@types/node: ^20`) and `npm`

### Installation & Commands

```bash
# Install dependencies
npm install

# Start development server (http://localhost:3000)
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Run ESLint
npm run lint

# Run TypeScript typecheck
npx tsc --noEmit

# Run unit & component tests (Vitest + Testing Library)
npm test

# Run tests in watch mode
npm run test:watch

# Run browser smoke test against a running server (http://localhost:3000)
npm run test:e2e

# Analyze production bundle (Turbopack-native, opt-in)
npm run analyze
```

### Testing & CI

- **Unit & Component Tests (`npm test`):** Runs Vitest (`vitest.config.mts`) in `jsdom` (46 tests across 11 files) covering JSON/asset integrity and WCAG AA badge contrast (`tests/unit/dataIntegrity.test.ts`), pure utilities (`tests/unit/{commandPalette,galaxyUtils,github,theme}.test.ts`), and interactive components (`tests/components/{ArchitectureSection,CommandPalette,GitHubSummarySection,Navbar,ProjectsSection,ThemeToggle}.test.tsx`).
- **Browser Smoke Test (`npm run test:e2e`):** Runs `tests/e2e/smoke.mjs` via local Chrome/Chromium CDP against a running `next start -p 3000` server (set `CHROME_PATH` if Chrome is not in a standard location).
- **CI (`.github/workflows/ci.yml`):** Runs `npm ci`, `npm run lint`, `npx tsc --noEmit`, `npm test`, and `npm run build` on pushes and pull requests to `main`.

### Environment Variables

No environment variables are currently required to run or deploy the public site. If a `/admin` route is added in the future, `ADMIN_PASSPHRASE` (and optional storage keys) will be required — see [docs/ADMIN_VERCEL.md](docs/ADMIN_VERCEL.md).

## Deployment

Designed for deployment on **Vercel**:
- Content is stored in `public/data/projects.json` and `public/data/personal.json` and imported at build time via `src/data/projects.ts` and `src/data/personal.ts`.
- `GitHubSummarySection` fetches GitHub's unauthenticated public REST API server-side with 1-hour ISR revalidation (`revalidate: 3600`).
- Updating portfolio project/personal content currently requires editing the JSON files and pushing to `main` on GitHub.

## Documentation

- [Comprehensive Project Report](docs/PROJECT_REPORT.md) — Full architecture, feature inventory, data flow, and technical audit
- [Quick Reference (`docs/INFORMATION.md`)](docs/INFORMATION.md) — Concise guide to how the site works and how to update content
- [Tasks & Roadmap (`TASKS.md`)](TASKS.md) — Prioritized bugs, fixes, and feature roadmap
- [UI/UX Recommendations](docs/UI_UX_RECOMMENDATIONS.md) — Evaluated UX recommendations for the current site
- [Mobile QA & Lighthouse](docs/MOBILE_QA.md) — Mobile audit baseline and performance notes
- [Performance Audit](docs/PERFORMANCE_AUDIT.md) — Detailed Lighthouse metrics, image audit, and diagnostics
- [Historical Archive](docs/archive/README.md) — Archived early drafts and planning snapshots
- [Admin Panel on Vercel](docs/ADMIN_VERCEL.md) — Future admin persistence options
- [Agent Instructions (`AGENTS.md`)](AGENTS.md) — Rules for AI coding sessions
