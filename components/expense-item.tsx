'use client';

import { Expense } from '@/lib/types';
import { formatCurrency, formatDate } from '@/lib/format';

interface ExpenseItemProps {
  expense: Expense;
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
}

export default function ExpenseItem({ expense, onEdit, onDelete }: ExpenseItemProps) {
  return (
    <li className="flex items-center justify-between rounded border border-zinc-200 px-4 py-3 dark:border-zinc-800">
      <div className="min-w-0 flex-1">
        <span className="font-medium">{formatCurrency(expense.amount)}</span>
        <span className="mx-2 text-zinc-400">&middot;</span>
        <span className="text-sm text-zinc-600 dark:text-zinc-400">{expense.category}</span>
        {expense.description && (
          <>
            <span className="mx-2 text-zinc-400">&middot;</span>
            <span className="text-sm text-zinc-500">{expense.description}</span>
          </>
        )}
      </div>
      <div className="ml-4 flex shrink-0 items-center gap-2">
        <span className="text-sm text-zinc-500">{formatDate(expense.date)}</span>
        <button
          onClick={() => onEdit(expense)}
          className="rounded px-2 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(expense.id)}
          className="rounded px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"
        >
          Delete
        </button>
      </div>
    </li>
  );
}
