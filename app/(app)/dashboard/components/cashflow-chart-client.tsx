"use client"

import { tran } from "@/lib/languages/i18n"
import { cn } from "@/lib/utils"
import { formatAmount } from "@/utility/transaction"
import { useMemo } from "react"
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts"

interface ChartData {
  date: string
  income: number
  expense: number
  net: number
}

interface CashflowChartClientProps {
  data: ChartData[]
}

const CustomTooltip = ({ active, payload, label }: {
  active?: boolean;
  payload?: any[];
  label?: string;
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-border bg-background p-3.5 shadow-md">
        <p className="mb-2 text-xs font-medium text-muted-foreground">{label}</p>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-8">
            <span className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              Inflow
            </span>
            <span className="text-xs font-medium tabular-nums">{formatAmount(payload[0].value || 0)}</span>
          </div>
          <div className="flex items-center justify-between gap-8">
            <span className="flex items-center gap-2 text-xs text-rose-600 dark:text-rose-400">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-600 dark:bg-rose-400" />
              Outflow
            </span>
            <span className="text-xs font-medium tabular-nums">{formatAmount(payload[1].value || 0)}</span>
          </div>
          <div className="my-1.5 h-px bg-border" />
          <div className="flex items-center justify-between gap-8">
            <span className="text-xs text-muted-foreground">Net flow</span>
            <span className={cn(
              "text-xs font-semibold tabular-nums",
              (payload[2]?.value || 0) >= 0 ? "text-foreground" : "text-rose-600 dark:text-rose-400"
            )}>
              {formatAmount(payload[2]?.value || 0)}
            </span>
          </div>
        </div>
      </div>
    )
  }
  return null
}

export function CashflowChartClient({ data }: CashflowChartClientProps) {
  const chartData = useMemo(() => data, [data])

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-0.5">
          <h3 className="text-base font-medium text-foreground">{tran("dashboard.cashflow_trend")}</h3>
          <p className="text-xs text-muted-foreground">Last 15 days</p>
        </div>

        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
            <span className="text-xs text-muted-foreground">Inflow</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-rose-600 dark:bg-rose-400" />
            <span className="text-xs text-muted-foreground">Outflow</span>
          </div>
        </div>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="oklch(0.696 0.17 162.48)" stopOpacity={0.14} />
                <stop offset="95%" stopColor="oklch(0.696 0.17 162.48)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="oklch(0.645 0.246 16.439)" stopOpacity={0.14} />
                <stop offset="95%" stopColor="oklch(0.645 0.246 16.439)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="oklch(var(--border) / 0.15)"
            />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fontWeight: 500, fill: "currentColor", opacity: 0.5 }}
              dy={10}
            />
            <YAxis
              hide
              domain={['auto', 'auto']}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ stroke: 'oklch(var(--border) / 0.4)', strokeWidth: 1 }}
            />
            <Area
              type="monotone"
              dataKey="income"
              stroke="oklch(0.696 0.17 162.48)"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorIncome)"
            />
            <Area
              type="monotone"
              dataKey="expense"
              stroke="oklch(0.645 0.246 16.439)"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorExpense)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
