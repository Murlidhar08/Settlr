"use client";

import { CountUp } from "@/components/ui/count-up";
import { tran } from "@/lib/languages/i18n";
import { cn } from "@/lib/utils";
import { useDashboardSummary } from "@/tanstacks/dashboard";
import { MoveDownLeft, MoveUpRight, PiggyBank } from "lucide-react";
import { useRouter } from "next/navigation";
import { StatusCard } from "./status-card";

export default function SummaryCard() {
  const router = useRouter();
  const { data, isPending } = useDashboardSummary();

  const liquidCash = data?.liquidCash || 0;
  const todayNetCash = data?.todayNetCash || 0;
  const receivable = data?.receivable || 0;
  const payable = data?.payable || 0;
  const netWorth = data?.netWorth || 0;

  return (
    <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
      {/* Total Liquid Cash */}
      <div
        onClick={() => router.push("/accounts")}
        className="cursor-pointer rounded-2xl border border-primary/20 bg-linear-to-br from-primary/[0.07] via-card to-card p-5 sm:p-6 transition-colors hover:border-primary/35"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <p className="text-xs font-medium text-muted-foreground">
              {tran("dashboard.total_balance")}
            </p>
            <p className="text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums text-foreground leading-none">
              <CountUp value={liquidCash} isLoading={isPending} />
            </p>
          </div>
          <div className="h-9 w-9 shrink-0 rounded-lg border border-primary/20 bg-linear-to-b from-primary/15 to-primary/5 flex items-center justify-center text-primary">
            <PiggyBank className="h-4 w-4 stroke-[1.5]" />
          </div>
        </div>

        <div className="mt-5 pt-3 border-t border-border/50 flex items-center justify-between text-xs">
          <span className="text-muted-foreground">{tran("dashboard.net_worth")}</span>
          <span className="font-medium tabular-nums text-foreground">
            <CountUp value={netWorth} isLoading={isPending} />
          </span>
        </div>
      </div>

      {/* Today's Cash Flow */}
      <div
        onClick={() => router.push("/cashbook")}
        className="cursor-pointer rounded-2xl border border-border bg-card p-5 sm:p-6 transition-colors hover:bg-muted/30"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <p className="text-xs font-medium text-muted-foreground">
              {tran("dashboard.cash_flow")}
            </p>
            <p className="text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums text-foreground leading-none">
              <CountUp value={todayNetCash} isLoading={isPending} />
            </p>
          </div>
          <div className="h-9 w-9 shrink-0 rounded-lg border border-border/60 bg-muted/40 flex items-center justify-center">
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                todayNetCash >= 0 ? "bg-emerald-600 dark:bg-emerald-400" : "bg-rose-600 dark:bg-rose-400"
              )}
            />
          </div>
        </div>

        <div className="mt-5 pt-3 border-t border-border/50 flex items-center gap-1.5 text-xs">
          {todayNetCash >= 0 ? (
            <MoveUpRight className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />
          ) : (
            <MoveDownLeft className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400 stroke-[1.5]" />
          )}
          <span
            className={cn(
              "font-medium",
              todayNetCash >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
            )}
          >
            {todayNetCash >= 0 ? tran("dashboard.surplus") : tran("dashboard.deficit")}
          </span>
        </div>
      </div>

      {/* Receivable */}
      <StatusCard
        title={tran("dashboard.receivables")}
        amount={<CountUp value={Math.abs(receivable)} isLoading={isPending} />}
        subtitle={tran("dashboard.you_get")}
        icon={<MoveDownLeft className="h-4 w-4 stroke-[1.5]" />}
        positive
        redirectUrl="/parties?tab=customers"
      />

      {/* Payable */}
      <StatusCard
        title={tran("dashboard.payables")}
        amount={<CountUp value={Math.abs(payable)} isLoading={isPending} />}
        subtitle={tran("dashboard.you_give")}
        icon={<MoveUpRight className="h-4 w-4 stroke-[1.5]" />}
        positive={false}
        redirectUrl="/parties?tab=suppliers"
      />
    </section>
  );
}

export function SummaryCardSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-start justify-between">
            <div className="space-y-2 flex-1">
              <div className="h-3.5 w-24 rounded bg-muted animate-pulse" />
              <div className="h-8 w-36 rounded bg-muted animate-pulse" />
            </div>
            <div className="h-9 w-9 rounded-lg bg-muted animate-pulse" />
          </div>
          <div className="mt-5 pt-3 border-t border-border/50">
            <div className="h-3.5 w-28 rounded bg-muted animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}
