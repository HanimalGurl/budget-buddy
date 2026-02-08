import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { TransactionList } from "../components/TransactionList";
import { AddTransactionDialog } from "../components/AddTransactionDialog";
import { AddAmexDebtDialog } from "../components/AddAmexDebtDialog";
import { PayPeriodNavigator } from "../components/PayPeriodNavigator";
import { mockTransactions, mockAmexDebts } from "../data/mockData";
import type { Transaction, AmexDebt } from "../types";
import { getCurrentPayPeriod, isInPayPeriod } from "../utils/dateUtils";

export function Transactions() {
  const [transactions, setTransactions] =
    useState<Transaction[]>(mockTransactions);
  const [amexDebts, setAmexDebts] = useState<AmexDebt[]>(mockAmexDebts);
  const [currentPeriod, setCurrentPeriod] = useState(getCurrentPayPeriod());

  const filteredTransactions = transactions.filter((t) =>
    isInPayPeriod(t.date, currentPeriod),
  );

  const handleAddTransaction = (transaction: Omit<Transaction, "id">) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: Date.now().toString(),
    };
    setTransactions([...transactions, newTransaction]);
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions(transactions.filter((t) => t.id !== id));
  };

  const handleAddAmexDebt = (debt: Omit<AmexDebt, "id">) => {
    const newDebt: AmexDebt = {
      ...debt,
      id: Date.now().toString(),
    };
    setAmexDebts([...amexDebts, newDebt]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
            Transactions
          </h2>
          <p className="text-gray-600 mt-1">Manage your income and expenses</p>
        </div>
        <div className="flex gap-2">
          <AddAmexDebtDialog onAdd={handleAddAmexDebt} />
          <AddTransactionDialog onAdd={handleAddTransaction} />
        </div>
      </div>

      <PayPeriodNavigator
        currentPeriod={currentPeriod}
        onPeriodChange={setCurrentPeriod}
      />

      <Card className="border-pink-200/50 shadow-sm">
        <CardHeader>
          <CardTitle className="text-gray-900">
            Transactions for this pay period
          </CardTitle>
        </CardHeader>
        <CardContent>
          <TransactionList
            transactions={filteredTransactions}
            onDelete={handleDeleteTransaction}
          />
        </CardContent>
      </Card>
    </div>
  );
}
