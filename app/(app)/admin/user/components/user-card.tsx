"use client";

import { useConfirm } from "@/components/providers/confirm-provider";
import { usePrompt } from "@/components/providers/prompt-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { WinkfoldAvatar } from "@/components/user/winkfold-avatar";
import { authClient } from "@/lib/auth/auth-client";
import { UserStatus } from "@/lib/generated/prisma/enums";
import { tran } from "@/lib/languages/i18n";
import { cn, getFileUrl } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import { useComprehensiveDeleteUser } from "@/tanstacks/admin";
import { getRoleConfig, parseRoles } from "@/utility/users-fn";
import {
  Activity,
  Ban,
  CheckCircle2,
  MoreHorizontal,
  Pencil,
  Phone,
  RefreshCw,
  Shield,
  ShieldCheck,
  UserCircle,
  UserPlus,
  UserX,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState } from "react";

const UserRoleModal = dynamic(
  () => import("./user-role-modal").then((m) => m.UserRoleModal),
  { ssr: false }
);

const UserStatusModal = dynamic(
  () => import("./user-status-modal").then((m) => m.UserStatusModal),
  { ssr: false }
);

interface User {
  id: string;
  email: string;
  name: string;
  role?: string | null;
  roles: string[];
  status?: UserStatus | null;
  banned?: boolean | null;
  image?: string | null;
  createdAt: Date;
  contactNo?: string | null;
  businessCount?: number;
  transactionCount?: number;
  emailVerified?: boolean;
}

export function UserCard({ user, refetch }: { user: User; refetch: () => void }) {
  const confirm = useConfirm();
  const prompt = usePrompt();
  const router = useRouter();
  const deleteUserMutation = useComprehensiveDeleteUser();

  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [selectedUserForStatus, setSelectedUserForStatus] = useState<User | null>(null);
  const [selectedUserForRole, setSelectedUserForRole] = useState<User | null>(null);

  const handleAction = async (
    userId: string,
    action: () => Promise<any>,
    successMsg: string
  ) => {
    setActionLoading(userId);
    try {
      const res = await action();
      if (res?.error) {
        toast.error(res.error);
      } else {
        toast.success(successMsg);
        refetch();
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to perform action");
    } finally {
      setActionLoading(null);
    }
  };

  const banUser = async (userId: string) => {
    const banReason = await prompt({
      title: tran("admin.user_mng.ban_user"),
      description: tran("admin.user_mng.ban_reason_desc"),
      placeholder: tran("admin.user_mng.ban_reason_placeholder"),
      confirmText: tran("admin.user_mng.ban_user"),
      destructive: true,
    });
    if (!banReason) return;

    await handleAction(
      userId,
      () => authClient.admin.banUser({ userId, banReason }),
      tran("admin.user_mng.msg.success_user_banned")
    );
  };

  const impersonateUser = async (userId: string) => {
    await handleAction(
      userId,
      () => authClient.admin.impersonateUser({ userId }),
      tran("admin.user_mng.msg.success_impersonating")
    );
    window.location.replace("/dashboard");
  };

  const revokeSessions = async (userId: string) => {
    await handleAction(
      userId,
      () => authClient.admin.revokeUserSessions({ userId }),
      tran("admin.user_mng.msg.success_sessions_revoked")
    );
  };

  const deleteUser = async (userId: string) => {
    const isConfirmed = await confirm({
      title: tran("admin.user_mng.delete_user_confirm_title"),
      description: tran("admin.user_mng.delete_user_confirm_desc"),
      confirmText: tran("admin.user_mng.delete_user"),
      destructive: true,
    });
    if (!isConfirmed) return;

    await handleAction(
      userId,
      () => deleteUserMutation.mutateAsync(userId),
      tran("admin.user_mng.msg.success_user_deleted")
    );
  };

  const unbanUser = async (userId: string) => {
    await handleAction(
      userId,
      () => authClient.admin.unbanUser({ userId }),
      tran("admin.user_mng.msg.success_user_unbanned")
    );
  };

  const userRoles = parseRoles(user.role);
  const isAdminUser = userRoles.includes("admin");

  const statusMeta = user.banned
    ? {
        label: "Banned",
        dot: "bg-rose-600 dark:bg-rose-400",
        text: "text-rose-700 dark:text-rose-400",
      }
    : user.status === UserStatus.pendingapproval
      ? {
          label: "Pending",
          dot: "bg-amber-600 dark:bg-amber-400",
          text: "text-amber-700 dark:text-amber-400",
        }
      : user.status === UserStatus.suspended
        ? {
            label: "Suspended",
            dot: "bg-rose-600 dark:bg-rose-400",
            text: "text-rose-700 dark:text-rose-400",
          }
        : {
            label: "Active",
            dot: "bg-emerald-600 dark:bg-emerald-400",
            text: "text-emerald-700 dark:text-emerald-400",
          };

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={() => router.push(`/admin/user/${user.id}`)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            router.push(`/admin/user/${user.id}`);
          }
        }}
        className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-muted/30 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative shrink-0">
            <Avatar
              className={cn(
                "size-10 rounded-full",
                isAdminUser
                  ? "ring-2 ring-primary/60 ring-offset-1 ring-offset-card"
                  : "border border-border/70"
              )}
            >
              <AvatarImage
                src={getFileUrl(user.image)}
                alt={user.name}
                className="object-cover aspect-square rounded-full"
              />
              <AvatarFallback className="p-0 overflow-hidden bg-transparent rounded-full">
                <WinkfoldAvatar name={user.name || user.email || user.id} />
              </AvatarFallback>
            </Avatar>

            {isAdminUser && (
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-card"
              >
                <ShieldCheck className="size-2.5" strokeWidth={2} />
              </span>
            )}
          </div>

          <div className="flex flex-col min-w-0 gap-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-foreground truncate">
                {user.name}
              </span>
              {user.emailVerified && (
                <CheckCircle2
                  className="size-3.5 text-emerald-600 dark:text-emerald-400 shrink-0"
                  strokeWidth={1.75}
                  aria-label="Email verified"
                />
              )}
              {userRoles.map((r) => {
                if (r === "user" && userRoles.length === 1) return null;
                const config = getRoleConfig(r);
                return (
                  <span
                    key={r}
                    className={cn(
                      "rounded-md border px-1.5 py-0.5 font-mono text-xs leading-none",
                      r === "admin"
                        ? "bg-primary/10 text-primary border-primary/20"
                        : "bg-muted/60 text-muted-foreground border-border/70"
                    )}
                  >
                    {config.label}
                  </span>
                );
              })}
            </div>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="truncate">{user.email}</span>
              {user.contactNo && (
                <span className="hidden md:inline-flex items-center gap-1 font-mono tabular-nums shrink-0">
                  <Phone className="size-3" strokeWidth={1.5} />
                  {user.contactNo}
                </span>
              )}
            </div>
          </div>
        </div>

        <div
          className="flex items-center gap-3 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <span
            className={cn(
              "hidden sm:inline-flex items-center gap-1.5 text-xs font-medium",
              statusMeta.text
            )}
          >
            <span
              aria-hidden="true"
              className={cn("size-1.5 rounded-full", statusMeta.dot)}
            />
            {statusMeta.label}
          </span>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Actions for ${user.name}`}
                  className="size-9 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                  disabled={actionLoading === user.id}
                >
                  <MoreHorizontal className="size-4" strokeWidth={1.5} />
                </Button>
              }
            />
            <DropdownMenuContent
              align="end"
              className="w-56 rounded-xl p-1 border border-border/80 shadow-md bg-popover text-popover-foreground"
            >
              <DropdownMenuGroup>
                <DropdownMenuItem
                  onClick={() => router.push(`/admin/user/${user.id}/edit`)}
                  className="rounded-lg gap-2.5 px-3 py-2 cursor-pointer"
                >
                  <Pencil className="size-4 text-muted-foreground" strokeWidth={1.5} />
                  <span>{tran("admin.user_mng.edit_user")}</span>
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => setSelectedUserForStatus(user)}
                  className="rounded-lg gap-2.5 px-3 py-2 cursor-pointer"
                >
                  <Activity className="size-4 text-muted-foreground" strokeWidth={1.5} />
                  <span>Update status</span>
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => setSelectedUserForRole(user)}
                  className="rounded-lg gap-2.5 px-3 py-2 cursor-pointer"
                >
                  <Shield className="size-4 text-muted-foreground" strokeWidth={1.5} />
                  <span>Manage roles</span>
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => impersonateUser(user.id)}
                  className="rounded-lg gap-2.5 px-3 py-2 cursor-pointer"
                >
                  <UserCircle className="size-4 text-muted-foreground" strokeWidth={1.5} />
                  <span>{tran("admin.user_mng.impersonate")}</span>
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => revokeSessions(user.id)}
                  className="rounded-lg gap-2.5 px-3 py-2 cursor-pointer"
                >
                  <RefreshCw className="size-4 text-muted-foreground" strokeWidth={1.5} />
                  <span>{tran("admin.user_mng.revoke_sessions")}</span>
                </DropdownMenuItem>

                <DropdownMenuSeparator className="my-1" />

                <DropdownMenuItem
                  variant={user.banned ? "default" : "destructive"}
                  onClick={() =>
                    user.banned ? unbanUser(user.id) : banUser(user.id)
                  }
                  className="rounded-lg gap-2.5 px-3 py-2 cursor-pointer"
                >
                  {user.banned ? (
                    <>
                      <UserPlus
                        className="size-4 text-emerald-600 dark:text-emerald-400"
                        strokeWidth={1.5}
                      />
                      <span>{tran("admin.user_mng.unban_user")}</span>
                    </>
                  ) : (
                    <>
                      <Ban className="size-4" strokeWidth={1.5} />
                      <span>{tran("admin.user_mng.ban_user")}</span>
                    </>
                  )}
                </DropdownMenuItem>

                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => deleteUser(user.id)}
                  className="rounded-lg gap-2.5 px-3 py-2 cursor-pointer"
                >
                  <UserX className="size-4" strokeWidth={1.5} />
                  <span>{tran("admin.user_mng.delete_user")}</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <UserStatusModal
        user={selectedUserForStatus}
        onClose={() => setSelectedUserForStatus(null)}
        onSuccess={refetch}
      />

      <UserRoleModal
        user={selectedUserForRole}
        onClose={() => setSelectedUserForRole(null)}
        onSuccess={refetch}
      />
    </>
  );
}
