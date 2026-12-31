<div align="center">

<img src="./public/favicon.svg" alt="PlateCraft logo" width="76" height="76" />

# PlateCraft

**Smart Recipe & Meal Planner — Offline-Ready PWA**

*Plan your week with drag-and-drop scheduling, zero-waste auto-planning, pantry matching, voice cooking mode, live nutrition insights, and auto-merged grocery lists.*

<br />

[![CI](https://github.com/harinitara08/Platecraft/actions/workflows/ci.yml/badge.svg)](https://github.com/harinitara08/Platecraft/actions/workflows/ci.yml)
![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=0b0f19)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/Tests-11%20Passing-6E9F18?style=flat-square&logo=vitest&logoColor=white)
![PWA Ready](https://img.shields.io/badge/PWA-Offline%20Ready-A855F7?style=flat-square&logo=pwa&logoColor=white)

<br />

[Explore Features](#-feature-highlights) · [Architecture](#-architecture) · [Shortcuts](#-keyboard-shortcuts) · [Run Locally](#-getting-started) · [Author](#-author)

</div>

---

## Visual Catalog Preview

<table>
  <tr>
    <td align="center" width="25%">
      <img src="./public/images/lemon-herb-salmon.jpg" width="180" alt="Lemon Herb Salmon" /><br />
      <sub><b>Lemon Herb Salmon</b><br/>High-Protein · 25 min</sub>
    </td>
    <td align="center" width="25%">
      <img src="./public/images/tuscan-chickpea-pasta.jpg" width="180" alt="Tuscan Chickpea Pasta" /><br />
      <sub><b>Tuscan Chickpea Pasta</b><br/>Vegan · 20 min</sub>
    </td>
    <td align="center" width="25%">
      <img src="./public/images/quinoa-harvest-bowl.jpg" width="180" alt="Quinoa Harvest Bowl" /><br />
      <sub><b>Quinoa Harvest Bowl</b><br/>Gluten-Free · 35 min</sub>
    </td>
    <td align="center" width="25%">
      <img src="./public/images/thai-basil-stir-fry.jpg" width="180" alt="Thai Basil Stir-Fry" /><br />
      <sub><b>Thai Basil Stir-Fry</b><br/>High-Protein · 22 min</sub>
    </td>
  </tr>
</table>

> **Tip:** Replace this row with a full screenshot of your live **Royal Berry & Plum** dashboard once deployed on Vercel!

---

## Feature Highlights

| Category | What PlateCraft Does |
|---|---|
| **Weekly Meal Planner** | Color-coded **Breakfast / Lunch / Dinner** slots, HTML5 drag-and-drop scheduling & swapping, expandable weekend view (`Sat–Sun`), click-to-add picker, and live daily calorie progress bars. |
| **Auto-Plan Constraint Solver** | Generates balanced weekly menus around your dietary goal and daily calorie target while minimizing repeats and **maximizing shared ingredients** to reduce food waste. |
| **Pantry Match Scanner** | Tap ingredients you already own (*"What's in My Fridge?"*) to compute live **% match scores**, inspect missing items, and add *only* missing ingredients to your grocery list in 1 click. |
| **Smart Grocery Aggregation** | Scales ingredients by each calendar slot's serving size, normalizes names & compatible units (`tsp` ↔ `tbsp` ↔ `cup`, `g` ↔ `kg`), merges duplicates, groups by aisle, shows source recipes, copies cleanly, prints as PDF, and fires **confetti at 100%**. |
| **Hands-Free Voice Cook Mode** | Fullscreen readable steps with **Web Speech TTS (Read Aloud)**, **Voice Commands** (*"Next"*, *"Back"*, *"Repeat"*, *"Start timer"*, *"Pause"*, *"Exit"*), glowing countdown timer, and arrow-key navigation. |
| **Nutrition & Waste Insights** | Custom zero-dependency animated **SVG charts**: daily calories vs. dashed goal line, macro donut ring (P/C/F %), zero-waste **ingredient reuse gauge** with estimated savings, and dietary variety bars. |
| **Command Palette** | Linear/Notion-style **`Ctrl+K` / `Cmd+K`** launcher to jump to recipes, toggle units, undo/redo, run Auto-Plan, open Fridge Match, print PDF, or switch themes without touching the mouse. |
| **Undo / Redo History** | Real immutable **25-step command history stack** (`Ctrl+Z` / `Ctrl+Shift+Z`) so drags, swaps, deletions, resets, and Auto-Plans are safely reversible. |
| **Share & Backup (Zero Backend)** | Encodes your whole week, calorie goal, and theme into a compact **`#plan=...`** shareable URL, plus **JSON export/import** backups and automatic `localStorage` persistence. |
| **3 Live Themes + 3D Tilt** | Switch live between **Royal Berry & Plum**, **Warm Obsidian**, and **Matcha Glass** with cursor-tracking **3D perspective tilt**, glass glare sheen, infinite recipe marquee, and `prefers-reduced-motion` support. |

---

## Live Themes

| Theme | Palette | Mood |
|---|---|---|
| **Royal Berry & Plum** *(default)* | `#0f0b1f` · `#ff6b8a` · `#7ce7c5` | Sleek dark navy-plum, rose coral & lavender mint |
| **Warm Obsidian** | `#11100e` · `#e8b86d` · `#4ade80` | Deep espresso dark mode, champagne gold & soft sage |
| **Matcha Glass** | `#ebf4ee` · `#137a56` · `#ff6b57` | Airy frosted sage-mist, forest emerald & coral |

---

## Architecture

```mermaid
flowchart LR
  subgraph Data["Data & Persistence"]
    R["recipes.ts (14 curated)"]
    LS["useLocalStorage.ts"]
    SH["share.ts (#plan= URL)"]
  end

  subgraph Core["Pure Algorithm Engines (Vitest-tested)"]
    UN["units.ts<br/>Scaling · Fractions · US/Metric"]
    GR["grocery.ts<br/>Normalize · Merge · Aisle Group"]
    AP["autoPlanner.ts<br/>Constraint Solver"]
    PA["pantry.ts<br/>Match % & Missing Diff"]
    AN["analytics.ts<br/>Macros · Reuse Score · Cost"]
  end

  subgraph State["Central Store"]
    HP["usePlateCraft.ts<br/>State + 25-step Undo/Redo"]
  end

  subgraph UI["React 19 Glass UI + PWA"]
    MP["MealPlannerView"]
    RV["RecipesView"]
    GD["GroceryDrawer + Confetti"]
    IN["InsightsView (Custom SVG)"]
    CM["CookingMode (Web Speech)"]
    CP["CommandPalette (Ctrl+K)"]
    SW["sw.js (Offline Cache)"]
  end

  R --> HP
  LS <--> HP
  SH <--> HP
  HP --> UN & GR & AP & PA & AN
  UN & GR & AP & PA & AN --> UI
```

---

## Engineering Deep-Dive

- **Zero-Dependency Unit & Fraction Engine (`src/utils/units.ts`):** Converts between US & Metric systems, scales dynamically per meal slot, and snaps decimals to clean Unicode fractions (`¼`, `½`, `⅓`, `1½`).
- **Compatible-Unit Grocery Merging (`src/utils/grocery.ts`):** Strips culinary prefixes (`"Fresh Garlic"` → `"garlic"`), normalizes units into common base dimensions (`tsp`, `ml`, `g`, `oz`), merges quantities with an O(n) `Map`, picks the most readable output unit (`6 tsp` → `2 tbsp`), and preserves source attribution.
- **Constraint-Solving Auto-Planner (`src/utils/autoPlanner.ts`):** Scores candidate recipes against repeat penalties, back-to-back day variety, daily calorie fit, and **shared-ingredient overlap bonuses** to cut food waste.
- **Offline-First Resilience:** Production Service Worker (`public/sw.js`) caches static assets & imagery (`cache-first`) with `network-first` navigation, wrapped in a React `ErrorBoundary`.
- **Automated CI:** GitHub Actions (`.github/workflows/ci.yml`) runs `npm ci`, `npm test`, and `npm run build` on every push and pull request to `main`.

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl+K` / `Cmd+K` | Open Command Palette |
| `Ctrl+Z` / `Cmd+Z` | Undo last meal-plan change |
| `Ctrl+Shift+Z` / `Ctrl+Y` | Redo meal-plan change |
| `←` / `→` / `Space` | Navigate steps inside Cook Mode |
| `Esc` | Close active modal / exit Cook Mode |

---

## Getting Started

```bash
# 1. Clone the repository
git clone https://github.com/harinitara08/Platecraft.git
cd Platecraft

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev
```

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite local dev server |
| `npm test` | Run Vitest unit test suite (4 files, 11 tests) |
| `npm run build` | Run strict TypeScript check (`tsc -b`) and build for production |
| `npm run preview` | Preview the production build locally |

---

## Project Structure

```text
platecraft/
├── .github/workflows/ci.yml   # GitHub Actions CI pipeline
├── public/
│   ├── favicon.svg            # Brand icon
│   ├── manifest.webmanifest   # PWA manifest
│   ├── sw.js                  # Offline Service Worker
│   └── images/                # 14 local HD food photos
└── src/
    ├── components/            # Modular UI views, modals, TiltCard, CommandPalette, Charts
    ├── data/                  # Starter recipes & default weekly plan
    ├── hooks/                 # usePlateCraft (Undo/Redo + state) & useLocalStorage
    ├── types/                 # Strict TypeScript domain models
    └── utils/                 # Pure logic engines + Vitest unit tests (__tests__/)
```

---

## Roadmap

- [ ] Optional cloud sync & authentication (Firebase / Supabase)
- [ ] Real-time collaborative shared meal plans
- [ ] Drag-to-reorder ingredients and custom meal-slot labels
- [ ] Dark/light auto-sync with OS preference

---

## Author

Built by **[@harinitara08](https://github.com/harinitara08)** — contributions, ideas, and feedback are always welcome!

<div align="center">
  <sub>If you like PlateCraft, consider giving the repo a ⭐</sub>
</div>
