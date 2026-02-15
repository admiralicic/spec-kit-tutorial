# Data Model: Expense Tracker

**Feature**: 001-expense-tracker
**Date**: 2026-02-15

## Entities

### Expense

The core entity representing a single spending record.

| Field | Type | Required | Default | Constraints |
|-------|------|----------|---------|-------------|
| `id` | `string` (UUID v4) | Yes | `crypto.randomUUID()` | Unique identifier. Generated on creation. |
| `amount` | `number` | Yes | — | Positive, max 2 decimal places, range: 0.01–9,999,999.99 |
| `date` | `string` (ISO 8601 date, `YYYY-MM-DD`) | Yes | Today's date | Calendar date of the expense |
| `category` | `Category` (string union) | Yes | — | One of the predefined category values |
| `description` | `string` | No | `""` | Free text, optional |
| `createdAt` | `string` (ISO 8601 datetime) | Yes | `new Date().toISOString()` | Timestamp of creation. Used for stable sort order. |

### Category (Value Type)

A string union type representing the predefined expense categories.

```typescript
type Category =
  | 'Groceries'
  | 'Dining Out'
  | 'Transportation'
  | 'Entertainment'
  | 'Utilities'
  | 'Healthcare'
  | 'Shopping'
  | 'Housing'
  | 'Education'
  | 'Other';
```

**Cardinality**: Fixed set of 10 values. Not user-extensible in this release.

## TypeScript Definitions

```typescript
// lib/types.ts

export type Category =
  | 'Groceries'
  | 'Dining Out'
  | 'Transportation'
  | 'Entertainment'
  | 'Utilities'
  | 'Healthcare'
  | 'Shopping'
  | 'Housing'
  | 'Education'
  | 'Other';

export const CATEGORIES: Category[] = [
  'Groceries',
  'Dining Out',
  'Transportation',
  'Entertainment',
  'Utilities',
  'Healthcare',
  'Shopping',
  'Housing',
  'Education',
  'Other',
];

export interface Expense {
  id: string;
  amount: number;
  date: string;       // YYYY-MM-DD
  category: Category;
  description: string; // empty string if not provided
  createdAt: string;   // ISO 8601 datetime
}

export type ExpenseFormData = Omit<Expense, 'id' | 'createdAt'>;
```

## Relationships

```text
┌──────────────┐
│   Expense    │
├──────────────┤
│ id           │
│ amount       │
│ date         │─── stored as YYYY-MM-DD string
│ category     │─── constrained to Category union type
│ description  │
│ createdAt    │─── ISO 8601 datetime for sort stability
└──────────────┘
```

No relationships between entities — `Expense` is the only entity. `Category` is a value type (string union), not a separate entity.

## Validation Rules

| Rule | Field | Constraint | Error Message |
|------|-------|-----------|---------------|
| V-001 | `amount` | Must be a positive number | "Amount is required" |
| V-002 | `amount` | Must be ≤ 9,999,999.99 | "Amount cannot exceed $9,999,999.99" |
| V-003 | `amount` | Must have at most 2 decimal places | "Amount must have at most 2 decimal places" |
| V-004 | `date` | Must be a valid date string | "Date is required" |
| V-005 | `category` | Must be one of the predefined values | "Category is required" |

## Storage Schema

### localStorage Key

```
Key: "expenses"
Value: JSON string of Expense[]
```

### Example Stored Value

```json
[
  {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "amount": 45.00,
    "date": "2026-02-15",
    "category": "Groceries",
    "description": "Weekly shop",
    "createdAt": "2026-02-15T10:30:00.000Z"
  },
  {
    "id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    "amount": 12.50,
    "date": "2026-02-14",
    "category": "Dining Out",
    "description": "",
    "createdAt": "2026-02-14T18:45:00.000Z"
  }
]
```

### Storage Capacity

- Estimated expense record size: ~200 bytes JSON
- localStorage limit: ~5MB
- Theoretical capacity: ~25,000 expenses (well beyond expected usage)

## State Transitions

Expenses have no explicit state machine. The lifecycle is:

```text
Created → (Edited)* → Deleted
```

All transitions are immediate and synchronous (localStorage writes).

## Computed Values (Derived, Not Stored)

| Value | Description | Computation |
|-------|-------------|-------------|
| Monthly total | Sum of all expense amounts in current month | `expenses.filter(e => isCurrentMonth(e.date)).reduce(sum)` |
| Category totals | Sum per category for current month | `groupBy(category).map(sum)` |
| Sorted expenses | Expenses in reverse chronological order | `sort(by date DESC, then createdAt DESC)` |
| Filtered expenses | Subset matching active filters | `filter(by category, date range)` |
