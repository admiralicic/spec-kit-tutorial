import { Expense, ExpenseFormData } from './types';

const STORAGE_KEY = 'expenses';

export function loadExpenses(): Expense[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveExpenses(expenses: Expense[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

export function addExpense(data: ExpenseFormData): Expense {
  const expense: Expense = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  const expenses = loadExpenses();
  saveExpenses([expense, ...expenses]);
  return expense;
}

export function updateExpense(id: string, data: ExpenseFormData): Expense | null {
  const expenses = loadExpenses();
  const index = expenses.findIndex(e => e.id === id);
  if (index === -1) return null;
  const updated = { ...expenses[index], ...data };
  expenses[index] = updated;
  saveExpenses(expenses);
  return updated;
}

export function deleteExpense(id: string): boolean {
  const expenses = loadExpenses();
  const filtered = expenses.filter(e => e.id !== id);
  if (filtered.length === expenses.length) return false;
  saveExpenses(filtered);
  return true;
}
