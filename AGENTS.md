<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Portfolio Project — AI Agent Instructions

## 1. Project Context

- **What this is:** Nilanga Abhisheka Muthukumarana's developer portfolio, styled as a **Mission Control Dashboard** (`#0a0a0a` dark theme, `#3b82f6` blue / `#06b6d4` cyan accents).
- **Application & Git root:** The workspace root (`/`) is both the Git repository root (`https://github.com/NilangaAbhisheka/Portfolio`, branch `main`) and the Next.js application root.
- **Ignore reference copy:** `portfolio - ref/` (including `portfolio - ref/portfolio-websitea/`) is an untracked, earlier prototype. Do not edit it or treat it as the active site.
- **Current stack (`package.json`):** Next.js `16.2.9` (App Router), React `19.2.4`, TypeScript `^5`, Tailwind CSS `^4` (CSS-first config in `src/app/globals.css`), Framer Motion `^12.40.0`, `react-force-graph-2d` `^1.29.1`, `lucide-react`, `react-icons`.
- **Conventions:** Path alias `@/*` maps to `./src/*`. Content is driven by typed JSON in `public/data/`.

## 2. Essential Files & Directories

- **App & SEO:** `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`, `src/app/robots.ts`, `src/app/sitemap.ts`
- **Sections:** `src/sections/` (`HeroSection.tsx`, `SnapshotSection.tsx`, `LazyProjectsSection.tsx`, `ProjectsSection.tsx`, `ArchitectureSection.tsx`, `TimelineSection.tsx`, `GitHubSummarySection.tsx`, `ContactSection.tsx`)
- **Shared Components:** `src/components/shared/` (`Navbar.tsx`, `CommandPalette.tsx`, `ThemeToggle.tsx`, `ProjectCard.tsx`, `ProjectModal.tsx`, `SkillCard.tsx`, `SkillCardGrid.tsx`)
- **Tech Galaxy:** `src/components/tech/` (`TechGalaxy.tsx`, `TechGalaxyCanvas.tsx`, `TechGalaxyPanel.tsx`)
- **Data & Types:** `public/data/projects.json`, `public/data/personal.json`, `src/data/{projects,personal,skills,techGraph}.ts`, `src/types/index.ts`
- **Hooks & Utils:** `src/hooks/{useGalaxyPerformance,useRevealOnScroll}.ts`, `src/lib/{commandPalette,galaxyUtils,github,skillCategoryMap,theme,utils}.ts`
- **Tests & CI:** `tests/` (`setup.ts`, `unit/`, `components/`, `e2e/smoke.mjs`), `vitest.config.mts`, `.github/workflows/ci.yml`
- **Static Assets:** `public/images/projects/*.webp` (10 images), `public/og-image.png`, `public/resume.pdf`
- **Documentation:** `README.md`, `TASKS.md`, `docs/{PROJECT_REPORT,INFORMATION,UI_UX_RECOMMENDATIONS,MOBILE_QA,PERFORMANCE_AUDIT,ADMIN_VERCEL}.md`, `docs/archive/`

## 3. Development Workflow

1. Inspect existing files and imports before making edits.
2. Check if a utility, type, or component already exists (`src/lib/`, `src/types/index.ts`, `src/components/shared/`).
3. Follow existing naming, styling, and data patterns; make the smallest correct change.
4. Do not add new npm dependencies unless explicitly requested.
5. Run relevant validation (`npx eslint src`, `npx tsc --noEmit`, `npm run build` when appropriate).
6. Report exactly what changed, what was run, and what passed or failed.

## 4. Architecture & Coding Rules

- **TypeScript:** Keep `strict: true` clean; avoid `any` and keep interfaces in `src/types/index.ts`.
- **React 19 & Hooks:** Avoid synchronous `setState` inside `useEffect` (`react-hooks/set-state-in-effect`) and avoid mutating props/objects directly in render/callbacks (`react-hooks/immutability`).
- **Next.js App Router:** Keep `src/app/page.tsx` and `src/app/layout.tsx` as Server Components; add `'use client';` only to interactive components. Use `next/image` for project images and `next/dynamic` (`ssr: false`) for canvas/heavy client libraries.
- **Tailwind CSS v4:** Tokens live in `src/app/globals.css` (`@theme inline`). Do not create a Tailwind v3 `tailwind.config.ts`.
- **Data Management:** Keep project and personal content in `public/data/projects.json` and `public/data/personal.json` rather than hardcoding copy in components.
- **Performance & SEO:** Preserve viewport-gating (`IntersectionObserver` in `SnapshotSection.tsx` and `LazyProjectsSection.tsx`). Keep `robots.ts`, `sitemap.ts`, and `layout.tsx` metadata accurate.

## 5. Portfolio-Specific Rules

- Preserve the Mission Control visual identity (`#0a0a0a`, `#111111`, `#262626`, `#3b82f6`, `#06b6d4`) unless a redesign is requested.
- **Never** invent achievements, metrics, project details, or experience.
- **Never** add fake real-time system monitors or simulated activity feeds.
- Keep interactions purposeful (search, filtering, modal details, graph exploration), not decorative.
- Ensure all external links, GitHub URLs, and `/resume.pdf` resolve cleanly.
- Respect `prefers-reduced-motion` (as implemented in `useGalaxyPerformance.ts`, `useRevealOnScroll.ts`, `HeroSection.tsx`, and `src/app/globals.css`).
- Maintain keyboard accessibility (`Escape` to close modals, proper `aria-label`s, focus management, 44px mobile touch targets).

## 6. Quality & Testing Requirements

- Run `npm run lint` (or `npx eslint src`), `npx tsc --noEmit`, and `npm test` (`portfolio - ref/` and `.dist/` are excluded in `eslint.config.mjs` and `tsconfig.json`).
- Run `npm run build` after code changes that affect bundling, routing, or types (and `npm run test:e2e` against a running `next start -p 3000` server when browser smoke verification is needed).
- For UI changes, verify both mobile (`375px`) and desktop layouts and check that `public/images/projects/*.webp` and `public/data/*.json` references remain valid.
- **Never** claim a check passed if it was not run; report actual command output and errors.

## 7. Change Safety

- Do not rewrite working components or refactor unrelated files without a clear reason.
- Do not remove features or silently alter portfolio content without approval.
- Do not commit secrets or `.env*` files.
- Check `git status` before and after significant changes.
- Ask for clarification before making consequential architectural or product decisions.

## 8. Documentation Maintenance

Update the relevant documentation whenever:
- Features are added, wired, or removed (`README.md`, `docs/PROJECT_REPORT.md`, `TASKS.md`)
- Architecture, dependencies, or scripts change (`README.md`, `docs/PROJECT_REPORT.md`, `AGENTS.md`)
- Known issues are resolved or discovered (`TASKS.md`)
- Mobile/Lighthouse metrics change (`docs/MOBILE_QA.md`)

Documentation must always describe **actual implemented behavior**, never planned behavior as if it were live.
