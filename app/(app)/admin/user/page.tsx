"use client";

import { Button } from "@/components/ui/button";
import { useUserManagement } from "@/hooks/use-user-management";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { AdminSkeleton } from "../components/admin-skeleton";
import { AdminStats } from "./components/admin-stats";
import { UserList } from "./components/user-list";

interface UserTabProps {
  totalUsers?: number;
  activeUsers?: number;
  bannedUsers?: number;
  adminUsers?: number;
}

function UserTab({
  totalUsers: propTotal,
  activeUsers: propActive,
  bannedUsers: propBanned,
  adminUsers: propAdmin,
}: UserTabProps = {}) {
  const router = useRouter();
  const { stats, isLoading } = useUserManagement();

  if (isLoading && propTotal === undefined) {
    return <AdminSkeleton />;
  }

  const totalUsers = propTotal ?? stats.totalUsers;
  const adminUsers = propAdmin ?? stats.adminUsers;
  const bannedUsers = propBanned ?? stats.bannedUsers;
  const activeUsers = propActive ?? stats.activeUsers;

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 pb-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-border/70">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-[1.75rem] leading-[1.15] tracking-[-0.02em] font-semibold text-foreground">
            Users
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage accounts, roles, and access
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          onClick={() => router.push("/admin/user/add" as any)}
          className="h-9 rounded-lg px-4 text-sm font-medium gap-2 self-start sm:self-auto cursor-pointer transition-colors duration-150"
        >
          <Plus className="size-4" strokeWidth={1.5} />
          <span>Add user</span>
        </Button>
      </header>

      <AdminStats
        totalUsers={totalUsers}
        activeUsers={activeUsers}
        bannedUsers={bannedUsers}
        adminUsers={adminUsers}
      />

      <UserList />
    </div>
  );
}

export default function UserManagementPage() {
  return <UserTab />;
}
