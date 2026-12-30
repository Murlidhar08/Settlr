import { Skeleton } from "@/components/ui/skeleton";
import { getUserSession } from "@/lib/auth/auth";
import { tran } from "@/lib/languages/i18n";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { AccountsDistribution } from "./components/accounts-distribution";
import { AddTransactionButton } from "./components/add-transaction-button";
import { BudgetAlerts, BudgetAlertsSkeleton } from "./components/budget-alerts";
import SwitchBusiness from "./components/business-switch";
import { CashflowChart } from "./components/cashflow-chart";
import RecentTransaction from "./components/recent-transaction";
import SummaryCard, { SummaryCardSkeleton } from "./components/summary-card";
import { TransactionListSkeletons } from "./components/transaction-item-skeleton";
import WelcomeNote from "./components/welcome-note";
import { PwaInstaller } from "./components/pwa-installer";
import { ServerCan } from "@/lib/auth/can-server";
import { ClientCan } from "@/lib/auth/can-client";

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
  const firstName = session?.user.name?.split(" ")[0] || "User";

  return (
    <>
      <div className="flex-1 space-y-6 sm:space-y-8">
        <PwaInstaller />

        {/* Header Section */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-4">
          <WelcomeNote firstName={firstName} />
          <div className="shrink-0">
            <SwitchBusiness />
          </div>
        </section>

        {/* Global Stats Grid */}
        <Suspense fallback={<SummaryCardSkeleton />}>
          <SummaryCard />
        </Suspense>

        {/* Visual Analytics Row */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <Suspense fallback={<Skeleton className="h-112.5 w-full rounded-[2.5rem] bg-muted/40 animate-pulse border-2 border-dashed border-muted" />}>
            <div className="space-y-4">
              <CashflowChart />
            </div>
          </Suspense>

          <Suspense fallback={<Skeleton className="h-112.5 w-full rounded-[2.5rem] bg-muted/40 animate-pulse border-2 border-dashed border-muted" />}>
            <div className="space-y-4">
              <AccountsDistribution />
            </div>
          </Suspense>
        </div>

        {/* Recent Activity Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-32">
          <section className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground/70">
                {tran("dashboard.recent_transactions")}
              </h2>
              <Link
                href={{ pathname: "/cashbook", query: { period: "all" } }}
                className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-[0.2em] text-primary hover:underline transition-colors"
              >
                {tran("dashboard.view_all")}
                <ArrowRight className="size-3" />
              </Link>
            </div>

            <Suspense fallback={<TransactionListSkeletons />}>
              <div className="relative">
                <div className="absolute -top-10 left-10 h-40 w-40 bg-primary/5 blur-[100px] pointer-events-none rounded-full" />
                <RecentTransaction />
              </div>
            </Suspense>
          </section>

          {/* Quick Stats / Mini Cards Column */}
          <aside className="space-y-6">
            <div className="px-2">
              <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground/70">{tran("dashboard.insights")}</h2>
            </div>
            <Suspense fallback={<BudgetAlertsSkeleton />}>
              <BudgetAlerts />
            </Suspense>
          </aside>
        </div>
      </div>

      <AddTransactionButton />
    </>
  );
}
