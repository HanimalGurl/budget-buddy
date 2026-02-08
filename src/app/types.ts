export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: string;
  type: "income" | "expense";
}

export interface AmexDebt {
  id: string;
  statementDate: string;
  dueDate: string;
  amount: number;
  paid: boolean;
  currentMonthPortion: number;
  nextMonthPortion: number;
}

export interface MonthlyBudget {
  month: string; // YYYY-MM format
  income: number;
  expenses: Transaction[];
  amexDebts: AmexDebt[];
}

export const EXPENSE_CATEGORIES = [
  "Groceries",
  "Dining",
  "Transportation",
  "Entertainment",
  "Shopping",
  "Bills",
  "Healthcare",
  "Other",
] as const;
