# Storage Contract: localStorage Data Access Layer

**Feature**: 001-expense-tracker
**Module**: `lib/expenses.ts`

## Overview

This contract defines the interface for all expense data operations. Since the application uses localStorage (FR-008), there are no HTTP API endpoints. Instead, this contract defines the TypeScript function signatures that serve as the data access layer.

All functions are synchronous (localStorage is synchronous). All functions operate on the `"expenses"` key in localStorage.

## Data Access Functions

### `loadExpenses(): Expense[]`

Load all expenses from localStorage.

- **Returns**: Array of `Expense` objects, or empty array if no data exists
- **Side effects**: None (read-only)
- **Error handling**: Returns `[]` if localStorage data is corrupt or missing

```typescript
function loadExpenses(): Expense[] {
  try {
    const data = localStorage.getItem('expenses');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}
```

---

### `saveExpenses(expenses: Expense[]): void`

Persist the full expenses array to localStorage.

- **Parameters**: `expenses` — complete array (replaces existing data)
- **Returns**: void
- **Side effects**: Writes to `localStorage['expenses']`
- **Error handling**: Silently fails if localStorage is full (quota exceeded)

```typescript
function saveExpenses(expenses: Expense[]): void {
  localStorage.setItem('expenses', JSON.stringify(expenses));
}
```

---

### `addExpense(data: ExpenseFormData): Expense`

Create a new expense and persist it.

- **Parameters**: `data` — form data without `id` or `createdAt`
- **Returns**: The created `Expense` with generated `id` and `createdAt`
- **Side effects**: Writes to localStorage
- **Behavior**: Prepends new expense to array (most recent first)

```typescript
function addExpense(data: ExpenseFormData): Expense {
  const expense: Expense = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  const expenses = loadExpenses();
  saveExpenses([expense, ...expenses]);
  return expense;
}
```

---

### `updateExpense(id: string, data: ExpenseFormData): Expense | null`

Update an existing expense by ID.

- **Parameters**: `id` — expense to update; `data` — new field values
- **Returns**: Updated `Expense`, or `null` if not found
- **Side effects**: Writes to localStorage
- **Behavior**: Preserves original `id` and `createdAt`

```typescript
function updateExpense(id: string, data: ExpenseFormData): Expense | null {
  const expenses = loadExpenses();
  const index = expenses.findIndex(e => e.id === id);
  if (index === -1) return null;
  const updated = { ...expenses[index], ...data };
  expenses[index] = updated;
  saveExpenses(expenses);
  return updated;
}
```

---

### `deleteExpense(id: string): boolean`

Delete an expense by ID.

- **Parameters**: `id` — expense to delete
- **Returns**: `true` if deleted, `false` if not found
- **Side effects**: Writes to localStorage

```typescript
function deleteExpense(id: string): boolean {
  const expenses = loadExpenses();
  const filtered = expenses.filter(e => e.id !== id);
  if (filtered.length === expenses.length) return false;
  saveExpenses(filtered);
  return true;
}
```

## Storage Key

| Key | Type | Description |
|-----|------|-------------|
| `"expenses"` | `string` (JSON) | Serialized `Expense[]` array |

## Capacity Planning

| Metric | Value |
|--------|-------|
| Average record size | ~200 bytes |
| localStorage limit | ~5 MB |
| Max records (theoretical) | ~25,000 |
| Expected usage | <500 records |
