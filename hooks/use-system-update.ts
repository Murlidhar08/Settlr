"use client";

import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useDeploymentLogs,
  useSystemUpdateStatus,
  useTriggerSystemUpdate,
} from "@/hooks/queries/admin-dashboard";
import { QUERY_KEYS } from "@/hooks/queries/keys";
import { toast } from "@/lib/utils/toast";

export function useSystemUpdate() {
  const queryClient = useQueryClient();
  const [isLogsOpen, setIsLogsOpen] = useState(false);
  const [selectedDeploymentId, setSelectedDeploymentId] = useState<
    string | undefined
  >(undefined);
  const [previousDeploymentId, setPreviousDeploymentId] = useState<
    string | null
  >(null);
  const [hasTriggeredThisSession, setHasTriggeredThisSession] = useState(false);
  const [isReloadingApp, setIsReloadingApp] = useState(false);
  const lastStatusRef = useRef<string | undefined>(undefined);
  const hasReloadedRef = useRef(false);
  const awaitingTriggeredReloadRef = useRef(false);
  const reloadCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      reloadCleanupRef.current?.();
    };
  }, []);

  const {
    data: status,
    isLoading,
    isFetching: isChecking,
    refetch,
  } = useSystemUpdateStatus();

  const { mutateAsync: triggerUpdateMutation, isPending: isUpdating } =
    useTriggerSystemUpdate();

  const logsQuery = useDeploymentLogs({
    enabled: isLogsOpen,
    deploymentId: selectedDeploymentId,
    previousDeploymentId: selectedDeploymentId ? null : previousDeploymentId,
  });

  // Refresh dashboard/update status and reload the app once a triggered deployment succeeds
  useEffect(() => {
    const deployment = logsQuery.data?.deployment;
    const currentStatus = deployment?.status?.toLowerCase();
    const prevStatus = lastStatusRef.current;

    const transitionedFromActive =
      (prevStatus === "running" || prevStatus === "queued" || prevStatus === "idle") &&
      (currentStatus === "done" || currentStatus === "success" || currentStatus === "error" || currentStatus === "failed");

    if (transitionedFromActive) {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admin.systemUpdate });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admin.dashboard });
    }

    const isSucceeded = currentStatus === "done" || currentStatus === "success";
    const isNewTriggeredDeployment =
      awaitingTriggeredReloadRef.current &&
      !selectedDeploymentId &&
      Boolean(deployment) &&
      (previousDeploymentId
        ? deployment?.deploymentId !== previousDeploymentId
        : transitionedFromActive);

    if (isSucceeded && isNewTriggeredDeployment && !hasReloadedRef.current) {
      hasReloadedRef.current = true;
      awaitingTriggeredReloadRef.current = false;
      setIsReloadingApp(true);
      toast.success("Deployment succeeded. Refreshing application...", {
        id: "deploy-reload",
      });

      let cancelled = false;
      let timerId: number | undefined;
      reloadCleanupRef.current = () => {
        cancelled = true;
        if (timerId !== undefined) window.clearTimeout(timerId);
      };

      const waitAndReload = async (attempt = 0) => {
        if (cancelled) return;
        const maxAttempts = 12;

        try {
          const response = await fetch("/api/health", { cache: "no-store" });
          if (cancelled) return;
          if (response.ok) {
            window.location.reload();
            return;
          }
        } catch {
          // Container may still be swapping over
        }

        if (attempt + 1 < maxAttempts) {
          timerId = window.setTimeout(() => {
            void waitAndReload(attempt + 1);
          }, 1500);
        } else {
          setIsReloadingApp(false);
          toast.info("Server is still restarting. Refresh the page shortly.", {
            id: "deploy-reload",
          });
        }
      };

      timerId = window.setTimeout(() => {
        void waitAndReload(0);
      }, 2000);
    }

    lastStatusRef.current = currentStatus;
  }, [
    logsQuery.data?.deployment,
    hasTriggeredThisSession,
    selectedDeploymentId,
    previousDeploymentId,
    queryClient,
  ]);

  const handleCheckUpdates = async () => {
    try {
      toast.loading("Checking for updates...", { id: "check-update" });
      const res = await refetch();
      const data = res.data;

      if (!data) {
        toast.error("Failed to retrieve update status", { id: "check-update" });
        return;
      }

      if (data.error) {
        toast.error(`Check failed: ${data.error}`, { id: "check-update" });
        return;
      }

      if (data.hasUpdate) {
        toast.info(
          `New version available: v${data.latestVersion} (Current: v${data.currentVersion})`,
          { id: "check-update" }
        );
      } else {
        toast.success(`Application is up to date (v${data.currentVersion})`, {
          id: "check-update",
        });
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to check for updates",
        { id: "check-update" }
      );
    }
  };

  const handleApplyUpdate = async () => {
    try {
      toast.loading("Triggering application update webhook...", {
        id: "trigger-update",
      });
      const res = await triggerUpdateMutation();
      toast.success(res.message || "Application update triggered", {
        id: "trigger-update",
      });

      // Snapshot the pre-trigger deployment and open the terminal logs dialog
      setPreviousDeploymentId(res.previousDeploymentId ?? null);
      setSelectedDeploymentId(undefined);
      setHasTriggeredThisSession(true);
      awaitingTriggeredReloadRef.current = true;
      hasReloadedRef.current = false;
      setIsReloadingApp(false);
      lastStatusRef.current = undefined;
      setIsLogsOpen(true);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to trigger application update",
        { id: "trigger-update" }
      );
    }
  };

  const openLogsWindow = () => {
    awaitingTriggeredReloadRef.current = false;
    setSelectedDeploymentId(undefined);
    setPreviousDeploymentId(null);
    setIsLogsOpen(true);
  };

  const closeLogsWindow = () => {
    setIsLogsOpen(false);
  };

  const selectDeployment = (deploymentId: string) => {
    awaitingTriggeredReloadRef.current = false;
    setSelectedDeploymentId(deploymentId);
    setPreviousDeploymentId(null);
  };

  const hasError = Boolean(status?.error);
  const hasUpdate = Boolean(status?.hasUpdate && !status?.error);
  const isUpToDate = Boolean(
    status && !status.hasUpdate && !status.error && status.latestVersion
  );
  const hasWebhook = Boolean(status?.hasWebhook);
  const hasDokployLogs = Boolean(status?.hasDokployLogs);

  return {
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
    logsData: logsQuery.data,
    isLogsLoading: logsQuery.isLoading,
    isLogsFetching: logsQuery.isFetching,
    logsError:
      logsQuery.error instanceof Error ? logsQuery.error.message : undefined,
    refetchLogs: logsQuery.refetch,
    openLogsWindow,
    closeLogsWindow,
    selectDeployment,
    handleCheckUpdates,
    handleApplyUpdate,
  };
}
