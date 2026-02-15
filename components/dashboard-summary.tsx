'use client';

import { Expense } from '@/lib/types';
import { formatCurrency } from '@/lib/format';

interface DashboardSummaryProps {
  expenses: Expense[];
}

export default function DashboardSummary({ expenses }: DashboardSummaryProps) {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const currentMonthExpenses = expenses.filter((e) => {
    const d = new Date(e.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const monthlyTotal = currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0);

  const categoryTotals = new Map<string, number>();
  for (const e of currentMonthExpenses) {
    categoryTotals.set(e.category, (categoryTotals.get(e.category) ?? 0) + e.amount);
  }

  const sortedCategories = [...categoryTotals.entries()].sort((a, b) => b[1] - a[1]);

  return (
    <div className="mb-6 rounded border border-zinc-200 p-4 dark:border-zinc-800">
      <div className="mb-3">
        <span className="text-sm text-zinc-500">This Month</span>
        <p className="text-2xl font-bold">{formatCurrency(monthlyTotal)}</p>
      </div>
      {sortedCategories.length > 0 && (
        <ul className="flex flex-col gap-1">
          {sortedCategories.map(([category, total]) => (
            <li key={category} className="flex items-center justify-between text-sm">
              <span className="text-zinc-600 dark:text-zinc-400">{category}</span>
              <span className="font-medium">{formatCurrency(total)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
