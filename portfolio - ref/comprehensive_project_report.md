> **Historical Reference Only:** This report documents the earlier untracked `portfolio-websitea` prototype (`H.A. Dasun Charuka` / `DASUN.AI`). For the active GitHub portfolio (`origin/main`), see [docs/PROJECT_REPORT.md](../docs/PROJECT_REPORT.md).

# Comprehensive Developer Report: AI Systems Portfolio Customization Guide
**Target Audience:** Developer / Portfolio Owner (Customization Base)  
**Project Folder:** `portfolio-websitea`  
**Current Architecture:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, React Three Fiber, Framer Motion

---

## Table of Contents
1. [Personal Branding Customization Matrix (Quick Find & Replace)](#1-personal-branding-customization-matrix-quick-find--replace)
2. [Technology Stack & Dependencies](#2-technology-stack--dependencies)
3. [Project Directory Structure](#3-project-directory-structure)
4. [Styling & Design System Configurations](#4-styling--design-system-configurations)
5. [Component-by-Component Reference (Deep-Dive)](#5-component-by-component-reference-deep-dive)
6. [Interactive Subsystems & Logic Flow](#6-interactive-subsystems--logic-flow)
7. [Developer Modification Guide](#7-developer-modification-guide)
   - [How to add/edit a Project](#how-to-addedit-a-project)
   - [How to add/edit Skills & Levels](#how-to-addedit-skills--levels)
   - [How to edit simulated Agents & Status Cycles](#how-to-edit-simulated-agents--status-cycles)
   - [How to configure the 3D Neural Network background](#how-to-configure-the-3d-neural-network-background)
   - [How to write new Lab Notes](#how-to-write-new-lab-notes)
   - [How to connect the Contact form to a backend API](#how-to-connect-the-contact-form-to-a-backend-api)

---

## 1. Personal Branding Customization Matrix (Quick Find & Replace)

Use the following table to quickly locate and replace the placeholder text with your own name, role, details, and URLs.

| Target Component | File Location | Line Numbers | Original Text / Value | What to Replace With |
| :--- | :--- | :--- | :--- | :--- |
| **Site Metadata** | `src/app/layout.tsx` | 21-22 | `"Dasun Charuka \| AI Systems Engineer"`, `"Portfolio of H.A. Dasun Charuka..."` | Your name and site metadata description. |
| **Navbar Logo** | `src/components/layout/Navbar.tsx` | 10 | `DASUN.AI` | Your brand logo name (e.g., `NILANGA.AI`). |
| **Hero Name** | `src/components/sections/Hero.tsx` | 20 | `H.A. Dasun Charuka` | Your full name (displays as H1 heading). |
| **Hero Subtitle** | `src/components/sections/Hero.tsx` | 23 | `AI / ML / LLM Systems Engineer` | Your engineering specialization subtitle. |
| **Hero Cap Badges** | `src/components/sections/Hero.tsx` | 28 | `["Autonomous Agents", "LLM Tooling", "AI Trading", "Pipelines"]` | List of capabilities displaying under your hero title. |
| **Hero Console Boot Script** | `src/components/sections/Hero.tsx` | 50-54 | `role: AI Systems Engineer`, `building: autonomous agent...`, `stack: python...`, `location: Sri Lanka` | Your own roles, creations, technology stacks, and location. |
| **Profile Grid Card** | `src/components/sections/SystemProfile.tsx` | 21, 25, 29, 33 | `Engineer: H.A. Dasun Charuka`, `Role: AI/ML/LLM...`, `Location: Sri Lanka`, `Current Focus: Building...` | Your profile cards details. |
| **Philosophy Quote** | `src/components/sections/SystemProfile.tsx` | 41 | `"AI should not just answer questions. It should take actions."` | Your core work philosophy quote. |
| **Philosophy Description** | `src/components/sections/SystemProfile.tsx` | 44 | `"Focusing on safe tool use..."` | Summary of your engineering principles. |
| **Profile Core Modules** | `src/components/sections/SystemProfile.tsx` | 51-56 | Core modules list array (Autonomous Agents, LLM Infrastructure, etc.) | Custom text list detailing your key fields of expertise. |
| **Social Links** | `src/components/sections/Contact.tsx` | 63-71 | `href="#"` for GitHub, LinkedIn, Mail icons | Your real profile links (e.g. `https://github.com/nilanga`). |
| **Footer copyright** | `src/components/layout/Footer.tsx` | 5 | `H.A. Dasun Charuka` | Your name in the copyright footer line. |

---

## 2. Technology Stack & Dependencies
Defined in `package.json`, the application integrates modern front-end web development tech:

| Dependency | Version | Purpose |
| :--- | :--- | :--- |
| **`next`** | `16.1.6` | Framework using App Router for server/client-side rendering and build pipeline. |
| **`react` & `react-dom`** | `19.2.3` | UI library utilizing the latest React features and compiler optimizations. |
| **`three`** | `^0.183.2` | Core WebGL rendering engine for 3D elements. |
| **`@react-three/fiber`** | `^9.5.0` | React wrapper interface for Three.js. |
| **`@react-three/drei`** | `^10.7.7` | Helper utilities for React Three Fiber (R3F). |
| **`framer-motion`** | `12.35.0` | Motion graphics library powering page transitions and viewport-triggered animations. |
| **`lucide-react`** | `^0.577.0` | Clean vector icon set (Terminal, Activity, Cpu, Globe, etc.). |
| **`tailwind-merge`** | `^3.5.0` | Utility to merge Tailwind classes without styling conflicts. |
| **`clsx`** | `^2.1.1` | Utility to build conditional className strings. |
| **`tailwindcss` (v4)** | `^4` | Tailwind's utility-first CSS engine with native CSS-variables design. |
| **`typescript`** | `^5` | Strict static typing system. |

---

## 3. Project Directory Structure

```bash
portfolio-websitea/
├── .next/                    # Next.js build cache and compiled server pages
├── node_modules/             # Local project dependencies package storage
├── public/                   # Static public assets (icons, images)
├── src/                      # Source code directory
│   ├── app/                  # App Router entry point
│   │   ├── favicon.ico       # Site tab icon
│   │   ├── globals.css       # Core stylesheet (Tailwind v4 theme configurations, global settings)
│   │   ├── layout.tsx        # Base root layout wrapper (loads fonts, page layout meta tags)
│   │   └── page.tsx          # Main index page structure aggregating sections
│   ├── components/           # UI and Section Components
│   │   ├── 3d/               # React Three Fiber components
│   │   │   └── NeuralNetwork.tsx  # 3D Instanced Mesh particles background
│   │   ├── layout/           # Page structural components
│   │   │   ├── Footer.tsx    # Copyright/Status line footer
│   │   │   └── Navbar.tsx    # Header sticky navigation bar with indicators
│   │   ├── sections/         # Modular portfolio page sections
│   │   │   ├── AgentControlRoom.tsx # Simulated multi-agent collaboration dashboard
│   │   │   ├── Contact.tsx   # "Transmit Signal" secure message form
│   │   │   ├── Hero.tsx      # Terminal-style welcome page & CTAs
│   │   │   ├── LabNotes.tsx  # Grid of recent research/writing articles
│   │   │   ├── ProjectLab.tsx# Projects matrix grid with status levels
│   │   │   ├── SkillsLab.tsx # Progressive skills matrix charts
│   │   │   └── SystemProfile.tsx # Identity grid (replaces traditional About Me)
│   │   └── ui/               # Reusable atomic UI primitives
│   │       ├── AnimatedSection.tsx # Scroll-triggered fade/slide component wrapper
│   │       ├── GlassCard.tsx # Frosted glass style grid panel frame
│   │       ├── GlowingButton.tsx # Action button with custom drop shadows & glow
│   │       ├── StatusLED.tsx # Pulse-animated status LED dot indicator
│   │       └── TerminalText.tsx  # Monospace character-by-character typewriter script
│   └── lib/                  # Utilities directory
│       └── utils.ts          # Merging class name configurations (clsx + tailwind-merge)
├── eslint.config.mjs         # Linter rules configuration
├── next-env.d.ts             # TypeScript declaration for Next.js features
├── next.config.ts            # Next.js server configuration options
├── postcss.config.mjs        # CSS preprocessing pipeline configuration
├── tsconfig.json             # TypeScript rules, target compilation, and path aliases
├── package.json              # Script configurations and packages manifest
└── package-lock.json         # Package dependencies lock manifest
```

---

## 4. Styling & Design System Configurations

### globals.css
Configures Tailwind CSS v4 design tokens via the `@theme` directive, establishing CSS custom properties that map to utilities:

```css
@import "tailwindcss";

@theme {
  --color-background: #070A12;          /* Near-black dark blue */
  --color-foreground: #E6EAF2;          /* Ice white */
  --color-foreground-muted: #9AA4B2;    /* Slate silver */
  
  --color-neon-blue: #56B3FF;           /* Primary blue accent */
  --color-neon-purple: #A78BFA;         /* Secondary purple accent */
  --color-neon-cyan: #22D3EE;           /* Tertiary cyan accent */

  --color-glass-panel: rgba(255, 255, 255, 0.04);
  --color-glass-border: rgba(255, 255, 255, 0.10);

  --font-sans: var(--font-inter);
  --font-heading: var(--font-space-grotesk);
  --font-mono: var(--font-jetbrains-mono);
}
```

### Core Design Primitives
1. **Glass Panels (`.glass`)**: Combines backdrop-filter blurs and translucent borders to simulate overlays:
   ```css
   .glass {
     background: var(--color-glass-panel);
     border: 1px solid var(--color-glass-border);
     backdrop-filter: blur(12px);
     -webkit-backdrop-filter: blur(12px);
   }
   ```
2. **Global Custom Scrollbar**: Applies clean, thin glass borders to custom webkit scroll elements.
3. **Typography Fonts**: Loaded asynchronously via Google Fonts in `src/app/layout.tsx`:
   * **Inter** (`--font-sans`): Optimal readability for body text.
   * **Space Grotesk** (`--font-heading`): Futuristic geometric fonts for headings.
   * **JetBrains Mono** (`--font-mono`): Console style font for statuses, code tags, and text shells.

---

## 5. Component-by-Component Reference (Deep-Dive)

### 5.1 Utility functions (`src/lib/utils.ts`)
#### `cn(...inputs: ClassValue[])`
* **Purpose**: Safe utility to dynamically assemble class names. It resolves CSS conflict hierarchies.
* **Imports**: `clsx`, `tailwind-merge` (`twMerge`).
* **Example Usage**: `className={cn("glass rounded-xl", customPropClass)}`

---

### 5.2 3D Components (`src/components/3d/NeuralNetwork.tsx`)
This component initializes a background particle generator optimized for 60fps performance using Three.js instancing.

#### `Particles({ count: number })` (Nested Component)
* **Hooks Used**: 
  * `useRef<THREE.InstancedMesh>(null)`: Direct reference to the instanced WebGL meshes.
  * `useMemo`: 
    * Creates a single helper coordinate object `new THREE.Object3D()`.
    * Pre-calculates an array of `count` particles, assigning random initial values: time offsets (`t`), motion multipliers (`factor`), velocities (`speed`), and 3D space spreads (`xFactor`, `yFactor`, `zFactor`).
  * `useFrame`: Updates particle attributes on every render frame. It increments `t` based on its speed, calculates positions using overlapping sines/cosines trigonometric paths, updates scales, creates transformation matrices, and tags the instanced mesh for matrix re-evaluations via `needsUpdate = true`.
* **Mesh Structure**: Returns an `<instancedMesh>` referencing `count` spheres (`sphereGeometry` radius `0.15` and complexity `8x8`) mapped with a transparent cyan material (`color="#56B3FF"` and `opacity={0.6}`).

#### `NeuralNetwork()` (Exported Wrapper)
* **Purpose**: Embeds the canvas within a pointer-events-disabled, absolute background container.
* **Canvas Settings**: Camera is placed at coordinates `[0, 0, 30]` with a `75` degree Field of View. Includes ambient light and a custom `#070A12` fog with a distance range between `10` and `40` to fade particles smoothly into the background.

---

### 5.3 Core Layout Components (`src/components/layout/`)

#### `Navbar.tsx`
* **Purpose**: Display branding and direct section links.
* **Features**:
  * Glued sticky top structure using blur glass.
  * Renders a `SYSTEM ACTIVE` badge container featuring a pulsing blue dot on desktop screens.
  * Provides relative anchors (`#projects`, `#lab`, `#skills`, `#contact`) changing to neon blue on hover.

#### `Footer.tsx`
* **Purpose**: Copyright information page closer.
* **Dynamic Logic**: Fetches `new Date().getFullYear()` to keep the copyright timestamp current.

---

### 5.4 Atom UI Primitives (`src/components/ui/`)

#### `AnimatedSection.tsx`
* **Purpose**: Staggered scroll animation container.
* **Logic**: Uses Framer Motion's `whileInView` directive to animate opacity from `0` to `1` and transform Y translation from `30` to `0` once a component triggers a viewport collision (`once: true`) with a scroll boundary margin threshold of `-50px`. Runs over a duration of 0.6 seconds.

#### `GlassCard.tsx`
* **Purpose**: Encapsulates elements in styled boxes with rounded corners (`rounded-xl`), padding (`p-6`), and glass blurs.

#### `GlowingButton.tsx`
* **Props**: Extends HTML button attributes, accepting customized variants (`"primary" | "secondary"`).
* **Styles**:
  * **`primary`**: Low-opacity neon blue backplane, glowing borders, and drop shadow effects (`shadow-[0_0_15px_rgba(86,179,255,0.15)]`). Hovering brightens borders and amplifies drop shadows.
  * **`secondary`**: Flat translucent glass with standard boundary borders.

#### `StatusLED.tsx`
* **Props**: Status state flags (`status: "active" | "wip" | "idle"`).
* **UI**: Consists of two stacked HTML spans:
  * A lower ring running a pulse ping animation (`animate-ping`).
  * A static inner core.
  * Colors: `active` = Neon Cyan (`#22D3EE`), `wip` = Amber Yellow (`bg-yellow-400`), `idle` = Cool Gray (`bg-gray-400`).

#### `TerminalText.tsx`
* **Props**: `text: string`, `delay?: number` (ms delay before starting character loops).
* **Hooks Used**:
  * `useState` (`displayedText`, `started` flag).
  * `useEffect` (Start Timer): Resolves trigger status once the custom `delay` timeout fires.
  * `useEffect` (Typewriter): Sets up a character loop interval (firing every `40ms`). It slices the next character from the input source text string and appends it to `displayedText` state until all characters are typed out, then clears the interval.
* **Layout**: Displays string contents and appends a block cursor blinking at a constant rate.

---

### 5.5 Section Components (`src/components/sections/`)

#### `Hero.tsx`
* **Aesthetics**: Serves as the landing hub overlaying the `<NeuralNetwork />` 3D background.
* **Components Integrated**: `<StatusLED />`, `<GlowingButton />`, `<TerminalText />`.
* **Logic**: Uses nested typewriter instances. To prevent character overlaps, each `<TerminalText />` instance is configured with sequential time delays offset by 1000ms increments (500ms, 1500ms, 2500ms, 3500ms, 4500ms).

#### `SystemProfile.tsx`
* **Aesthetics**: Replaces standard resume descriptions with clear modular cards.
* **Structures**:
  * Identity matrix panel: Lists Name, Role, Location, and Core Focus in clear tabular rows.
  * Philosophy panel: Custom quote styled with left-hand neon borders.
  * Core modules board: Displays four specialized engineering areas that glow on hover.

#### `ProjectLab.tsx`
* **Aesthetics**: Grid showcasing completed projects and prototypes.
* **Data Fields**: Renders from an array of local objects containing Project Name, Description, Status, Capabilities list, and Tech Stack lists.
* **Actions**: Simulated Demo and Code link buttons using Lucide icons.

#### `AgentControlRoom.tsx` (Signature Feature)
* **Purpose**: Simulates automated developer agents executing code tasks in sequence.
* **State variables**:
  * `activeAgent` (index number mapping current node).
  * `agentStatuses` (array of statuses matching agents: `"executing..."`, `"evaluating..."`, `"idle"`).
* **Subroutines**:
  * Fires a client interval hook every `3000ms` which increments `activeAgent` by `1` (wrapped via `modulo` bounds).
  * A dependency-listening effect updates status strings: the current agent index displays `[executing...]`, the immediate previous agent index changes to `[evaluating...]`, while remaining agents fall back to `[idle]`.
* **Graphics**: Shows glowing node frames utilizing `currentColor` styling. A dynamic text console box prints simulation outputs matching the active worker.

#### `SkillsLab.tsx`
* **Purpose**: Categorized capability bars.
* **Categories**:
  * **Core AI & ML** (neon blue accent progress bars).
  * **Technologies & Tools** (neon purple accent progress bars).
* **Styling**: Leverages horizontal flex progress tracks featuring drop shadows.

#### `LabNotes.tsx`
* **Purpose**: Grid containing tech publication and documentation logs.
* **Features**: Displays categorization tags (e.g. Architecture, Research, System Design) and reading time statistics. Note cards transform on hover, lifting slightly and shifting detail arrows forward.

#### `Contact.tsx`
* **Purpose**: Form to capture client inquiries.
* **Labels**: Uses terminal-themed naming conventions:
  * Name field input = `IDENTIFIER [Name]`
  * Email input = `CONNECTION_URI [Email]`
  * Message textbox = `PAYLOAD [Message]`
  * Button label = `INITIATE_TRANSMISSION`
* **Links**: Includes bottom social media connection buttons (GitHub, LinkedIn, Mail) styled as glowing circular glass bubbles.

---

## 6. Interactive Subsystems & Logic Flow

Below is the execution flow of the application during initialization and simulated execution:

```mermaid
graph TD
    A[User Opens Portfolio Site] --> B[System boots RootLayout & loads Google Fonts]
    B --> C[Page renders fixed grid background pattern]
    C --> D[Initialize 3D Canvas + 200 instanced particles]
    C --> E[Hero mounts - Starts typing sequence sys_init.sh via staggered delay hooks]
    
    subgraph Agent Control Room Cycle (Looping every 3s)
        F[Interval fires tick] --> G[Active Agent increments modulo 4]
        G --> H[Update statuses: Current agent = executing, Previous agent = evaluating, Others = idle]
        H --> I[Path connector lines light up with agent theme colors]
        I --> J[System Log text updates: Orchestrator / Research / Code / Tool processing...]
    end
    
    C --> F
```

---

## 7. Developer Modification Guide
Use these code recipes to customize, extend, or rewrite parts of this portfolio app.

### How to add/edit a Project
Open [ProjectLab.tsx](file:///c:/Users/Nilanga/Desktop/portfolio/portfolio-websitea/src/components/sections/ProjectLab.tsx). Search for the `projects` constant array (lines 6-35). Add a new object inside this array:

```typescript
// Example of adding a new project
{
  title: "AI System Monitor",
  description: "Real-time monitoring agent for checking LLM API rate limits, tokens, and latency.",
  status: "active" as const, // Must be 'active' | 'wip' | 'idle'
  capabilities: ["Token optimization", "API fallback switching", "Latency alerts"],
  tech: ["Python", "FastAPI", "InfluxDB", "Grafana"]
}
```

---

### How to add/edit Skills & Levels
Open [SkillsLab.tsx](file:///c:/Users/Nilanga/Desktop/portfolio/portfolio-websitea/src/components/sections/SkillsLab.tsx). Search for the `skillCategories` constant array (lines 5-28). You can add items directly to the `skills` array or create new category blocks:

```typescript
// Example skill entry
{ name: "FastAPI / Flask", level: 90 }
```

---

### How to edit simulated Agents & Status Cycles
Open [AgentControlRoom.tsx](file:///c:/Users/Nilanga/Desktop/portfolio/portfolio-websitea/src/components/sections/AgentControlRoom.tsx).
1. **Adding an Agent**: Add a new configuration object to the `agents` array (lines 8-13) with a corresponding Lucide React icon, text color, and border styling class:
   ```typescript
   import { Sparkles } from "lucide-react";
   
   // Add to agents array:
   { id: "evaluator", name: "Evaluation Agent", icon: Sparkles, color: "text-neon-cyan", border: "border-neon-cyan" }
   ```
2. **Changing the Task**: Change the heading text on line 50 from `Task: Implement Trading Strategy` to your preferred pipeline task:
   ```typescript
   <h3 className="text-xl font-bold text-foreground">Task: Fine-tune Llama 3</h3>
   ```
3. **Slowing Down / Speeding Up Animation**: Locate the interval inside `useEffect` (lines 20-22). Change the delay parameter from `3000` ms to your desired speed:
   ```typescript
   // Speed up agent cycles to 1.5 seconds
   const interval = setInterval(() => {
     setActiveAgent((prev) => (prev + 1) % agents.length);
   }, 1500);
   ```

---

### How to configure the 3D Neural Network background
Open [NeuralNetwork.tsx](file:///c:/Users/Nilanga/Desktop/portfolio/portfolio-websitea/src/components/3d/NeuralNetwork.tsx).
1. **Change Particle Count**: Locate the `NeuralNetwork` component exports on lines 55-65. Adjust the count on line 61:
   ```typescript
   // Increase density of network nodes
   <Particles count={350} />
   ```
2. **Change Particle Colors**: Locate line 50. Change the HTML hex value or use a custom color:
   ```html
   <meshBasicMaterial color="#A78BFA" transparent opacity={0.6} /> <!-- Violet particles -->
   ```
3. **Change Particle Sizes**: Locate line 49. Change the sphere geometry radius value (first parameter):
   ```typescript
   // Make particles twice as large
   <sphereGeometry args={[0.3, 8, 8]} />
   ```

---

### How to write new Lab Notes
Open [LabNotes.tsx](file:///c:/Users/Nilanga/Desktop/portfolio/portfolio-websitea/src/components/sections/LabNotes.tsx). Locate the `notes` array (lines 5-24) and prepend your new write-ups:

```typescript
{
  date: "2026.06.10",
  title: "Analyzing Next.js 16 Component Compiling Efficiencies",
  category: "Frameworks",
  readTime: "4 min read"
}
```

---

### How to connect the Contact form to a backend API
Currently, the contact form in [Contact.tsx](file:///c:/Users/Nilanga/Desktop/portfolio/portfolio-websitea/src/components/sections/Contact.tsx) does not process submissions. Follow this implementation guide to connect it to an API endpoint:

1. **Convert the Component to a Client Component**: Add `"use client";` at the very top of `Contact.tsx`.
2. **Set Up Form State**:
   ```typescript
   import { useState, FormEvent } from "react";
   
   // Inside the Contact component:
   const [formData, setFormData] = useState({ name: "", email: "", message: "" });
   const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
   
   const handleSubmit = async (e: FormEvent) => {
     e.preventDefault();
     setStatus("loading");
     try {
       const response = await fetch("/api/transmit", {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify(formData),
       });
       if (response.ok) {
         setStatus("success");
         setFormData({ name: "", email: "", message: "" });
       } else {
         setStatus("error");
       }
     } catch (err) {
       setStatus("error");
     }
   };
   ```
3. **Bind Inputs**:
   * Add `value={formData.name}` and `onChange={(e) => setFormData({...formData, name: e.target.value})}` to the name input.
   * Add similar handlers to the email and message inputs.
4. **Bind Submission Action**:
   * Add `onSubmit={handleSubmit}` to the `<form>` element.
   * Render different text on the `<GlowingButton>` based on `status`:
     ```typescript
     {status === "loading" ? "TRANSMITTING..." : 
      status === "success" ? "TRANSMISSION_COMPLETE" : 
      status === "error" ? "TRANSMISSION_FAILED" : "INITIATE_TRANSMISSION"}
     ```
5. **Create Next.js Route Handler**: Create a new file `src/app/api/transmit/route.ts` to forward form payloads to your email service, database, or Discord webhook:
   ```typescript
   import { NextResponse } from "next/server";
   
   export async function POST(request: Request) {
     try {
       const body = await request.json();
       const { name, email, message } = body;
       
       // Process payload (e.g. database INSERT or forward to email provider)
       console.log("Transmission received:", { name, email, message });
       
       return NextResponse.json({ success: true, message: "Signal received" });
     } catch (error) {
       return NextResponse.json({ success: false, error: "Failed to process signal" }, { status: 500 });
     }
   }
   ```
