import { useState } from "react";
import MainLayout from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

// Mock data
const mockStockData = [
  {
    id: 1,
    code: "SKU-001",
    name: "Laptop Computer",
    uom: "Unit",
    current: 5,
    minimum: 10,
    status: "low",
  },
  {
    id: 2,
    code: "SKU-002",
    name: "Monitor 24 inch",
    uom: "Unit",
    current: 0,
    minimum: 8,
    status: "out",
  },
  {
    id: 3,
    code: "SKU-003",
    name: "Keyboard",
    uom: "Unit",
    current: 45,
    minimum: 20,
    status: "normal",
  },
  {
    id: 4,
    code: "SKU-004",
    name: "Mouse",
    uom: "Unit",
    current: 8,
    minimum: 15,
    status: "low",
  },
  {
    id: 5,
    code: "SKU-005",
    name: "USB Cable",
    uom: "Meter",
    current: 0,
    minimum: 50,
    status: "out",
  },
  {
    id: 6,
    code: "SKU-006",
    name: "Monitor Stand",
    uom: "Unit",
    current: 32,
    minimum: 10,
    status: "normal",
  },
];

export default function Dashboard() {
  const [filter, setFilter] = useState<"all" | "low" | "out">("all");
  const [searchTerm, setSearchTerm] = useState("");

  const userName = localStorage.getItem("userName") || "User";

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userName");
    window.location.href = "/";
  };

  // Calculate summary metrics
  const totalItems = mockStockData.length;
  const lowStockItems = mockStockData.filter((item) =>
    item.current < item.minimum && item.current > 0
  ).length;
  const outOfStockItems = mockStockData.filter(
    (item) => item.current === 0
  ).length;

  // Filter data
  let filteredData = mockStockData;
  if (filter === "low") {
    filteredData = mockStockData.filter(
      (item) => item.current < item.minimum && item.current > 0
    );
  } else if (filter === "out") {
    filteredData = mockStockData.filter((item) => item.current === 0);
  }

  if (searchTerm) {
    filteredData = filteredData.filter(
      (item) =>
        item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  const getStatusBadge = (status: string, current: number, minimum: number) => {
    if (current === 0) {
      return <Badge className="bg-red-100 text-red-700">Out of Stock</Badge>;
    } else if (current < minimum) {
      return <Badge className="bg-yellow-100 text-yellow-700">Low Stock</Badge>;
    } else {
      return <Badge className="bg-green-100 text-green-700">Normal</Badge>;
    }
  };

  return (
    <MainLayout userName={userName} onLogout={handleLogout}>
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
          <p className="text-sm text-muted-foreground mb-2">Total Items</p>
          <p className="text-3xl font-bold text-foreground">{totalItems}</p>
          <p className="text-xs text-muted-foreground mt-2">Active items</p>
        </div>

        <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
          <p className="text-sm text-muted-foreground mb-2">Low Stock Items</p>
          <p className="text-3xl font-bold text-yellow-600">{lowStockItems}</p>
          <p className="text-xs text-muted-foreground mt-2">
            Below minimum threshold
          </p>
        </div>

        <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
          <p className="text-sm text-muted-foreground mb-2">Out of Stock</p>
          <p className="text-3xl font-bold text-red-600">{outOfStockItems}</p>
          <p className="text-xs text-muted-foreground mt-2">Require immediate action</p>
        </div>
      </div>

      {/* Stock Summary Section */}
      <div className="bg-card border border-border rounded-lg shadow-sm">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">
            Current Stock Summary
          </h2>
        </div>

        {/* Filters */}
        <div className="px-6 py-4 border-b border-border flex gap-4 items-center flex-wrap">
          <div className="flex gap-2">
            <Button
              variant={filter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("all")}
              className={
                filter === "all" ? "bg-primary text-white" : "bg-white"
              }
            >
              All Items
            </Button>
            <Button
              variant={filter === "low" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("low")}
              className={
                filter === "low" ? "bg-primary text-white" : "bg-white"
              }
            >
              Low Stock
            </Button>
            <Button
              variant={filter === "out" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("out")}
              className={
                filter === "out" ? "bg-primary text-white" : "bg-white"
              }
            >
              Out of Stock
            </Button>
          </div>

          <Input
            type="text"
            placeholder="Search by code or name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="ml-auto max-w-xs"
          />
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-foreground uppercase tracking-wider">
                  Item Code
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-foreground uppercase tracking-wider">
                  Item Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-foreground uppercase tracking-wider">
                  UOM
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-foreground uppercase tracking-wider">
                  Current Qty
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-foreground uppercase tracking-wider">
                  Min Stock
                </th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-foreground uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredData.length > 0 ? (
                filteredData.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-6 py-3 text-sm font-medium text-foreground">
                      {item.code}
                    </td>
                    <td className="px-6 py-3 text-sm text-foreground">
                      {item.name}
                    </td>
                    <td className="px-6 py-3 text-sm text-muted-foreground">
                      {item.uom}
                    </td>
                    <td className="px-6 py-3 text-sm text-right font-medium text-foreground">
                      {item.current}
                    </td>
                    <td className="px-6 py-3 text-sm text-right text-muted-foreground">
                      {item.minimum}
                    </td>
                    <td className="px-6 py-3 text-sm text-center">
                      {getStatusBadge(item.status, item.current, item.minimum)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center">
                    <p className="text-muted-foreground">
                      No items found matching your filters
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer with count */}
        <div className="px-6 py-3 border-t border-border text-sm text-muted-foreground">
          Showing {filteredData.length} of {mockStockData.length} items
        </div>
      </div>
    </MainLayout>
  );
}
