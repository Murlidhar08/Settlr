"use client";

import { useConfirm } from "@/components/providers/confirm-provider";
import { Button } from "@/components/ui/button";
import { useSystemUpdate } from "@/hooks/use-system-update";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  ArrowUpCircle,
  GitBranch,
  Loader2,
  RefreshCw,
  Terminal,
} from "lucide-react";
import { DeploymentLogsDialog } from "./deployment-logs-dialog";

export function SystemUpdateCard() {
  const confirm = useConfirm();
  const {
    status,
    isLoading,
    isChecking,
    isUpdating,
    isUpToDate,
    hasUpdate,
    hasError,
    hasWebhook,
    hasDokployLogs,
    hasTriggeredThisSession,
    isReloadingApp,
    isLogsOpen,
    logsData,
    isLogsLoading,
    isLogsFetching,
    logsError,
    refetchLogs,
    openLogsWindow,
    closeLogsWindow,
    selectDeployment,
    handleCheckUpdates,
    handleApplyUpdate,
  } = useSystemUpdate();

  const handleApplicationUpdate = async () => {
    const isConfirmed = await confirm({
      title: "Update application",
      description: (
        <div className="space-y-3 pt-1 text-sm text-muted-foreground">
          <p>
            Trigger the configured Dokploy deployment webhook to install this release.
          </p>
          <div className="rounded-lg border border-border/70 bg-muted/40 p-3 space-y-1 font-mono text-xs tabular-nums text-foreground">
            <div>Current: v{status?.currentVersion || "-"}</div>
            <div>Target: v{status?.latestVersion || "-"}</div>
          </div>
        </div>
      ),
      confirmText: "Update",
    });

    if (!isConfirmed) return;
    handleApplyUpdate();
  };

  const isBusy = isChecking || isUpdating;
  const showLogsButton = hasDokployLogs || hasTriggeredThisSession;

  return (
    <>
      <section
        aria-labelledby="system-updates-heading"
        className="rounded-xl border border-border/70 bg-card shadow-xs overflow-hidden"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
              <GitBranch className="size-4" strokeWidth={1.5} aria-hidden="true" />
            </span>
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h2
                  id="system-updates-heading"
                  className="text-base font-medium text-foreground"
                >
                  Updates
                </h2>
                {hasUpdate && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-amber-600 dark:bg-amber-400"
                    />
                    Update available
                  </span>
                )}
                {isUpToDate && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400"
                    />
                    Up to date
                  </span>
                )}
              </div>
              <p className="font-mono text-xs tabular-nums text-muted-foreground">
                v{status?.currentVersion || "-"}
                {!hasError && status?.latestVersion
                  ? ` · latest v${status.latestVersion}`
                  : ""}
                {status?.source ? ` · ${status.source}` : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-2 shrink-0">
            {showLogsButton && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={openLogsWindow}
                className="h-9 px-3 text-xs font-medium rounded-lg gap-2 cursor-pointer transition-colors duration-150"
              >
                <Terminal className="size-4" strokeWidth={1.5} />
                Logs
              </Button>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={handleCheckUpdates}
              disabled={isBusy}
              className="h-9 px-3 text-xs font-medium rounded-lg gap-2 cursor-pointer transition-colors duration-150"
            >
              <RefreshCw
                className={cn("size-4", isChecking && "animate-spin text-primary")}
                strokeWidth={1.5}
              />
              {isChecking ? "Checking..." : "Check"}
            </Button>

            {hasUpdate && hasWebhook && (
              <Button
                size="sm"
                onClick={handleApplicationUpdate}
                disabled={isBusy}
                className="h-9 px-4 text-xs font-medium rounded-lg gap-2 cursor-pointer transition-colors duration-150"
              >
                {isUpdating ? (
                  <>
                    <Loader2 className="size-4 animate-spin" strokeWidth={1.5} />
                    Updating...
                  </>
                ) : (
                  <>
                    <ArrowUpCircle className="size-4" strokeWidth={1.5} />
                    Update
                  </>
                )}
              </Button>
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="border-t border-border/70 px-5 py-3 text-xs text-muted-foreground">
            Checking update status...
          </div>
        ) : hasError ? (
          <div className="border-t border-border/70 bg-rose-500/5 px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <span className="flex items-center gap-2 text-rose-700 dark:text-rose-400">
              <AlertTriangle className="size-4 shrink-0" strokeWidth={1.5} />
              <span>{status?.error}</span>
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCheckUpdates}
              disabled={isBusy}
              className="h-8 px-3 rounded-lg text-xs self-start sm:self-auto cursor-pointer"
            >
              Retry
            </Button>
          </div>
        ) : hasUpdate && !hasWebhook ? (
          <div className="border-t border-border/70 bg-amber-500/5 px-5 py-3 text-xs text-amber-800 dark:text-amber-300">
            Set <code className="font-mono">UPDATE_WEBHOOK_URL</code> to enable one-click updates
          </div>
        ) : isUpToDate && status?.checkedAt ? (
          <div className="border-t border-border/70 bg-muted/20 px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums text-muted-foreground">
            <span>
              {hasDokployLogs
                ? "Dokploy logs connected"
                : "Set DOKPLOY_API_KEY & app/compose ID for logs"}
            </span>
            <span>Checked {new Date(status.checkedAt).toLocaleTimeString()}</span>
          </div>
        ) : null}
      </section>

      <DeploymentLogsDialog
        open={isLogsOpen}
        onOpenChange={(open) => {
          if (!open) closeLogsWindow();
        }}
        data={logsData}
        isLoading={isLogsLoading}
        isFetching={isLogsFetching}
        isReloading={isReloadingApp}
        error={logsError}
        onRefresh={() => {
          void refetchLogs();
        }}
        onSelectDeployment={selectDeployment}
      />
    </>
  );
}
