"use client";

import { useUserConfig } from "@/components/providers/user-config-provider";
import { formatAmount, formatUserCurrency } from "@/utility/currency-fn";
import { formatUserDateTime } from "@/utility/date-time-fn";

interface DashboardClientProps {
  firstName: string;
  email?: string | null;
}

const SAMPLE_AMOUNT = 12439800;

export function DashboardClient({ firstName, email }: DashboardClientProps) {
  const { language, locale, currency, dateFormat, timeFormat } = useUserConfig();

  return (
    <section aria-labelledby="locale-preview-heading" className="space-y-3">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h2
            id="locale-preview-heading"
            className="text-base font-medium text-foreground"
          >
            Locale preview
          </h2>
          <p className="text-sm text-muted-foreground">
            Active formatting applied to {firstName}&apos;s account
          </p>
        </div>

        <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
          <div className="flex items-center gap-2">
            <dt className="text-muted-foreground">Language</dt>
            <dd className="font-mono text-foreground">{language}</dd>
          </div>
          {email ? (
            <div className="flex items-center gap-2">
              <dt className="text-muted-foreground">Account</dt>
              <dd className="font-mono text-foreground">{email}</dd>
            </div>
          ) : null}
        </dl>
      </div>

      <dl className="grid grid-cols-1 md:grid-cols-3 rounded-xl border border-border/70 bg-card divide-y md:divide-y-0 md:divide-x divide-border/70 overflow-hidden">
        <div className="p-5 space-y-2 min-w-0">
          <dt className="text-xs text-muted-foreground">Sample currency</dt>
          <dd className="text-2xl leading-tight font-medium tabular-nums text-foreground truncate">
            {formatUserCurrency(SAMPLE_AMOUNT)}
          </dd>
          <p className="font-mono text-xs text-muted-foreground">{currency}</p>
        </div>

        <div className="p-5 space-y-2 min-w-0">
          <dt className="text-xs text-muted-foreground">Sample number</dt>
          <dd className="text-2xl leading-tight font-medium tabular-nums text-foreground truncate">
            {formatAmount(SAMPLE_AMOUNT)}
          </dd>
          <p className="font-mono text-xs text-muted-foreground">{locale}</p>
        </div>

        <div className="p-5 space-y-2 min-w-0">
          <dt className="text-xs text-muted-foreground">Date and time</dt>
          <dd
            suppressHydrationWarning
            className="text-lg leading-tight font-medium tabular-nums text-foreground"
          >
            {formatUserDateTime(new Date())}
          </dd>
          <p className="font-mono text-xs text-muted-foreground">
            {dateFormat} · {timeFormat}
          </p>
        </div>
      </dl>
    </section>
  );
}
