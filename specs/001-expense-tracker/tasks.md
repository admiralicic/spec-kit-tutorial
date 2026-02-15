# Tasks: Expense Tracker

**Input**: Design documents from `/specs/001-expense-tracker/`
**Prerequisites**: plan.md, spec.md, data-model.md, contracts/storage.md, research.md, quickstart.md

**Tests**: Not requested — no test framework installed per constitution. Tests omitted.

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- All file paths relative to repository root

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create directory structure for the feature

- [x] T001 Create `components/` and `lib/` directories at project root

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Type definitions, utilities, and data access layer that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T002 [P] Define `Expense` interface, `Category` type union, `CATEGORIES` array, and `ExpenseFormData` type in `lib/types.ts` — use exact definitions from data-model.md (Category: 10 values including Groceries, Dining Out, Transportation, Entertainment, Utilities, Healthcare, Shopping, Housing, Education, Other; Expense fields: id string, amount number, date string YYYY-MM-DD, category Category, description string, createdAt string ISO 8601)
- [x] T003 [P] Implement `formatCurrency(amount: number): string` using `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })` and `formatDate(dateString: string): string` using `toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })` in `lib/format.ts` — see research.md Topic 4 for pattern
- [x] T004 Implement localStorage CRUD operations in `lib/expenses.ts`: `loadExpenses()` (returns Expense[] from localStorage key `"expenses"`, returns [] on error), `saveExpenses(expenses)`, `addExpense(data: ExpenseFormData)` (generates id via `crypto.randomUUID()` and createdAt, prepends to array), `updateExpense(id, data)` (preserves id and createdAt, returns null if not found), `deleteExpense(id)` (returns boolean) — follow contracts/storage.md signatures exactly

**Checkpoint**: Data layer and utilities ready — user story implementation can begin

---

## Phase 3: User Story 1 — Add a New Expense (Priority: P1) 🎯 MVP

**Goal**: Users can open a modal form, enter expense details (amount, date, category, description), submit, and see the expense saved

**Independent Test**: Open app → click "Add Expense" → fill form (amount: $45.00, date: today, category: Groceries, description: "Weekly shop") → submit → verify expense appears in list. Also verify: amount required validation, date defaults to today, description optional.

### Implementation for User Story 1

- [x] T005 [US1] Create `ExpenseForm` client component in `components/expense-form.tsx` — `"use client"` directive; accepts props: `open: boolean`, `onClose: () => void`, `onSubmit: (data: ExpenseFormData) => void`; uses native `<dialog>` element with `showModal()`/`close()` controlled via `useRef` and `useEffect` (see research.md Topic 3); form fields: amount (number input, required, min 0.01, max 9999999.99, step 0.01), date (date input, required, defaults to today via `new Date().toISOString().split('T')[0]`), category (select from CATEGORIES array, required), description (text input, optional); validates per data-model.md rules V-001 through V-005; handles `onClose` event from dialog (Escape key); resets form on close
- [x] T006 [US1] Create `Dashboard` client component in `components/dashboard.tsx` — `"use client"` directive; manages state: `expenses` (Expense[]), `mounted` (boolean for hydration safety); loads expenses from localStorage via `useEffect` on mount (see research.md Topic 1 hydration pattern); implements `handleAddExpense(data: ExpenseFormData)` that calls `addExpense()` from lib/expenses.ts and updates state; manages modal open/close state; renders "Add Expense" button and `<ExpenseForm>` in add mode; renders expense list as simple `<ul>` showing expense amount, category, date for each expense (temporary — US2 will replace with proper components)
- [x] T007 [US1] Update `app/page.tsx` to import and render `<Dashboard />` component — page remains a React Server Component (RSC shell), Dashboard is the client boundary; remove existing default Next.js content

**Checkpoint**: User Story 1 complete — users can add expenses via modal form, see them listed on dashboard

---

## Phase 4: User Story 2 — View Recent Expenses on Dashboard (Priority: P1)

**Goal**: Dashboard shows expenses in reverse chronological order with infinite scroll, monthly spending total, and per-category breakdown. Empty state shown when no expenses exist.

**Independent Test**: Pre-populate sample expenses → visit dashboard → verify reverse chronological order, monthly total accuracy, category breakdown correctness, infinite scroll loads more after first 20, empty state message when no expenses.

### Implementation for User Story 2

- [x] T008 [P] [US2] Create `ExpenseItem` client component in `components/expense-item.tsx` — `"use client"` directive; accepts props: `expense: Expense`, `onEdit: (expense: Expense) => void`, `onDelete: (id: string) => void`; displays formatted amount (via `formatCurrency`), formatted date (via `formatDate`), category, and description; renders Edit and Delete action buttons (handlers wired in later stories, buttons present now for layout); use Tailwind for a clean row/card layout
- [x] T009 [P] [US2] Create `DashboardSummary` client component in `components/dashboard-summary.tsx` — `"use client"` directive; accepts props: `expenses: Expense[]`; computes and displays: monthly total (sum of expenses where date is in current month, formatted via `formatCurrency`), category breakdown as text list (e.g., "Groceries: $120.00") for current month only; uses `lib/format.ts` for formatting; if no expenses in current month, show "$0.00" total
- [x] T010 [US2] Create `ExpenseList` client component in `components/expense-list.tsx` — `"use client"` directive; accepts props: `expenses: Expense[]` (pre-sorted), `onEdit: (expense: Expense) => void`, `onDelete: (id: string) => void`; implements infinite scroll using IntersectionObserver with sentinel element (see research.md Topic 2): PAGE_SIZE = 20, `displayCount` state, sentinel ref, observer in useEffect, reset displayCount when expenses array changes (filters); renders `<ExpenseItem>` for each visible expense; shows "Loading more..." sentinel when `hasMore`
- [x] T011 [US2] Integrate `ExpenseList`, `DashboardSummary`, and empty state into `Dashboard` in `components/dashboard.tsx` — sort expenses by date DESC then createdAt DESC before passing to children; render `<DashboardSummary>` above expense list; replace temporary expense list from T006 with `<ExpenseList>`; add empty state: when no expenses exist, display a friendly message (e.g., "No expenses yet. Add your first expense to get started!") with prominent "Add Expense" button; pass `onEdit` and `onDelete` as no-op placeholders for now

**Checkpoint**: User Stories 1 AND 2 complete — full dashboard view with add, list, totals, scroll, and empty state

---

## Phase 5: User Story 3 — Edit an Existing Expense (Priority: P2)

**Goal**: Users can click Edit on any expense, see a pre-filled modal form, modify fields, and save changes

**Independent Test**: Click Edit on an expense → verify form pre-filled with current values → change amount from $45.00 to $50.00 → save → verify updated amount in list and totals. Also verify: validation on edit, cancel preserves original values.

### Implementation for User Story 3

- [ ] T012 [US3] Extend `ExpenseForm` to support edit mode in `components/expense-form.tsx` — add optional prop `expense?: Expense` (when provided, form is in edit mode); pre-fill form fields with expense values when in edit mode; change modal title to "Edit Expense" (vs "Add Expense"); change submit button text to "Save Changes" (vs "Add Expense"); form reset should restore to edit values (not empty) when in edit mode; same validation rules apply
- [ ] T013 [US3] Add edit state and update handler to `Dashboard` in `components/dashboard.tsx` — add state: `editingExpense: Expense | null`; implement `handleEditExpense(expense: Expense)` to open modal in edit mode (set editingExpense, open modal); implement `handleUpdateExpense(data: ExpenseFormData)` that calls `updateExpense(editingExpense.id, data)` from lib/expenses.ts and updates state; on modal close, clear editingExpense; pass actual `onEdit` handler to `<ExpenseList>` replacing placeholder; pass `editingExpense` to `<ExpenseForm>` as `expense` prop

**Checkpoint**: User Story 3 complete — expenses can be edited via pre-filled modal

---

## Phase 6: User Story 4 — Delete an Expense (Priority: P2)

**Goal**: Users can delete an expense with a confirmation step. Deleted expenses are removed from list and totals.

**Independent Test**: Click Delete on an expense → confirm deletion → verify expense removed from list and totals recalculated. Also verify: canceling deletion preserves expense.

### Implementation for User Story 4

- [ ] T014 [US4] Add delete handler with confirmation to `Dashboard` in `components/dashboard.tsx` — implement `handleDeleteExpense(id: string)` that shows a `window.confirm()` prompt ("Are you sure you want to delete this expense?"); on confirm, calls `deleteExpense(id)` from lib/expenses.ts and updates state by filtering out the deleted expense; on cancel, no action; pass actual `onDelete` handler to `<ExpenseList>` replacing placeholder

**Checkpoint**: User Stories 1–4 complete — full CRUD operations functional

---

## Phase 7: User Story 5 — Filter and Browse Expenses (Priority: P3)

**Goal**: Users can filter the expense list by category and/or date range. Filters apply to the dashboard list. Summary reflects all expenses (unfiltered).

**Independent Test**: Add expenses across categories and dates → filter by "Groceries" → verify only Groceries shown → filter by date range → verify only matching dates → clear filters → verify all expenses shown.

### Implementation for User Story 5

- [ ] T015 [P] [US5] Create `ExpenseFilters` client component in `components/expense-filters.tsx` — `"use client"` directive; accepts props: `selectedCategory: Category | ''`, `onCategoryChange: (category: Category | '') => void`, `startDate: string`, `endDate: string`, `onStartDateChange: (date: string) => void`, `onEndDateChange: (date: string) => void`, `onClear: () => void`; renders: category select dropdown (all CATEGORIES + "All Categories" default option), start date input, end date input, Clear Filters button (visible only when any filter is active); use Tailwind for inline filter bar layout
- [ ] T016 [US5] Add filter state and filtering logic to `Dashboard` in `components/dashboard.tsx` — add state: `filterCategory: Category | ''` (default ''), `filterStartDate: string` (default ''), `filterEndDate: string` (default ''); compute `filteredExpenses` from sorted expenses: filter by category if filterCategory is set, filter by date range if start/end dates are set; pass `filteredExpenses` to `<ExpenseList>` (instead of all expenses); keep passing all expenses to `<DashboardSummary>` (totals always reflect full data); render `<ExpenseFilters>` between summary and list; implement `handleClearFilters` to reset all filter state

**Checkpoint**: All user stories complete — full feature functional

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Metadata, final validation, and build verification

- [ ] T017 [P] Update page metadata in `app/layout.tsx` — change title to "Expense Tracker" and description to "Personal expense tracking dashboard" via the metadata export
- [ ] T018 Run `npm run build` and `npm run lint` to verify zero errors — fix any TypeScript, ESLint, or build issues

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — BLOCKS all user stories
- **US1 (Phase 3)**: Depends on Phase 2 — creates the base dashboard
- **US2 (Phase 4)**: Depends on Phase 3 — builds on dashboard structure from US1
- **US3 (Phase 5)**: Depends on Phase 4 — extends form and dashboard from US1/US2
- **US4 (Phase 6)**: Depends on Phase 4 — extends dashboard from US1/US2 (independent of US3)
- **US5 (Phase 7)**: Depends on Phase 4 — extends dashboard from US1/US2 (independent of US3/US4)
- **Polish (Phase 8)**: Depends on all desired user stories being complete

### User Story Dependencies

- **US1 (P1)**: After Phase 2 — no other story dependencies, creates base dashboard
- **US2 (P1)**: After US1 — adds list/summary components to existing dashboard
- **US3 (P2)**: After US2 — extends existing form and dashboard (needs ExpenseItem from US2)
- **US4 (P2)**: After US2 — extends existing dashboard (needs ExpenseItem from US2). Independent of US3.
- **US5 (P3)**: After US2 — adds filter layer to existing dashboard. Independent of US3/US4.

### Within Each User Story

- Components before integration
- Independent components before dependent components
- Core implementation before wiring/integration

### Parallel Opportunities

- **Phase 2**: T002 (types) ∥ T003 (format) — different files, no dependencies
- **Phase 4**: T008 (ExpenseItem) ∥ T009 (DashboardSummary) — different files, no dependencies
- **Phase 5 + 6**: US3 and US4 can run in parallel after US2 (modify different aspects of dashboard)
- **Phase 7**: T015 (ExpenseFilters) can start while US3/US4 are in progress (new independent file)

---

## Parallel Example: Phase 2 (Foundational)

```text
# These two tasks can run simultaneously:
Task: T002 — Define types in lib/types.ts
Task: T003 — Implement format utilities in lib/format.ts

# Then sequentially:
Task: T004 — Implement localStorage CRUD in lib/expenses.ts (depends on T002)
```

## Parallel Example: Phase 4 (User Story 2)

```text
# These two tasks can run simultaneously:
Task: T008 — Create ExpenseItem in components/expense-item.tsx
Task: T009 — Create DashboardSummary in components/dashboard-summary.tsx

# Then sequentially:
Task: T010 — Create ExpenseList in components/expense-list.tsx (depends on T008)
Task: T011 — Integrate into Dashboard (depends on T009, T010)
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: User Story 1 (add expenses)
4. Complete Phase 4: User Story 2 (view dashboard)
5. **STOP and VALIDATE**: Full dashboard with add + view working
6. Deploy/demo if ready — app is usable for basic expense tracking

### Incremental Delivery

1. Setup + Foundational → Data layer ready
2. US1 → Can add expenses (MVP-minimal)
3. US2 → Dashboard with list, totals, scroll (MVP-complete!)
4. US3 → Edit capability (data accuracy)
5. US4 → Delete capability (data accuracy)
6. US5 → Filters (power user convenience)
7. Polish → Metadata, build validation

### Suggested MVP Scope

**Phase 1 + 2 + 3 + 4** (Tasks T001–T011): Add expenses and view them on a full dashboard with totals, categories, infinite scroll, and empty state. This delivers a complete, usable expense tracker.

---

## Notes

- [P] tasks = different files, no dependencies within the same phase
- [Story] label maps task to specific user story for traceability
- No test tasks generated — no test framework installed (per constitution)
- All components use `"use client"` directive (localStorage is browser-only)
- `app/page.tsx` remains RSC (server component shell rendering client Dashboard)
- All data flows through Dashboard as single source of truth
- Commit after each task or logical group
- Stop at any checkpoint to validate the story independently
