import { format, addDays, isWeekend, parseISO } from "date-fns";

export const getPayday = (year: number, month: number): Date => {
  // Payday is the 15th, or the next working day if it falls on a weekend
  let payDay = new Date(year, month, 15);

  while (isWeekend(payDay)) {
    payDay = addDays(payDay, 1);
  }

  return payDay;
};

export const getAmexDueDate = (
  statementDate: string,
  dueDay: number,
): string => {
  const statement = parseISO(statementDate);
  const year = statement.getFullYear();
  const month = statement.getMonth();

  // Due date is either the 18th or 22nd of the following month
  let dueDate = new Date(year, month + 1, dueDay);

  while (isWeekend(dueDate)) {
    dueDate = addDays(dueDate, 1);
  }

  return format(dueDate, "yyyy-MM-dd");
};

export const getCurrentMonth = (): string => {
  return format(new Date(), "yyyy-MM");
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(amount);
};

export const getPayPeriodDates = (
  year: number,
  month: number,
): { start: string; end: string } => {
  // Pay period is from 15th of month to 14th of next month
  const startDate = new Date(year, month, 15);
  const endDate = new Date(year, month + 1, 14);

  return {
    start: format(startDate, "yyyy-MM-dd"),
    end: format(endDate, "yyyy-MM-dd"),
  };
};

export const getCurrentPayPeriod = (): string => {
  const today = new Date();
  const currentDay = today.getDate();

  // If before the 15th, we're in the previous month's pay period
  if (currentDay < 15) {
    return format(
      new Date(today.getFullYear(), today.getMonth() - 1, 15),
      "yyyy-MM",
    );
  }

  return format(new Date(today.getFullYear(), today.getMonth(), 15), "yyyy-MM");
};

export const formatPayPeriod = (payPeriod: string): string => {
  // payPeriod format: YYYY-MM (represents the 15th of that month)
  const [year, month] = payPeriod.split("-").map(Number);
  const startDate = new Date(year, month - 1, 15);
  const endDate = new Date(year, month, 14);

  return `${format(startDate, "dd MMM yyyy")} - ${format(endDate, "dd MMM yyyy")}`;
};

export const getNextPayPeriod = (currentPeriod: string): string => {
  const [year, month] = currentPeriod.split("-").map(Number);
  const nextMonth = new Date(year, month, 15);
  return format(nextMonth, "yyyy-MM");
};

export const getPreviousPayPeriod = (currentPeriod: string): string => {
  const [year, month] = currentPeriod.split("-").map(Number);
  const prevMonth = new Date(year, month - 2, 15);
  return format(prevMonth, "yyyy-MM");
};

export const isInPayPeriod = (
  transactionDate: string,
  payPeriod: string,
): boolean => {
  const [year, month] = payPeriod.split("-").map(Number);
  const { start, end } = getPayPeriodDates(year, month - 1);

  return transactionDate >= start && transactionDate <= end;
};
