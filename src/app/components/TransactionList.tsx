import type { Transaction } from "../types";
import { formatCurrency } from "../utils/dateUtils";
import { format } from "date-fns";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Trash2, TrendingUp, TrendingDown } from "lucide-react";

interface TransactionListProps {
  readonly transactions: readonly Transaction[];
  readonly onDelete: (id: string) => void;
}

export function TransactionList({
  transactions,
  onDelete,
}: Readonly<TransactionListProps>) {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No transactions found for this month
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {transactions.map((transaction) => (
        <div
          key={transaction.id}
          className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
        >
          <div className="flex items-center gap-4">
            <div
              className={`p-2 rounded-full ${
                transaction.type === "income" ? "bg-green-100" : "bg-red-100"
              }`}
            >
              {transaction.type === "income" ? (
                <TrendingUp className="h-4 w-4 text-green-600" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-600" />
              )}
            </div>
            <div>
              <div className="font-medium">{transaction.description}</div>
              <div className="text-sm text-muted-foreground">
                {format(new Date(transaction.date), "MMM dd, yyyy")}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="outline">{transaction.category}</Badge>
            <div
              className={`font-bold ${
                transaction.type === "income"
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              {transaction.type === "income" ? "+" : "-"}
              {formatCurrency(transaction.amount)}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(transaction.id)}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
