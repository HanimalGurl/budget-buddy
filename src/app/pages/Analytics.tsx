import { useState } from "react";
import { SpendingByCategory } from "../components/SpendingByCategory";
import { SpendingOverTime } from "../components/SpendingOverTime";
import { MonthlyComparison } from "../components/MonthlyComparison";
import { PayPeriodNavigator } from "../components/PayPeriodNavigator";
import { mockTransactions } from "../data/mockData";
import type { Transaction } from "../types";
import { getCurrentPayPeriod, isInPayPeriod } from "../utils/dateUtils";

export function Analytics() {
  const [transactions] = useState<Transaction[]>(mockTransactions);
  const [currentPeriod, setCurrentPeriod] = useState(getCurrentPayPeriod());

  const filteredTransactions = transactions.filter((t) =>
    isInPayPeriod(t.date, currentPeriod),
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
            Analytics
          </h2>
          <p className="text-gray-600 mt-1">Visualize your spending patterns</p>
        </div>
        <PayPeriodNavigator
          currentPeriod={currentPeriod}
          onPeriodChange={setCurrentPeriod}
        />
      </div>

      <div className="grid gap-6">
        <SpendingByCategory transactions={filteredTransactions} />
        <SpendingOverTime transactions={filteredTransactions} />
        <MonthlyComparison transactions={transactions} />
      </div>
    </div>
  );
}
