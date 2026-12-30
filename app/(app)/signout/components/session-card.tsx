"use client";

import { Loader2, LogOut } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { WinkfoldAvatar } from "@/components/user/winkfold-avatar";
import { cn, getFileUrl } from "@/lib/utils";
import type { DeviceAccountItem } from "@/types";

interface SessionCardProps {
  account: DeviceAccountItem;
  isLoading: boolean;
  onSignOutSingle: (account: DeviceAccountItem) => Promise<void>;
  disabled: boolean;
}

export function SessionCard({
  account,
  isLoading,
  onSignOutSingle,
  disabled,
}: SessionCardProps) {
  const userName = account.name || "Account";
  const userEmail = account.email || "";
  const userImage = getFileUrl(account.image) || "";
  const isCurrent = account.isCurrent;

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 px-5 py-4 transition-colors duration-150",
        isCurrent ? "bg-muted/20" : "hover:bg-muted/30"
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        <Avatar className="size-10 border border-border/70 shrink-0">
          <AvatarImage src={userImage} alt={userName} className="object-cover" />
          <AvatarFallback className="p-0 overflow-hidden bg-transparent">
            <WinkfoldAvatar name={userName || userEmail} />
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-medium text-foreground truncate">
              {userName}
            </p>
            {isCurrent && (
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 shrink-0">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400"
                />
                Active
              </span>
            )}
            {account.isBanned && (
              <span className="inline-flex items-center gap-1.5 text-xs text-rose-700 dark:text-rose-400 shrink-0">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-rose-600 dark:bg-rose-400"
                />
                Banned
              </span>
            )}
            {account.isSuspended && (
              <span className="inline-flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400 shrink-0">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-amber-600 dark:bg-amber-400"
                />
                Suspended
              </span>
            )}
            {account.isPending && (
              <span className="inline-flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400 shrink-0">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-amber-600 dark:bg-amber-400"
                />
                Pending
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground truncate">{userEmail}</p>
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled || isLoading}
        onClick={() => onSignOutSingle(account)}
        className="h-9 rounded-lg px-3 text-xs font-medium text-foreground hover:text-destructive hover:border-destructive/30 hover:bg-destructive/10 transition-colors duration-150 gap-2 shrink-0 cursor-pointer"
      >
        {isLoading ? (
          <>
            <Loader2 className="size-4 animate-spin" strokeWidth={1.5} />
            <span>Signing out...</span>
          </>
        ) : (
          <>
            <LogOut className="size-4" strokeWidth={1.5} />
            <span>Sign out</span>
          </>
        )}
      </Button>
    </div>
  );
}
