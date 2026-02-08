import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import type { AmexDebt } from "../types";
import { CreditCard } from "lucide-react";
import { getAmexDueDate } from "../utils/dateUtils";

interface AddAmexDebtDialogProps {
  readonly onAdd: (debt: Omit<AmexDebt, "id">) => void;
}

export function AddAmexDebtDialog({ onAdd }: Readonly<AddAmexDebtDialogProps>) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    statementDate: new Date().toISOString().split("T")[0],
    amount: "",
    dueDay: "18",
    currentMonthPortion: "",
  });

  const handleSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.amount || !formData.currentMonthPortion) {
      return;
    }

    const totalAmount = Number.parseFloat(formData.amount);
    const currentPortion = Number.parseFloat(formData.currentMonthPortion);

    onAdd({
      statementDate: formData.statementDate,
      dueDate: getAmexDueDate(
        formData.statementDate,
        Number.parseInt(formData.dueDay),
      ),
      amount: totalAmount,
      paid: false,
      currentMonthPortion: currentPortion,
      nextMonthPortion: totalAmount - currentPortion,
    });

    setFormData({
      statementDate: new Date().toISOString().split("T")[0],
      amount: "",
      dueDay: "18",
      currentMonthPortion: "",
    });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <CreditCard className="h-4 w-4 mr-2" />
          Add Amex Debt
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Amex Debt</DialogTitle>
          <DialogDescription>
            Record a new Amex statement and payment details
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="statementDate">Statement Date</Label>
            <Input
              id="statementDate"
              type="date"
              value={formData.statementDate}
              onChange={(e) =>
                setFormData({ ...formData, statementDate: e.target.value })
              }
              required
            />
          </div>

          <div>
            <Label htmlFor="dueDay">Due Day of Month</Label>
            <Select
              value={formData.dueDay}
              onValueChange={(value) =>
                setFormData({ ...formData, dueDay: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="18">18th</SelectItem>
                <SelectItem value="22">22nd</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="amount">Total Amount</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={formData.amount}
              onChange={(e) =>
                setFormData({ ...formData, amount: e.target.value })
              }
              required
            />
          </div>

          <div>
            <Label htmlFor="currentMonthPortion">Amount Due This Month</Label>
            <Input
              id="currentMonthPortion"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={formData.currentMonthPortion}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  currentMonthPortion: e.target.value,
                })
              }
              required
            />
            <p className="text-xs text-muted-foreground mt-1">
              Remainder will be marked as due next month
            </p>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Add Debt</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
