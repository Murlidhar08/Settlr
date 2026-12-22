"use client";

import { useUpsertAppConfigEntry } from "@/hooks/queries/admin";
import {
  useSystemUpdateStatus,
  useTriggerSystemUpdate,
} from "@/hooks/queries/admin-dashboard";
import { UpdateSource } from "@/lib/generated/prisma/enums";
import { toast } from "@/lib/utils/toast";
import { APP_CONFIG_KEYS, UPDATE_SOURCE_OPTIONS } from "@/types";

export function useSystemUpdate() {
  const {
    data: status,
    isLoading,
    isFetching: isChecking,
    refetch,
  } = useSystemUpdateStatus();

  const {
    mutateAsync: triggerUpdateMutation,
    isPending: isUpdating,
  } = useTriggerSystemUpdate();

  const {
    mutateAsync: upsertConfigEntry,
    isPending: isUpdatingSource,
  } = useUpsertAppConfigEntry();

  const updateFrom = status?.updateFrom ?? UpdateSource.DOCKER_HUB;

  /**
   * Triggers an on-demand check for updates.
   */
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
        toast.success(
          `Application is up to date! (v${data.currentVersion})`,
          { id: "check-update" }
        );
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to check for updates",
        { id: "check-update" }
      );
    }
  };

  /**
   * Persists the selected update source (`update_from`) in DB and refreshes update status.
   */
  const handleChangeUpdateSource = async (nextSource: UpdateSource) => {
    if (!nextSource || nextSource === updateFrom) return;

    const label =
      UPDATE_SOURCE_OPTIONS.find((opt) => opt.value === nextSource)?.label ??
      nextSource;

    try {
      toast.loading(`Switching update source to ${label}...`, {
        id: "update-source",
      });

      await upsertConfigEntry({
        id: APP_CONFIG_KEYS.UPDATE_FROM,
        value: nextSource,
      });

      const res = await refetch();
      const data = res.data;

      if (data?.error) {
        toast.warning(`Source set to ${label}, check error: ${data.error}`, {
          id: "update-source",
        });
      } else if (data?.hasUpdate) {
        toast.info(
          `Source set to ${label}. New version available: v${data.latestVersion}`,
          { id: "update-source" }
        );
      } else {
        toast.success(`Update source set to ${label}`, { id: "update-source" });
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update source setting",
        { id: "update-source" }
      );
    }
  };

  /**
   * Triggers application update by calling the update webhook URL.
   */
  const handleApplyUpdate = async () => {
    try {
      toast.loading("Triggering application update webhook...", {
        id: "trigger-update",
      });
      const res = await triggerUpdateMutation();
      toast.success(res.message || "Application update triggered successfully!", {
        id: "trigger-update",
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to trigger application update",
        { id: "trigger-update" }
      );
    }
  };

  const hasError = Boolean(status?.error);
  const hasUpdate = Boolean(status?.hasUpdate && !status?.error);
  const isUpToDate = Boolean(
    status && !status.hasUpdate && !status.error && status.latestVersion
  );
  const hasWebhook = Boolean(status?.hasWebhook);

  return {
    status,
    updateFrom,
    isLoading,
    isChecking,
    isUpdating,
    isUpdatingSource,
    isUpToDate,
    hasUpdate,
    hasError,
    hasWebhook,
    handleCheckUpdates,
    handleChangeUpdateSource,
    handleApplyUpdate,
  };
}
