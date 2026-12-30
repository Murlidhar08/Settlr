"use client";

import { Button } from "@/components/ui/button";
import { useAdminDashboardState } from "@/hooks/use-admin-dashboard";
import { useSession } from "@/lib/auth/auth-client";
import { AlertCircle, RefreshCw } from "lucide-react";
import { ActiveSessionsCard } from "./active-sessions-card";
import { AdminDashboardSkeleton } from "./admin-dashboard-skeleton";
import { GrowthChart } from "./growth-chart";
import { KpiCards } from "./kpi-cards";
import { PendingApprovalsAlert } from "./pending-approvals-alert";
import { QuickNavigationGrid } from "./quick-navigation-grid";
import { RecentSignupsCard } from "./recent-signups-card";
import { SystemHealthCard } from "./system-health-card";
import { SystemUpdateCard } from "./system-update-card";

export function AdminDashboardContent() {
  const {
    data,
    isLoading,
    isError,
    error,
    isFetching,
    timeframe,
    setTimeframe,
    searchQuery,
    setSearchQuery,
    filteredUsers,
    filteredSessions,
    activeGrowthTrend,
    handleRefresh,
    handleRevokeSession,
    handleApproveUser,
    isRevokingSession,
    isUpdatingStatus,
  } = useAdminDashboardState();
  const { data: sessionData } = useSession();

  if (isLoading || (!data && isFetching)) {
    return <AdminDashboardSkeleton />;
  }

  if (isError || !data) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 max-w-md mx-auto py-16">
        <div className="flex size-11 items-center justify-center rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400">
          <AlertCircle className="size-5" strokeWidth={1.5} aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-medium text-foreground">
            Failed to load dashboard
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {error instanceof Error
              ? error.message
              : "Unexpected error while fetching admin metrics"}
          </p>
        </div>
        <Button
          onClick={handleRefresh}
          className="h-9 rounded-lg px-4 text-sm font-medium gap-2 cursor-pointer"
        >
          <RefreshCw className="size-4" strokeWidth={1.5} />
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 pb-8 animate-in fade-in duration-300">
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-border/70 pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-[1.75rem] leading-[1.15] tracking-[-0.02em] font-semibold text-foreground">
            Admin overview
          </h1>
          <p className="text-sm text-muted-foreground">
            Users, sessions, system health, and updates
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={isFetching}
          className="h-9 rounded-lg px-3 text-sm font-medium gap-2 self-start sm:self-auto cursor-pointer transition-colors duration-150"
        >
          <RefreshCw
            className={isFetching ? "size-4 animate-spin text-primary" : "size-4"}
            strokeWidth={1.5}
          />
          Refresh
        </Button>
      </header>

      <PendingApprovalsAlert pendingCount={data.userMetrics.pendingApproval} />

      <KpiCards
        userMetrics={data.userMetrics}
        securityMetrics={data.securityMetrics}
        storageMetrics={data.storageMetrics}
      />

      <GrowthChart
        data={activeGrowthTrend}
        timeframe={timeframe}
        onTimeframeChange={setTimeframe}
      />

      <QuickNavigationGrid />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <RecentSignupsCard
          users={filteredUsers}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onApproveUser={handleApproveUser}
          isUpdatingStatus={isUpdatingStatus}
        />

        <ActiveSessionsCard
          sessions={filteredSessions}
          currentSessionId={sessionData?.session?.id}
          onRevokeSession={handleRevokeSession}
          isRevokingSession={isRevokingSession}
        />
      </div>

      <SystemHealthCard health={data.systemHealth} />

      <SystemUpdateCard />
    </div>
  );
}
