"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WinkfoldAvatar } from "@/components/user/winkfold-avatar";
import { ROLES } from "@/lib/utils";
import {
  formatCompactTimeAgo,
  formatDateDifferenceToNow,
} from "@/lib/utils/formatters";
import type { RecentUser } from "@/types/admin-dashboard";
import { KeyRound, Search, UserCheck } from "lucide-react";
import { useRouter } from "next/navigation";

interface RecentSignupsCardProps {
  users: RecentUser[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onApproveUser: (userId: string, userName: string) => void;
  isUpdatingStatus: boolean;
}

export function RecentSignupsCard({
  users,
  searchQuery,
  onSearchChange,
  onApproveUser,
  isUpdatingStatus,
}: RecentSignupsCardProps) {
  const router = useRouter();

  return (
    <section
      aria-labelledby="recent-users-heading"
      className="rounded-xl border border-border/70 bg-card shadow-xs overflow-hidden flex flex-col"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/70 px-5 py-4">
        <div className="flex items-center gap-2">
          <h2
            id="recent-users-heading"
            className="text-base font-medium text-foreground"
          >
            Recent users
          </h2>
          <span className="font-mono text-xs tabular-nums text-muted-foreground">
            {users.length}
          </span>
        </div>

        <div className="relative w-full sm:w-52">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground"
            strokeWidth={1.5}
          />
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search"
            className="h-9 pl-9 text-sm rounded-lg border-border/70 bg-background"
          />
        </div>
      </div>

      {users.length === 0 ? (
        <div className="p-8 text-center text-sm text-muted-foreground">
          No matching users
        </div>
      ) : (
        <div className="divide-y divide-border/70">
          {users.map((user) => {
            const isPending = user.status === "pendingapproval";
            const isSuspended = user.status === "suspended";
            const isBanned = user.banned;

            const statusDot = isBanned
              ? "bg-rose-600 dark:bg-rose-400"
              : isPending
                ? "bg-amber-600 dark:bg-amber-400"
                : isSuspended
                  ? "bg-rose-600 dark:bg-rose-400"
                  : "bg-emerald-600 dark:bg-emerald-400";
            const statusText = isBanned
              ? "text-rose-700 dark:text-rose-400"
              : isPending
                ? "text-amber-700 dark:text-amber-400"
                : isSuspended
                  ? "text-rose-700 dark:text-rose-400"
                  : "text-emerald-700 dark:text-emerald-400";
            const statusLabel = isBanned
              ? "Banned"
              : isPending
                ? "Pending"
                : isSuspended
                  ? "Suspended"
                  : "Active";

            return (
              <div
                key={user.id}
                role="button"
                tabIndex={0}
                onClick={() => router.push(`/admin/user/${user.id}`)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    router.push(`/admin/user/${user.id}`);
                  }
                }}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 hover:bg-muted/30 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar className="size-9 rounded-full border border-border/70 shrink-0">
                    {user.image && (
                      <AvatarImage
                        src={user.image}
                        alt={user.name}
                        className="object-cover aspect-square rounded-full"
                      />
                    )}
                    <AvatarFallback className="p-0 overflow-hidden bg-transparent rounded-full">
                      <WinkfoldAvatar name={user.name || user.email || user.id} />
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground truncate">
                        {user.name}
                      </span>
                      {user.twoFactorEnabled && (
                        <KeyRound
                          className="size-3.5 text-primary shrink-0"
                          strokeWidth={1.5}
                          aria-label="2FA enabled"
                        />
                      )}
                      {user.role !== ROLES.USER && (
                        <span className="font-mono text-xs text-primary shrink-0">
                          {user.role}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {user.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${statusText}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`size-1.5 rounded-full ${statusDot}`}
                    />
                    {statusLabel}
                  </span>

                  <span
                    title={`Registered ${formatDateDifferenceToNow(user.createdAt)}`}
                    className="font-mono text-xs tabular-nums text-muted-foreground"
                  >
                    {formatCompactTimeAgo(user.createdAt)}
                  </span>

                  {isPending && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        onApproveUser(user.id, user.name);
                      }}
                      disabled={isUpdatingStatus}
                      className="h-8 px-2.5 text-xs font-medium border-emerald-600/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10 rounded-lg gap-1.5 cursor-pointer"
                    >
                      <UserCheck className="size-3.5" strokeWidth={1.5} />
                      Approve
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
