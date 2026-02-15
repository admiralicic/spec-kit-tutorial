'use client';

import { useRef, useEffect, useState } from 'react';
import { Expense, CATEGORIES, ExpenseFormData } from '@/lib/types';

interface ExpenseFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: ExpenseFormData) => void;
  expense?: Expense;
}

function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

export default function ExpenseForm({ open, onClose, onSubmit, expense }: ExpenseFormProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [amount, setAmount] = useState(expense ? String(expense.amount) : '');
  const [date, setDate] = useState(expense ? expense.date : getToday);
  const [category, setCategory] = useState(expense ? expense.category : CATEGORIES[0]);
  const [description, setDescription] = useState(expense ? expense.description : '');

  const isEditMode = !!expense;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function resetForm() {
    if (expense) {
      setAmount(String(expense.amount));
      setDate(expense.date);
      setCategory(expense.category);
      setDescription(expense.description);
    } else {
      setAmount('');
      setDate(getToday());
      setCategory(CATEGORIES[0]);
      setDescription('');
    }
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount < 0.01) return;
    if (parsedAmount > 9999999.99) return;

    onSubmit({
      amount: Math.round(parsedAmount * 100) / 100,
      date,
      category,
      description: description.trim(),
    });

    resetForm();
    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={handleClose}
      className="w-full max-w-md rounded-lg p-0 backdrop:bg-black/50"
    >
      <div className="p-6">
        <h2 className="mb-4 text-lg font-semibold">{isEditMode ? 'Edit Expense' : 'Add Expense'}</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Amount *</span>
            <input
              type="number"
              required
              min="0.01"
              max="9999999.99"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="rounded border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Date *</span>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="rounded border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Category *</span>
            <select
              required
              value={category}
              onChange={(e) => setCategory(e.target.value as typeof category)}
              className="rounded border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Description</span>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
              className="rounded border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>

          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="rounded px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {isEditMode ? 'Save Changes' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
