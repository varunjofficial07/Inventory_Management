import { useState, useMemo } from "react";
import MainLayout from "@/components/MainLayout";
import PageHeader from "@/components/common/PageHeader";
import FilterBar from "@/components/common/FilterBar";
import DataTable, { TableColumn } from "@/components/common/DataTable";
import ModalForm from "@/components/common/ModalForm";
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
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import { toast } from "sonner";

interface Item {
  id: number;
  code: string;
  name: string;
  category: string;
  uom: string;
  minStock: number;
  status: "active" | "inactive";
}

// Mock data
const mockItems: Item[] = [
  {
    id: 1,
    code: "SKU-001",
    name: "Laptop Computer",
    category: "Electronics",
    uom: "Unit",
    minStock: 10,
    status: "active",
  },
  {
    id: 2,
    code: "SKU-002",
    name: "Monitor 24 inch",
    category: "Electronics",
    uom: "Unit",
    minStock: 8,
    status: "active",
  },
  {
    id: 3,
    code: "SKU-003",
    name: "Keyboard",
    category: "Peripherals",
    uom: "Unit",
    minStock: 20,
    status: "active",
  },
  {
    id: 4,
    code: "SKU-004",
    name: "Mouse",
    category: "Peripherals",
    uom: "Unit",
    minStock: 15,
    status: "inactive",
  },
  {
    id: 5,
    code: "SKU-005",
    name: "USB Cable",
    category: "Accessories",
    uom: "Meter",
    minStock: 50,
    status: "active",
  },
];

const categories = ["Electronics", "Peripherals", "Accessories", "Furniture"];
const uomOptions = ["Unit", "Kg", "Box", "Meter", "Liter", "Carton"];

export default function Items() {
  const userName = localStorage.getItem("userName") || "User";
  const [items, setItems] = useState<Item[]>(mockItems);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [formData, setFormData] = useState({
    code: "",
    name: "",
    category: "",
    uom: "",
    minStock: "",
    status: "active" as "active" | "inactive",
  });

  const pageSize = 10;

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userName");
    window.location.href = "/";
  };

  // Filter and search
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === "all" || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [items, searchTerm, statusFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredItems.length / pageSize);
  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleCreateClick = () => {
    setEditingItem(null);
    setFormData({
      code: "",
      name: "",
      category: "",
      uom: "",
      minStock: "",
      status: "active",
    });
    setIsModalOpen(true);
  };

  const handleEditClick = (item: Item) => {
    setEditingItem(item);
    setFormData({
      code: item.code,
      name: item.name,
      category: item.category,
      uom: item.uom,
      minStock: item.minStock.toString(),
      status: item.status,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.code || !formData.name || !formData.uom || !formData.minStock) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (editingItem) {
      setItems(
        items.map((item) =>
          item.id === editingItem.id
            ? {
                ...item,
                code: formData.code,
                name: formData.name,
                category: formData.category,
                uom: formData.uom,
                minStock: parseInt(formData.minStock),
                status: formData.status,
              }
            : item
        )
      );
      toast.success("Item updated successfully");
    } else {
      const newItem: Item = {
        id: Math.max(...items.map((i) => i.id), 0) + 1,
        code: formData.code,
        name: formData.name,
        category: formData.category,
        uom: formData.uom,
        minStock: parseInt(formData.minStock),
        status: formData.status,
      };
      setItems([...items, newItem]);
      toast.success("Item created successfully");
    }

    setIsModalOpen(false);
  };

  const columns: TableColumn[] = [
    { key: "code", label: "Item Code" },
    { key: "name", label: "Item Name" },
    { key: "category", label: "Category" },
    { key: "uom", label: "UOM" },
    {
      key: "minStock",
      label: "Minimum Stock Level",
      align: "right",
    },
    {
      key: "status",
      label: "Status",
      render: (status) => <StatusBadge status={status} />,
    },
  ];

  return (
    <MainLayout userName={userName} onLogout={handleLogout}>
      <PageHeader
        title="Item Master"
        description="Manage your inventory items"
        action={{
          label: "Create Item",
          icon: <Plus className="w-4 h-4" />,
          onClick: handleCreateClick,
        }}
      />

      <FilterBar
        searchPlaceholder="Search by Item Code or Name..."
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        filters={[
          {
            key: "status",
            label: "Status",
            options: [
              { value: "all", label: "All Items" },
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
            ],
            value: statusFilter,
            onChange: (value) => {
              setStatusFilter(value);
              setCurrentPage(1);
            },
          },
        ]}
      />

      <div className="bg-card border border-border rounded-lg shadow-sm">
        <DataTable
          columns={columns}
          data={paginatedItems}
          actions={[
            {
              label: "View",
              onClick: handleEditClick,
            },
            {
              label: "Edit",
              onClick: handleEditClick,
            },
          ]}
          pagination={{
            currentPage,
            totalPages,
            onPageChange: setCurrentPage,
            pageSize,
            totalItems: filteredItems.length,
          }}
          emptyMessage="No items found. Create your first item to get started."
        />
      </div>

      {/* Create/Edit Item Modal */}
      <ModalForm
        isOpen={isModalOpen}
        title={editingItem ? "Edit Item" : "Create New Item"}
        description={
          editingItem
            ? `Update details for ${editingItem.name}`
            : "Add a new item to your inventory"
        }
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        submitLabel={editingItem ? "Update Item" : "Create Item"}
      >
        <div className="space-y-4">
          <FormField label="Item Code" required>
            <Input
              type="text"
              placeholder="e.g., SKU-001"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              disabled={!!editingItem}
            />
          </FormField>

          <FormField label="Item Name" required>
            <Input
              type="text"
              placeholder="e.g., Laptop Computer"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </FormField>

          <FormField label="Category">
            <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField label="Unit of Measurement (UOM)" required>
            <Select value={formData.uom} onValueChange={(value) => setFormData({ ...formData, uom: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select UOM" />
              </SelectTrigger>
              <SelectContent>
                {uomOptions.map((uom) => (
                  <SelectItem key={uom} value={uom}>
                    {uom}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField label="Minimum Stock Level" required>
            <Input
              type="number"
              placeholder="e.g., 10"
              value={formData.minStock}
              onChange={(e) =>
                setFormData({ ...formData, minStock: e.target.value })
              }
              min="1"
            />
          </FormField>

          <FormField label="Status" required>
            <Select value={formData.status} onValueChange={(value: any) => setFormData({ ...formData, status: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </FormField>
        </div>
      </ModalForm>
    </MainLayout>
  );
}
