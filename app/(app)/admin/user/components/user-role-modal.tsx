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
import { authClient } from "@/lib/auth/auth-client";
import { tran } from "@/lib/languages/i18n";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import { parseRoles, Role, ROLES, USER_ROLE_OPTIONS } from "@/utility/users-fn";
import { Check } from "lucide-react";
import { useEffect, useState } from "react";

interface UserRoleModalProps {
  user: any | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function UserRoleModal({
  user,
  onClose,
  onSuccess,
}: UserRoleModalProps) {
  const [selectedRoles, setSelectedRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (user) {
      setSelectedRoles(parseRoles(user.role));
    } else {
      setSelectedRoles([ROLES.USER]);
    }
  }, [user]);

  const toggleRole = (roleId: Role) => {
    setSelectedRoles((prev) => {
      if (prev.includes(roleId)) {
        if (prev.length === 1) {
          toast.error("Select at least one role");
          return prev;
        }
        return prev.filter((r) => r !== roleId);
      }
      return [...prev, roleId];
    });
  };

  const onUpdateRoles = async () => {
    if (!user) return;

    if (selectedRoles.length === 0) {
      toast.error("Select at least one role");
      return;
    }

    setLoading(true);
    try {
      const res = await authClient.admin.setRole({
        userId: user.id,
        role: selectedRoles,
      });

      if (res?.error) {
        toast.error(res.error.message || "Failed to update role");
        return;
      }

      toast.success(
        tran("admin.user_mng.msg.success_role_updated", {
          role: selectedRoles.join(", "),
        })
      );
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(error.message || "Failed to update role");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={!!user} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md rounded-xl border border-border/80 bg-card shadow-lg p-6">
        <DialogHeader className="space-y-1">
          <DialogTitle className="text-base font-medium">
            Update roles
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {user?.name ?? "User"}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2 py-2">
          {USER_ROLE_OPTIONS.map((role) => {
            const isSelected = selectedRoles.includes(role.id as Role);
            const Icon = role.icon;

            return (
              <button
                key={role.id}
                type="button"
                onClick={() => toggleRole(role.id as Role)}
                className={cn(
                  "flex items-center justify-between px-4 h-12 rounded-lg border transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected
                    ? "border-primary/40 bg-primary/10 text-primary"
                    : "border-border/80 bg-background text-foreground hover:bg-muted/50"
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon className="size-4" strokeWidth={1.5} />
                  <span className="text-sm font-medium">{role.label}</span>
                </span>

                <span
                  className={cn(
                    "size-5 rounded-full flex items-center justify-center transition-colors duration-150",
                    isSelected
                      ? "bg-primary text-primary-foreground"
                      : "border border-border"
                  )}
                >
                  {isSelected && <Check className="size-3" strokeWidth={2.5} />}
                </span>
              </button>
            );
          })}
        </div>

        <DialogFooter className="gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={loading}
            className="h-9 rounded-lg px-4 text-sm font-medium cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={onUpdateRoles}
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
