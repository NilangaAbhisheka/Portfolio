# UI/UX Evaluation & Recommendations (Current Portfolio)

**Evaluated Target:** `origin/main` (Mission Control Dashboard Portfolio)  
**Last Updated:** December 11, 2026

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
| **Interactive Command Terminal** | **3. Relevant but needs redesign** | Typing commands in a Hero terminal adds friction for recruiters. A **Cmd+K Command Palette** (`cmdk`) for jumping to sections, opening project modals, and downloading the résumé solves navigation speed cleanly without hiding content. |
| **Interactive Gemini API Chatbot** | **6. Requires owner decision** | Helps visitors ask natural-language questions, but adds API cost/rate-limiting, prompt-maintenance, and backend complexity when `ProjectModal` + `SkillCardGrid` already surface details directly. |
| **Model Benchmark Dashboard** | **5. Not suitable for this portfolio** | Current portfolio positions Nilanga as a **Software Engineer / Full-Stack + AI/ML** builder (not solely an LLM prompt tuner); `ArchitectureSection` and `ProjectModal` challenges/lessons are stronger proof. |
| **Neon Orange / Red Theme Swap** | **5. Not suitable** | `#0a0a0a` + `#3b82f6` / `#06b6d4` is cohesive, readable, and matches the Mission Control identity. |

---

## 2. Current Design System & UX Strengths

- **Cohesive Visual Hierarchy:** `#0a0a0a` background, `#111111` cards, `#262626` borders, `#3b82f6` / `#06b6d4` accents, and `Inter` + `Geist_Mono` typography (`src/app/globals.css`).
- **Immediate Clarity (10-Second Test):** `HeroSection.tsx` renders the name, role badge, value proposition, and primary CTAs (`View Projects`, `Download Resume`) immediately without fade-in delay.
- **Depth Without Clutter:** `ProjectModal.tsx` keeps the 3-column grid scannable while offering deep architectural details (overview, ASCII diagram, highlights, challenges, lessons learned).
- **Dual-Mode Skills Exploration:** `TechGalaxy.tsx` offers interactive exploration, while `SkillCardGrid.tsx` provides an instant, scannable fallback (and `prefers-reduced-motion` support).

## 3. Verified UX Weaknesses

1. **Orphaned Timeline Section:** `04 / Architecture Showcase` jumps to `06 / Contact` (`page.tsx` omits `TimelineSection.tsx` and `Navbar.tsx` omits `#timeline`).
2. **Modal Focus & Dialog Semantics:** `ProjectModal.tsx` lacks `role="dialog"`, `aria-modal="true"`, and focus trapping/restoration on close.
3. **Inconsistent Touch Targets:** `TechGalaxy.tsx` filter pills use `min-h-11` (44px), whereas `ProjectsSection.tsx` category filter pills use `py-1.5` (smaller than 44px on mobile).
4. **Card Click Accessibility:** `ProjectCard.tsx` attaches `onClick` to `<article>` without keyboard semantics (only the inner `View Details` button is focusable).

## 4. Accessibility, Mobile & Performance-Aware Recommendations

- **Accessibility:** Add `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, and focus management to `ProjectModal.tsx`; add `aria-label` to search inputs in `ProjectsSection.tsx` and `TechGalaxy.tsx`.
- **Mobile:** Increase `ProjectsSection.tsx` filter pill tap height (`min-h-11` or `min-h-[40px]` on mobile) and ensure horizontal/wrap spacing stays clean at 375px.
- **Performance-Aware Motion:** Replace nested `framer-motion` variants in `HeroSection.tsx` (right-hand System Status widget) with lightweight CSS keyframes/transitions (matching `Navbar.tsx`) to reduce initial JS execution and improve mobile LCP/TBT.

## 5. Content & Presentation Improvements

- **Wire `personal.json` everywhere:** `HeroSection.tsx` and `Navbar.tsx` should read title, tagline, and resume URL from `personal.json` so all personal metadata has one source of truth.
- **Add Live Demo links where available:** `projects.json` supports `liveUrl`, and `ProjectCard`/`ProjectModal` already render it conditionally, but none of the 10 projects currently include a `liveUrl`.

## 6. Recommended Future Enhancements vs. Ideas Not Recommended

- **Recommended:**
  - **Cmd+K Command Palette** (`TASKS.md` `P4-01`): High utility for power users/recruiters to jump to projects or download the résumé.
  - **Live GitHub Activity / Language Summary** (`TASKS.md` `P4-03`): Server-fetched with caching/revalidation; reinforces engineering activity with zero fake status indicators.
- **Not Recommended:**
  - **Fake real-time agent/system simulations** (`AgentControlRoom`): Adds visual noise without real engineering proof.
  - **Heavy 3D WebGL backgrounds on landing:** Hurts mobile battery and Lighthouse Performance (already experienced in `portfolio-websitea/`).
