'use client';

import { useState, useEffect } from 'react';
import { Expense, ExpenseFormData } from '@/lib/types';
import { loadExpenses, addExpense } from '@/lib/expenses';
import { formatCurrency, formatDate } from '@/lib/format';
import ExpenseForm from './expense-form';

export default function Dashboard() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [mounted, setMounted] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    setExpenses(loadExpenses());
    setMounted(true);
  }, []);

  if (!mounted) return null;

  function handleAddExpense(data: ExpenseFormData) {
    const newExpense = addExpense(data);
    setExpenses((prev) => [newExpense, ...prev]);
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Expense Tracker</h1>
        <button
          onClick={() => setModalOpen(true)}
          className="rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Add Expense
        </button>
      </div>

      {expenses.length === 0 ? (
        <p className="py-12 text-center text-zinc-500">
          No expenses yet. Add your first expense to get started!
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {expenses.map((expense) => (
            <li
              key={expense.id}
              className="flex items-center justify-between rounded border border-zinc-200 px-4 py-3 dark:border-zinc-800"
            >
              <div>
                <span className="font-medium">{formatCurrency(expense.amount)}</span>
                <span className="mx-2 text-zinc-400">·</span>
                <span className="text-sm text-zinc-600 dark:text-zinc-400">{expense.category}</span>
                {expense.description && (
                  <>
                    <span className="mx-2 text-zinc-400">·</span>
                    <span className="text-sm text-zinc-500">{expense.description}</span>
                  </>
                )}
              </div>
              <span className="text-sm text-zinc-500">{formatDate(expense.date)}</span>
            </li>
          ))}
        </ul>
      )}

      <ExpenseForm
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleAddExpense}
      />
    </div>
  );
}
