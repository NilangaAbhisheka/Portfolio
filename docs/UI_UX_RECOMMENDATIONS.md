# UI/UX Evaluation & Recommendations (Current Portfolio)

**Evaluated Target:** `origin/main` (Mission Control Dashboard Portfolio)  
**Last Updated:** December 23, 2026

> **Historical Context:** The original `portfolio_ui_ux_recommendations.md` (preserved in `portfolio - ref/portfolio_ui_ux_recommendations.md`) was written for the earlier `portfolio-websitea/` prototype ("AI Systems Engineer / DASUN.AI" with a 3D Three.js background and `AgentControlRoom`). This document evaluates those proposals against the **actual current implementation** and outlines practical UX improvements.

---

## 1. Evaluation of Prior Recommendations (`portfolio_ui_ux_recommendations.md`)

| Prior Recommendation | Classification | Rationale Against Current Codebase |
| :--- | :--- | :--- |
| **Mobile Navigation Drawer** | **1. Already implemented** | `src/components/shared/Navbar.tsx` includes a responsive mobile toggle (`h-11 w-11`) and CSS-animated drawer (`.nav-drawer-enter`). |
| **Replace `href="#"` Static Links** | **1. Already implemented** | `public/data/personal.json` and `public/data/projects.json` contain real GitHub, LinkedIn, Email, and `/resume.pdf` links. |
| **3D Canvas Tab-Visibility Throttling** | **4. Obsolete / superseded** | `origin/main` replaced the Three.js `NeuralNetwork` with a 2D `react-force-graph-2d` `TechGalaxyCanvas` that pauses on `IntersectionObserver` exit and engine stop, plus a `prefers-reduced-motion` fallback. |
| **Positioning Headline & Terminal Copy** | **4. Obsolete / superseded** | `origin/main` intentionally adopted the "Mission Control Dashboard" aesthetic (inspired by Linear/Vercel) rather than a cyberpunk AI Lab theme. |
| **Agent Control Room Simulator** | **5. Not suitable for this portfolio** | Solves no real visitor problem here; a fake looping simulation risks looking gimmicky compared to real project architectures and case studies. |
| **Interactive Command Terminal** | **1. Implemented as Command Palette (`P4-01`)** | Replaced the prototype Hero terminal idea with a zero-dependency `Ctrl+K` / `Cmd+K` `CommandPalette.tsx` for jumping to sections, opening project modals, and accessing résumé/social links. |
| **Interactive Gemini API Chatbot** | **6. Requires owner decision** | Helps visitors ask natural-language questions, but adds API cost/rate-limiting, prompt-maintenance, and backend complexity when `ProjectModal` + `SkillCardGrid` already surface details directly. |
| **Model Benchmark Dashboard** | **5. Not suitable for this portfolio** | Current portfolio positions Nilanga as a **Software Engineer / Full-Stack + AI/ML** builder (not solely an LLM prompt tuner); `ArchitectureSection` and `ProjectModal` challenges/lessons are stronger proof. |
| **Neon Orange / Red Theme Swap** | **5. Not suitable** | `#0a0a0a` + `#3b82f6` / `#06b6d4` is cohesive, readable, and matches the Mission Control identity. |

---

## 2. Current Design System & UX Strengths

- **Cohesive Visual Hierarchy:** `#0a0a0a` background, `#111111` cards, `#262626` borders, `#3b82f6` / `#06b6d4` accents, and `Inter` + `Geist_Mono` typography (`src/app/globals.css`).
- **Immediate Clarity (10-Second Test):** `HeroSection.tsx` renders the name, role badge, value proposition, and primary CTAs (`View Projects`, `Download Resume`) immediately without fade-in delay.
- **Depth Without Clutter:** `ProjectModal.tsx` keeps the 3-column grid scannable while offering deep architectural details (overview, ASCII diagram, highlights, challenges, lessons learned).
- **Dual-Mode Skills Exploration:** `TechGalaxy.tsx` offers interactive exploration, while `SkillCardGrid.tsx` provides an instant, scannable fallback (and `prefers-reduced-motion` support).

## 3. Previously Identified UX Weaknesses (All Resolved)

1. **Orphaned Timeline Section — Resolved (`P1-01`):** `TimelineSection.tsx` (`05 / Career Timeline`) is wired into `src/app/page.tsx` and `Navbar.tsx` (`#timeline`).
2. **Modal Focus & Dialog Semantics — Resolved (`P1-04`):** `ProjectModal.tsx` includes `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-describedby`, `Tab`/`Shift+Tab` focus trap, `Escape` close, `<main>` `inert`/`aria-hidden`, scrollbar compensation, and focus restoration.
3. **Inconsistent Touch Targets — Resolved (`P2-02`):** `ProjectsSection.tsx` filter buttons now use `min-h-11 min-w-11` (`44×44` CSS px) on mobile with `aria-pressed`.
4. **Card Click Accessibility — Resolved (`P2-02`):** `ProjectCard.tsx` removed `<article onClick>` in favor of a semantic stretched `View details for <title>` `<button>` with `relative z-10` sibling links.

## 4. Accessibility, Mobile & Performance-Aware Status

- **Accessibility (Completed):** `ProjectModal.tsx` dialog/focus management (`P1-04`), Hero CTA WCAG AA contrast (`P1-06`), `aria-label` on search inputs (`P2-01`), stretched-button `ProjectCard` semantics (`P2-02`), `CommandPalette.tsx` combobox/dialog semantics (`P4-01`), `aria-hidden="true"` on decorative GitHub language bars (`P4-03`), and `ThemeToggle.tsx` + WCAG AA light-mode category badge contrast (`P4-04`).
- **Mobile (Completed):** `44×44` mobile touch targets across `Navbar` controls, `ThemeToggle`, `ProjectsSection` filters, and `TechGalaxy` pills; `0` horizontal overflow verified across `320×568`–`1440×900`.
- **Performance-Aware Motion (Completed):** Eager sections (`HeroSection`, `ArchitectureSection`, `TimelineSection`, `ContactSection`) replaced `framer-motion` with CSS animations + progressive-enhancement `useRevealOnScroll` (`P2-03`).

## 5. Content & Presentation Improvements

- **Wire `personal.json` everywhere — Completed (`P1-03`):** `HeroSection.tsx`, `Navbar.tsx`, `CommandPalette.tsx`, `ContactSection.tsx`, and `GitHubSummarySection.tsx` all read from `public/data/personal.json`.
- **Add Live Demo links where available — Open:** `projects.json` supports `liveUrl`, and `ProjectCard`/`ProjectModal` already render it conditionally, but none of the 10 projects currently include a `liveUrl`. Add verified URLs only when live deployments exist.

## 6. Completed Enhancements vs. Ideas Not Recommended

- **Implemented (`Done`):**
  - **Cmd+K Command Palette** (`TASKS.md` `P4-01`): Zero-dependency keyboard navigation to sections, project modals, and résumé/social links.
  - **Server-Fetched GitHub Summary** (`TASKS.md` `P4-03`): Public REST API with 1h ISR caching and graceful fallback; zero fake status indicators.
  - **Optional Light/Dark Theme Toggle** (`TASKS.md` `P4-04`): Dark default with cool-slate light palette, `localStorage` persistence, and pre-paint init script.
- **Not Recommended:**
  - **Fake real-time agent/system simulations** (`AgentControlRoom`): Adds visual noise without real engineering proof.
  - **Heavy 3D WebGL backgrounds on landing:** Hurts mobile battery and Lighthouse Performance (already experienced in `portfolio-websitea/`).
