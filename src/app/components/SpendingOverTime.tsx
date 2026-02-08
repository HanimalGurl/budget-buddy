import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import type { Transaction } from "../types";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { formatCurrency } from "../utils/dateUtils";
import { format, parseISO } from "date-fns";

interface SpendingOverTimeProps {
  transactions: Transaction[];
}

export function SpendingOverTime({
  transactions,
}: Readonly<SpendingOverTimeProps>) {
  const dailyTotals = transactions.reduce(
    (acc, transaction) => {
      const date = transaction.date;
      if (!acc[date]) {
        acc[date] = { income: 0, expenses: 0 };
      }
      if (transaction.type === "income") {
        acc[date].income += transaction.amount;
      } else {
        acc[date].expenses += transaction.amount;
      }
      return acc;
    },
    {} as Record<string, { income: number; expenses: number }>,
  );

  const data = Object.entries(dailyTotals)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, totals]) => ({
      date: format(parseISO(date), "MMM dd"),
      income: totals.income,
      expenses: totals.expenses,
    }));

  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Income vs Expenses Over Time</CardTitle>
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
    <Card className="border-purple-200/50 shadow-sm">
      <CardHeader>
        <CardTitle className="text-gray-900">
          Income vs Expenses Over Time
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip formatter={(value) => formatCurrency(value as number)} />
            <Legend />
            <Line
              type="monotone"
              dataKey="income"
              stroke="#10b981"
              strokeWidth={2}
            />
            <Line
              type="monotone"
              dataKey="expenses"
              stroke="#ef4444"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
