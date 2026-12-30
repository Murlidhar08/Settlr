"use client"

import { FooterButtons } from '@/components/footer-buttons';
import { AddTransactionModal } from '@/components/transaction/add-transaction-modal';
import { TransactionList } from '@/components/transaction/transaction-list';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Currency, FinancialAccountType, PartyType } from '@/lib/generated/prisma/enums';
import { tran } from '@/lib/languages/i18n';
import { calculateAccountStats } from '@/lib/transaction-logic';
import { cn } from "@/lib/utils";
import { usePartyDetails, usePartyTransactions } from '@/tanstacks/parties';
import { TransactionDirection } from '@/types/transaction/TransactionDirection';
import { getCurrencySymbol } from '@/utility/transaction';
import { Plus, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import BackHeaderClient from './back-header-client';
import { BalanceCard } from './balance-card';
import { PartyDetailsSkeleton } from './party-details-skeleton';
import { QuickActions } from './quick-action';

interface PartyDetailsContentProps {
    partyId: string;
    currency: Currency;
}

export function PartyDetailsContent({ partyId, currency }: PartyDetailsContentProps) {
    const { data: party, isLoading: partyLoading } = usePartyDetails(partyId);
    const partyType = party?.financialAccounts[0]?.partyType;
    const [period, setPeriod] = useState<'month' | 'year' | 'all'>('all');
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        if (partyType === PartyType.EMPLOYEE) {
            setPeriod('month');
        }
    }, [partyType]);

    const { data: transactions, isLoading: transactionsLoading } = usePartyTransactions(partyId, period);

    if (partyLoading || transactionsLoading) {
        return <PartyDetailsSkeleton />;
    }

    if (!party) {
        return <div className="p-8 text-center text-muted-foreground uppercase tracking-widest font-black">{tran("parties.party_not_found")}</div>;
    }

    const partyAccountId = party.financialAccounts[0]?.id;
    const stats = calculateAccountStats(transactions || [], partyAccountId, FinancialAccountType.PARTY);

    const totalReceived = stats.totalIn; // Money flows FROM the party (We Received)
    const totalPaid = stats.totalOut; // Money flows TO the party (We Paid)

    const formattedTransactions = (transactions || [])
        .filter(tra =>
            tra.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            tra.amount.toString().includes(searchQuery) ||
            tra.fromAccount?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            tra.toAccount?.name.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .map(tra => ({
            ...tra,
            amount: Number(tra.amount)
        }));

    const partyDetails = {
        ...party,
        type: partyType,
        transactions: formattedTransactions
    };

    return (
        <div className="relative w-full bg-background">
            {/* Top App Bar */}
            <BackHeaderClient
                party={partyDetails as any}
            />

            {/* Main Content */}
            <div className="mx-auto max-w-4xl space-y-8">
                <main>
                    {/* Balance Card */}
                    <BalanceCard
                        totalReceived={totalReceived}
                        totalPaid={totalPaid}
                        currency={getCurrencySymbol(currency)}
                        isInactive={party.isActive === false}
                        partyType={partyType ?? undefined}
                    />

                    <div className={cn(party.isActive === false && "grayscale-50 pointer-events-none opacity-80")}>
                        {/* Quick Actions */}
                        <div className='w-full mt-2'>
                            <QuickActions partyId={partyId} contact={partyDetails?.contactNo} />
                        </div>

                        {/* Search and Filter */}
                        <section className="sticky -top-5 z-10 bg-background px-4 py-2 lg:static lg:px-0">
                            <div className="flex items-center gap-3">
                                <div className="relative flex-1">
                                    <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground stroke-[1.5]" />
                                    <Input
                                        placeholder={tran("parties.search_transactions")}
                                        className="h-10 rounded-xl pl-10 text-sm"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                                {partyType === PartyType.EMPLOYEE && (
                                    <Select value={period} onValueChange={(value: any) => setPeriod(value)}>
                                        <SelectTrigger className="w-36 h-10 rounded-xl px-3 bg-muted/50 border border-border/60 shadow-none focus:ring-0 text-xs font-medium">
                                            <SelectValue placeholder="Period" />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl border-border shadow-md">
                                            <SelectItem value="month" className="rounded-lg text-xs">{tran("parties.current_month")}</SelectItem>
                                            <SelectItem value="year" className="rounded-lg text-xs">{tran("parties.year")}</SelectItem>
                                            <SelectItem value="all" className="rounded-lg text-xs">{tran("parties.all")}</SelectItem>
                                        </SelectContent>
                                    </Select>
                                )}
                            </div>
                        </section>

                        {/* Transactions List */}
                        <section className="px-4 pb-4 p-1 lg:px-0">
                            <TransactionList
                                partyId={partyDetails?.id}
                                accountId={partyAccountId}
                                accountType={FinancialAccountType.PARTY}
                                transactions={partyDetails?.transactions as any}
                            />
                        </section>
                    </div>
                </main>

                {/* Bottom Action Footer */}
                {party.isActive && (
                    <FooterButtons>
                        <AddTransactionModal
                            title={tran("accounts.new_entry")}
                            direction={TransactionDirection.OUT}
                            partyId={partyId}
                            accountId={partyAccountId}
                            path={`/parties/${partyId}`}
                        >
                            <Button className="h-11 w-11 md:w-auto md:px-5 rounded-xl md:gap-2 font-medium bg-primary text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 p-0 md:py-2">
                                <Plus className="h-4 w-4 stroke-[1.5]" />
                                <span className="hidden md:inline text-sm">
                                    {tran("accounts.add_entry")}
                                </span>
                            </Button>
                        </AddTransactionModal>
                    </FooterButtons>
                )}
            </div>
        </div>
    );
}
