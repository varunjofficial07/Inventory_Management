import { useState, useMemo } from "react";
import MainLayout from "@/components/MainLayout";
import PageHeader from "@/components/common/PageHeader";
import FilterBar from "@/components/common/FilterBar";
import DataTable, { TableColumn } from "@/components/common/DataTable";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { toast } from "sonner";

interface Alert {
  id: number;
  itemCode: string;
  itemName: string;
  currentQty: number;
  minimumStock: number;
  status: "low" | "out";
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
}

// Mock data
const mockAlerts: Alert[] = [
  {
    id: 1,
    itemCode: "SKU-001",
    itemName: "Laptop Computer",
    currentQty: 5,
    minimumStock: 10,
    status: "low",
    acknowledged: false,
  },
  {
    id: 2,
    itemCode: "SKU-002",
    itemName: "Monitor 24 inch",
    currentQty: 0,
    minimumStock: 8,
    status: "out",
    acknowledged: true,
    acknowledgedBy: "John Doe",
    acknowledgedAt: "2024-01-15 10:30 AM",
  },
  {
    id: 3,
    itemCode: "SKU-004",
    itemName: "Mouse",
    currentQty: 8,
    minimumStock: 15,
    status: "low",
    acknowledged: false,
  },
  {
    id: 4,
    itemCode: "SKU-005",
    itemName: "USB Cable",
    currentQty: 0,
    minimumStock: 50,
    status: "out",
    acknowledged: false,
  },
];

export default function Alerts() {
  const userName = localStorage.getItem("userName") || "User";
  const [alerts, setAlerts] = useState<Alert[]>(mockAlerts);
  const [filterStatus, setFilterStatus] = useState<"all" | "low" | "out">("all");

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userName");
    window.location.href = "/";
  };

  // Filter alerts
  const filteredAlerts = useMemo(() => {
    if (filterStatus === "all") return alerts;
    return alerts.filter((alert) => alert.status === filterStatus);
  }, [alerts, filterStatus]);

  // Summary
  const lowStockCount = alerts.filter((a) => a.status === "low").length;
  const outOfStockCount = alerts.filter((a) => a.status === "out").length;
  const acknowledgedCount = alerts.filter((a) => a.acknowledged).length;

  const handleAcknowledge = (alertId: number) => {
    setAlerts(
      alerts.map((alert) =>
        alert.id === alertId
          ? {
              ...alert,
              acknowledged: !alert.acknowledged,
              acknowledgedBy: !alert.acknowledged ? userName : undefined,
              acknowledgedAt: !alert.acknowledged
                ? new Date().toLocaleString()
                : undefined,
            }
          : alert
      )
    );

    const alert = alerts.find((a) => a.id === alertId);
    toast.success(
      `Alert ${alert?.acknowledged ? "unacknowledged" : "acknowledged"}`
    );
  };

  const columns: TableColumn[] = [
    { key: "itemCode", label: "Item Code" },
    { key: "itemName", label: "Item Name" },
    {
      key: "currentQty",
      label: "Current Qty",
      align: "right",
    },
    {
      key: "minimumStock",
      label: "Minimum Stock",
      align: "right",
    },
    {
      key: "status",
      label: "Alert Status",
      render: (status) => <StatusBadge status={status} />,
    },
    {
      key: "acknowledged",
      label: "Acknowledged",
      render: (ack, row) => (
        <div>
          {ack ? (
            <div className="text-xs">
              <p className="font-medium text-green-700">By: {row.acknowledgedBy}</p>
              <p className="text-muted-foreground">{row.acknowledgedAt}</p>
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">Not acknowledged</span>
          )}
        </div>
      ),
    },
  ];

  return (
    <MainLayout userName={userName} onLogout={handleLogout}>
      <PageHeader
        title="Stock Alerts"
        description="Monitor items below minimum stock level"
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
          <p className="text-sm text-muted-foreground mb-2">Low Stock Items</p>
          <p className="text-3xl font-bold text-yellow-600">{lowStockCount}</p>
          <p className="text-xs text-muted-foreground mt-2">
            Below minimum threshold
          </p>
        </div>

        <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
          <p className="text-sm text-muted-foreground mb-2">Out of Stock</p>
          <p className="text-3xl font-bold text-red-600">{outOfStockCount}</p>
          <p className="text-xs text-muted-foreground mt-2">
            Require immediate action
          </p>
        </div>

        <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
          <p className="text-sm text-muted-foreground mb-2">Acknowledged</p>
          <p className="text-3xl font-bold text-green-600">{acknowledgedCount}</p>
          <p className="text-xs text-muted-foreground mt-2">
            Total {alerts.length} alerts
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <FilterBar
        buttons={[
          {
            label: "All Alerts",
            value: "all",
            active: filterStatus === "all",
            onClick: () => setFilterStatus("all" as any),
          },
          {
            label: "Low Stock",
            value: "low",
            active: filterStatus === "low",
            onClick: () => setFilterStatus("low"),
          },
          {
            label: "Out of Stock",
            value: "out",
            active: filterStatus === "out",
            onClick: () => setFilterStatus("out"),
          },
        ]}
      />

      {/* Alerts Table */}
      <div className="bg-card border border-border rounded-lg shadow-sm">
        <DataTable
          columns={columns}
          data={filteredAlerts}
          actions={[
            {
              label: "Acknowledge",
              onClick: (row) => handleAcknowledge(row.id),
              variant: "outline",
            },
          ]}
          emptyMessage="No alerts at this time. All items are in stock!"
        />
      </div>
    </MainLayout>
  );
}
