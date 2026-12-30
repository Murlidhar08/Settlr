"use client";

import { AccountCard } from "@/components/account/account-card";
import { AccountsSkeleton } from "@/components/account/accounts-skeleton";
import { AddAccountModal } from "@/components/account/add-account-modal";
import { FooterButtons } from "@/components/footer-buttons";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Currency, FinancialAccountType } from "@/lib/generated/prisma/enums";
import { tran } from "@/lib/languages/i18n";
import { cn } from "@/lib/utils";
import { useFinancialAccounts } from "@/tanstacks/financial-account";
import { periodItems } from "@/types/common-enums";
import { Eye, EyeOff, Plus, Wallet } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export function AccountsContent({
    currency,
    initialShowInactive,
    initialPeriod
}: {
    currency: Currency,
    initialShowInactive: boolean,
    initialPeriod: 'month' | 'year' | 'all'
}) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [showInactive, setShowInactive] = useState(initialShowInactive);
    const [period, setPeriod] = useState(initialPeriod);

    const updateParams = (updates: Record<string, string | null>) => {
        const params = new URLSearchParams(searchParams.toString());
        Object.entries(updates).forEach(([key, value]) => {
            if (value === null) params.delete(key);
            else params.set(key, value);
        });
        router.push(`${pathname}?${params.toString()}` as any, { scroll: false });
    };

    const toggleInactive = () => {
        const nextValue = !showInactive;
        setShowInactive(nextValue);
        updateParams({ inactive: nextValue ? "true" : null });
    };

    const handlePeriodChange = (val: 'month' | 'year' | 'all') => {
        setPeriod(val);
        updateParams({ period: val });
    };

    const { allAccounts, isLoading } = useFinancialAccounts(showInactive);

    if (isLoading) {
        return <AccountsSkeleton />;
    }

    const accounts = allAccounts?.filter(a => a.partyId === null) || [];

    const groupedAccounts = {
        [FinancialAccountType.MONEY]: accounts.filter(a => a.type === FinancialAccountType.MONEY),
        [FinancialAccountType.CATEGORY]: accounts.filter(a => a.type === FinancialAccountType.CATEGORY),
    };

    const sections = [
        { type: FinancialAccountType.MONEY, title: tran("accounts.money_title"), subtitle: tran("accounts.money_subtitle") },
        { type: FinancialAccountType.CATEGORY, title: tran("accounts.business_title"), subtitle: tran("accounts.business_subtitle") },
    ];

    return (
        <div className="w-full bg-background">
            <div className="mx-auto w-full max-w-4xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div className="flex flex-1 flex-col">
                        <h2 className="text-xs font-medium text-muted-foreground mb-1">{tran("accounts.overview")}</h2>
                        <div className="flex flex-1 flex-col items-start justify-between sm:flex-row md:items-center gap-4">
                            <p className="text-2xl font-semibold tracking-tight">
                                {tran("accounts.total", { count: accounts.length.toString() })}
                            </p>

                            <div className="flex items-center gap-2">
                                <Select items={periodItems} value={period} onValueChange={(val: any) => handlePeriodChange(val)}>
                                    <SelectTrigger className="h-9 px-3 rounded-lg bg-muted/60 text-xs font-medium border border-border/60 shadow-none focus:ring-0 w-32">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl border-border shadow-md">
                                        {periodItems.map((item) => (
                                            <SelectItem key={item.value} value={item.value} className="rounded-lg text-xs">{tran(item.label)}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={toggleInactive}
                                    className={cn(
                                        "rounded-lg h-9 px-3 text-xs font-medium border transition-colors",
                                        showInactive
                                            ? "bg-primary/10 text-primary border-primary/20 hover:bg-primary/15"
                                            : "bg-muted/60 text-muted-foreground border-border/60 hover:bg-muted"
                                    )}
                                >
                                    {showInactive ? <Eye className="h-3.5 w-3.5 mr-1.5 stroke-[1.5]" /> : <EyeOff className="h-3.5 w-3.5 mr-1.5 stroke-[1.5]" />}
                                    {showInactive ? tran("common.viewing_all") : tran("common.hide_inactive")}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>

                {accounts.length === 0 ? (
                    <div className="py-24 text-center space-y-5">
                        <div className="mx-auto w-16 h-16 rounded-2xl bg-muted/40 flex items-center justify-center text-muted-foreground border border-border">
                            <Wallet size={28} className="stroke-[1.5]" />
                        </div>
                        <div className="space-y-1.5">
                            <p className="text-lg font-semibold">{tran("accounts.not_found")}</p>
                            <p className="text-sm text-muted-foreground max-w-xs mx-auto">{tran("accounts.description")}</p>
                        </div>
                        <AddAccountModal>
                            <Button variant="outline" className="h-10 rounded-xl font-medium px-5">
                                {tran("accounts.get_started")}
                            </Button>
                        </AddAccountModal>
                    </div>
                ) : (
                    <div className="space-y-10">
                        {sections.map((section) => {
                            const sectionAccounts = groupedAccounts[section.type];
                            if (sectionAccounts.length === 0) return null;

                            return (
                                <div key={section.type} className="space-y-4">
                                    <div className="flex items-baseline justify-between px-1">
                                        <div>
                                            <h3 className="text-base font-medium text-foreground">{section.title}</h3>
                                            <p className="text-xs text-muted-foreground">{section.subtitle}</p>
                                        </div>
                                        <span className="text-xs font-mono tabular-nums text-muted-foreground">{sectionAccounts.length}</span>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {sectionAccounts.map((account, index) => (
                                            <AccountCard key={account.id} account={account} index={index} currency={currency} />
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <FooterButtons>
                <AddAccountModal>
                    <Button className="h-11 w-11 md:w-auto md:px-5 rounded-xl md:gap-2 font-medium bg-primary text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 p-0 md:py-2">
                        <Plus className="h-4 w-4 stroke-[1.5]" />
                        <span className="hidden md:inline text-sm">
                            {tran("accounts.new")}
                        </span>
                    </Button>
                </AddAccountModal>
            </FooterButtons>
        </div>
    );
}
