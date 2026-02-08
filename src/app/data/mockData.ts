import type { Transaction, AmexDebt } from "../types";

export const mockTransactions: Transaction[] = [
  {
    id: "1",
    date: "2026-02-01",
    description: "Grocery Store",
    amount: 125.5,
    category: "Groceries",
    type: "expense",
  },
  {
    id: "2",
    date: "2026-02-03",
    description: "Coffee Shop",
    amount: 15.0,
    category: "Dining",
    type: "expense",
  },
  {
    id: "3",
    date: "2026-02-05",
    description: "Gas Station",
    amount: 45.0,
    category: "Transportation",
    type: "expense",
  },
  {
    id: "4",
    date: "2026-02-07",
    description: "Netflix Subscription",
    amount: 15.99,
    category: "Entertainment",
    type: "expense",
  },
  {
    id: "5",
    date: "2026-02-08",
    description: "Restaurant",
    amount: 68.5,
    category: "Dining",
    type: "expense",
  },
  {
    id: "6",
    date: "2026-01-15",
    description: "Monthly Salary",
    amount: 5000.0,
    category: "Salary",
    type: "income",
  },
  {
    id: "7",
    date: "2026-02-02",
    description: "Online Shopping",
    amount: 89.99,
    category: "Shopping",
    type: "expense",
  },
];

export const mockAmexDebts: AmexDebt[] = [
  {
    id: "1",
    statementDate: "2026-01-15",
    dueDate: "2026-02-18",
    amount: 850.0,
    paid: false,
    currentMonthPortion: 850.0,
    nextMonthPortion: 0,
  },
  {
    id: "2",
    statementDate: "2025-12-15",
    dueDate: "2026-01-22",
    amount: 620.0,
    paid: true,
    currentMonthPortion: 0,
    nextMonthPortion: 0,
  },
];
