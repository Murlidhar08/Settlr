"use client";

import { useState } from "react";
import { UserX } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useDeviceAccounts, useRevokeDeviceAccount } from "@/hooks/queries/user";
import { signOutThisAccount } from "@/lib/auth/auth-client";
import { toast } from "@/lib/utils/toast";
import type { DeviceAccountItem } from "@/types";
import { SessionCard } from "./session-card";

interface SessionListProps {
  isSigningOutAll?: boolean;
}

export function SessionList({ isSigningOutAll = false }: SessionListProps) {
  const {
    data: deviceAccounts,
    isLoading: isListLoading,
    refetch,
  } = useDeviceAccounts();
  const { mutateAsync: revokeDeviceAccount } = useRevokeDeviceAccount();

  const [loadingSessionId, setLoadingSessionId] = useState<string | null>(null);

  const handleSignOutSingle = async (account: DeviceAccountItem) => {
    setLoadingSessionId(account.sessionId);
    try {
      if (account.isCurrent) {
        await signOutThisAccount();
        return;
      }
      await revokeDeviceAccount(account.sessionId);
      toast.success(`Signed out ${account.name || account.email}`);
      await refetch();
    } catch (error: any) {
      console.error("Failed to sign out session:", error);
      toast.error(error?.message || "Failed to sign out account");
    } finally {
      setLoadingSessionId(null);
    }
  };

  if (isListLoading) {
    return <SessionListSkeleton />;
  }

  const accountsList = deviceAccounts || [];

  return (
    <section
      aria-label="Active device accounts"
      className="rounded-xl border border-border/70 bg-card overflow-hidden"
    >
      <div className="flex items-center justify-between gap-4 border-b border-border/70 bg-muted/30 px-5 py-3">
        <span className="text-sm font-medium text-foreground">
          Signed-in accounts
        </span>
        <span className="font-mono text-xs tabular-nums text-muted-foreground">
          {accountsList.length}
        </span>
      </div>

      {accountsList.length === 0 ? (
        <div className="p-8 text-center space-y-2">
          <div className="size-9 rounded-lg border border-border/70 bg-muted/40 flex items-center justify-center mx-auto text-muted-foreground">
            <UserX className="size-4" strokeWidth={1.5} aria-hidden="true" />
          </div>
          <p className="text-sm font-medium text-foreground">
            No active accounts
          </p>
          <p className="text-xs text-muted-foreground">
            You are not signed into any accounts on this device
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border/70">
          {accountsList.map((account: DeviceAccountItem) => (
            <SessionCard
              key={account.sessionId}
              account={account}
              isLoading={loadingSessionId === account.sessionId}
              onSignOutSingle={handleSignOutSingle}
              disabled={isSigningOutAll}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function SessionListSkeleton() {
  return (
    <div className="rounded-xl border border-border/70 bg-card overflow-hidden">
      <div className="border-b border-border/70 bg-muted/30 px-5 py-3 flex items-center justify-between">
        <Skeleton className="h-4 w-32 rounded-md" />
        <Skeleton className="h-4 w-6 rounded-md" />
      </div>
      <div className="divide-y divide-border/70">
        {[1, 2].map((i) => (
          <div key={i} className="flex items-center justify-between gap-4 px-5 py-4">
            <div className="flex items-center gap-3 min-w-0">
              <Skeleton className="size-10 rounded-full shrink-0" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-32 rounded-md" />
                <Skeleton className="h-3 w-48 rounded-md" />
              </div>
            </div>
            <Skeleton className="h-9 w-24 rounded-lg shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}
