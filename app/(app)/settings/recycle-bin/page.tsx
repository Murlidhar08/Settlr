"use client";

import { DeletedItem, emptyRecycleBin, getDeletedItems, permanentlyDeleteItem, restoreItem } from "@/actions/recycle-bin.actions";
import { AppHeader } from "@/components/header";
import { useConfirm } from "@/components/providers/confirm-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import {
    Building2,
    Calendar,
    Filter,
    History,
    Receipt,
    RefreshCcw,
    Search,
    Trash2,
    Users,
    Wallet
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const FILTER_LABELS: Record<string, string> = {
    all: "All items",
    Business: "Business",
    FinancialAccount: "Accounts",
    Party: "Parties",
    Transaction: "Transactions",
};

export default function RecycleBinPage() {
    const confirm = useConfirm();
    const [items, setItems] = useState<DeletedItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filterType, setFilterType] = useState<string>("all");
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    useEffect(() => {
        loadItems();
    }, []);

    async function loadItems() {
        setLoading(true);
        try {
            const data = await getDeletedItems();
            setItems(data);
        } catch {
            toast.error("Failed to load deleted items");
        } finally {
            setLoading(false);
        }
    }

    const filteredItems = items.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) ||
            (item.details?.toLowerCase().includes(search.toLowerCase()) ?? false);
        const matchesType = filterType === "all" || item.type === filterType;
        return matchesSearch && matchesType;
    });

    const groupedItems = filteredItems.reduce((acc, item) => {
        if (!acc[item.type]) acc[item.type] = [];
        acc[item.type].push(item);
        return acc;
    }, {} as Record<string, DeletedItem[]>);

    async function handleRestore(item: DeletedItem) {
        setActionLoading(item.id);
        const promise = restoreItem(item.id, item.type);
        toast.promise(promise, {
            loading: `Restoring ${item.type}...`,
            success: `${item.type} restored`,
            error: "Failed to restore"
        });
        try {
            await promise;
            await loadItems();
        } finally {
            setActionLoading(null);
        }
    }

    async function handlePermanentDelete(item: DeletedItem) {
        const isConfirmed = await confirm({
            title: "Permanently Delete",
            description: `Are you sure you want to permanently delete this ${item.type}? This action cannot be undone.`,
            confirmText: "Delete Permanently",
            destructive: true
        });

        if (!isConfirmed) return;

        setActionLoading(item.id);
        try {
            await permanentlyDeleteItem(item.id, item.type);
            toast.success("Item permanently deleted");
            await loadItems();
        } catch {
            toast.error("Failed to delete item");
        } finally {
            setActionLoading(null);
        }
    }

    async function handleEmptyBin() {
        if (items.length === 0) return;

        const isConfirmed = await confirm({
            title: "Empty Recycle Bin",
            description: "Are you sure you want to permanently delete all items in the recycle bin? This action cannot be undone.",
            confirmText: "Empty Bin",
            destructive: true
        });

        if (!isConfirmed) return;

        setLoading(true);
        try {
            await emptyRecycleBin();
            toast.success("Recycle bin emptied successfully");
            await loadItems();
        } catch {
            toast.error("Failed to empty recycle bin");
            setLoading(false);
        }
    }

    const getTypeConfig = (type: string) => {
        switch (type) {
            case "Business":
                return { icon: Building2, bg: "bg-indigo-500/10", text: "text-indigo-600 dark:text-indigo-400", border: "border-indigo-500/20" };
            case "FinancialAccount":
                return { icon: Wallet, bg: "bg-emerald-500/10", text: "text-emerald-600 dark:text-emerald-400", border: "border-emerald-500/20" };
            case "Party":
                return { icon: Users, bg: "bg-amber-500/10", text: "text-amber-600 dark:text-amber-400", border: "border-amber-500/20" };
            case "Transaction":
                return { icon: Receipt, bg: "bg-rose-500/10", text: "text-rose-600 dark:text-rose-400", border: "border-rose-500/20" };
            default:
                return { icon: History, bg: "bg-muted", text: "text-muted-foreground", border: "border-border" };
        }
    };

    return (
        <>
            <AppHeader
                title="Recycle Bin"
                showProfile={false}
                menuItems={[{
                    label: "Empty Bin",
                    icon: <Trash2 className="h-4 w-4 stroke-[1.5]" />,
                    onClick: handleEmptyBin,
                    destructive: true
                }]}
            />
            <TooltipProvider>
                <main className="min-h-screen bg-background pb-28">
                    <div className="mx-auto max-w-4xl px-4 sm:px-6 pt-6 space-y-6">
                        {/* Search & Filter */}
                        <div className="p-4 rounded-2xl bg-card border border-border flex flex-col sm:flex-row gap-3">
                            <div className="relative flex-1">
                                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground stroke-[1.5]" />
                                <Input
                                    placeholder="Search deleted items"
                                    aria-label="Search deleted items"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-10 h-10 rounded-xl border border-border/60 bg-muted/40 focus-visible:ring-1 focus-visible:ring-primary/40 focus:bg-background text-sm transition-colors"
                                />
                            </div>

                            <div className="flex gap-2">
                                <DropdownMenu>
                                    <DropdownMenuTrigger
                                        render={
                                            <Button variant="outline" className="h-10 rounded-xl gap-2 px-4 border-border bg-background hover:bg-muted/50 text-xs font-medium">
                                                <Filter className="h-3.5 w-3.5 stroke-[1.5]" />
                                                {FILTER_LABELS[filterType] ?? filterType}
                                            </Button>
                                        }
                                    />
                                    <DropdownMenuContent align="end" className="rounded-xl w-44 p-1.5 border-border shadow-md">
                                        <DropdownMenuItem onClick={() => setFilterType("all")} className="rounded-lg text-xs font-medium py-2 px-3 cursor-pointer">All items</DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => setFilterType("Business")} className="rounded-lg text-xs font-medium py-2 px-3 cursor-pointer">Business</DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => setFilterType("FinancialAccount")} className="rounded-lg text-xs font-medium py-2 px-3 cursor-pointer">Accounts</DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => setFilterType("Party")} className="rounded-lg text-xs font-medium py-2 px-3 cursor-pointer">Parties</DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => setFilterType("Transaction")} className="rounded-lg text-xs font-medium py-2 px-3 cursor-pointer">Transactions</DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                                <Tooltip>
                                    <TooltipTrigger
                                        render={
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                aria-label="Refresh deleted items"
                                                className="h-10 w-10 rounded-xl border-border transition-colors"
                                                onClick={loadItems}
                                                disabled={loading}
                                            >
                                                <RefreshCcw className={cn("h-4 w-4 stroke-[1.5]", loading && "animate-spin text-primary")} />
                                            </Button>
                                        }
                                    />
                                    <TooltipContent className="rounded-lg text-xs">
                                        Refresh list
                                    </TooltipContent>
                                </Tooltip>
                            </div>
                        </div>

                        {loading && items.length === 0 ? (
                            <div className="space-y-3">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className="h-20 rounded-2xl bg-muted/40 animate-pulse border border-border" />
                                ))}
                            </div>
                        ) : filteredItems.length === 0 ? (
                            <div className="text-center py-20 px-6 bg-card rounded-2xl border border-border space-y-3">
                                <div className="mx-auto h-12 w-12 rounded-xl bg-muted/40 border border-border flex items-center justify-center text-muted-foreground">
                                    <History className="h-5 w-5 stroke-[1.5]" />
                                </div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    {items.length === 0 ? "Recycle bin is empty" : "No matches found"}
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-8 pb-8">
                                {Object.entries(groupedItems).map(([type, typeItems]) => {
                                    const config = getTypeConfig(type);
                                    const Icon = config.icon;
                                    return (
                                        <section key={type} className="space-y-3">
                                            <div className="flex items-center gap-3 px-1">
                                                <h2 className="text-xs font-medium text-muted-foreground shrink-0 tabular-nums">
                                                    {FILTER_LABELS[type] ?? type} ({typeItems.length})
                                                </h2>
                                                <div className="h-px flex-1 bg-linear-to-r from-border to-transparent" />
                                            </div>

                                            <div className="grid gap-2.5">
                                                {typeItems.map((item) => (
                                                    <div
                                                        key={item.id}
                                                        className="group flex items-center justify-between gap-4 p-4 rounded-2xl border border-border bg-card hover:bg-muted/30 transition-colors"
                                                    >
                                                        <div className="flex items-center gap-3.5 min-w-0">
                                                            <div className={cn("h-10 w-10 rounded-xl shrink-0 flex items-center justify-center border", config.bg, config.text, config.border)}>
                                                                <Icon className="h-4 w-4 stroke-[1.5]" />
                                                            </div>
                                                            <div className="flex flex-col gap-1 min-w-0">
                                                                <div className="flex items-center gap-2 min-w-0">
                                                                    <span className="font-medium text-sm sm:text-base tracking-tight text-foreground truncate">
                                                                        {item.name}
                                                                    </span>
                                                                    {item.category && (
                                                                        <Badge variant="outline" className={cn("text-xs font-medium shrink-0", config.bg, config.text, config.border)}>
                                                                            {item.category}
                                                                        </Badge>
                                                                    )}
                                                                </div>
                                                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                                                                    <span className="flex items-center gap-1.5 tabular-nums">
                                                                        <Calendar className="h-3.5 w-3.5 stroke-[1.5]" />
                                                                        Deleted {format(item.deletedAt, "dd MMM, h:mm a")}
                                                                    </span>
                                                                    {item.details && (
                                                                        <span className="flex items-center gap-1.5">
                                                                            <span className="h-1 w-1 rounded-full bg-muted-foreground/40" />
                                                                            <span className="truncate max-w-xs">{item.details}</span>
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-1 shrink-0">
                                                            <Tooltip>
                                                                <TooltipTrigger
                                                                    render={
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            aria-label={`Restore ${item.name}`}
                                                                            className="h-10 w-10 rounded-xl text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-700 transition-colors"
                                                                            onClick={() => handleRestore(item)}
                                                                            disabled={actionLoading === item.id}
                                                                        >
                                                                            <RefreshCcw className="h-4 w-4 stroke-[1.5]" />
                                                                        </Button>
                                                                    }
                                                                />
                                                                <TooltipContent className="rounded-lg text-xs">
                                                                    Restore item
                                                                </TooltipContent>
                                                            </Tooltip>

                                                            <Tooltip>
                                                                <TooltipTrigger
                                                                    render={
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            aria-label={`Permanently delete ${item.name}`}
                                                                            className="h-10 w-10 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 hover:text-rose-700 transition-colors"
                                                                            onClick={() => handlePermanentDelete(item)}
                                                                            disabled={actionLoading === item.id}
                                                                        >
                                                                            <Trash2 className="h-4 w-4 stroke-[1.5]" />
                                                                        </Button>
                                                                    }
                                                                />
                                                                <TooltipContent className="rounded-lg text-xs">
                                                                    Delete forever
                                                                </TooltipContent>
                                                            </Tooltip>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </section>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </main>
            </TooltipProvider>
        </>
    );
}
