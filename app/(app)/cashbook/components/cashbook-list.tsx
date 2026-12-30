"use client";

import { TransactionList } from "@/components/transaction/transaction-list";
import { tran } from "@/lib/languages/i18n";
import { Search } from "lucide-react";

interface CashbookListProps {
  transactions: any[];
  isLoading?: boolean;
}

export function CashbookList({ transactions, isLoading }: CashbookListProps) {
  if (isLoading) {
    return (
      <div className="mt-3 space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-18 w-full animate-pulse rounded-2xl bg-muted/40" />
        ))}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="mt-12 text-center space-y-3">
        <div className="mx-auto w-12 h-12 bg-muted/40 border border-border rounded-xl flex items-center justify-center text-muted-foreground">
          <Search className="h-5 w-5 stroke-[1.5]" />
        </div>
        <p className="text-sm text-muted-foreground">{tran("cashbook.no_transactions_filter")}</p>
      </div>
    );
  }

  const formattedTransactions = transactions.map((tra) => ({
    ...tra,
    amount: Number(tra.amount)
  }));

  return (
    <div className="mt-3">
      <TransactionList partyId={null} transactions={formattedTransactions} />
    </div>
  );
}
