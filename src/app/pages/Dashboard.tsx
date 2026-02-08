import { useState, useEffect } from "react";
import { BudgetSummaryCard } from "../components/BudgetSummaryCard";
import { AmexDebtTracker } from "../components/AmexDebtTracker";
import { PayPeriodNavigator } from "../components/PayPeriodNavigator";
import { transactionService } from "../services/transactionService";
import { amexDebtService } from "../services/amexDebtService";
import type { AmexDebt, Transaction } from "../types";
import {
  getCurrentPayPeriod,
  isInPayPeriod,
  formatPayPeriod,
} from "../utils/dateUtils";

export function Dashboard() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [amexDebts, setAmexDebts] = useState<AmexDebt[]>([]);
  const [currentPeriod, setCurrentPeriod] = useState(getCurrentPayPeriod());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load data from API on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [txns, debts] = await Promise.all([
          transactionService.getAll(),
          amexDebtService.getAll(),
        ]);
        setTransactions(txns);
        setAmexDebts(debts);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load data");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const currentPeriodTransactions = transactions.filter((t) =>
    isInPayPeriod(t.date, currentPeriod),
  );

  const totalIncome = currentPeriodTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = currentPeriodTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalAmexDebt = amexDebts
    .filter((d) => !d.paid)
    .reduce((sum, d) => sum + d.currentMonthPortion, 0);

  const availableBalance = totalIncome - totalExpenses - totalAmexDebt;

  const handleTogglePaid = async (id: string) => {
    try {
      const debt = amexDebts.find((d) => d.id === id);
      if (!debt) return;

      const updated = await amexDebtService.update(id, {
        paid: !debt.paid,
      });

      setAmexDebts((debts) => debts.map((d) => (d.id === id ? updated : d)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update debt");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-lg text-gray-600">Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-red-600">
          <p className="text-lg font-bold">Error loading data</p>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
            Dashboard
          </h2>
          <p className="text-gray-600 mt-1">
            Pay Period: {formatPayPeriod(currentPeriod)}
          </p>
        </div>
        <PayPeriodNavigator
          currentPeriod={currentPeriod}
          onPeriodChange={setCurrentPeriod}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <BudgetSummaryCard
          title="Total Income"
          amount={totalIncome}
          icon="income"
          trend={5}
        />
        <BudgetSummaryCard
          title="Total Expenses"
          amount={totalExpenses}
          icon="expense"
          trend={-2}
        />
        <BudgetSummaryCard
          title="Available Balance"
          amount={availableBalance}
          icon="balance"
        />
        <BudgetSummaryCard
          title="Amex Due This Month"
          amount={totalAmexDebt}
          icon="amex"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <AmexDebtTracker debts={amexDebts} onTogglePaid={handleTogglePaid} />

        <div className="space-y-4">
          {/* Placeholder for recent transactions or other widgets */}
        </div>
      </div>
    </div>
  );
}
