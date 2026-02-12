import { useState } from "react";
import MainLayout from "@/components/MainLayout";
import PageHeader from "@/components/common/PageHeader";
import DataTable, { TableColumn } from "@/components/common/DataTable";
import StatusBadge from "@/components/common/StatusBadge";
import FormField from "@/components/common/FormField";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Download } from "lucide-react";
import { toast } from "sonner";

interface StockReport {
  itemCode: string;
  itemName: string;
  uom: string;
  qtyOnHand: number;
  minimumStock: number;
  status: "normal" | "low" | "out";
}

interface MonthlyMovement {
  itemCode: string;
  itemName: string;
  openingQty: number;
  totalInward: number;
  totalOutward: number;
  adjustment: number;
  closingQty: number;
}

// Mock data
const mockStockReport: StockReport[] = [
  {
    itemCode: "SKU-001",
    itemName: "Laptop Computer",
    uom: "Unit",
    qtyOnHand: 5,
    minimumStock: 10,
    status: "low",
  },
  {
    itemCode: "SKU-002",
    itemName: "Monitor 24 inch",
    uom: "Unit",
    qtyOnHand: 0,
    minimumStock: 8,
    status: "out",
  },
  {
    itemCode: "SKU-003",
    itemName: "Keyboard",
    uom: "Unit",
    qtyOnHand: 45,
    minimumStock: 20,
    status: "normal",
  },
  {
    itemCode: "SKU-004",
    itemName: "Mouse",
    uom: "Unit",
    qtyOnHand: 8,
    minimumStock: 15,
    status: "low",
  },
  {
    itemCode: "SKU-005",
    itemName: "USB Cable",
    uom: "Meter",
    qtyOnHand: 0,
    minimumStock: 50,
    status: "out",
  },
];

const mockMonthlyMovement: MonthlyMovement[] = [
  {
    itemCode: "SKU-001",
    itemName: "Laptop Computer",
    openingQty: 15,
    totalInward: 10,
    totalOutward: 20,
    adjustment: 0,
    closingQty: 5,
  },
  {
    itemCode: "SKU-002",
    itemName: "Monitor 24 inch",
    openingQty: 8,
    totalInward: 0,
    totalOutward: 8,
    adjustment: 0,
    closingQty: 0,
  },
  {
    itemCode: "SKU-003",
    itemName: "Keyboard",
    openingQty: 40,
    totalInward: 20,
    totalOutward: 15,
    adjustment: 0,
    closingQty: 45,
  },
  {
    itemCode: "SKU-004",
    itemName: "Mouse",
    openingQty: 10,
    totalInward: 15,
    totalOutward: 18,
    adjustment: 1,
    closingQty: 8,
  },
  {
    itemCode: "SKU-005",
    itemName: "USB Cable",
    openingQty: 50,
    totalInward: 0,
    totalOutward: 50,
    adjustment: 0,
    closingQty: 0,
  },
];

const months = [
  { value: "01", label: "January" },
  { value: "02", label: "February" },
  { value: "03", label: "March" },
  { value: "04", label: "April" },
  { value: "05", label: "May" },
  { value: "06", label: "June" },
  { value: "07", label: "July" },
  { value: "08", label: "August" },
  { value: "09", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i).map(
  (year) => ({
    value: year.toString(),
    label: year.toString(),
  })
);

export default function Reports() {
  const userName = localStorage.getItem("userName") || "User";
  const [selectedMonth, setSelectedMonth] = useState(
    String(new Date().getMonth() + 1).padStart(2, "0")
  );
  const [selectedYear, setSelectedYear] = useState(currentYear.toString());

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userName");
    window.location.href = "/";
  };

  const handleExportCurrentStock = () => {
    toast.success("Current Stock Report exported to Excel");
    // In real implementation, would call backend to generate Excel file
  };

  const handleExportMonthlyMovement = () => {
    toast.success("Monthly Stock Movement Report exported to Excel");
    // In real implementation, would call backend to generate Excel file
  };

  const handleGenerateReport = () => {
    toast.success(
      `Monthly report generated for ${months.find((m) => m.value === selectedMonth)?.label} ${selectedYear}`
    );
  };

  const stockColumns: TableColumn[] = [
    { key: "itemCode", label: "Item Code" },
    { key: "itemName", label: "Item Name" },
    { key: "uom", label: "UOM" },
    {
      key: "qtyOnHand",
      label: "Qty On Hand",
      align: "right",
    },
    {
      key: "minimumStock",
      label: "Minimum Stock",
      align: "right",
    },
    {
      key: "status",
      label: "Stock Status",
      render: (status) => <StatusBadge status={status} />,
    },
  ];

  const monthlyColumns: TableColumn[] = [
    { key: "itemCode", label: "Item Code" },
    { key: "itemName", label: "Item Name" },
    {
      key: "openingQty",
      label: "Opening Qty",
      align: "right",
    },
    {
      key: "totalInward",
      label: "Total Inward",
      align: "right",
      render: (val) => (
        <span className="text-green-600 font-medium">+{val}</span>
      ),
    },
    {
      key: "totalOutward",
      label: "Total Outward",
      align: "right",
      render: (val) => (
        <span className="text-red-600 font-medium">-{val}</span>
      ),
    },
    {
      key: "adjustment",
      label: "Adjustment",
      align: "right",
      render: (val) => (
        <span className={val >= 0 ? "text-green-600" : "text-red-600"}>
          {val >= 0 ? "+" : ""}{val}
        </span>
      ),
    },
    {
      key: "closingQty",
      label: "Closing Qty",
      align: "right",
      render: (val) => <span className="font-bold">{val}</span>,
    },
  ];

  return (
    <MainLayout userName={userName} onLogout={handleLogout}>
      <PageHeader
        title="Reports"
        description="Generate and export inventory reports"
      />

      {/* Current Stock Report */}
      <div className="bg-card border border-border rounded-lg shadow-sm mb-8">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Current Stock Report
            </h2>
            <p className="text-sm text-muted-foreground">
              Complete inventory status snapshot
            </p>
          </div>
          <Button
            onClick={handleExportCurrentStock}
            className="bg-green-600 text-white hover:bg-green-700"
          >
            <Download className="w-4 h-4 mr-2" />
            Export to Excel
          </Button>
        </div>

        <DataTable
          columns={stockColumns}
          data={mockStockReport}
          emptyMessage="No items in inventory"
        />
      </div>

      {/* Monthly Stock Movement Report */}
      <div className="bg-card border border-border rounded-lg shadow-sm">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Monthly Stock Movement Report
          </h2>

          {/* Filters */}
          <div className="flex gap-4 items-end flex-wrap">
            <FormField label="Month">
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {months.map((month) => (
                    <SelectItem key={month.value} value={month.value}>
                      {month.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            <FormField label="Year">
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map((year) => (
                    <SelectItem key={year.value} value={year.value}>
                      {year.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            <Button
              onClick={handleGenerateReport}
              variant="outline"
              className="h-9"
            >
              Generate Report
            </Button>

            <Button
              onClick={handleExportMonthlyMovement}
              className="bg-green-600 text-white hover:bg-green-700 ml-auto h-9"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Monthly Report
            </Button>
          </div>
        </div>

        <DataTable
          columns={monthlyColumns}
          data={mockMonthlyMovement}
          emptyMessage="No transactions for the selected period"
        />
      </div>

      {/* Report Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-xs text-muted-foreground">Total Items</p>
          <p className="text-2xl font-bold text-foreground">
            {mockStockReport.length}
          </p>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-xs text-muted-foreground">Total Stock Value</p>
          <p className="text-2xl font-bold text-foreground">
            {mockStockReport.reduce((sum, item) => sum + item.qtyOnHand, 0)}
          </p>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-xs text-muted-foreground">Low Stock Items</p>
          <p className="text-2xl font-bold text-yellow-600">
            {mockStockReport.filter((i) => i.status === "low").length}
          </p>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-xs text-muted-foreground">Out of Stock</p>
          <p className="text-2xl font-bold text-red-600">
            {mockStockReport.filter((i) => i.status === "out").length}
          </p>
        </div>
      </div>
    </MainLayout>
  );
}
