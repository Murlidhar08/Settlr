/**
 * Centralized TanStack Query Keys Factory
 * Prevents key collisions and provides type-safe query key management.
 */

export const QUERY_KEYS = {
  user: {
    all: ["users"] as const,
    current: ["current-user"] as const,
    detail: (id: string) => ["user", id] as const,
    deviceSessions: ["device-sessions"] as const,
    deviceAccounts: ["device-accounts"] as const,
    documents: (userId: string) => ["user-documents", userId] as const,
  },
  admin: {
    dashboard: ["admin-dashboard"] as const,
    users: ["admin-users"] as const,
    sessions: ["admin-sessions"] as const,
    appConfig: ["admin-app-config"] as const,
    systemUpdate: ["admin-system-update"] as const,
    deploymentLogs: (
      deploymentId?: string,
      previousDeploymentId?: string | null
    ) =>
      [
        "admin-deployment-logs",
        deploymentId ?? "latest",
        previousDeploymentId ?? "none",
      ] as const,
    storage: {
      all: ["storage"] as const,
      byPath: (path: string) => ["storage", path] as const,
    },
  },
  settings: {
    userSettings: ["user-settings"] as const,
    appVersion: ["app-version"] as const,
    userAccounts: ["user-accounts"] as const,
    userSessions: ["user-sessions"] as const,
    oauthProviders: ["oauth-providers"] as const,
  },
} as const;

export type QueryKeys = typeof QUERY_KEYS;
