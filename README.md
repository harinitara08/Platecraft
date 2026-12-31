# PlateCraft — Smart Recipe & Meal Planner

![CI](https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-Passing-6E9F18?style=flat-square&logo=vitest&logoColor=white)

An offline-ready, installable **Progressive Web App (PWA)** for smart weekly meal planning, zero-waste grocery aggregation, nutrition analytics, and hands-free cooking.

## Standout Engineering Features
- **Command Palette (`Ctrl+K` / `Cmd+K`)** — Keyboard-first launcher inspired by Linear & Notion to jump to any recipe, run actions, toggle units, print checklists, or switch themes.
- **Undo / Redo History Stack (`Ctrl+Z` / `Ctrl+Shift+Z`)** — Immutable 25-step command history reversing drags, swaps, deletions, resets, and Auto-Plans safely.
- **Smart Auto-Plan My Week (Constraint Solver)** — Generates balanced menus matching your dietary filter and daily calorie goal while maximizing shared ingredients to reduce food waste.
- **Pantry Match Scanner ("What's in My Fridge?")** — Computes ingredient match %, highlights missing items, and adds only missing ingredients straight to your Grocery List.
- **Nutrition & Zero-Waste Insights Dashboard** — Custom zero-dependency animated SVG charts: weekly calorie trend vs. goal line, macro donut ring, waste-reduction reuse gauge, and dietary variety bars.
- **Hands-Free Voice Cooking Mode** — Fullscreen step cards with **Read Aloud (Web Speech TTS)**, **Voice Commands** (*"Next"*, *"Back"*, *"Repeat"*, *"Start timer"*, *"Pause"*, *"Exit"*), glowing countdown timers, and keyboard navigation.
- **Smart Ingredient Merging & Scaling** — Real-time serving scaling with Unicode fractions (`¼`, `½`, `1½`), **US ↔ Metric** conversion, compatible-unit merging (`tsp`/`tbsp`/`cup`, `g`/`kg`), aisle grouping, and confetti burst at 100% completion.
- **Zero-Backend Shareable Links & JSON Backups** — Encodes your full week, calorie goal, and theme into a compact `#plan=` URL hash, plus `.json` export/import and print-ready PDF checklists.
- **3 Live Themes + 3D Tilt Physics** — Instant switching between **Royal Berry & Plum**, **Warm Obsidian**, and **Matcha Glass** with cursor-tracking 3D tilt cards, specular glare, infinite pause-on-hover recipe marquee, and `prefers-reduced-motion` support.
- **Offline PWA + Automated CI** — Web App Manifest, Service Worker caching (`public/sw.js`), React Error Boundary, Vitest unit tests, and GitHub Actions CI (`.github/workflows/ci.yml`).

## Scripts

```bash
npm install
npm run dev      # Start local dev server
npm test         # Run Vitest unit tests
npm run build    # Type-check & build production bundle
npm run preview  # Preview production build
```
