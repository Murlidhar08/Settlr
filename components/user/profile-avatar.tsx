"use client";

import { useDeviceAccounts, useSwitchAccount } from "@/hooks/queries/user";
import { authClient, onIdentityChange, signOutThisAccount } from "@/lib/auth/auth-client";
import { hasRole } from "@/lib/auth/permissions";
import { MAX_ACCOUNTS } from "@/lib/config/constants";
import { UserRole } from "@/lib/generated/prisma/enums";
import { tran } from "@/lib/languages/i18n";
import { cn, getFileUrl } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import type { DeviceAccountItem } from "@/types";
import {
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  User as UserIcon,
  UserPlus,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { WinkfoldAvatar } from "./winkfold-avatar";

export default function ProfileAvatar() {
  const { data: session } = authClient.useSession();
  const { data: deviceAccounts } = useDeviceAccounts();
  const isAdmin = hasRole(session?.user?.role, UserRole.admin);
  const { mutate: switchAccount, isPending: isSwitching } = useSwitchAccount();
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [open, setOpen] = useState(false);

  const isAtLimit = (deviceAccounts?.length ?? 0) >= MAX_ACCOUNTS;

  const handleSwitchAccount = (
    sessionId: string,
    isBanned: boolean,
    isSuspended: boolean
  ) => {
    if (isBanned) {
      toast.error("Cannot switch to a banned account");
      return;
    }
    if (isSuspended) {
      toast.error("Cannot switch to a suspended account");
      return;
    }

    switchAccount(sessionId, {
      onSuccess: () => {
        onIdentityChange();
        window.location.assign("/dashboard");
      },
      onError: (err: any) => {
        toast.error(err?.message || "Failed to switch account");
      },
    });
  };

  const handleAddAccount = () => {
    if (isAtLimit) {
      toast.error(
        `Maximum accounts limit (${MAX_ACCOUNTS}) reached. Sign out of an account to add another.`
      );
      return;
    }
    router.push("/login?add_account=1");
  };

  const handleManageProfile = () => {
    router.push("/settings/profile");
  };

  const handleSignOutSingle = async () => {
    setIsSigningOut(true);
    try {
      await signOutThisAccount();
    } catch (err: any) {
      toast.error(err?.message || "Failed to sign out");
      setIsSigningOut(false);
    }
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label={isAdmin ? "Admin account menu" : "User account menu"}
            title={isAdmin ? "Admin account" : undefined}
            className={cn(
              "relative rounded-full cursor-pointer inline-flex items-center justify-center transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              open
                ? "scale-105 ring-2 ring-primary/40 ring-offset-2 ring-offset-background"
                : "hover:scale-105 active:scale-95"
            )}
          >
            <Avatar
              className={cn(
                "size-8 rounded-full",
                isAdmin
                  ? "ring-2 ring-primary/70 ring-offset-1 ring-offset-background"
                  : "border border-border/80"
              )}
            >
              <AvatarImage
                src={getFileUrl(session?.user?.image) || ""}
                className="object-cover aspect-square rounded-full"
              />
              <AvatarFallback className="p-0 overflow-hidden bg-transparent rounded-full">
                <WinkfoldAvatar name={session?.user?.name || session?.user?.email} />
              </AvatarFallback>
            </Avatar>

            {isAdmin && (
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-background"
              >
                <ShieldCheck className="size-2.5" strokeWidth={2} />
              </span>
            )}
          </button>
        }
      />

      <DropdownMenuContent
        align="end"
        className="w-72 p-1 rounded-xl border border-border/80 shadow-md bg-popover text-popover-foreground"
      >
        {/* User summary */}
        <div className="flex items-center gap-3 px-3 py-2.5 border-b border-border/70 mb-1">
          <div className="relative shrink-0">
            <Avatar
              className={cn(
                "size-9 rounded-full",
                isAdmin
                  ? "ring-2 ring-primary/50 ring-offset-1 ring-offset-popover"
                  : "border border-border/70"
              )}
            >
              <AvatarImage
                src={getFileUrl(session?.user?.image) || ""}
                className="object-cover aspect-square rounded-full"
              />
              <AvatarFallback className="p-0 overflow-hidden bg-transparent rounded-full">
                <WinkfoldAvatar name={session?.user?.name || session?.user?.email} />
              </AvatarFallback>
            </Avatar>
          </div>

          <div className="flex flex-col min-w-0 flex-1 gap-0.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm font-medium text-foreground truncate">
                {session?.user?.name}
              </span>
              {isAdmin && (
                <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 border border-primary/20 px-1.5 py-0.5 text-xs font-medium text-primary shrink-0 leading-none">
                  <ShieldCheck className="size-3" strokeWidth={1.75} aria-hidden="true" />
                  Admin
                </span>
              )}
            </div>
            <span className="text-xs text-muted-foreground truncate">
              {session?.user?.email}
            </span>
          </div>
        </div>

        <DropdownMenuGroup>
          {/* Switch Account submenu */}
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="cursor-pointer py-2 px-3 rounded-lg text-sm font-normal text-foreground hover:bg-muted focus:bg-muted focus:text-foreground data-open:bg-muted data-open:text-foreground">
              <span className="flex items-center gap-2.5">
                <Users className="size-4 text-muted-foreground" strokeWidth={1.5} />
                <span>{tran("profile.switch_account")}</span>
              </span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="w-72 p-1 space-y-1 rounded-xl border border-border/80 shadow-md bg-popover text-popover-foreground">
              {deviceAccounts && deviceAccounts.length > 0 && (
                <>
                  <DropdownMenuLabel className="text-xs font-medium text-muted-foreground px-3 py-1.5">
                    {tran("profile.switch_account")}
                  </DropdownMenuLabel>
                  {deviceAccounts.map((account: DeviceAccountItem) => {
                    if (account.isCurrent) return null;

                    return (
                      <DropdownMenuItem
                        key={account.sessionId}
                        disabled={
                          account.isBanned || account.isSuspended || isSwitching
                        }
                        onClick={() =>
                          handleSwitchAccount(
                            account.sessionId,
                            account.isBanned,
                            account.isSuspended
                          )
                        }
                        className={cn(
                          "cursor-pointer flex items-center justify-between p-2 rounded-lg text-foreground hover:bg-muted focus:bg-muted focus:text-foreground gap-2",
                          (account.isBanned || account.isSuspended) &&
                            "opacity-60 cursor-not-allowed"
                        )}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Avatar className="size-7 border border-border/70 shrink-0 rounded-full">
                            <AvatarImage
                              src={getFileUrl(account.image) || ""}
                              className="object-cover aspect-square rounded-full"
                            />
                            <AvatarFallback className="p-0 overflow-hidden bg-transparent rounded-full">
                              <WinkfoldAvatar name={account.name || account.email} />
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-foreground truncate">
                                {account.name}
                              </span>
                              {account.isBanned && (
                                <span className="inline-flex items-center gap-1 text-xs text-rose-700 dark:text-rose-400 shrink-0">
                                  <span
                                    aria-hidden="true"
                                    className="size-1.5 rounded-full bg-rose-600 dark:bg-rose-400"
                                  />
                                  Banned
                                </span>
                              )}
                              {account.isSuspended && (
                                <span className="inline-flex items-center gap-1 text-xs text-amber-700 dark:text-amber-400 shrink-0">
                                  <span
                                    aria-hidden="true"
                                    className="size-1.5 rounded-full bg-amber-600 dark:bg-amber-400"
                                  />
                                  Suspended
                                </span>
                              )}
                              {account.isPending && (
                                <span className="inline-flex items-center gap-1 text-xs text-amber-700 dark:text-amber-400 shrink-0">
                                  <span
                                    aria-hidden="true"
                                    className="size-1.5 rounded-full bg-amber-600 dark:bg-amber-400"
                                  />
                                  Pending
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-muted-foreground truncate">
                              {account.email}
                            </span>
                          </div>
                        </div>
                      </DropdownMenuItem>
                    );
                  })}
                  <DropdownMenuSeparator className="my-1" />
                </>
              )}
              <DropdownMenuItem
                disabled={isAtLimit}
                onClick={handleAddAccount}
                title={
                  isAtLimit
                    ? `Maximum accounts limit (${MAX_ACCOUNTS}) reached. Sign out of an account to add another.`
                    : undefined
                }
                className={cn(
                  "flex items-center gap-2.5 py-2 px-3 rounded-lg text-sm font-normal",
                  isAtLimit
                    ? "opacity-50 cursor-not-allowed text-muted-foreground"
                    : "cursor-pointer text-foreground hover:bg-muted focus:bg-muted focus:text-foreground"
                )}
              >
                <UserPlus className="size-4 text-muted-foreground" strokeWidth={1.5} />
                <div className="flex flex-col">
                  <span>{tran("profile.add_account")}</span>
                  {isAtLimit && (
                    <span className="text-xs text-muted-foreground tabular-nums">
                      Limit reached ({MAX_ACCOUNTS}/{MAX_ACCOUNTS})
                    </span>
                  )}
                </div>
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="my-1" />

        <DropdownMenuItem
          onClick={handleManageProfile}
          className="cursor-pointer py-2 px-3 rounded-lg text-sm font-normal text-foreground hover:bg-muted focus:bg-muted focus:text-foreground flex items-center gap-2.5"
        >
          <UserIcon className="size-4 text-muted-foreground" strokeWidth={1.5} />
          <span>{tran("profile.manage_profile")}</span>
        </DropdownMenuItem>

        {isAdmin && (
          <DropdownMenuItem
            onClick={() => router.push("/admin/dashboard")}
            className="cursor-pointer py-2 px-3 rounded-lg text-sm font-normal text-foreground hover:bg-primary/10 focus:bg-primary/10 focus:text-primary flex items-center gap-2.5"
          >
            <LayoutDashboard className="size-4 text-primary" strokeWidth={1.5} />
            <span>{tran("admin.dashboard.title")}</span>
          </DropdownMenuItem>
        )}

        <DropdownMenuItem
          onClick={() => router.push("/signout")}
          className="cursor-pointer py-2 px-3 rounded-lg text-sm font-normal text-foreground hover:bg-muted focus:bg-muted focus:text-foreground flex items-center gap-2.5"
        >
          <Users className="size-4 text-muted-foreground" strokeWidth={1.5} />
          <span>{tran("profile.accounts")}</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="my-1" />

        <DropdownMenuItem
          variant="destructive"
          onClick={handleSignOutSingle}
          disabled={isSigningOut}
          className="cursor-pointer py-2 px-3 rounded-lg text-sm font-normal flex items-center gap-2.5"
        >
          <LogOut className="size-4" strokeWidth={1.5} />
          <span>{isSigningOut ? "Signing out..." : "Sign out"}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
