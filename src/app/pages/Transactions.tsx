import { useState, useEffect } from "react";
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
import { transactionService } from "../services/transactionService";
import { amexDebtService } from "../services/amexDebtService";
import type { Transaction, AmexDebt } from "../types";
import { getCurrentPayPeriod, isInPayPeriod } from "../utils/dateUtils";
import { toast } from "sonner";

export function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [amexDebts, setAmexDebts] = useState<AmexDebt[]>([]);
  const [currentPeriod, setCurrentPeriod] = useState(getCurrentPayPeriod());

  // Load data from API on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const [txns, debts] = await Promise.all([
          transactionService.getAll(),
          amexDebtService.getAll(),
        ]);
        setTransactions(txns);
        setAmexDebts(debts);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to load data");
      }
    };

    loadData();
  }, []);

  const filteredTransactions = transactions.filter((t) =>
    isInPayPeriod(t.date, currentPeriod),
  );

  const handleAddTransaction = async (transaction: Omit<Transaction, "id">) => {
    try {
      const newTransaction = await transactionService.create(transaction);
      setTransactions([...transactions, newTransaction]);
      toast.success("Transaction added");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to add transaction",
      );
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    try {
      await transactionService.delete(id);
      setTransactions(transactions.filter((t) => t.id !== id));
      toast.success("Transaction deleted");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete transaction",
      );
    }
  };

  const handleAddAmexDebt = async (debt: Omit<AmexDebt, "id">) => {
    try {
      const newDebt = await amexDebtService.create(debt);
      setAmexDebts([...amexDebts, newDebt]);
      toast.success("Amex debt added");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to add amex debt",
      );
    }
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
