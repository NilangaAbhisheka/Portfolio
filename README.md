# Nilanga Abhisheka Muthukumarana — Portfolio

A **Mission Control Dashboard** developer portfolio built with Next.js 16 (App Router), React 19, TypeScript, and Tailwind CSS v4. Designed to present full-stack, backend, enterprise, and AI/ML engineering work with interactive data visualizations and architectural breakdowns.

## Features

- **Hero & System Status Widget** (`src/sections/HeroSection.tsx`): Positioning headline, CTAs (`View Projects`, `Download Resume`), and an animated engineering status panel showing project/technology stats, current focus, availability, and local clock.
- **Interactive Skills Galaxy** (`src/sections/SnapshotSection.tsx`, `src/components/tech/TechGalaxy.tsx`): Viewport-gated `react-force-graph-2d` visualization grouping technologies by domain around a `CORE STACK` hub, with search, category filters, mobile bottom-sheet / desktop detail panel, reduced-motion fallback, and a linked `SkillCardGrid`.
- **Projects Showcase & Modal** (`src/sections/LazyProjectsSection.tsx`, `src/sections/ProjectsSection.tsx`): Lazy-loaded, searchable, filterable grid of 10 projects across 8 categories (`Full Stack`, `AI/ML`, `Backend`, `Frontend`, `Mobile`, `Enterprise`, `SaaS`, `Academic`), pagination, and a detail modal (`ProjectModal.tsx`) with overview, ASCII architecture, key features, challenges, and lessons learned.
- **Architecture Showcase** (`src/sections/ArchitectureSection.tsx`): Expandable cards pairing ASCII system diagrams with design rationale and tech stacks.
- **Contact & Footer** (`src/sections/ContactSection.tsx`): Direct links to GitHub, LinkedIn, Email, and `/resume.pdf`.
- **SEO & Crawling** (`src/app/layout.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts`): OpenGraph/Twitter metadata, `og-image.png`, `robots.txt` (disallowing `/admin/`), and `sitemap.xml`.

> **Note:** `src/sections/TimelineSection.tsx` exists in the source tree (`05 / Career Timeline`) but is not currently wired into `src/app/page.tsx` or `Navbar.tsx`.

## Tech Stack

Verified from `package.json`:

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js `16.2.9` (App Router), React `19.2.4`, TypeScript `^5` |
| **Styling & UI** | Tailwind CSS `^4`, `@tailwindcss/postcss`, `tw-animate-css`, `shadcn` `^4.11.0`, `@base-ui/react` `^1.5.0`, `clsx`, `tailwind-merge`, `class-variance-authority` |
| **Animations** | Framer Motion `^12.40.0` |
| **Visualization** | `react-force-graph-2d` `^1.29.1` |
| **Icons** | `lucide-react` `^1.17.0`, `react-icons` `^5.6.0` |
| **Linting** | ESLint `^9`, `eslint-config-next` `16.2.9` |

## Project Structure

```text
Portfolio/                        # Git & Next.js application root (origin/main)
├── docs/                         # Canonical project documentation
├── public/
│   ├── data/                     # personal.json, projects.json (source of truth)
│   ├── images/projects/          # 10 project cover PNGs
│   ├── og-image.png              # Social preview image (1200x630)
│   └── resume.pdf                # Downloadable resume
├── src/
│   ├── app/                      # layout.tsx, page.tsx, globals.css, robots.ts, sitemap.ts
│   ├── components/
│   │   ├── shared/               # Navbar, ProjectCard, ProjectModal, SkillCard, SkillCardGrid
│   │   ├── tech/                 # TechGalaxy, TechGalaxyCanvas, TechGalaxyPanel
│   │   └── ui/                   # button.tsx (shadcn/base-ui)
│   ├── data/                     # personal.ts, projects.ts, skills.ts, techGraph.ts
│   ├── hooks/                    # useGalaxyPerformance.ts
│   ├── lib/                      # galaxyUtils.ts, skillCategoryMap.ts, utils.ts
│   ├── sections/                 # HeroSection, SnapshotSection, LazyProjectsSection, ProjectsSection, ArchitectureSection, TimelineSection, ContactSection
│   └── types/                    # index.ts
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

# Run ESLint (note: see TASKS.md P0-01/P0-02 for current lint issues)
npm run lint
```

### Environment Variables

No environment variables are currently required to run or deploy the public site. If a `/admin` route is added in the future, `ADMIN_PASSPHRASE` (and optional storage keys) will be required — see [docs/ADMIN_VERCEL.md](docs/ADMIN_VERCEL.md).

## Deployment

Designed for deployment on **Vercel**:
- Content is stored in `public/data/projects.json` and `public/data/personal.json` and imported at build time via `src/data/projects.ts` and `src/data/personal.ts`.
- Updating content currently requires editing the JSON files and pushing to `main` on GitHub.

## Documentation

- [Comprehensive Project Report](docs/PROJECT_REPORT.md) — Full architecture, feature inventory, data flow, and technical audit
- [Quick Reference (`docs/INFORMATION.md`)](docs/INFORMATION.md) — Concise guide to how the site works and how to update content
- [Tasks & Roadmap (`TASKS.md`)](TASKS.md) — Prioritized bugs, fixes, and feature roadmap
- [UI/UX Recommendations](docs/UI_UX_RECOMMENDATIONS.md) — Evaluated UX recommendations for the current site
- [Mobile QA & Lighthouse](docs/MOBILE_QA.md) — Mobile audit baseline and performance notes
- [Admin Panel on Vercel](docs/ADMIN_VERCEL.md) — Future admin persistence options
- [Agent Instructions (`AGENTS.md`)](AGENTS.md) — Rules for AI coding sessions
