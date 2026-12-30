"use client";

import { TransactionItem } from "@/components/transaction/transaction-item";
import { FormattedTime } from "@/components/ui/date-time";
import { TransactionRes } from "@/types/transaction/TransactionData";
import { formatUserDate } from "@/utility/date-time-fn";
import { isToday, isYesterday } from "date-fns";
import { Wallet2 } from "lucide-react";

interface transactionListProp {
  transactions: TransactionRes[]
  partyId?: string | null
  accountId?: string | null
  accountType?: string | null
  groupByDate?: boolean
}

function TransactionGroup({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5 w-full">
      <div className="flex items-center gap-3 my-1 px-1">
        <span className="text-xs font-medium text-muted-foreground shrink-0">
          {label}
        </span>
        <div className="h-px flex-1 bg-linear-to-r from-border to-transparent" />
      </div>
      <div className="flex flex-col gap-2 w-full">
        {children}
      </div>
    </div>
  )
}

const TransactionList = ({ transactions, accountId, accountType, groupByDate = true }: transactionListProp) => {
  function groupTransactionsByDate(transactions: TransactionRes[]) {
    const groups: Record<string, TransactionRes[]> = {};

    for (const tx of transactions) {
      let label = "";

      if (isToday(tx.date)) {
        label = "Today";
      } else if (isYesterday(tx.date)) {
        label = "Yesterday";
      } else {
        label = formatUserDate(tx.date);
      }

      if (!groups[label]) {
        groups[label] = [];
      }

      groups[label].push(tx);
    }

    return groups;
  }

  const renderItem = (transaction: TransactionRes) => (
    <TransactionItem
      key={transaction.id}
      transactionId={transaction.id}
      title={transaction.description || ""}
      subtitle={<FormattedTime date={transaction.date} />}
      amount={transaction.amount}
      accountId={accountId}
      accountType={accountType}
      fromAccountId={transaction.fromAccountId}
      toAccountId={transaction.toAccountId}
      fromAccount={transaction.fromAccount?.name}
      toAccount={transaction.toAccount?.name}
      fromAccountType={transaction.fromAccount?.type}
      toAccountType={transaction.toAccount?.type}
      partyName={transaction.party?.name}
      attachmentCount={transaction._count?.documents ?? transaction.documents?.length ?? 0}
    />
  );

  return (
    <div className="flex flex-col gap-5 px-1">
      {/* No Records */}
      {!transactions?.length && (
        <div className="flex flex-col items-center justify-center py-12 text-center space-y-2.5">
          <div className="h-12 w-12 rounded-xl border border-border bg-muted/40 flex items-center justify-center text-muted-foreground">
            <Wallet2 className="h-5 w-5 stroke-[1.5]" />
          </div>
          <p className="text-sm font-medium text-muted-foreground">No transactions yet</p>
        </div>
      )}

      {/* List Of All Transactions */}
      {transactions && transactions.length > 0 && (
        groupByDate ? (
          Object.entries(groupTransactionsByDate(transactions))
            .map(([label, groupTxs]) => (
              <TransactionGroup key={label} label={label}>
                <div className="space-y-2">
                  {groupTxs.map(renderItem)}
                </div>
              </TransactionGroup>
            ))
        ) : (
          <div className="space-y-2">
            {transactions.map(renderItem)}
          </div>
        )
      )}
    </div>
  )
}

export { TransactionList };
