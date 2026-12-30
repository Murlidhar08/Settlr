"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useUserManagement } from "@/hooks/use-user-management";
import { getLabelFromValue, userStatusList } from "@/lib/constants/common";
import { UserStatus } from "@/lib/generated/prisma/enums";
import { tran } from "@/lib/languages/i18n";
import { cn } from "@/lib/utils";
import { getRoleLabel, USER_ROLE_OPTIONS } from "@/utility/users-fn";
import { Check, Filter, RotateCcw, Search, Shield, UserX } from "lucide-react";
import { UserCard } from "./user-card";

const getStatusDotColor = (statusValue: string) => {
  switch (statusValue) {
    case UserStatus.approved:
      return "bg-emerald-600 dark:bg-emerald-400";
    case UserStatus.pendingapproval:
      return "bg-amber-600 dark:bg-amber-400";
    case UserStatus.suspended:
      return "bg-rose-600 dark:bg-rose-400";
    case UserStatus.banned:
      return "bg-rose-600 dark:bg-rose-400";
    default:
      return "bg-muted-foreground";
  }
};

export function UserList() {
  const {
    filteredUsers,
    search,
    setSearch,
    filterRole,
    setFilterRole,
    filterStatus,
    setFilterStatus,
    filterVerified,
    setFilterVerified,
    isFilterApplied,
    resetFilters: handleResetFilters,
    refetch,
  } = useUserManagement();

  return (
    <div className="space-y-4">
      {/* Search & filters */}
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1 min-w-0">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground"
            strokeWidth={1.5}
          />
          <Input
            placeholder="Search by name or email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 rounded-lg border-border/80 bg-background text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 rounded-lg gap-2 px-3 text-xs font-medium cursor-pointer"
                >
                  <Shield className="size-4 text-muted-foreground" strokeWidth={1.5} />
                  <span>
                    {filterRole === "all"
                      ? tran("admin.user_mng.all_roles")
                      : getRoleLabel(filterRole)}
                  </span>
                </Button>
              }
            />
            <DropdownMenuContent className="rounded-xl w-44 p-1 border border-border/80 shadow-md">
              <DropdownMenuItem
                onClick={() => setFilterRole("all")}
                className="rounded-lg cursor-pointer flex items-center justify-between"
              >
                <span>{tran("admin.user_mng.all_roles")}</span>
                {filterRole === "all" && <Check className="size-4 text-primary" strokeWidth={1.5} />}
              </DropdownMenuItem>
              {USER_ROLE_OPTIONS.map((role) => (
                <DropdownMenuItem
                  key={role.id}
                  onClick={() => setFilterRole(role.id as string)}
                  className="rounded-lg cursor-pointer flex items-center justify-between"
                >
                  <span>{role.label}</span>
                  {filterRole === role.id && (
                    <Check className="size-4 text-primary" strokeWidth={1.5} />
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 rounded-lg gap-2 px-3 text-xs font-medium cursor-pointer"
                >
                  <Filter className="size-4 text-muted-foreground" strokeWidth={1.5} />
                  <span>
                    {filterStatus === "all"
                      ? tran("admin.user_mng.all_status")
                      : getLabelFromValue(filterStatus, userStatusList)}
                  </span>
                </Button>
              }
            />
            <DropdownMenuContent className="rounded-xl w-48 p-1 border border-border/80 shadow-md">
              <DropdownMenuItem
                onClick={() => setFilterStatus("all")}
                className="rounded-lg flex items-center justify-between cursor-pointer"
              >
                <span>{tran("admin.user_mng.all_status")}</span>
                {filterStatus === "all" && (
                  <Check className="size-4 text-primary" strokeWidth={1.5} />
                )}
              </DropdownMenuItem>
              {userStatusList.map((status) => (
                <DropdownMenuItem
                  key={status.value}
                  onClick={() => setFilterStatus(status.value as string)}
                  className="rounded-lg flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={cn(
                        "size-1.5 rounded-full shrink-0",
                        getStatusDotColor(status.value)
                      )}
                    />
                    <span>{status.label}</span>
                  </span>
                  {filterStatus === status.value && (
                    <Check className="size-4 text-primary" strokeWidth={1.5} />
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 rounded-lg gap-2 px-3 text-xs font-medium cursor-pointer"
                >
                  <Check className="size-4 text-muted-foreground" strokeWidth={1.5} />
                  <span>
                    {filterVerified === "all"
                      ? tran("admin.user_mng.all_users")
                      : filterVerified === "verified"
                        ? tran("admin.user_mng.verified")
                        : tran("admin.user_mng.unverified")}
                  </span>
                </Button>
              }
            />
            <DropdownMenuContent className="rounded-xl w-44 p-1 border border-border/80 shadow-md">
              <DropdownMenuItem
                onClick={() => setFilterVerified("all")}
                className="rounded-lg cursor-pointer flex items-center justify-between"
              >
                <span>{tran("admin.user_mng.all_users")}</span>
                {filterVerified === "all" && (
                  <Check className="size-4 text-primary" strokeWidth={1.5} />
                )}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setFilterVerified("verified")}
                className="rounded-lg cursor-pointer flex items-center justify-between"
              >
                <span>{tran("admin.user_mng.verified")}</span>
                {filterVerified === "verified" && (
                  <Check className="size-4 text-primary" strokeWidth={1.5} />
                )}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setFilterVerified("unverified")}
                className="rounded-lg cursor-pointer flex items-center justify-between"
              >
                <span>{tran("admin.user_mng.unverified")}</span>
                {filterVerified === "unverified" && (
                  <Check className="size-4 text-primary" strokeWidth={1.5} />
                )}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {isFilterApplied && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleResetFilters}
              className="h-9 rounded-lg gap-1.5 px-3 text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <RotateCcw className="size-4" strokeWidth={1.5} />
              <span>{tran("admin.user_mng.reset_filters")}</span>
            </Button>
          )}
        </div>
      </div>

      {/* Results list */}
      <section className="rounded-xl border border-border/70 bg-card shadow-xs overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 bg-muted/30 border-b border-border/70">
          <h2 className="text-xs font-medium text-muted-foreground">
            Directory
          </h2>
          <span className="font-mono text-xs tabular-nums text-muted-foreground">
            {filteredUsers.length} {tran("admin.user_mng.total_suffix")}
          </span>
        </div>

        {filteredUsers?.length === 0 ? (
          <div className="text-center py-16 px-6 space-y-3">
            <UserX
              className="mx-auto size-6 text-muted-foreground/60"
              strokeWidth={1.5}
            />
            <p className="text-sm text-muted-foreground">
              {tran("admin.user_mng.no_matches")}
            </p>
            {isFilterApplied && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetFilters}
                className="h-9 rounded-lg gap-2 px-4 text-xs font-medium cursor-pointer"
              >
                <RotateCcw className="size-4" strokeWidth={1.5} />
                {tran("admin.user_mng.reset_filters")}
              </Button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-border/70">
            {filteredUsers?.map((user) => (
              <UserCard user={user} key={user.id} refetch={refetch} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
