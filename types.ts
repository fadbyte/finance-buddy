export enum AppState {
  ONBOARDING,
  DASHBOARD,
}

export interface Income {
  id: string;
  name: string;
  amount: number;
}

export interface BudgetItem {
  id: string;
  name: string;
  category: string;
  amount: number;
  paymentMethod: string;
}

export interface Expense {
  id: string;
  budgetItemId?: string;
  description: string;
  amount: number;
  date: string;
  category: string;
  paymentMethod: string;
}
