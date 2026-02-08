import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import type { Transaction } from "../types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { formatCurrency } from "../utils/dateUtils";
import { format, parseISO } from "date-fns";

interface MonthlyComparisonProps {
  transactions: Transaction[];
}

export function MonthlyComparison({
  transactions,
}: Readonly<MonthlyComparisonProps>) {
  const monthlyTotals = transactions.reduce(
    (acc, transaction) => {
      const month = transaction.date.substring(0, 7); // YYYY-MM
      if (!acc[month]) {
        acc[month] = { income: 0, expenses: 0 };
      }
      if (transaction.type === "income") {
        acc[month].income += transaction.amount;
      } else {
        acc[month].expenses += transaction.amount;
      }
      return acc;
    },
    {} as Record<string, { income: number; expenses: number }>,
  );

  const data = Object.entries(monthlyTotals)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, totals]) => ({
      month: format(parseISO(month + "-01"), "MMM yyyy"),
      income: totals.income,
      expenses: totals.expenses,
      net: totals.income - totals.expenses,
    }));

  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Monthly Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-muted-foreground">
            No transaction data available
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-indigo-200/50 shadow-sm">
      <CardHeader>
        <CardTitle className="text-gray-900">Monthly Comparison</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip formatter={(value) => formatCurrency(value as number)} />
            <Legend />
            <Bar dataKey="income" fill="#10b981" />
            <Bar dataKey="expenses" fill="#ef4444" />
            <Bar dataKey="net" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
