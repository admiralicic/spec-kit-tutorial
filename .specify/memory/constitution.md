<!--
  Sync Impact Report
  ==================
  Version change: (none) → 1.0.0
  Modified principles: N/A (initial ratification)
  Added sections:
    - Core Principles (5): Server-First, Clean & Modular,
      Type Safety, Next.js Conventions, Simplicity
    - Technology Constraints
    - Development Workflow
    - Governance
  Removed sections: N/A
  Templates requiring updates:
    - .specify/templates/plan-template.md ✅ no update needed
    - .specify/templates/spec-template.md ✅ no update needed
    - .specify/templates/tasks-template.md ✅ no update needed
    - .specify/templates/commands/*.md ✅ no files present
    - README.md ✅ no update needed
  Follow-up TODOs: none
-->

# Spec-Kit Tutorial Constitution

## Core Principles

### I. Server-First Architecture

All components MUST be React Server Components by default.
Client components (`"use client"`) are permitted ONLY when the
component requires browser APIs, event handlers, or React hooks
(`useState`, `useEffect`, `useRef`, etc.).

- Data fetching MUST happen in Server Components or Server Actions,
  never in client-side `useEffect` calls for initial page data.
- Layouts and pages MUST remain server components unless interactive
  state is strictly required.
- When a client component is needed, it MUST be extracted as the
  smallest possible leaf component to keep the server-rendered tree
  maximized.

**Rationale**: Server Components reduce client bundle size, improve
initial load performance, and simplify data access patterns.

### II. Clean & Modular Code

Every module, component, and function MUST have a single clear
responsibility.

- Components MUST be self-contained: props in, JSX out, no hidden
  side effects.
- Shared logic MUST be extracted into dedicated utility modules
  under a clear directory structure (e.g., `lib/`, `utils/`,
  `hooks/`).
- Files MUST NOT exceed ~300 lines. When a file grows beyond this,
  it MUST be decomposed into smaller focused modules.
- Circular dependencies are forbidden. Import direction MUST flow
  from pages → components → lib/utils, never the reverse.
- Naming MUST be descriptive and consistent: PascalCase for
  components, camelCase for functions/variables, kebab-case for
  file and directory names.

**Rationale**: Modular code is easier to read, test, refactor,
and extend without cascading breakage.

### III. Type Safety

TypeScript strict mode (`"strict": true`) MUST remain enabled.
The `any` type is forbidden in application code.

- All function parameters and return types MUST be explicitly typed
  or reliably inferred.
- Shared data shapes MUST be defined as TypeScript interfaces or
  types in dedicated type files.
- Third-party library types MUST be installed (`@types/*`) when
  available; untyped libraries require a local declaration file.

**Rationale**: Strict typing catches errors at compile time and
serves as living documentation of data contracts.

### IV. Next.js Conventions

The project MUST follow Next.js 16 App Router idioms.

- Routing MUST use the file-system based App Router (`app/`
  directory). No custom route handlers outside this convention
  unless strictly necessary.
- Metadata MUST be defined via the `metadata` export or
  `generateMetadata` function, not manual `<head>` tags.
- Images MUST use `next/image` for automatic optimization.
- Fonts MUST be loaded via `next/font` (already configured with
  Geist Sans and Geist Mono).
- Environment variables accessed on the client MUST use the
  `NEXT_PUBLIC_` prefix. Server-only secrets MUST NOT be prefixed.
- API routes MUST use Route Handlers (`app/api/.../route.ts`).

**Rationale**: Following framework conventions ensures
compatibility with future upgrades, optimizes performance
automatically, and keeps the codebase idiomatic.

### V. Simplicity

Every abstraction MUST justify its existence with a concrete,
current need. Speculative or "just in case" code is forbidden.

- YAGNI: Do not build features, utilities, or abstractions until
  they are needed by a current task.
- Prefer three similar lines of code over a premature abstraction.
- Dependencies MUST be added only when they provide substantial
  value over a simple implementation.
- Configuration and indirection layers MUST be introduced only
  when there is a demonstrated need, not as a default pattern.

**Rationale**: Unnecessary complexity slows development, obscures
intent, and increases the surface area for bugs.

## Technology Constraints

- **Framework**: Next.js 16 with App Router (React 19)
- **Language**: TypeScript 5 with strict mode
- **Styling**: Tailwind CSS v4 via `@tailwindcss/postcss`
- **Fonts**: Geist Sans + Geist Mono via `next/font/google`
- **Theming**: CSS custom properties with `prefers-color-scheme`
  dark mode support
- **Path Alias**: `@/*` maps to project root
- **Package Manager**: npm
- **Linting**: ESLint v9 (flat config) with `eslint-config-next`
- **Testing**: No test framework currently installed; tests are
  optional unless a feature spec explicitly requires them

New dependencies MUST be justified against the Simplicity
principle before adoption.

## Development Workflow

- Feature development follows the Spec-Kit workflow:
  specify → clarify → plan → tasks → implement.
- Feature specs live in `specs/NNN-feature-name/` with `spec.md`,
  `plan.md`, and `tasks.md`.
- Feature branches follow the `NNN-feature-name` convention.
- `npm run build` MUST pass without errors before any feature is
  considered complete.
- `npm run lint` MUST pass without errors before any feature is
  considered complete.
- Commits MUST be atomic and descriptive, scoped to a single
  logical change.

## Governance

This constitution is the authoritative source of project standards.
All feature specs, implementation plans, and code reviews MUST
verify compliance with these principles.

- **Amendments**: Any change to this constitution MUST be
  documented with a version bump, rationale, and updated date.
- **Versioning**: Constitution versions follow semantic versioning:
  MAJOR for principle removals or redefinitions, MINOR for new
  principles or material expansions, PATCH for clarifications
  and wording fixes.
- **Compliance**: Each implementation plan MUST include a
  Constitution Check section verifying alignment with active
  principles before work begins.
- **Exceptions**: Any deviation from a principle MUST be documented
  in the plan's Complexity Tracking table with justification and
  rejected alternatives.

**Version**: 1.0.0 | **Ratified**: 2026-02-15 | **Last Amended**: 2026-02-15
