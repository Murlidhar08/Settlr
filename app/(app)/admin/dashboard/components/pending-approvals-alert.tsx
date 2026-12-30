"use client";

import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowRight } from "lucide-react";
import Link from "next/link";

interface PendingApprovalsAlertProps {
  pendingCount: number;
}

export function PendingApprovalsAlert({
  pendingCount,
}: PendingApprovalsAlertProps) {
  if (pendingCount <= 0) return null;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-5 py-4">
      <div className="flex items-start gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-400">
          <AlertCircle className="size-4" strokeWidth={1.5} aria-hidden="true" />
        </span>
        <div className="space-y-0.5">
          <h2 className="text-sm font-medium text-foreground">
            {pendingCount} pending {pendingCount === 1 ? "approval" : "approvals"}
          </h2>
          <p className="text-xs text-muted-foreground">
            Accounts awaiting approval cannot sign in yet
          </p>
        </div>
      </div>

      <Link href="/admin/user" className="shrink-0">
        <Button
          size="sm"
          variant="outline"
          className="h-9 px-3 text-xs font-medium rounded-lg border-amber-600/30 text-amber-800 dark:text-amber-300 bg-background hover:bg-amber-500/10 gap-2 cursor-pointer transition-colors duration-150"
        >
          <span>Review users</span>
          <ArrowRight className="size-4" strokeWidth={1.5} />
        </Button>
      </Link>
    </div>
  );
}
