interface StatusBadgeProps {
  status: "normal" | "low" | "out" | "active" | "inactive";
  label?: string;
}

export default function StatusBadge({ status, label }: StatusBadgeProps) {
  const variants = {
    normal: {
      bg: "bg-green-50",
      text: "text-green-700",
      border: "border-green-200",
    },
    low: {
      bg: "bg-yellow-50",
      text: "text-yellow-700",
      border: "border-yellow-200",
    },
    out: {
      bg: "bg-red-50",
      text: "text-red-700",
      border: "border-red-200",
    },
    active: {
      bg: "bg-green-50",
      text: "text-green-700",
      border: "border-green-200",
    },
    inactive: {
      bg: "bg-gray-50",
      text: "text-gray-700",
      border: "border-gray-200",
    },
  };

  const statusLabels = {
    normal: "Normal",
    low: "Low Stock",
    out: "Out of Stock",
    active: "Active",
    inactive: "Inactive",
  };

  const variant = variants[status];
  const displayLabel = label || statusLabels[status];

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${variant.bg} ${variant.text} ${variant.border}`}
    >
      {displayLabel}
    </span>
  );
}
