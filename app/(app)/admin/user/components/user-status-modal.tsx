"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UserStatus } from "@/lib/generated/prisma/enums";
import { toast } from "@/lib/utils/toast";
import { useUpdateUserStatus } from "@/tanstacks/admin";
import { useEffect, useState } from "react";

interface UserStatusModalProps {
  user: any | null;
  onClose: () => void;
  onSuccess: () => void;
}

const statusItems = [
  { label: "Approved", value: UserStatus.approved },
  { label: "Pending approval", value: UserStatus.pendingapproval },
  { label: "Suspended", value: UserStatus.suspended },
];

export function UserStatusModal({
  user,
  onClose,
  onSuccess,
}: UserStatusModalProps) {
  const [newStatus, setNewStatus] = useState<UserStatus>(
    UserStatus.pendingapproval
  );
  const [loading, setLoading] = useState<boolean>(false);
  const updateStatusMutation = useUpdateUserStatus();

  useEffect(() => {
    if (user?.status) {
      setNewStatus(user.status);
    } else {
      setNewStatus(UserStatus.pendingapproval);
    }
  }, [user]);

  const onUpdateStatus = async () => {
    if (!user) return;

    setLoading(true);
    try {
      await updateStatusMutation.mutateAsync({
        userId: user.id,
        status: newStatus,
      });
      toast.success("Status updated");
      onSuccess();
      onClose();
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update status"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={!!user} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md rounded-xl border border-border/80 bg-card shadow-lg p-6">
        <DialogHeader className="space-y-1">
          <DialogTitle className="text-base font-medium">
            Update status
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {user?.name ?? "User"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 py-2">
          <Label className="text-xs font-medium text-muted-foreground">
            Status
          </Label>
          <Select
            items={statusItems}
            value={newStatus}
            onValueChange={(value) => {
              if (!value) return;
              setNewStatus(value);
            }}
          >
            <SelectTrigger className="w-full h-10 rounded-lg border-border/80 bg-background text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-border/80 shadow-md">
              {statusItems.map((item) => (
                <SelectItem
                  key={item.value}
                  value={item.value}
                  className="rounded-lg text-sm"
                >
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <DialogFooter className="gap-2 pt-2">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={loading}
            className="h-9 rounded-lg px-4 text-sm font-medium cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            onClick={onUpdateStatus}
            disabled={loading}
            className="h-9 rounded-lg px-4 text-sm font-medium cursor-pointer"
          >
            {loading ? "Saving..." : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
