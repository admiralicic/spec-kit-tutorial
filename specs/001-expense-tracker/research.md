# Research: Expense Tracker

**Feature**: 001-expense-tracker
**Date**: 2026-02-15

## Research Topic 1: localStorage Data Layer in Next.js 16 App Router

### Decision
Use client components with `useState` + `useEffect` for localStorage access. Wrap all localStorage operations in a pure TypeScript module (`lib/expenses.ts`) that client components import.

### Rationale
- localStorage is a browser-only API — it does not exist during server-side rendering
- React Server Components cannot access browser APIs, so any component that reads/writes localStorage must be marked `"use client"`
- The data access module itself is framework-agnostic (plain TypeScript functions), making it testable and portable

### Pattern: Hydration-Safe Initialization

```typescript
// lib/expenses.ts — pure functions, no React
const STORAGE_KEY = 'expenses';

export function loadExpenses(): Expense[] {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveExpenses(expenses: Expense[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}
```

```typescript
// components/dashboard.tsx — client component
'use client';
import { useState, useEffect } from 'react';
import { loadExpenses, saveExpenses } from '@/lib/expenses';

export default function Dashboard() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setExpenses(loadExpenses());
    setMounted(true);
  }, []);

  // Render nothing or skeleton until mounted to avoid hydration mismatch
  if (!mounted) return null;

  // ... render dashboard with expenses
}
```

**Key decisions:**
- Initialize state as empty array (matches SSR output: no data)
- Load from localStorage in `useEffect` (runs only on client)
- Use `mounted` flag to avoid hydration mismatch between server (empty) and client (has data)
- Keep localStorage operations synchronous — no need for async patterns

### Alternatives Considered
1. **Server Actions + database**: Rejected — adds infrastructure complexity, spec requires localStorage (FR-008)
2. **useSyncExternalStore**: Could work for subscribing to localStorage changes across tabs, but unnecessary for single-tab personal app. Over-engineering.
3. **Context Provider wrapping entire app**: Rejected — only the dashboard page needs expense data. A single client component with state is sufficient.

---

## Research Topic 2: Infinite Scroll Implementation

### Decision
Use native `IntersectionObserver` API directly with a simple `useEffect` hook. No external library.

### Rationale
- The use case is trivial: paginate an in-memory array (not an API)
- IntersectionObserver is supported in all modern browsers (Chrome 51+, Firefox 55+, Safari 12.1+, Edge 15+)
- Zero-dependency approach aligns with Constitution Principle V (Simplicity)
- React 19 compatibility guaranteed since we use standard hooks

### Pattern: Sentinel-Based Infinite Scroll

```typescript
'use client';
import { useState, useRef, useCallback, useEffect } from 'react';

const PAGE_SIZE = 20;

function ExpenseList({ expenses }: { expenses: Expense[] }) {
  const [displayCount, setDisplayCount] = useState(PAGE_SIZE);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const visible = expenses.slice(0, displayCount);
  const hasMore = displayCount < expenses.length;

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setDisplayCount(prev => Math.min(prev + PAGE_SIZE, expenses.length));
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, expenses.length]);

  // Reset when expenses array changes (e.g., filter applied)
  useEffect(() => {
    setDisplayCount(PAGE_SIZE);
  }, [expenses]);

  return (
    <>
      {visible.map(expense => <ExpenseItem key={expense.id} expense={expense} />)}
      {hasMore && <div ref={sentinelRef}>Loading more...</div>}
    </>
  );
}
```

**Key decisions:**
- Single `displayCount` state — simpler than tracking pages
- `slice(0, displayCount)` is O(n) but negligible for hundreds of items
- Reset `displayCount` when the source array changes (filters)
- Sentinel element only rendered when `hasMore` is true

### Alternatives Considered
1. **react-intersection-observer library**: Rejected — thin wrapper we don't need. 2KB saved.
2. **Scroll event listener with throttle**: Rejected — IntersectionObserver is more performant (no main-thread scroll listeners)
3. **Virtual scrolling (react-window)**: Rejected — overkill for hundreds of items. Would add a dependency and complicate the layout.

---

## Research Topic 3: Modal Implementation with Native `<dialog>`

### Decision
Use the native HTML `<dialog>` element with `showModal()` / `close()` methods. No UI library.

### Rationale
- `<dialog>` has universal support in modern browsers (Chrome 37+, Firefox 98+, Safari 15.4+, Edge 79+) — well above our target
- Native `<dialog>` provides: focus trapping, backdrop (`::backdrop` pseudo-element), Escape key to close, top-layer rendering (no z-index issues), return value support
- Zero dependencies, zero JavaScript for accessibility primitives
- Tailwind CSS v4 supports `backdrop:` modifier for styling `::backdrop`

### Pattern: Controlled Dialog Component

```typescript
'use client';
import { useRef, useEffect } from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

function Modal({ open, onClose, children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="rounded-lg p-0 backdrop:bg-black/50"
    >
      {children}
    </dialog>
  );
}
```

**Key decisions:**
- Controlled via `open` prop synced to `showModal()`/`close()` in `useEffect`
- `onClose` handler fires on both Escape key and programmatic close (native event)
- `backdrop:` Tailwind modifier styles the native `::backdrop` pseudo-element
- `p-0` on dialog, actual padding on inner content (avoids backdrop click issues)

### Gotchas
- **Don't use the `open` HTML attribute directly** — it shows the dialog non-modally (no backdrop, no focus trap). Always use `showModal()`.
- **Backdrop click to close** — not native. Add an `onClick` handler that checks `event.target === dialogRef.current` to detect clicks on the backdrop area.
- **Form method="dialog"** — native `<form method="dialog">` auto-closes the dialog on submit. Useful for confirmation dialogs.
- **Animation** — closing animation requires listening to `cancel` event and using `dialog.close()` after animation completes. For MVP, skip animation.

### Alternatives Considered
1. **Radix UI Dialog**: Rejected — adds dependency, constitution Principle V forbids unnecessary dependencies
2. **Headless UI Dialog**: Rejected — same reason, plus larger bundle
3. **Custom portal-based modal**: Rejected — reinvents what `<dialog>` provides natively (focus trap, top-layer, backdrop)

---

## Research Topic 4: Currency Formatting

### Decision
Use `Intl.NumberFormat` with `'en-US'` locale and `'USD'` currency.

### Rationale
- Built-in browser API, zero dependencies
- Handles edge cases: thousands separators, two decimal places, currency symbol
- Consistent across all modern browsers

### Pattern

```typescript
// lib/format.ts
const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

export function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount);
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
```

### Alternatives Considered
1. **Manual string formatting**: Rejected — error-prone for edge cases (negatives, large numbers)
2. **date-fns / dayjs**: Rejected — unnecessary dependency for simple date display

---

## Research Topic 5: Unique ID Generation

### Decision
Use `crypto.randomUUID()` for expense IDs.

### Rationale
- Built-in browser API, returns RFC 4122 v4 UUID
- Supported in all modern browsers (Chrome 92+, Firefox 95+, Safari 15.4+, Edge 92+)
- Sufficient uniqueness for a single-user localStorage application

### Alternatives Considered
1. **uuid library**: Rejected — unnecessary dependency for a built-in API
2. **Date.now() + Math.random()**: Rejected — not collision-safe, less readable
3. **Auto-incrementing integer**: Rejected — fragile with localStorage (concurrent tabs, data import/export)
