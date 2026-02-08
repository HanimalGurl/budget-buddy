import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { RadioGroup, RadioGroupItem } from "../components/ui/radio-group";
import { Download, Upload, FileSpreadsheet, CheckCircle2 } from "lucide-react";
import {
  downloadTransactionTemplate,
  downloadAmexTemplate,
  parseImportFile,
  exportCurrentData,
} from "../utils/importExport";
import { mockTransactions, mockAmexDebts } from "../data/mockData";
import type { Transaction, AmexDebt } from "../types";
import { toast } from "sonner";
import { getCurrentPayPeriod } from "../utils/dateUtils";

export function Import() {
  const [transactions, setTransactions] =
    useState<Transaction[]>(mockTransactions);
  const [amexDebts, setAmexDebts] = useState<AmexDebt[]>(mockAmexDebts);
  const [importing, setImporting] = useState(false);
  const [exportFilter, setExportFilter] = useState<"month" | "year" | "all">(
    "month",
  );
  const currentPeriod = getCurrentPayPeriod();

  const handleFileImport = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImporting(true);

    try {
      const { transactions: importedTransactions, amexDebts: importedDebts } =
        await parseImportFile(file);

      // Add imported transactions
      const newTransactions = importedTransactions.map((t) => ({
        ...t,
        id: Date.now().toString() + Math.random(),
      }));

      // Add imported Amex debts
      const newDebts = importedDebts.map((d) => ({
        ...d,
        id: Date.now().toString() + Math.random(),
      }));

      setTransactions([...transactions, ...newTransactions]);
      setAmexDebts([...amexDebts, ...newDebts]);

      toast.success(
        `Imported ${newTransactions.length} transactions and ${newDebts.length} Amex debts`,
      );

      // Reset input
      event.target.value = "";
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to import file",
      );
    } finally {
      setImporting(false);
    }
  };

  const handleExport = () => {
    let filterText: string;
    if (exportFilter === "month") {
      filterText = "this pay period";
    } else if (exportFilter === "year") {
      filterText = "this year";
    } else {
      filterText = "all time";
    }
    exportCurrentData(transactions, amexDebts, exportFilter, currentPeriod);
    toast.success(`Exported data for ${filterText}!`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
          Import & Export
        </h2>
        <p className="text-gray-600 mt-1">
          Manage your budget data with Excel files
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Download Templates */}
        <Card className="border-pink-200/50 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-900">
              <FileSpreadsheet className="h-5 w-5 text-pink-600" />
              Download Templates
            </CardTitle>
            <CardDescription>
              Download beautifully formatted template files
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              variant="outline"
              className="w-full justify-start border-pink-200 hover:bg-pink-50"
              onClick={downloadTransactionTemplate}
            >
              <Download className="h-4 w-4 mr-2 text-pink-600" />
              Transaction Template
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start border-pink-200 hover:bg-pink-50"
              onClick={downloadAmexTemplate}
            >
              <Download className="h-4 w-4 mr-2 text-pink-600" />
              Amex Debt Template
            </Button>
          </CardContent>
        </Card>

        {/* Import Data */}
        <Card className="border-purple-200/50 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-900">
              <Upload className="h-5 w-5 text-purple-600" />
              Import Data
            </CardTitle>
            <CardDescription>
              Upload your transactions and Amex debts
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="import-file">Select File</Label>
              <Input
                id="import-file"
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileImport}
                disabled={importing}
                className="border-purple-200 focus:border-purple-400"
              />
            </div>
            <div className="text-sm text-gray-600 space-y-2">
              <p className="font-medium">Supported formats:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Excel (.xlsx, .xls)</li>
                <li>CSV (.csv)</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Export Current Data */}
        <Card className="md:col-span-2 border-indigo-200/50 shadow-sm bg-gradient-to-br from-indigo-50/50 to-purple-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-900">
              <Download className="h-5 w-5 text-indigo-600" />
              Export Current Data
            </CardTitle>
            <CardDescription>
              Download your budget data as a beautifully formatted Excel file
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Export Range</Label>
              <RadioGroup
                value={exportFilter}
                onValueChange={(value: "month" | "year" | "all") =>
                  setExportFilter(value)
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="month" id="month" />
                  <Label htmlFor="month" className="cursor-pointer font-normal">
                    This Pay Period (15th - 14th)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="year" id="year" />
                  <Label htmlFor="year" className="cursor-pointer font-normal">
                    This Year
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="all" id="all" />
                  <Label htmlFor="all" className="cursor-pointer font-normal">
                    All Time
                  </Label>
                </div>
              </RadioGroup>
            </div>
            <Button
              onClick={handleExport}
              className="w-full sm:w-auto bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
            >
              <Download className="h-4 w-4 mr-2" />
              Export to Excel
            </Button>
          </CardContent>
        </Card>

        {/* Import Instructions */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              How to Import
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
              <li>Download the appropriate template(s) above</li>
              <li>
                Fill in your data following the column headers in the template
              </li>
              <li>Save your file as .xlsx format</li>
              <li>Upload the file using the "Import Data" section</li>
              <li>
                Your data will be added to the existing transactions and debts
              </li>
            </ol>

            <div className="mt-4 p-4 bg-muted rounded-lg">
              <p className="font-medium text-sm mb-2">Column Descriptions:</p>
              <div className="space-y-2 text-xs text-muted-foreground">
                <p>
                  <strong>Transactions:</strong>
                </p>
                <ul className="list-disc list-inside ml-4 space-y-1">
                  <li>
                    <strong>Date:</strong> Transaction date (YYYY-MM-DD format)
                  </li>
                  <li>
                    <strong>Description:</strong> What the transaction was for
                  </li>
                  <li>
                    <strong>Amount:</strong> The dollar amount (positive number)
                  </li>
                  <li>
                    <strong>Category:</strong> Category name (e.g., Groceries,
                    Dining, etc.)
                  </li>
                  <li>
                    <strong>Type:</strong> Either "income" or "expense"
                  </li>
                </ul>
                <p className="mt-3">
                  <strong>Amex Debts:</strong>
                </p>
                <ul className="list-disc list-inside ml-4 space-y-1">
                  <li>
                    <strong>StatementDate:</strong> When the statement was
                    issued
                  </li>
                  <li>
                    <strong>DueDate:</strong> When payment is due (18th or 22nd)
                  </li>
                  <li>
                    <strong>TotalAmount:</strong> Total debt amount
                  </li>
                  <li>
                    <strong>CurrentMonthPortion:</strong> Amount due this month
                  </li>
                  <li>
                    <strong>NextMonthPortion:</strong> Amount due next month
                  </li>
                  <li>
                    <strong>Paid:</strong> "Yes" or "No"
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
