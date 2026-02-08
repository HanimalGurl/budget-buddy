import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import type { AmexDebt } from "../types";
import { formatCurrency } from "../utils/dateUtils";
import { format } from "date-fns";
import { AlertCircle, CheckCircle2 } from "lucide-react";

interface AmexDebtTrackerProps {
  readonly debts: readonly AmexDebt[];
  readonly onTogglePaid: (id: string) => void;
}

export function AmexDebtTracker({
  debts,
  onTogglePaid,
}: Readonly<AmexDebtTrackerProps>) {
  const totalDebt = debts.reduce(
    (sum, debt) => sum + (debt.paid ? 0 : debt.amount),
    0,
  );
  const currentMonthDue = debts.reduce(
    (sum, debt) => sum + (debt.paid ? 0 : debt.currentMonthPortion),
    0,
  );

  return (
    <Card className="border-pink-200/50 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="text-gray-900">Amex Debt Tracker</span>
          <Badge
            variant={totalDebt > 0 ? "destructive" : "default"}
            className="bg-gradient-to-r from-pink-500 to-rose-500"
          >
            {formatCurrency(totalDebt)} Total
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-4 p-4 bg-gradient-to-br from-pink-50 to-rose-50 rounded-xl border border-pink-200/50">
          <div className="text-sm text-gray-600">Due This Month</div>
          <div className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent">
            {formatCurrency(currentMonthDue)}
          </div>
        </div>

        <div className="space-y-3">
          {debts.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No Amex debts recorded
            </p>
          ) : (
            debts.map((debt) => (
              <button
                key={debt.id}
                type="button"
                className="flex items-center justify-between w-full p-3 border border-pink-100 rounded-xl hover:bg-pink-50/50 transition-colors cursor-pointer text-left"
                onClick={() => onTogglePaid(debt.id)}
              >
                <div className="flex items-center gap-3">
                  {debt.paid ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-pink-600" />
                  )}
                  <div>
                    <div className="font-medium text-gray-900">
                      {formatCurrency(debt.amount)}
                    </div>
                    <div className="text-sm text-gray-600">
                      Due: {format(new Date(debt.dueDate), "dd MMM yyyy")}
                    </div>
                  </div>
                </div>
                <Badge
                  variant={debt.paid ? "outline" : "secondary"}
                  className={
                    debt.paid ? "" : "bg-pink-100 text-pink-700 border-pink-200"
                  }
                >
                  {debt.paid ? "Paid" : "Pending"}
                </Badge>
              </button>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
