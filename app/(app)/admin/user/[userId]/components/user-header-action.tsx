"use client";

import { PageHeader } from "@/components/header";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth/auth-client";
import { toast } from "@/lib/utils/toast";
import { useRemoveUserProfile } from "@/tanstacks/user";
import { Eye, EyeOff, Lock, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface UserHeaderMenuProps {
  userId: string;
  hasImage?: boolean;
}

export function UserHeader({ userId, hasImage }: UserHeaderMenuProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const removeUserProfileMutation = useRemoveUserProfile();

  const handleUpdatePassword = async () => {
    if (!newPassword) {
      toast.error("Enter a new password");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const res = await authClient.admin.setUserPassword({
        userId,
        newPassword,
      });

      if (res?.error) {
        toast.error(res.error.message || "Failed to update password");
      } else {
        toast.success("Password updated");
        setIsOpen(false);
        setNewPassword("");
        setConfirmPassword("");
        setShowNewPassword(false);
        setShowConfirmPassword(false);
      }
    } catch {
      toast.error("Failed to update password");
    } finally {
      setLoading(false);
    }
  };

  const removeProfile = async () => {
    try {
      await removeUserProfileMutation.mutateAsync(userId);
      toast.success("Profile photo removed");
    } catch {
      toast.error("Failed to remove profile photo");
    }
  };

  return (
    <>
      <PageHeader
        title="User details"
        showProfile={false}
        menuItems={[
          {
            label: "Refresh",
            onClick: () => window.location.reload(),
            icon: <RefreshCw className="size-4" strokeWidth={1.5} />,
          },
          {
            label: "Edit",
            onClick: () => router.push(`/admin/user/${userId}/edit` as any),
            icon: <Pencil className="size-4" strokeWidth={1.5} />,
          },
          {
            label: "Set password",
            onClick: () => setIsOpen(true),
            icon: <Lock className="size-4" strokeWidth={1.5} />,
          },
          ...(hasImage
            ? [
                {
                  label: "Remove photo",
                  onClick: () => removeProfile(),
                  destructive: true,
                  icon: <Trash2 className="size-4" strokeWidth={1.5} />,
                },
              ]
            : []),
        ]}
      />

      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          if (!open && !loading) {
            setIsOpen(false);
            setNewPassword("");
            setConfirmPassword("");
            setShowNewPassword(false);
            setShowConfirmPassword(false);
          }
        }}
      >
        <DialogContent className="max-w-md p-6 rounded-xl border border-border/80 bg-card shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-base font-medium">
              Set password
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">
                New password
              </Label>
              <div className="relative">
                <Input
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="h-10 rounded-lg border-border/80 bg-background pr-10 text-sm"
                  placeholder="At least 8 characters"
                  disabled={loading}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors duration-150 cursor-pointer"
                  disabled={loading}
                >
                  {showNewPassword ? (
                    <EyeOff className="size-4" strokeWidth={1.5} />
                  ) : (
                    <Eye className="size-4" strokeWidth={1.5} />
                  )}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">
                Confirm password
              </Label>
              <div className="relative">
                <Input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !loading) {
                      e.preventDefault();
                      handleUpdatePassword();
                    }
                  }}
                  className="h-10 rounded-lg border-border/80 bg-background pr-10 text-sm"
                  placeholder="Repeat password"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors duration-150 cursor-pointer"
                  disabled={loading}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="size-4" strokeWidth={1.5} />
                  ) : (
                    <Eye className="size-4" strokeWidth={1.5} />
                  )}
                </button>
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2 pt-2">
            <Button
              variant="outline"
              className="h-9 rounded-lg px-4 text-sm font-medium cursor-pointer"
              onClick={() => setIsOpen(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              className="h-9 rounded-lg px-4 text-sm font-medium cursor-pointer"
              onClick={handleUpdatePassword}
              disabled={loading}
            >
              {loading ? "Saving..." : "Save password"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
