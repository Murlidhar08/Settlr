"use client"

import { FinancialAccountType } from "@/lib/generated/prisma/enums"
import { getBusinessTransactionPerspective, getPartyTransactionPerspective, getTransactionPerspective } from "@/lib/transaction-logic"
import { cn } from "@/lib/utils"
import { TransactionDirection } from "@/types/transaction/TransactionDirection"
import { formatAmount } from "@/utility/transaction"
import { ArrowDownLeft, ArrowRight, ArrowUpRight, Paperclip, Tag, Wallet2 } from "lucide-react"
import Link from "next/link"

interface TransactionProp {
  transactionId: string
  title?: React.ReactNode
  subtitle?: React.ReactNode
  amount: number | string
  accountId?: string | null
  accountType?: string | null
  fromAccountId: string
  toAccountId: string
  fromAccount?: string
  toAccount?: string
  fromAccountType?: string
  toAccountType?: string
  partyName?: string
  attachmentCount?: number
}

const TransactionItem = ({
  transactionId,
  title,
  subtitle,
  amount,
  accountId,
  accountType,
  fromAccountId,
  toAccountId,
  fromAccount,
  toAccount,
  fromAccountType,
  toAccountType,
  partyName,
  attachmentCount = 0
}: TransactionProp) => {
  // Determine direction based on context
  const direction = accountId
    ? (accountType === FinancialAccountType.PARTY
      ? getPartyTransactionPerspective(toAccountId, fromAccountId, accountId)
      : getTransactionPerspective(toAccountId, fromAccountId, accountId))
    : getBusinessTransactionPerspective(toAccountType, fromAccountType);

  const isIn = direction === TransactionDirection.IN;
  const isNeutral = direction === TransactionDirection.NEUTRAL;

  // Smart Title Logic
  const displayTitle = title || partyName || (isNeutral ? "Balance Transfer" : isIn ? "Payment Received" : "Payment Sent");

  // Icon Selection
  const renderIcon = () => {
    if (isNeutral) return <Wallet2 className="h-4 w-4 stroke-[1.5]" />;
    return isIn ? <ArrowDownLeft className="h-4 w-4 stroke-[1.5]" /> : <ArrowUpRight className="h-4 w-4 stroke-[1.5]" />;
  };

  return (
    <Link href={`/transactions/${transactionId}`} className="block group">
      <div className="flex items-center gap-4 p-4 rounded-2xl border border-border bg-card transition-colors hover:bg-muted/30">
        {/* Icon Container */}
        <div className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border",
          isNeutral
            ? "bg-linear-to-br from-muted to-muted/40 border-border text-muted-foreground"
            : isIn
              ? "bg-linear-to-br from-emerald-500/15 to-emerald-500/5 border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
              : "bg-linear-to-br from-rose-500/15 to-rose-500/5 border-rose-500/20 text-rose-600 dark:text-rose-400"
        )}>
          {renderIcon()}
        </div>

        {/* Info Section */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="truncate text-sm sm:text-base font-medium text-foreground group-hover:text-primary transition-colors">
              {displayTitle}
            </h4>
            {partyName && title && (
              <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-muted text-xs font-medium text-muted-foreground">
                <Tag className="h-3 w-3 stroke-[1.5]" /> {partyName}
              </span>
            )}
          </div>

          <div className="mt-1 flex items-center gap-2.5 flex-wrap">
            {subtitle && (
              <span className="text-xs text-muted-foreground tabular-nums">
                {subtitle}
              </span>
            )}

            {(fromAccount || toAccount) && (
              <div className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-muted/50 text-xs text-muted-foreground border border-border/50">
                <span className="truncate max-w-24">{fromAccount || '...'}</span>
                <ArrowRight className="h-3 w-3 opacity-50 stroke-[1.5]" />
                <span className="truncate max-w-24 text-foreground/80">{toAccount || '...'}</span>
              </div>
            )}

            {attachmentCount > 0 && (
              <span
                className="shrink-0 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-primary/10 text-primary text-xs font-medium tabular-nums"
                title={`${attachmentCount} ${attachmentCount === 1 ? "attachment" : "attachments"}`}
              >
                <Paperclip className="h-3 w-3 stroke-[1.5]" />
                {attachmentCount}
              </span>
            )}
          </div>
        </div>

        {/* Amount Section */}
        <div className="shrink-0 text-right">
          <p className={cn(
            "text-base font-semibold tabular-nums tracking-tight",
            isNeutral
              ? "text-foreground"
              : isIn
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-rose-600 dark:text-rose-400"
          )}>
            {isNeutral ? "" : isIn ? "+" : "-"}{formatAmount(Number(amount), false)}
          </p>
        </div>
      </div>
    </Link>
  )
}

export { TransactionItem }
