"use client";

import { cn } from "@/lib/utils";
import type { SystemHealth } from "@/types/admin-dashboard";
import { Database, Mail, Server, ShieldCheck } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";

interface SystemHealthCardProps {
  health: SystemHealth;
}

function formatUptime(seconds: number) {
  const days = Math.floor(seconds / (3600 * 24));
  const hours = Math.floor((seconds % (3600 * 24)) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

export function SystemHealthCard({ health }: SystemHealthCardProps) {
  const isDbHealthy = health.database === "healthy";
  const isDbDegraded = health.database === "degraded";

  const services = [
    {
      name: "PostgreSQL",
      description: `${health.databaseLatencyMs} ms latency`,
      icon: Database,
      status: isDbHealthy ? "Operational" : isDbDegraded ? "Degraded" : "Offline",
      tone: isDbHealthy ? "emerald" : isDbDegraded ? "amber" : "rose",
    },
    {
      name: "Auth engine",
      description: "Better Auth, RBAC, passkeys",
      icon: ShieldCheck,
      status: "Active",
      tone: "emerald",
    },
    {
      name: "SMTP mail",
      description: health.smtpConfigured ? "Ready" : "Setup required",
      icon: Mail,
      status: health.smtpConfigured ? "Connected" : "Unconfigured",
      tone: health.smtpConfigured ? "emerald" : "amber",
      actionUrl: !health.smtpConfigured ? ("/admin/settings" as Route) : undefined,
    },
    {
      name: "OAuth providers",
      description: `Google ${health.oauthGoogleConfigured ? "on" : "off"} · Discord ${health.oauthDiscordConfigured ? "on" : "off"}`,
      icon: Server,
      status:
        health.oauthGoogleConfigured || health.oauthDiscordConfigured
          ? "Operational"
          : "Optional",
      tone:
        health.oauthGoogleConfigured || health.oauthDiscordConfigured
          ? "sky"
          : "neutral",
    },
  ] as const;

  const toneStyles = {
    emerald: {
      dot: "bg-emerald-600 dark:bg-emerald-400",
      text: "text-emerald-700 dark:text-emerald-400",
      icon: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    },
    amber: {
      dot: "bg-amber-600 dark:bg-amber-400",
      text: "text-amber-700 dark:text-amber-400",
      icon: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    },
    rose: {
      dot: "bg-rose-600 dark:bg-rose-400",
      text: "text-rose-700 dark:text-rose-400",
      icon: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
    },
    sky: {
      dot: "bg-sky-600 dark:bg-sky-400",
      text: "text-sky-700 dark:text-sky-400",
      icon: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
    },
    neutral: {
      dot: "bg-muted-foreground/60",
      text: "text-muted-foreground",
      icon: "bg-muted/60 text-muted-foreground border-border/70",
    },
  };

  return (
    <section
      aria-labelledby="system-health-heading"
      className="rounded-xl border border-border/70 bg-card shadow-xs overflow-hidden"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/70 px-5 py-4">
        <h2
          id="system-health-heading"
          className="text-base font-medium text-foreground"
        >
          System health
        </h2>
        <div className="flex items-center gap-4 font-mono text-xs tabular-nums text-muted-foreground">
          <span>{health.environment}</span>
          <span>Uptime {formatUptime(health.uptimeSeconds)}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 divide-border/70">
        {services.map((service, idx) => {
          const Icon = service.icon;
          const style = toneStyles[service.tone];
          return (
            <div
              key={service.name}
              className={cn(
                "flex items-center justify-between gap-4 px-5 py-4",
                idx >= 2 && "md:border-t md:border-border/70",
                idx % 2 === 1 && "md:border-l md:border-border/70"
              )}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-lg border",
                    style.icon
                  )}
                >
                  <Icon className="size-4" strokeWidth={1.5} />
                </span>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-medium text-foreground truncate">
                    {service.name}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {service.description}
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1 shrink-0">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 text-xs font-medium",
                    style.text
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn("size-1.5 rounded-full", style.dot)}
                  />
                  {service.status}
                </span>
                {"actionUrl" in service && service.actionUrl && (
                  <Link
                    href={service.actionUrl}
                    className="text-xs text-primary hover:underline"
                  >
                    Configure
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
