import * as XLSX from "xlsx";
import type { Transaction, AmexDebt } from "../types";

export interface ImportData {
  transactions: Omit<Transaction, "id">[];
  amexDebts: Omit<AmexDebt, "id">[];
}

const applyExcelStyling = (worksheet: XLSX.WorkSheet) => {
  const range = XLSX.utils.decode_range(worksheet["!ref"] || "A1");

  // Set column widths
  worksheet["!cols"] = [
    { wch: 12 }, // Date
    { wch: 30 }, // Description
    { wch: 12 }, // Amount
    { wch: 15 }, // Category
    { wch: 10 }, // Type
  ];

  // Header row styling
  for (let C = range.s.c; C <= range.e.c; ++C) {
    const address = XLSX.utils.encode_col(C) + "1";
    if (!worksheet[address]) continue;

    worksheet[address].s = {
      font: { bold: true, color: { rgb: "FFFFFF" } },
      fill: { fgColor: { rgb: "D946EF" } },
      alignment: { horizontal: "center", vertical: "center" },
    };
  }

  return worksheet;
};

export const downloadTransactionTemplate = () => {
  const template = [
    {
      Date: "2026-02-15",
      Description: "Example Grocery Shopping",
      Amount: 125.5,
      Category: "Groceries",
      Type: "expense",
    },
    {
      Date: "2026-02-15",
      Description: "Monthly Salary",
      Amount: 3500,
      Category: "Salary",
      Type: "income",
    },
    {
      Date: "2026-02-18",
      Description: "Coffee & Brunch",
      Amount: 28.5,
      Category: "Dining",
      Type: "expense",
    },
  ];

  let worksheet = XLSX.utils.json_to_sheet(template);
  worksheet = applyExcelStyling(worksheet);

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Transactions");

  XLSX.writeFile(workbook, "transaction_template.xlsx");
};

export const downloadAmexTemplate = () => {
  const template = [
    {
      StatementDate: "2026-01-15",
      DueDate: "2026-02-18",
      TotalAmount: 850,
      CurrentMonthPortion: 850,
      NextMonthPortion: 0,
      Paid: "No",
    },
    {
      StatementDate: "2026-02-15",
      DueDate: "2026-03-22",
      TotalAmount: 1200,
      CurrentMonthPortion: 600,
      NextMonthPortion: 600,
      Paid: "No",
    },
  ];

  let worksheet = XLSX.utils.json_to_sheet(template);

  worksheet["!cols"] = [
    { wch: 15 }, // StatementDate
    { wch: 12 }, // DueDate
    { wch: 15 }, // TotalAmount
    { wch: 20 }, // CurrentMonthPortion
    { wch: 20 }, // NextMonthPortion
    { wch: 8 }, // Paid
  ];

  const range = XLSX.utils.decode_range(worksheet["!ref"] || "A1");
  for (let C = range.s.c; C <= range.e.c; ++C) {
    const address = XLSX.utils.encode_col(C) + "1";
    if (!worksheet[address]) continue;

    worksheet[address].s = {
      font: { bold: true, color: { rgb: "FFFFFF" } },
      fill: { fgColor: { rgb: "EC4899" } },
      alignment: { horizontal: "center", vertical: "center" },
    };
  }

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "AmexDebts");

  XLSX.writeFile(workbook, "amex_debt_template.xlsx");
};

export const parseImportFile = async (file: File): Promise<ImportData> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: "binary" });

        // Helper function to parse date from Excel (can be number or string)
        const parseExcelDate = (date: any): string => {
          if (typeof date === "number") {
            // Excel serial date: 0 = Jan 1, 1900
            const excelDate = new Date((date - 25569) * 86400 * 1000);
            return excelDate.toISOString().split("T")[0];
          } else if (typeof date === "string") {
            // Already a string, ensure it's in YYYY-MM-DD format
            const parsed = new Date(date);
            if (!isNaN(parsed.getTime())) {
              return parsed.toISOString().split("T")[0];
            }
            return date;
          }
          return new Date().toISOString().split("T")[0];
        };

        const transactions: Omit<Transaction, "id">[] = [];
        const amexDebts: Omit<AmexDebt, "id">[] = [];

        // Parse Transactions sheet
        if (workbook.SheetNames.includes("Transactions")) {
          const worksheet = workbook.Sheets["Transactions"];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);

          jsonData.forEach((row: any) => {
            if (row.Date && row.Description && row.Amount && row.Type) {
              transactions.push({
                date: parseExcelDate(row.Date),
                description: row.Description,
                amount: Number.parseFloat(row.Amount as string),
                category: row.Category || "Other",
                type:
                  row.Type.toLowerCase() === "income" ? "income" : "expense",
              });
            }
          });
        }

        // Parse AmexDebts sheet
        if (workbook.SheetNames.includes("AmexDebts")) {
          const worksheet = workbook.Sheets["AmexDebts"];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);

          jsonData.forEach((row: any) => {
            if (row.StatementDate && row.DueDate && row.TotalAmount) {
              amexDebts.push({
                statementDate: parseExcelDate(row.StatementDate),
                dueDate: parseExcelDate(row.DueDate),
                amount: Number.parseFloat(row.TotalAmount),
                currentMonthPortion: Number.parseFloat(
                  row.CurrentMonthPortion || row.TotalAmount,
                ),
                nextMonthPortion: Number.parseFloat(row.NextMonthPortion || 0),
                paid: row.Paid?.toLowerCase() === "yes",
              });
            }
          });
        }

        resolve({ transactions, amexDebts });
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error("Failed to parse file:", error);
        reject(
          new Error(
            "Failed to parse file. Please ensure it matches the template format.",
          ),
        );
      }
    };

    reader.onerror = () => {
      reject(new Error("Failed to read file"));
    };

    // eslint-disable-next-line deprecation/deprecation
    reader.readAsBinaryString(file);
  });
};

export const exportCurrentData = (
  transactions: Transaction[],
  amexDebts: AmexDebt[],
  filterType: "month" | "year" | "all",
  currentPeriod?: string,
) => {
  let filteredTransactions = transactions;
  let filename = "budget_export";

  if (filterType === "month" && currentPeriod) {
    const [year, month] = currentPeriod.split("-").map(Number);
    const startDate = new Date(year, month - 1, 15);
    const endDate = new Date(year, month, 14);
    const start = startDate.toISOString().split("T")[0];
    const end = endDate.toISOString().split("T")[0];

    filteredTransactions = transactions.filter(
      (t) => t.date >= start && t.date <= end,
    );
    filename = `budget_export_${currentPeriod}`;
  } else if (filterType === "year" && currentPeriod) {
    const year = currentPeriod.split("-")[0];
    filteredTransactions = transactions.filter((t) => t.date.startsWith(year));
  } else {
    filename = "budget_export_all_time";
  }

  const sortedTransactions = filteredTransactions;
  sortedTransactions.sort((a, b) => b.date.localeCompare(a.date));

  const transactionData = sortedTransactions.map((t) => ({
    Date: t.date,
    Description: t.description,
    Amount: `£${t.amount.toFixed(2)}`,
    Category: t.category,
    Type: t.type.charAt(0).toUpperCase() + t.type.slice(1),
  }));

  const sortedAmexDebts = amexDebts;
  sortedAmexDebts.sort((a, b) =>
    b.statementDate.localeCompare(a.statementDate),
  );

  const amexData = sortedAmexDebts.map((d) => ({
    "Statement Date": d.statementDate,
    "Due Date": d.dueDate,
    "Total Amount": `£${d.amount.toFixed(2)}`,
    "Current Month": `£${d.currentMonthPortion.toFixed(2)}`,
    "Next Month": `£${d.nextMonthPortion.toFixed(2)}`,
    Status: d.paid ? "Paid ✓" : "Pending",
  }));

  const workbook = XLSX.utils.book_new();

  // Transactions sheet
  let transactionSheet = XLSX.utils.json_to_sheet(transactionData);
  transactionSheet["!cols"] = [
    { wch: 12 }, // Date
    { wch: 35 }, // Description
    { wch: 12 }, // Amount
    { wch: 15 }, // Category
    { wch: 10 }, // Type
  ];

  const txRange = XLSX.utils.decode_range(transactionSheet["!ref"] || "A1");
  for (let C = txRange.s.c; C <= txRange.e.c; ++C) {
    const address = XLSX.utils.encode_col(C) + "1";
    if (!transactionSheet[address]) continue;

    transactionSheet[address].s = {
      font: { bold: true, color: { rgb: "FFFFFF" }, sz: 12 },
      fill: { fgColor: { rgb: "D946EF" } },
      alignment: { horizontal: "center", vertical: "center" },
    };
  }

  XLSX.utils.book_append_sheet(workbook, transactionSheet, "Transactions");

  // Amex sheet
  let amexSheet = XLSX.utils.json_to_sheet(amexData);
  amexSheet["!cols"] = [
    { wch: 15 }, // Statement Date
    { wch: 12 }, // Due Date
    { wch: 15 }, // Total Amount
    { wch: 15 }, // Current Month
    { wch: 15 }, // Next Month
    { wch: 12 }, // Status
  ];

  const amexRange = XLSX.utils.decode_range(amexSheet["!ref"] || "A1");
  for (let C = amexRange.s.c; C <= amexRange.e.c; ++C) {
    const address = XLSX.utils.encode_col(C) + "1";
    if (!amexSheet[address]) continue;

    amexSheet[address].s = {
      font: { bold: true, color: { rgb: "FFFFFF" }, sz: 12 },
      fill: { fgColor: { rgb: "EC4899" } },
      alignment: { horizontal: "center", vertical: "center" },
    };
  }

  XLSX.utils.book_append_sheet(workbook, amexSheet, "Amex Debts");

  XLSX.writeFile(workbook, `${filename}.xlsx`);
};
