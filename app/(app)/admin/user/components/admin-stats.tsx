"use client";

import { tran } from "@/lib/languages/i18n";
import { ShieldCheck, UserCheck, Users, UserX } from "lucide-react";

interface AdminStatsProps {
  totalUsers: number;
  activeUsers: number;
  bannedUsers: number;
  adminUsers: number;
}

export function AdminStats({
  totalUsers,
  activeUsers,
  bannedUsers,
  adminUsers,
}: AdminStatsProps) {
  const stats = [
    {
      title: tran("admin.user_mng.total_users"),
      value: totalUsers,
      icon: Users,
      iconClass: "bg-primary/10 text-primary border-primary/20",
      description: tran("admin.user_mng.registered"),
    },
    {
      title: tran("admin.user_mng.active"),
      value: activeUsers,
      icon: UserCheck,
      iconClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
      description: tran("admin.user_mng.non_banned"),
    },
    {
      title: tran("admin.user_mng.banned"),
      value: bannedUsers,
      icon: UserX,
      iconClass: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
      description: tran("admin.user_mng.restricted"),
    },
    {
      title: tran("admin.user_mng.admins"),
      value: adminUsers,
      icon: ShieldCheck,
      iconClass: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
      description: tran("admin.user_mng.privileged"),
    },
  ];

  return (
    <section
      aria-label="User counts"
      className="grid grid-cols-2 lg:grid-cols-4 rounded-xl border border-border/70 bg-card shadow-xs divide-y lg:divide-y-0 divide-x divide-border/70 overflow-hidden"
    >
      {stats.map((stat, idx) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.title}
            className={`p-5 space-y-2 ${idx < 2 ? "" : "border-t lg:border-t-0 border-border/70"}`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-muted-foreground truncate">
                {stat.title}
              </p>
              <span
                className={`flex size-8 shrink-0 items-center justify-center rounded-lg border ${stat.iconClass}`}
              >
                <Icon className="size-4" strokeWidth={1.5} />
              </span>
            </div>
            <p className="text-2xl sm:text-3xl leading-none font-medium tabular-nums text-foreground">
              {stat.value.toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground">{stat.description}</p>
          </div>
        );
      })}
    </section>
  );
}
