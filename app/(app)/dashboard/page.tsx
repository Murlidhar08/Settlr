import { getUserSession } from "@/lib/auth/auth";
import { ClientCan } from "@/lib/auth/can-client";
import { ServerCan } from "@/lib/auth/can-server";
import { Laptop, Server } from "lucide-react";

import { DashboardClient } from "./components/dashboard-client";
import { DashboardInteractions } from "./components/dashboard-interactions";
import { PwaInstaller } from "./components/pwa-installer";

function GateStatus({ allowed }: { allowed: boolean }) {
  return (
    <span
      className={
        allowed
          ? "inline-flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400 shrink-0"
          : "inline-flex items-center gap-2 text-xs font-medium text-rose-700 dark:text-rose-400 shrink-0"
      }
    >
      <span
        aria-hidden="true"
        className={
          allowed
            ? "size-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400"
            : "size-1.5 rounded-full bg-rose-600 dark:bg-rose-400"
        }
      />
      {allowed ? "Granted" : "Denied"}
    </span>
  );
}

interface GateRowProps {
  resource: "storage" | "config" | "user";
  action: "read" | "update" | "create";
  scope: string;
  mode: "server" | "client";
}

function GateRow({ resource, action, scope, mode }: GateRowProps) {
  const permission = `${resource}:${action}`;
  const content = (
    <div className="flex items-center justify-between gap-4 px-5 py-4">
      <div className="min-w-0 space-y-1">
        <p className="font-mono text-sm text-foreground">{permission}</p>
        <p className="text-xs text-muted-foreground">{scope}</p>
      </div>
      {mode === "server" ? (
        <ServerCan
          resource={resource}
          action={action}
          fallback={<GateStatus allowed={false} />}
        >
          <GateStatus allowed />
        </ServerCan>
      ) : (
        <ClientCan
          resource={resource}
          action={action}
          fallback={<GateStatus allowed={false} />}
        >
          <GateStatus allowed />
        </ClientCan>
      )}
    </div>
  );

  return content;
}

export default async function Page() {
  const session = await getUserSession();
  const displayName = session?.user.name || "User";
  const firstName = displayName.split(" ")[0] || "User";
  const userRole = session?.user.role || "user";
  const userEmail = session?.user.email;

  return (
    <div className="w-full max-w-360 mx-auto space-y-8 pb-8">
      {/* Page header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-border/70 pb-6">
        <div className="space-y-1 min-w-0">
          <h1 className="text-2xl sm:text-[1.75rem] leading-[1.15] tracking-[-0.02em] font-semibold text-foreground">
            Dashboard
          </h1>
          <p className="text-sm text-muted-foreground truncate">
            {displayName}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground shrink-0">
          <span>Role</span>
          <span className="inline-flex items-center rounded-md border border-border/70 bg-muted/40 px-2 py-1 font-mono text-xs text-foreground">
            {userRole}
          </span>
        </div>
      </header>

      <PwaInstaller />

      <DashboardClient firstName={firstName} email={userEmail} />

      {/* Permission gates ledger */}
      <section aria-labelledby="permission-gates-heading" className="space-y-3">
        <div className="space-y-1">
          <h2
            id="permission-gates-heading"
            className="text-base font-medium text-foreground"
          >
            Permission gates
          </h2>
          <p className="text-sm text-muted-foreground">
            Compares ServerCan and ClientCan access decisions for your active role
          </p>
        </div>

        <div className="rounded-xl border border-border/70 bg-card shadow-xs overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-border/70">
            {/* Server-side gate column */}
            <div className="min-w-0">
              <div className="flex items-center justify-between gap-4 border-b border-border/70 bg-muted/30 px-5 py-3">
                <div className="flex items-center gap-2 min-w-0">
                  <Server
                    className="size-4 text-muted-foreground shrink-0"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium text-foreground">
                    ServerCan
                  </span>
                </div>
                <span className="font-mono text-xs text-muted-foreground shrink-0">
                  Async RSC
                </span>
              </div>
              <div className="divide-y divide-border/70">
                <GateRow
                  resource="storage"
                  action="read"
                  scope="Moderator or admin"
                  mode="server"
                />
                <GateRow
                  resource="config"
                  action="update"
                  scope="Admin only"
                  mode="server"
                />
              </div>
            </div>

            {/* Client-side gate column */}
            <div className="min-w-0">
              <div className="flex items-center justify-between gap-4 border-b border-border/70 bg-muted/30 px-5 py-3">
                <div className="flex items-center gap-2 min-w-0">
                  <Laptop
                    className="size-4 text-muted-foreground shrink-0"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium text-foreground">
                    ClientCan
                  </span>
                </div>
                <span className="font-mono text-xs text-muted-foreground shrink-0">
                  useSession
                </span>
              </div>
              <div className="divide-y divide-border/70">
                <GateRow
                  resource="storage"
                  action="read"
                  scope="Moderator or admin"
                  mode="client"
                />
                <GateRow
                  resource="user"
                  action="create"
                  scope="Admin only"
                  mode="client"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <DashboardInteractions />

      {session.session.userSettings.debug && (
        <aside
          aria-label="Developer mode"
          className="flex items-start gap-2 rounded-xl border border-amber-600/20 dark:border-amber-400/20 bg-amber-500/5 px-5 py-4"
        >
          <span className="flex h-5 items-center shrink-0">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-amber-600 dark:bg-amber-400"
            />
          </span>
          <div className="space-y-1">
            <p className="text-sm leading-5 font-medium text-amber-700 dark:text-amber-400">
              Developer mode
            </p>
            <p className="text-xs text-muted-foreground">
              Debug mode is active for testing. Set debug to false in user settings to hide this notice.
            </p>
          </div>
        </aside>
      )}
    </div>
  );
}
