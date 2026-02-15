# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Development Commands

```bash
npm run dev       # Start dev server (port 3000)
npm run build     # Production build
npm run start     # Run production server
npm run lint      # ESLint (flat config, v9)
```

No test framework is currently installed.

## Architecture

- **Next.js 16** with App Router, React 19, TypeScript (strict mode)
- **Tailwind CSS v4** via `@tailwindcss/postcss` plugin
- **Fonts**: Geist Sans + Geist Mono loaded via `next/font/google`, injected as CSS variables
- **Theming**: CSS custom properties in `app/globals.css` with `prefers-color-scheme` dark mode
- **Path alias**: `@/*` maps to project root (`./`)
- All components are React Server Components by default (App Router convention)

## Spec-Kit Integration

This project uses **Spec-Kit** (`.specify/`) for structured feature development. The workflow is:

1. `/speckit.specify` — Create feature spec from natural language
2. `/speckit.clarify` — Identify underspecified areas and refine
3. `/speckit.plan` — Generate technical implementation plan
4. `/speckit.tasks` — Generate dependency-ordered task list
5. `/speckit.implement` — Execute tasks from tasks.md

Feature specs live in `specs/NNN-feature-name/` directories with `spec.md`, `plan.md`, and `tasks.md`. Feature branches follow the `NNN-feature-name` naming convention.

Tasks use priority levels (P1 = MVP, P2, P3) and phase ordering (Setup → Foundational → User Stories → Polish). Tasks marked `[P]` can run in parallel.

## Active Technologies
- TypeScript 5 (strict mode) with React 19 + Next.js 16 (App Router), Tailwind CSS v4 — no additional dependencies (001-expense-tracker)
- localStorage (browser-only, ~5MB limit, synchronous) (001-expense-tracker)

## Recent Changes
- 001-expense-tracker: Added TypeScript 5 (strict mode) with React 19 + Next.js 16 (App Router), Tailwind CSS v4 — no additional dependencies
