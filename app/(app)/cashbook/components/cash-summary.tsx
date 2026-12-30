"use client"

import { tran } from "@/lib/languages/i18n";
import { formatAmount } from "@/utility/transaction";

interface CashSummaryProp {
  totalIn: number
  totalOut: number
  isLoading?: boolean
}

export default function CashSummary({
  totalIn,
  totalOut,
  isLoading,
}: CashSummaryProp) {
  if (isLoading) {
    return (
      <div className="mt-6 rounded-2xl bg-card p-6 border border-border flex flex-col items-center">
        <div className="h-3.5 w-36 bg-muted animate-pulse rounded mb-3" />
        <div className="h-10 w-52 bg-muted animate-pulse rounded-lg mb-8" />
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-20 rounded-xl bg-muted/40 animate-pulse border border-border" />
          <div className="h-20 rounded-xl bg-muted/40 animate-pulse border border-border" />
        </div>
      </div>
    )
  }

  const cashBalance = totalIn - totalOut
  const isPositive = cashBalance >= 0

  return (
    <div className="mt-6 rounded-2xl bg-card p-6 sm:p-8 border border-border">
      <p className="text-center text-xs font-medium text-muted-foreground">
        {tran("cashbook.aggregate_balance")}
      </p>

      <h2
        className={`mt-2 text-center text-3xl sm:text-4xl font-semibold tracking-tight tabular-nums ${isPositive ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}
      >
        {formatAmount(Math.abs(cashBalance))}
      </h2>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Total In */}
        <div className="rounded-xl bg-muted/30 p-4 text-center border border-border/60">
          <p className="text-lg sm:text-xl font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
            +{formatAmount(totalIn)}
          </p>
          <div className="mt-1 flex items-center justify-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
            <span className="text-xs text-muted-foreground">{tran("cashbook.total_inflow")}</span>
          </div>
        </div>

        {/* Total Out */}
        <div className="rounded-xl bg-muted/30 p-4 text-center border border-border/60">
          <p className="text-lg sm:text-xl font-semibold text-rose-600 dark:text-rose-400 tabular-nums">
            -{formatAmount(totalOut)}
          </p>
          <div className="mt-1 flex items-center justify-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-600 dark:bg-rose-400" />
            <span className="text-xs text-muted-foreground">{tran("cashbook.total_outflow")}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
