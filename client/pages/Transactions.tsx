import { useState, useMemo } from "react";
import MainLayout from "@/components/MainLayout";
import PageHeader from "@/components/common/PageHeader";
import DataTable, { TableColumn } from "@/components/common/DataTable";
import FormField from "@/components/common/FormField";
import StatusBadge from "@/components/common/StatusBadge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { AlertCircle } from "lucide-react";

interface TransactionHistory {
  id: number;
  date: string;
  type: "Inward" | "Outward" | "Adjustment";
  itemCode: string;
  itemName: string;
  qty: number;
  direction: "+" | "-";
  refNo: string;
  createdBy: string;
}

const mockInventory = [
  { code: "SKU-001", name: "Laptop Computer", current: 5, min: 10 },
  { code: "SKU-002", name: "Monitor 24 inch", current: 0, min: 8 },
  { code: "SKU-003", name: "Keyboard", current: 45, min: 20 },
  { code: "SKU-004", name: "Mouse", current: 8, min: 15 },
  { code: "SKU-005", name: "USB Cable", current: 0, min: 50 },
];

const mockTransactions: TransactionHistory[] = [
  {
    id: 1,
    date: "2024-01-15",
    type: "Inward",
    itemCode: "SKU-001",
    itemName: "Laptop Computer",
    qty: 10,
    direction: "+",
    refNo: "PO-001",
    createdBy: "John Doe",
  },
  {
    id: 2,
    date: "2024-01-14",
    type: "Outward",
    itemCode: "SKU-003",
    itemName: "Keyboard",
    qty: 5,
    direction: "-",
    refNo: "SO-001",
    createdBy: "Jane Smith",
  },
  {
    id: 3,
    date: "2024-01-13",
    type: "Adjustment",
    itemCode: "SKU-004",
    itemName: "Mouse",
    qty: 2,
    direction: "-",
    refNo: "ADJ-001",
    createdBy: "Admin",
  },
];

export default function Transactions() {
  const userName = localStorage.getItem("userName") || "User";
  const [transactions, setTransactions] = useState<TransactionHistory[]>(
    mockTransactions
  );
  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 10;

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userName");
    window.location.href = "/";
  };

  // Form states
  const [txnType, setTxnType] = useState<
    "Inward" | "Outward" | "Adjustment"
  >("Inward");
  const [txnDate, setTxnDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [selectedItem, setSelectedItem] = useState("");
  const [quantity, setQuantity] = useState("");
  const [refNo, setRefNo] = useState("");
  const [remarks, setRemarks] = useState("");
  const [direction, setDirection] = useState("+");
  const [adjustmentReason, setAdjustmentReason] = useState("");

  const selectedItemData = mockInventory.find((item) => item.code === selectedItem);

  const isOutwardExceedingStock =
    txnType === "Outward" &&
    selectedItemData &&
    quantity &&
    parseInt(quantity) > selectedItemData.current;

  // Pagination
  const totalPages = Math.ceil(transactions.length / pageSize);
  const paginatedTransactions = transactions.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedItem || !quantity) {
      toast.error("Please fill in required fields");
      return;
    }

    if (parseInt(quantity) <= 0) {
      toast.error("Quantity must be greater than 0");
      return;
    }

    if (isOutwardExceedingStock) {
      toast.error("Outward quantity exceeds available stock");
      return;
    }

    if (txnType === "Adjustment" && !adjustmentReason) {
      toast.error("Adjustment reason is required");
      return;
    }

    const newTxn: TransactionHistory = {
      id: Math.max(...transactions.map((t) => t.id), 0) + 1,
      date: txnDate,
      type: txnType,
      itemCode: selectedItemData!.code,
      itemName: selectedItemData!.name,
      qty: parseInt(quantity),
      direction: txnType === "Outward" ? "-" : "+",
      refNo: refNo || "-",
      createdBy: userName,
    };

    setTransactions([newTxn, ...transactions]);
    toast.success(`${txnType} transaction recorded successfully`);

    // Reset form
    setTxnDate(new Date().toISOString().split("T")[0]);
    setSelectedItem("");
    setQuantity("");
    setRefNo("");
    setRemarks("");
    setDirection("+");
    setAdjustmentReason("");
  };

  const columns: TableColumn[] = [
    { key: "date", label: "Date" },
    { key: "type", label: "Transaction Type" },
    { key: "itemCode", label: "Item Code" },
    { key: "itemName", label: "Item Name" },
    {
      key: "qty",
      label: "Quantity",
      align: "right",
    },
    {
      key: "direction",
      label: "Direction",
      render: (direction) => (
        <span
          className={`font-semibold ${
            direction === "+"
              ? "text-green-600"
              : "text-red-600"
          }`}
        >
          {direction}
        </span>
      ),
      align: "center",
    },
    { key: "refNo", label: "Reference" },
    { key: "createdBy", label: "Created By" },
  ];

  return (
    <MainLayout userName={userName} onLogout={handleLogout}>
      <PageHeader
        title="Stock Transactions"
        description="Record inward, outward, and adjustment transactions"
      />

      {/* Transaction Form */}
      <div className="bg-card border border-border rounded-lg shadow-sm p-6 mb-8">
        <h2 className="text-lg font-semibold text-foreground mb-4">
          New Transaction
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type Selection */}
          <div className="grid grid-cols-3 gap-4">
            {(["Inward", "Outward", "Adjustment"] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setTxnType(type)}
                className={`p-3 rounded-lg border-2 transition-colors font-medium ${
                  txnType === type
                    ? "border-primary bg-blue-50 text-primary"
                    : "border-border bg-white text-muted-foreground"
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Transaction Date" required>
              <Input
                type="date"
                value={txnDate}
                onChange={(e) => setTxnDate(e.target.value)}
              />
            </FormField>

            <FormField label="Item" required>
              <Select value={selectedItem} onValueChange={setSelectedItem}>
                <SelectTrigger>
                  <SelectValue placeholder="Select item" />
                </SelectTrigger>
                <SelectContent>
                  {mockInventory.map((item) => (
                    <SelectItem key={item.code} value={item.code}>
                      {item.code} - {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
          </div>

          {selectedItemData && (
            <div className="bg-blue-50 border border-blue-200 rounded p-3">
              <p className="text-sm text-blue-700">
                <strong>Current Stock:</strong> {selectedItemData.current} |
                <strong className="ml-2">Minimum:</strong> {selectedItemData.min}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Quantity" required>
              <Input
                type="number"
                placeholder="0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                min="1"
              />
            </FormField>

            {txnType === "Adjustment" && (
              <FormField label="Direction" required>
                <Select value={direction} onValueChange={setDirection}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="+">Increase (+)</SelectItem>
                    <SelectItem value="-">Decrease (-)</SelectItem>
                  </SelectContent>
                </Select>
              </FormField>
            )}
          </div>

          {isOutwardExceedingStock && (
            <div className="bg-red-50 border border-red-200 rounded p-3 flex gap-2">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">
                Warning: Outward quantity exceeds available stock of{" "}
                {selectedItemData?.current}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Reference No">
              <Input
                type="text"
                placeholder="e.g., PO-001 or SO-001"
                value={refNo}
                onChange={(e) => setRefNo(e.target.value)}
              />
            </FormField>

            {txnType === "Adjustment" && (
              <FormField label="Adjustment Reason" required>
                <Input
                  type="text"
                  placeholder="e.g., Inventory count discrepancy"
                  value={adjustmentReason}
                  onChange={(e) => setAdjustmentReason(e.target.value)}
                />
              </FormField>
            )}
          </div>

          <FormField label="Remarks">
            <Textarea
              placeholder="Additional notes about this transaction..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              rows={3}
            />
          </FormField>

          <Button
            type="submit"
            disabled={isOutwardExceedingStock}
            className="bg-primary text-primary-foreground w-full md:w-auto"
          >
            Record Transaction
          </Button>
        </form>
      </div>

      {/* Transaction History */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Transaction History
        </h2>
        <div className="bg-card border border-border rounded-lg shadow-sm">
          <DataTable
            columns={columns}
            data={paginatedTransactions}
            pagination={{
              currentPage,
              totalPages,
              onPageChange: setCurrentPage,
              pageSize,
              totalItems: transactions.length,
            }}
            emptyMessage="No transactions recorded yet"
          />
        </div>
      </div>
    </MainLayout>
  );
}
