"use client"

import { tran } from "@/lib/languages/i18n"
import { formatAmount } from "@/utility/transaction"
import { useMemo } from "react"
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip
} from "recharts"

interface DistributionData {
  name: string
  value: number
}

interface AccountsDistributionClientProps {
  data: DistributionData[]
}

const COLORS = [
  'oklch(0.55 0.18 255)',  // cobalt
  'oklch(0.65 0.15 162)',  // emerald
  'oklch(0.62 0.18 20)',   // coral/rose
  'oklch(0.72 0.15 80)',   // amber
  'oklch(0.55 0.03 260)',  // slate
]

export function AccountsDistributionClient({ data }: AccountsDistributionClientProps) {
  const total = useMemo(() => data.reduce((acc, curr) => acc + curr.value, 0), [data])
  const isNoData = data.length === 0 || total === 0
  const chartData = isNoData ? [{ name: tran("dashboard.no_transactions"), value: 1 }] : data

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-6 space-y-0.5">
        <h3 className="text-base font-medium text-foreground">{tran("dashboard.balance_overview")}</h3>
        <p className="text-xs text-muted-foreground">{tran("dashboard.distribution_across")}</p>
      </div>

      <div className="flex flex-col md:flex-row items-center gap-6">
        <div className="h-60 w-full md:w-1/2">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={58}
                outerRadius={78}
                paddingAngle={isNoData ? 0 : 4}
                dataKey="value"
                stroke="none"
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={isNoData ? 'oklch(0.85 0 0)' : COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              {!isNoData && (
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const entry = payload[0].payload as DistributionData
                      const percentage = ((entry.value / total) * 100).toFixed(1)
                      return (
                        <div className="rounded-xl border border-border bg-background p-3 shadow-md">
                          <p className="text-xs font-medium text-foreground">{entry.name}</p>
                          <p className="text-sm font-semibold tabular-nums text-foreground">{formatAmount(entry.value)}</p>
                          <p className="text-xs text-muted-foreground tabular-nums">{percentage}% {tran("dashboard.of_total")}</p>
                        </div>
                      )
                    }
                    return null
                  }}
                />
              )}
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="w-full md:w-1/2 space-y-3">
          {isNoData ? (
            <div className="py-6 text-center text-muted-foreground text-xs">
              {tran("dashboard.no_transactions")}
            </div>
          ) : (
            data.map((item, index) => (
              <div key={item.name} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="truncate text-xs text-muted-foreground">{item.name}</span>
                </div>
                <span className="text-xs font-medium tabular-nums text-foreground">{formatAmount(item.value)}</span>
              </div>
            ))
          )}
          <div className="pt-3 mt-3 border-t border-border flex items-center justify-between">
            <span className="text-xs text-muted-foreground">{tran("dashboard.total_balance")}</span>
            <span className="text-sm font-semibold tabular-nums text-foreground">{formatAmount(total)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
