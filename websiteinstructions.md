# Website Instructions: Minimal AI Engineering Portfolio & Curriculum Hub

## 1. Objective
Build a minimal, modern, dark-themed web application that serves as a **central hub for all 5 AI Engineering projects**. Instead of building separate trackers for each project, all projects live in one structured basket: a clean **Projects List (Home)** where clicking any project opens its dedicated **Project Page** containing its interactive checklist tracker, its `system_design_knowledge.md` reader, and its live deployment link.

## 2. Design & UX Requirements (DO NOT CHANGE)
- **Theme:** Minimalist dark mode (`#09090b` canvas, `#111114` cards, `#27272a` hairline borders, `#10b981` emerald accents).
- **Typography:** Monospace / coding font (`JetBrains Mono` / `Fira Code`) across the entire interface for a clean, developer-native feel.
- **Responsive Layout:**
  - **Laptop/Desktop:** Clean centered list on the Hub view; fixed left sidebar for Phase/Day navigation + spacious main content pane inside each Project Page.
  - **Mobile:** Compact top bar with a slide-over navigation drawer and thumb-friendly checkboxes, tabs, and project cards.
- **Zero-Friction Persistence:** All checked items, per-day notes, and live deployment URLs persist in `localStorage`, with one-click JSON Export/Import for syncing between laptop and phone.

## 3. Information Architecture & Routing
Use clean client-side hash routing (`#/` and `#/project/<project-id>`) so browser back/forward navigation works naturally on both desktop and mobile without requiring server-side Nginx rewrite rules.

### View 1: Projects Hub (`#/`)
- Displays a structured, minimal list of all 5 AI Engineering projects in execution order:
  1. **Enterprise Multimodal RAG Engine with CI/CD Eval Gate** (`in_progress` — active 10-day sprint)
  2. **Production LLM Gateway: Semantic Caching, Routing & Guardrails** (`upcoming`)
  3. **Sandboxed MCP Agent with HITL & Offline Deterministic Tests** (`upcoming`)
  4. **Task-Specific Fine-Tuning & Self-Hosted Inference (QLoRA + vLLM)** (`upcoming`)
  5. **Real-Time Streaming Voice AI Agent with Barge-In** (`upcoming`)
- Each list item displays:
  - Project index & heading
  - Status badge (`in_progress`, `upcoming`, `completed`)
  - Mini progress bar (`%` and `X/Y tasks`)
  - Live deployment link indicator (once added)
- Clicking any project opens its dedicated **Project Page**.

### View 2: Dedicated Project Page (`#/project/<project-id>`)
- **Top Bar:**
  - `← all_projects` button to return to the Hub.
  - Project title + **Live Link** badge/editor (shows `live_url: pending` until the project is deployed, with a quick edit button to paste and save the live URL).
  - Mode Switcher tabs: `checklist` | `knowledge.md`.
- **Tab 1 — Curriculum Checklist View:**
  - Left sidebar with Phase/Day navigation.
  - Filter pills (`all` | `todo` | `done`).
  - Interactive task checkboxes, collapsible **System Design & Trade-offs** reference drawer, and per-day **Notes Scratchpad**.
- **Tab 2 — System Design Knowledge View (`system_design_knowledge.md`):**
  - Automatically fetches that project's Markdown knowledge file (e.g., `./system_design_knowledge.md` for Project 1).
  - Includes `sync_file` and `edit_md` controls for on-the-go revision on mobile.

## 4. Containerization & Render Deployment
- Package `index.html` and `system_design_knowledge.md` (plus future per-project knowledge files) inside a lightweight `nginx:alpine` Docker container.
- Expose port `80` (Render automatically detects and routes HTTP traffic to the container's exposed port).
- Whenever a new project's curriculum or `system_design_knowledge.md` is updated and pushed to GitHub, Render automatically rebuilds and serves the latest version.