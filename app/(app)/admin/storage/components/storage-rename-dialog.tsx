"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface StorageRenameDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  newName: string;
  onNewNameChange: (val: string) => void;
  onSave: () => void;
  isPending: boolean;
}

export function StorageRenameDialog({
  isOpen,
  onOpenChange,
  newName,
  onNewNameChange,
  onSave,
  isPending,
}: StorageRenameDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-6 rounded-xl border border-border/80 bg-card shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-base font-medium">Rename item</DialogTitle>
        </DialogHeader>
        <div className="py-2">
          <Input
            value={newName}
            onChange={(e) => onNewNameChange(e.target.value)}
            className="h-10 rounded-lg border-border/80 bg-background text-sm"
            disabled={isPending}
            autoFocus
            onKeyDown={(e) => {
              if (e.key === "Enter" && !isPending) {
                e.preventDefault();
                onSave();
              }
            }}
          />
        </div>
        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            className="h-9 rounded-lg px-4 text-sm font-medium cursor-pointer"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            className="h-9 rounded-lg px-4 text-sm font-medium cursor-pointer"
            onClick={onSave}
            disabled={isPending}
          >
            {isPending ? "Saving..." : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
