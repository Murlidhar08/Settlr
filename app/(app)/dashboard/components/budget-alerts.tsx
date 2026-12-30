"use client"

import { Skeleton } from "@/components/ui/skeleton";
import { tran } from "@/lib/languages/i18n";
import { useBudgetInsights } from "@/tanstacks/dashboard";
import { formatAmount } from "@/utility/transaction";
import { AlertCircle, Info } from "lucide-react";

export function BudgetAlerts() {
  const { data: insights, isLoading } = useBudgetInsights();

  if (isLoading) {
    return <BudgetAlertsSkeleton />;
  }

  if (!insights) return null;

  const { totalIncome, totalExpense, topExpense, hasTransactions } = insights;

  return (
    <div className="space-y-4">
      {/* Top Expense Insight */}
      {topExpense && (
        <div className="p-5 rounded-2xl bg-card border border-border space-y-2.5">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
            <AlertCircle className="h-4 w-4 stroke-[1.5]" />
            <span className="text-xs font-medium">{tran("dashboard.spending_insight")}</span>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {tran("dashboard.highest_expense_msg", { name: topExpense[0], amount: formatAmount(topExpense[1]) })}
          </p>
        </div>
      )}

      {/* Savings Reflection */}
      <div className="p-5 rounded-2xl bg-card border border-border space-y-3">
        <div className="flex items-center gap-2 text-foreground">
          <Info className="h-4 w-4 stroke-[1.5] text-muted-foreground" />
          <span className="text-xs font-medium">{tran("dashboard.monthly_summary")}</span>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">{tran("dashboard.monthly_inflow")}</span>
            <span className="text-xs font-medium tabular-nums text-emerald-600 dark:text-emerald-400">+{formatAmount(totalIncome)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">{tran("dashboard.monthly_outflow")}</span>
            <span className="text-xs font-medium tabular-nums text-rose-600 dark:text-rose-400">-{formatAmount(totalExpense)}</span>
          </div>
          <div className="pt-2.5 mt-2 border-t border-border flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">{tran("dashboard.balance")}</span>
            <span className={`text-sm font-semibold tabular-nums ${totalIncome >= totalExpense ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {totalIncome >= totalExpense ? '+' : ''}{formatAmount(totalIncome - totalExpense)}
            </span>
          </div>
        </div>
      </div>

      {!topExpense && hasTransactions && (
        <div className="p-5 rounded-2xl bg-card border border-border text-center">
          <p className="text-xs text-muted-foreground">{tran("dashboard.no_spending_alerts")}</p>
        </div>
      )}
    </div>
  );
}

export function BudgetAlertsSkeleton() {
  return (
    <div className="space-y-4">
      <div className="p-5 rounded-2xl bg-card border border-border space-y-3">
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-4 rounded-full" />
          <Skeleton className="h-3.5 w-24" />
        </div>
        <Skeleton className="h-4 w-full rounded-md" />
      </div>

      <div className="p-5 rounded-2xl bg-card border border-border space-y-4">
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-4 rounded-full" />
          <Skeleton className="h-3.5 w-32" />
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-3 w-16" />
          </div>
          <div className="flex items-center justify-between">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-3 w-16" />
          </div>
          <div className="pt-2 border-t border-border flex items-center justify-between">
            <Skeleton className="h-3 w-12" />
            <Skeleton className="h-4 w-20" />
          </div>
        </div>
      </div>
    </div>
  );
}
