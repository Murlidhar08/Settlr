"use client";

import { cn } from "@/lib/utils";
import type {
  SecurityMetrics,
  StorageMetrics,
  UserMetrics,
} from "@/types/admin-dashboard";
import { Activity, FileText, KeyRound, Users } from "lucide-react";
import type { Route } from "next";
import { useRouter } from "next/navigation";

interface KpiCardsProps {
  userMetrics: UserMetrics;
  securityMetrics: SecurityMetrics;
  storageMetrics: StorageMetrics;
}

interface KpiCardItem {
  title: string;
  value: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  redirectUrl: Route;
  subtext: React.ReactNode;
  iconClass: string;
}

export function KpiCards({
  userMetrics,
  securityMetrics,
  storageMetrics,
}: KpiCardsProps) {
  const router = useRouter();

  const cards: KpiCardItem[] = [
    {
      title: "Users",
      value: userMetrics.totalUsers.toLocaleString(),
      icon: Users,
      redirectUrl: "/admin/user" as Route,
      iconClass: "bg-primary/10 text-primary border-primary/20",
      subtext: (
        <>
          <span className="font-medium text-emerald-700 dark:text-emerald-400 tabular-nums">
            {userMetrics.activeUsers}
          </span>{" "}
          active ·{" "}
          <span className="font-medium text-amber-700 dark:text-amber-400 tabular-nums">
            {userMetrics.pendingApproval}
          </span>{" "}
          pending
        </>
      ),
    },
    {
      title: "2FA adoption",
      value: `${securityMetrics.twoFactorAdoptionRate}%`,
      icon: KeyRound,
      redirectUrl: "/admin/user" as Route,
      iconClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
      subtext: (
        <>
          <span className="font-medium text-foreground tabular-nums">
            {userMetrics.verifiedEmailsCount}
          </span>{" "}
          verified emails
        </>
      ),
    },
    {
      title: "Active sessions",
      value: securityMetrics.activeSessionsCount.toLocaleString(),
      icon: Activity,
      redirectUrl: "/admin/user" as Route,
      iconClass: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
      subtext: (
        <>
          <span className="font-medium text-foreground tabular-nums">
            {userMetrics.adminCount}
          </span>{" "}
          admin accounts
        </>
      ),
    },
    {
      title: "Documents",
      value: storageMetrics.totalDocuments.toLocaleString(),
      icon: FileText,
      redirectUrl: "/admin/storage" as Route,
      iconClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
      subtext: "Stored files",
    },
  ];

  return (
    <section
      aria-label="Key metrics"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <button
            type="button"
            key={card.title}
            onClick={() => router.push(card.redirectUrl)}
            className="text-left w-full rounded-xl border border-border/70 bg-card p-5 space-y-4 shadow-xs transition-[border-color,background-color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-px hover:border-primary/40 hover:shadow-sm hover:bg-muted/20 active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <p className="text-xs font-medium text-muted-foreground">
                  {card.title}
                </p>
                <p className="text-3xl leading-none font-semibold tracking-[-0.02em] tabular-nums text-foreground">
                  {card.value}
                </p>
              </div>
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-lg border",
                  card.iconClass
                )}
              >
                <Icon className="size-4" strokeWidth={1.5} aria-hidden="true" />
              </span>
            </div>

            <p className="text-xs text-muted-foreground pt-3 border-t border-border/60 truncate">
              {card.subtext}
            </p>
          </button>
        );
      })}
    </section>
  );
}
