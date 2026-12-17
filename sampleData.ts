import { Income, BudgetItem, Expense } from './types';

export const SAMPLE_PAYMENT_METHODS = ['Checking Auto-Debit', 'OCBC Visa', 'Card-Up', 'Cash / Venmo'];

export const SAMPLE_CATEGORIES = [
  'Housing',
  'Food',
  'Utilities',
  'Debt',
  'Transportation',
  'Entertainment',
  'Personal Care',
  'Health',
  'Savings',
  'Miscellaneous',
];

export const SAMPLE_INCOMES: Income[] = [
  { id: 'inc-1', name: 'Take-Home Salary', amount: 4800 },
  { id: 'inc-2', name: 'Freelance & Side Project', amount: 750 },
];

export const SAMPLE_SAVINGS: BudgetItem[] = [
  { id: 'sav-1', name: 'Emergency Fund (High-Yield)', amount: 500, category: 'Savings', paymentMethod: 'Checking Auto-Debit' },
  { id: 'sav-2', name: 'Index Fund / Roth IRA', amount: 450, category: 'Savings', paymentMethod: 'Checking Auto-Debit' },
];

export const SAMPLE_BUDGET_ITEMS: BudgetItem[] = [
  { id: 'bud-1', name: 'Rent / Mortgage', amount: 1700, category: 'Housing', paymentMethod: 'Checking Auto-Debit' },
  { id: 'bud-2', name: 'Groceries & Household Supplies', amount: 520, category: 'Food', paymentMethod: 'OCBC Visa' },
  { id: 'bud-3', name: 'Electricity & Water Bill', amount: 130, category: 'Utilities', paymentMethod: 'Card-Up' },
  { id: 'bud-4', name: 'High-Speed Home Internet', amount: 65, category: 'Utilities', paymentMethod: 'Card-Up' },
  { id: 'bud-5', name: 'Car Loan & Gas Allowance', amount: 380, category: 'Transportation', paymentMethod: 'Checking Auto-Debit' },
  { id: 'bud-6', name: 'Dining & Weekend Social', amount: 280, category: 'Entertainment', paymentMethod: 'OCBC Visa' },
  { id: 'bud-7', name: 'Fitness Club & Gym Pass', amount: 85, category: 'Health', paymentMethod: 'OCBC Visa' },
  { id: 'bud-8', name: 'Cloud & Streaming Subscriptions', amount: 45, category: 'Entertainment', paymentMethod: 'Card-Up' },
];

export const SAMPLE_EXPENSES: Expense[] = [
  { id: 'exp-1', description: 'Whole Foods Market', amount: 88.5, date: '2026-09-24', category: 'Food', paymentMethod: 'OCBC Visa', budgetItemId: 'bud-2' },
  { id: 'exp-2', description: 'Trader Joe\'s Weekly Grocery', amount: 64.2, date: '2026-09-22', category: 'Food', paymentMethod: 'OCBC Visa', budgetItemId: 'bud-2' },
  { id: 'exp-3', description: 'Power Utility Bill', amount: 124.8, date: '2026-09-18', category: 'Utilities', paymentMethod: 'Card-Up', budgetItemId: 'bud-3' },
  { id: 'exp-4', description: 'Monthly Gym Membership', amount: 85.0, date: '2026-09-15', category: 'Health', paymentMethod: 'OCBC Visa', budgetItemId: 'bud-7' },
  { id: 'exp-5', description: 'Metro Transit Card Refill', amount: 45.0, date: '2026-09-20', category: 'Transportation', paymentMethod: 'OCBC Visa', budgetItemId: 'bud-5' },
  { id: 'exp-6', description: 'Netflix & Spotify Family', amount: 32.98, date: '2026-09-12', category: 'Entertainment', paymentMethod: 'Card-Up', budgetItemId: 'bud-8' },
  { id: 'exp-7', description: 'Dinner with Colleagues', amount: 62.0, date: '2026-09-23', category: 'Entertainment', paymentMethod: 'OCBC Visa', budgetItemId: 'bud-6' },
];
