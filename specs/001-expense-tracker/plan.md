# Implementation Plan: Expense Tracker

**Branch**: `001-expense-tracker` | **Date**: 2026-02-15 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-expense-tracker/spec.md`

## Summary

Build a personal expense tracking dashboard using Next.js 16 App Router with localStorage persistence. Users can add, view, edit, and delete expenses with amount, date, category, and description fields. The single-page dashboard shows recent expenses with infinite scroll, monthly totals, and category breakdowns. Modals handle add/edit flows. Filters allow narrowing by category and date range. No authentication required.

## Technical Context

**Language/Version**: TypeScript 5 (strict mode) with React 19
**Primary Dependencies**: Next.js 16 (App Router), Tailwind CSS v4 — no additional dependencies
**Storage**: localStorage (browser-only, ~5MB limit, synchronous)
**Testing**: No test framework installed (per constitution — tests optional unless spec requires them)
**Target Platform**: Modern desktop and mobile browsers (Chrome, Firefox, Safari, Edge)
**Project Type**: Web application (Next.js App Router, single-page dashboard)
**Performance Goals**: Dashboard loads in <2s (SC-002), add expense in <30s interaction time (SC-001)
**Constraints**: localStorage ~5MB limit, no server-side data, no authentication
**Scale/Scope**: Single user, hundreds of expenses, 1 page (dashboard), ~10 components

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Pre-Research Gate (Phase 0)

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Server-First Architecture | ⚠️ JUSTIFIED | localStorage is a browser API — client components required for data access. Page layout remains RSC. Client components extracted as smallest possible leaves. See Complexity Tracking. |
| II. Clean & Modular Code | ✅ PASS | Single responsibility per component. Data layer in `lib/`, UI in `components/`. No file >300 lines expected. |
| III. Type Safety | ✅ PASS | Strict mode enabled. Expense interface defined. No `any` types. All functions explicitly typed. |
| IV. Next.js Conventions | ✅ PASS | App Router file-system routing. Metadata via export. Fonts via `next/font`. No manual `<head>` tags. |
| V. Simplicity | ✅ PASS | Zero new dependencies. Native `<dialog>` for modals. IntersectionObserver for infinite scroll. No premature abstractions. |

### Post-Design Gate (Phase 1)

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Server-First Architecture | ✅ PASS | `app/page.tsx` and `app/layout.tsx` remain RSCs. All interactive components marked `"use client"` and extracted as leaf components. Data access isolated in `lib/expenses.ts` (imported only by client components). |
| II. Clean & Modular Code | ✅ PASS | 6 components, 3 lib modules. Clear import direction: page → components → lib. |
| III. Type Safety | ✅ PASS | `Expense` interface and `Category` type in `lib/types.ts`. All CRUD functions typed. |
| IV. Next.js Conventions | ✅ PASS | Single route (`/`). Metadata exported from layout. CSS via Tailwind. |
| V. Simplicity | ✅ PASS | No libraries added. No abstractions beyond what's needed. Three formatting utilities don't warrant a class. |

## Project Structure

### Documentation (this feature)

```text
specs/001-expense-tracker/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── storage.md       # localStorage data access contract
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
app/
├── layout.tsx              # Root layout (RSC) — update metadata
├── page.tsx                # Dashboard page (RSC shell) — renders client components
├── globals.css             # Tailwind + CSS custom properties (exists)
└── favicon.ico             # (exists)

components/
├── dashboard.tsx           # Client: main dashboard orchestrator (state, CRUD, filters)
├── expense-form.tsx        # Client: add/edit form inside <dialog> modal
├── expense-list.tsx        # Client: expense list with infinite scroll
├── expense-item.tsx        # Client: single expense row with edit/delete actions
├── dashboard-summary.tsx   # Client: monthly total + category breakdown
└── expense-filters.tsx     # Client: category dropdown + date range inputs

lib/
├── types.ts                # Expense interface, Category type, constants
├── expenses.ts             # localStorage CRUD operations
└── format.ts               # Currency and date formatting utilities
```

**Structure Decision**: Next.js App Router convention with `app/` for routing and `components/` + `lib/` at project root. This follows the existing project structure (flat, no `src/` directory). The `components/` directory holds all client components. The `lib/` directory holds pure TypeScript modules (types, data access, utilities). No nested feature folders — the feature is small enough that flat organization is clearest.

## Complexity Tracking

> **Violations from Constitution Check that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|--------------------------------------|
| Principle I: Most components are client components | localStorage is a browser-only API. All data reads/writes require `"use client"`. The page shell (`app/page.tsx`) remains an RSC, but the interactive dashboard must be a client tree. | Server-side storage (database, file system) would add infrastructure complexity disproportionate to a personal expense tracker. The spec explicitly requires localStorage (FR-008). |
