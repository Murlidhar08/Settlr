"use client";

import { useState } from "react";
import { Loader2, LogOut } from "lucide-react";
import { useConfirm } from "@/components/providers/confirm-provider";
import { Button } from "@/components/ui/button";
import { signOutAllAccounts } from "@/lib/auth/auth-client";
import { toast } from "@/lib/utils/toast";
import { SessionList } from "./session-list";

export function SignOutView() {
  const confirm = useConfirm();
  const [isSigningOutAll, setIsSigningOutAll] = useState(false);

  const handleSignOutAll = async () => {
    const confirmed = await confirm({
      title: "Sign out from all accounts",
      description:
        "You will be signed out from every active account on this device and redirected to the login page.",
      confirmText: "Sign out all",
      cancelText: "Cancel",
      destructive: true,
    });

    if (!confirmed) return;

    setIsSigningOutAll(true);
    try {
      toast.success("Signing out from all accounts");
      await signOutAllAccounts();
    } catch (error) {
      console.error("Failed to sign out all accounts:", error);
      toast.error("Failed to sign out from all accounts");
      setIsSigningOutAll(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 pb-8">
      <header className="space-y-1 border-b border-border/70 pb-5">
        <h1 className="text-2xl sm:text-[1.75rem] leading-[1.15] tracking-[-0.02em] font-semibold text-foreground">
          Accounts
        </h1>
        <p className="text-sm text-muted-foreground">
          Sign out of individual accounts or clear every session on this device
        </p>
      </header>

      <SessionList isSigningOutAll={isSigningOutAll} />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-border/70 bg-card p-5">
        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">Sign out everywhere</p>
          <p className="text-xs text-muted-foreground">
            Ends all active account sessions stored on this browser
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={isSigningOutAll}
          onClick={handleSignOutAll}
          className="h-9 rounded-lg px-4 text-sm font-medium border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive transition-colors duration-150 gap-2 shrink-0 cursor-pointer"
        >
          {isSigningOutAll ? (
            <>
              <Loader2 className="size-4 animate-spin" strokeWidth={1.5} />
              <span>Signing out...</span>
            </>
          ) : (
            <>
              <LogOut className="size-4" strokeWidth={1.5} />
              <span>Sign out all</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
