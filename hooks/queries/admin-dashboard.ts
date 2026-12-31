import {
  adminRevokeSession,
  checkSystemUpdateAction,
  getAdminDashboardSummary,
  getDeploymentLogsAction,
  triggerSystemUpdateAction,
} from "@/actions/admin-dashboard.actions";
import { updateUserStatus } from "@/actions/admin.actions";
import { UserStatus } from "@/lib/generated/prisma/enums";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "./keys";

// --- QUERIES ---

export const useAdminDashboard = () => {
  return useQuery({
    queryKey: QUERY_KEYS.admin.dashboard,
    queryFn: async () => {
      const result = await getAdminDashboardSummary();
      if (!result.success) {
        throw new Error(result.error || "Failed to load admin dashboard");
      }
      return result.data;
    },
    staleTime: 30 * 1000, // 30 seconds fresh
    refetchInterval: 60 * 1000, // Background auto-poll every minute
  });
};

// --- MUTATIONS ---

export const useAdminRevokeSession = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (sessionId: string) => {
      const result = await adminRevokeSession(sessionId);
      if (!result.success) {
        throw new Error(result.error || "Failed to revoke session");
      }
      return result.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admin.dashboard });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admin.sessions });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.settings.userSessions });
    },
  });
};

export const useAdminDashboardUpdateStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, status }: { userId: string; status: UserStatus }) =>
      updateUserStatus(userId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admin.dashboard });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admin.users });
    },
  });
};

export const useSystemUpdateStatus = () => {
  return useQuery({
    queryKey: QUERY_KEYS.admin.systemUpdate,
    queryFn: async () => {
      const result = await checkSystemUpdateAction();
      if (!result.success || !result.data) {
        throw new Error(result.error || "Failed to check for system updates");
      }
      return result.data;
    },
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
};

export const useTriggerSystemUpdate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const result = await triggerSystemUpdateAction();
      if (!result.success || !result.data) {
        throw new Error(result.error || "Failed to trigger system update");
      }
      return result.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admin.systemUpdate });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admin.dashboard });
    },
  });
};

export const useDeploymentLogs = ({
  enabled,
  deploymentId,
  previousDeploymentId,
}: {
  enabled: boolean;
  deploymentId?: string;
  previousDeploymentId?: string | null;
}) => {
  return useQuery({
    queryKey: QUERY_KEYS.admin.deploymentLogs(deploymentId, previousDeploymentId),
    queryFn: async () => {
      const result = await getDeploymentLogsAction({
        deploymentId,
        previousDeploymentId,
      });
      if (!result.success || !result.data) {
        throw new Error(result.error || "Failed to load deployment logs");
      }
      return result.data;
    },
    enabled,
    staleTime: 0,
    refetchOnWindowFocus: false,
    refetchInterval: (query) => {
      const data = query.state.data;
      if (!data || !data.configured || data.error) return false;
      if (data.waitingForNewDeployment) return 2500;
      const status = data.deployment?.status?.toLowerCase();
      if (status === "running" || status === "queued" || status === "idle") {
        return 2500;
      }
      return false;
    },
  });
};