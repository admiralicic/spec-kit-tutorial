'use client';

import { useState, useRef, useEffect } from 'react';
import { Expense } from '@/lib/types';
import ExpenseItem from './expense-item';

const PAGE_SIZE = 20;

interface ExpenseListProps {
  expenses: Expense[];
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
}

export default function ExpenseList({ expenses, onEdit, onDelete }: ExpenseListProps) {
  const [displayCount, setDisplayCount] = useState(PAGE_SIZE);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const visible = expenses.slice(0, displayCount);
  const hasMore = displayCount < expenses.length;

  useEffect(() => {
    setDisplayCount(PAGE_SIZE);
  }, [expenses]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setDisplayCount((prev) => Math.min(prev + PAGE_SIZE, expenses.length));
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, expenses.length]);

  return (
    <ul className="flex flex-col gap-2">
      {visible.map((expense) => (
        <ExpenseItem
          key={expense.id}
          expense={expense}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
      {hasMore && (
        <div ref={sentinelRef} className="py-4 text-center text-sm text-zinc-400">
          Loading more...
        </div>
      )}
    </ul>
  );
}
