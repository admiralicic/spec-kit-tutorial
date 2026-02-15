'use client';

import { useState, useEffect } from 'react';
import { Expense, ExpenseFormData, Category } from '@/lib/types';
import { loadExpenses, addExpense, updateExpense, deleteExpense } from '@/lib/expenses';
import ExpenseForm from './expense-form';
import DashboardSummary from './dashboard-summary';
import ExpenseList from './expense-list';
import ExpenseFilters from './expense-filters';

function sortExpenses(expenses: Expense[]): Expense[] {
  return [...expenses].sort((a, b) => {
    const dateCompare = b.date.localeCompare(a.date);
    if (dateCompare !== 0) return dateCompare;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export default function Dashboard() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [mounted, setMounted] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [filterCategory, setFilterCategory] = useState<Category | ''>('');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');

  useEffect(() => {
    setExpenses(loadExpenses());
    setMounted(true);
  }, []);

  if (!mounted) return null;

  function handleAddExpense(data: ExpenseFormData) {
    const newExpense = addExpense(data);
    setExpenses((prev) => [newExpense, ...prev]);
  }

  function handleEditExpense(expense: Expense) {
    setEditingExpense(expense);
    setModalOpen(true);
  }

  function handleUpdateExpense(data: ExpenseFormData) {
    const updated = updateExpense(editingExpense!.id, data);
    if (updated) {
      setExpenses((prev) =>
        prev.map((e) => (e.id === updated.id ? updated : e))
      );
    }
  }

  function handleSubmit(data: ExpenseFormData) {
    if (editingExpense) {
      handleUpdateExpense(data);
    } else {
      handleAddExpense(data);
    }
  }

  function handleDeleteExpense(id: string) {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      const deleted = deleteExpense(id);
      if (deleted) {
        setExpenses((prev) => prev.filter((e) => e.id !== id));
      }
    }
  }

  function handleModalClose() {
    setModalOpen(false);
    setEditingExpense(null);
  }

  function handleClearFilters() {
    setFilterCategory('');
    setFilterStartDate('');
    setFilterEndDate('');
  }

  const sorted = sortExpenses(expenses);

  const filteredExpenses = sorted.filter((e) => {
    if (filterCategory && e.category !== filterCategory) return false;
    if (filterStartDate && e.date < filterStartDate) return false;
    if (filterEndDate && e.date > filterEndDate) return false;
    return true;
  });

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

      <DashboardSummary expenses={expenses} />

      {expenses.length === 0 ? (
        <div className="py-12 text-center">
          <p className="mb-4 text-zinc-500">
            No expenses yet. Add your first expense to get started!
          </p>
          <button
            onClick={() => setModalOpen(true)}
            className="rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Add Expense
          </button>
        </div>
      ) : (
        <>
          <ExpenseFilters
            selectedCategory={filterCategory}
            onCategoryChange={setFilterCategory}
            startDate={filterStartDate}
            endDate={filterEndDate}
            onStartDateChange={setFilterStartDate}
            onEndDateChange={setFilterEndDate}
            onClear={handleClearFilters}
          />
          <ExpenseList
            expenses={filteredExpenses}
            onEdit={handleEditExpense}
            onDelete={handleDeleteExpense}
          />
        </>
      )}

      <ExpenseForm
        key={editingExpense?.id ?? 'add'}
        open={modalOpen}
        onClose={handleModalClose}
        onSubmit={handleSubmit}
        expense={editingExpense ?? undefined}
      />
    </div>
  );
}
