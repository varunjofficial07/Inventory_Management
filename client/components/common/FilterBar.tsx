import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ReactNode } from "react";

interface FilterOption {
  value: string;
  label: string;
}

interface FilterBarProps {
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  filters?: Array<{
    key: string;
    label: string;
    options: FilterOption[];
    value?: string;
    onChange?: (value: string) => void;
  }>;
  buttons?: Array<{
    label: string;
    value: string;
    active: boolean;
    onClick: (value: string) => void;
  }>;
  actions?: ReactNode;
}

export default function FilterBar({
  searchPlaceholder = "Search...",
  searchValue = "",
  onSearchChange,
  filters = [],
  buttons = [],
  actions,
}: FilterBarProps) {
  return (
    <div className="bg-card border-b border-border px-6 py-4 space-y-4">
      {/* Search & Buttons Row */}
      <div className="flex gap-4 items-center flex-wrap">
        {buttons.length > 0 && (
          <div className="flex gap-2">
            {buttons.map((btn) => (
              <Button
                key={btn.value}
                variant={btn.active ? "default" : "outline"}
                size="sm"
                onClick={() => btn.onClick(btn.value)}
                className={
                  btn.active ? "bg-primary text-white" : "bg-white"
                }
              >
                {btn.label}
              </Button>
            ))}
          </div>
        )}

        {onSearchChange && (
          <Input
            type="text"
            placeholder={searchPlaceholder}
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            className="max-w-xs"
          />
        )}

        {actions && <div className="ml-auto">{actions}</div>}
      </div>

      {/* Filters Row */}
      {filters.length > 0 && (
        <div className="flex gap-4 items-center flex-wrap">
          {filters.map((filter) => (
            <Select
              key={filter.key}
              value={filter.value || ""}
              onValueChange={filter.onChange}
            >
              <SelectTrigger className="max-w-xs">
                <SelectValue placeholder={filter.label} />
              </SelectTrigger>
              <SelectContent>
                {filter.options.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ))}
        </div>
      )}
    </div>
  );
}
