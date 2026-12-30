"use client";

import { PartyType } from "@/lib/generated/prisma/enums";
import { tran } from "@/lib/languages/i18n";
import { useParties } from "@/tanstacks/parties";
import { formatAmount } from "@/utility/transaction";
import { ArrowDown, ArrowUp, ChevronRight } from "lucide-react";

interface BalanceCardProps {
  partyType: PartyType;
  search?: string;
  includeInactive?: boolean;
  period?: 'month' | 'year' | 'all';
}

export default function BalanceCard({ partyType, search, includeInactive, period = 'all' }: BalanceCardProps) {
  const { data: parties, isLoading } = useParties(partyType, search, includeInactive, period);

  if (isLoading || !parties) {
    return <div className="h-24 w-full animate-pulse rounded-2xl bg-muted/30 border border-border" />;
  }

  const totalAmountRaw = parties.reduce((sum, party) => sum + party.amount, 0);
  const totalAmount = Number(totalAmountRaw.toFixed(3));

  const isToPay = totalAmount > 0;
  const isToReceive = totalAmount < 0;
  const isSettled = totalAmount === 0;

  const label = isSettled
    ? tran("parties.settled")
    : isToReceive
      ? tran("parties.to_receive")
      : tran("parties.to_pay");

  const ArrowIcon = isToReceive ? ArrowDown : ArrowUp;

  return (
    <section>
      <p className="mb-2 text-xs font-medium text-muted-foreground">
        {tran("parties.total_balance")}
      </p>

      <div className="flex items-center justify-between rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center gap-4">
          <div className={`h-10 w-10 rounded-xl border border-border/60 flex items-center justify-center ${
            isToReceive
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              : isToPay
                ? "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                : "bg-muted/40 text-muted-foreground"
          }`}>
            {!isSettled ? <ArrowIcon className="h-4 w-4 stroke-[1.5]" /> : <ChevronRight className="h-4 w-4 stroke-[1.5]" />}
          </div>

          <div>
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className={`h-1.5 w-1.5 rounded-full ${
                isToReceive ? "bg-emerald-600 dark:bg-emerald-400" : isToPay ? "bg-rose-600 dark:bg-rose-400" : "bg-muted-foreground/40"
              }`} />
              <p className="text-xs font-medium text-muted-foreground">
                {label}
              </p>
            </div>

            <p className={`text-2xl font-semibold tabular-nums tracking-tight ${
              isToReceive
                ? "text-emerald-600 dark:text-emerald-400"
                : isToPay
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-muted-foreground"
            }`}>
              {formatAmount(Math.abs(totalAmount))}
            </p>
          </div>
        </div>

        <ChevronRight className="h-4 w-4 text-muted-foreground/60 stroke-[1.5]" />
      </div>
    </section>
  );
}
