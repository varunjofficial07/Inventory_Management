import { ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ModalFormProps {
  isOpen: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  children: ReactNode;
  submitLabel?: string;
  submitDisabled?: boolean;
  isLoading?: boolean;
}

export default function ModalForm({
  isOpen,
  title,
  description,
  onClose,
  onSubmit,
  children,
  submitLabel = "Save",
  submitDisabled = false,
  isLoading = false,
}: ModalFormProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-6">
          {children}

          <div className="flex gap-3 justify-end border-t border-border pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitDisabled || isLoading}
              className="bg-primary text-primary-foreground"
            >
              {isLoading ? "Saving..." : submitLabel}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
