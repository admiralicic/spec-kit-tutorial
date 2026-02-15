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
  date: string; // YYYY-MM-DD
  category: Category;
  description: string; // empty string if not provided
  createdAt: string; // ISO 8601 datetime
}

export type ExpenseFormData = Omit<Expense, 'id' | 'createdAt'>;
