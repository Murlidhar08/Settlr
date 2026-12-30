"use client"

import { FooterButtons } from "@/components/footer-buttons"
import { useUserConfig } from "@/components/providers/user-config-provider"
import MobileNav from "@/components/tab/mobile-tab"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { useBusinessManagement } from "@/hooks/use-business-management"
import { useSession } from "@/lib/auth/auth-client"
import { tran } from "@/lib/languages/i18n"
import { cn, formatAmount, getCurrencySymbol } from "@/lib/utils"
import type { PeriodFilter } from "@/types"
import { periodItems } from "@/types/common-enums"
import { AnimatePresence, motion } from "framer-motion"
import {
    Briefcase,
    Building2,
    Check,
    ChevronRight,
    Loader2,
    Pencil,
    Plus,
    Scale,
    TrendingDown,
    TrendingUp,
    X,
} from "lucide-react"
import { useRouter } from "next/navigation"

export default function BusinessPage() {
    const router = useRouter()
    const { data: session } = useSession()
    const activeId = session?.user?.activeBusinessId || null
    const { currency } = useUserConfig()
    const symbol = getCurrencySymbol(currency)

    const {
        period,
        setPeriod,
        businesses,
        isLoading,
        editingId,
        setEditingId,
        editName,
        setEditName,
        isAddOpen,
        setIsAddOpen,
        newName,
        setNewName,
        handleAdd,
        handleUpdate,
        isSubmitting,
    } = useBusinessManagement("month")

    return (
        <div className="flex-1 w-full bg-background">
            <div className="mx-auto w-full max-w-4xl">
                {/* Header with Title and Period Filter */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div className="flex flex-col">
                        <h2 className="text-xs font-medium text-muted-foreground mb-1">
                            {tran("business.label")}
                        </h2>
                        <div className="flex items-center gap-4">
                            <p className="text-2xl font-semibold tracking-tight tabular-nums">
                                {businesses.length} {tran("business.your_businesses")}
                            </p>
                        </div>
                    </div>

                    {/* Period Filter Segmented Tabs */}
                    <div className="flex items-center bg-muted/60 p-1 rounded-xl border border-border self-start sm:self-auto">
                        {periodItems.map((item) => (
                            <button
                                key={item.value}
                                type="button"
                                onClick={() => setPeriod(item.value as PeriodFilter)}
                                className={cn(
                                    "px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors capitalize cursor-pointer",
                                    period === item.value
                                        ? "bg-background text-foreground shadow-xs"
                                        : "text-muted-foreground hover:text-foreground"
                                )}
                            >
                                {tran(item.label)}
                            </button>
                        ))}
                    </div>
                </div>

                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[1, 2].map((i) => (
                            <div
                                key={i}
                                className="h-56 w-full bg-muted/30 animate-pulse border border-border rounded-2xl"
                            />
                        ))}
                    </div>
                ) : businesses.length === 0 ? (
                    <div className="py-24 text-center space-y-5">
                        <div className="mx-auto w-16 h-16 rounded-2xl bg-muted/40 flex items-center justify-center text-muted-foreground border border-border">
                            <Building2 size={28} className="stroke-[1.5]" />
                        </div>
                        <div className="space-y-1.5">
                            <p className="text-lg font-semibold">{tran("business.no_businesses")}</p>
                            <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                                {tran("business.manage_and_organize")}
                            </p>
                        </div>
                        <Button
                            variant="outline"
                            className="h-10 rounded-xl font-medium px-5"
                            onClick={() => setIsAddOpen(true)}
                        >
                            {tran("business.add_new")}
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <AnimatePresence mode="popLayout">
                            {businesses.map((business, index) => (
                                <motion.div
                                    key={business.id}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.2, delay: Math.min(index * 0.04, 0.2) }}
                                    onClick={() => router.push(`/business/${business.id}`)}
                                    className={cn(
                                        "group relative p-5 sm:p-6 rounded-2xl border transition-colors cursor-pointer bg-card text-foreground border-border hover:bg-muted/20",
                                        activeId === business.id && "border-primary/40 ring-1 ring-primary/15"
                                    )}
                                >
                                    <div className="flex flex-col h-full justify-between gap-5">
                                        {/* Card Header */}
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-center gap-3 min-w-0 flex-1">
                                                <div
                                                    className={cn(
                                                        "h-10 w-10 rounded-xl flex items-center justify-center shrink-0 border",
                                                        activeId === business.id
                                                            ? "bg-primary text-primary-foreground border-primary"
                                                            : "bg-muted/40 text-muted-foreground border-border"
                                                    )}
                                                >
                                                    <Building2 className="h-4 w-4 stroke-[1.5]" />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    {editingId === business.id ? (
                                                        <div
                                                            className="flex gap-1.5 items-center w-full"
                                                            onClick={(e) => e.stopPropagation()}
                                                        >
                                                            <Input
                                                                value={editName}
                                                                onChange={(e) => setEditName(e.target.value)}
                                                                onKeyDown={(e) =>
                                                                    e.key === "Enter" && handleUpdate(business.id)
                                                                }
                                                                autoFocus
                                                                className="h-8 font-medium text-sm rounded-lg py-1 px-2"
                                                            />
                                                            <Button
                                                                size="icon"
                                                                onClick={() => handleUpdate(business.id)}
                                                                className="h-8 w-8 shrink-0 rounded-lg"
                                                            >
                                                                <Check size={14} />
                                                            </Button>
                                                            <Button
                                                                size="icon"
                                                                variant="ghost"
                                                                onClick={() => setEditingId(null)}
                                                                className="h-8 w-8 shrink-0 rounded-lg"
                                                            >
                                                                <X size={14} />
                                                            </Button>
                                                        </div>
                                                    ) : (
                                                        <div className="space-y-0.5">
                                                            <h3 className="text-base font-semibold tracking-tight group-hover:text-primary transition-colors truncate">
                                                                {business.name}
                                                            </h3>
                                                            <p className="text-xs text-muted-foreground">
                                                                {activeId === business.id
                                                                    ? tran("business.active")
                                                                    : tran("business.label")}
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <div
                                                className="flex items-center gap-1.5 shrink-0"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                {activeId === business.id && (
                                                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                                                        {tran("business.active")}
                                                    </div>
                                                )}
                                                {!editingId && (
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
                                                        onClick={() => {
                                                            setEditingId(business.id)
                                                            setEditName(business.name)
                                                        }}
                                                    >
                                                        <Pencil className="h-3.5 w-3.5 stroke-[1.5]" />
                                                    </Button>
                                                )}
                                            </div>
                                        </div>

                                        {/* Financial Category Stats */}
                                        <div className="pt-4 border-t border-border space-y-3">
                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="p-3 rounded-xl bg-muted/30 border border-border/60 flex flex-col justify-between">
                                                    <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
                                                        <TrendingUp className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />
                                                        {tran("common.income")}
                                                    </span>
                                                    <div className="text-base font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums truncate">
                                                        +{symbol}
                                                        {formatAmount(business.categoryStats.income)}
                                                    </div>
                                                </div>

                                                <div className="p-3 rounded-xl bg-muted/30 border border-border/60 flex flex-col justify-between">
                                                    <span className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
                                                        <TrendingDown className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400 stroke-[1.5]" />
                                                        {tran("common.expense")}
                                                    </span>
                                                    <div className="text-base font-semibold text-rose-600 dark:text-rose-400 tabular-nums truncate">
                                                        -{symbol}
                                                        {formatAmount(business.categoryStats.expense)}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Net Impact & Chevron */}
                                            <div className="flex items-center justify-between px-0.5 text-xs pt-0.5">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="text-muted-foreground">
                                                        {tran("reports.net_impact")}:
                                                    </span>
                                                    <span
                                                        className={cn(
                                                            "font-semibold tabular-nums",
                                                            business.categoryStats.net >= 0
                                                                ? "text-emerald-600 dark:text-emerald-400"
                                                                : "text-rose-600 dark:text-rose-400"
                                                        )}
                                                    >
                                                        {business.categoryStats.net >= 0 ? "+" : "-"}
                                                        {symbol}
                                                        {formatAmount(Math.abs(business.categoryStats.net))}
                                                    </span>
                                                </div>

                                                <div className="flex items-center gap-1 text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                                                    <span>{tran("business.manage")}</span>
                                                    <ChevronRight className="h-3.5 w-3.5 stroke-[1.5]" />
                                                </div>
                                            </div>

                                            {/* Secondary Category Badges (Asset, Equity) if non-zero */}
                                            {(business.categoryStats.asset > 0 ||
                                                business.categoryStats.equity > 0) && (
                                                    <div className="flex flex-wrap gap-2 pt-1">
                                                        {business.categoryStats.asset > 0 && (
                                                            <div className="px-2.5 py-1 rounded-lg bg-muted/50 text-foreground border border-border text-xs font-medium tabular-nums flex items-center gap-1.5">
                                                                <Briefcase className="h-3 w-3 text-muted-foreground stroke-[1.5]" />
                                                                <span>
                                                                    {tran("common.asset")}: {symbol}
                                                                    {formatAmount(business.categoryStats.asset)}
                                                                </span>
                                                            </div>
                                                        )}
                                                        {business.categoryStats.equity > 0 && (
                                                            <div className="px-2.5 py-1 rounded-lg bg-muted/50 text-foreground border border-border text-xs font-medium tabular-nums flex items-center gap-1.5">
                                                                <Scale className="h-3 w-3 text-muted-foreground stroke-[1.5]" />
                                                                <span>
                                                                    {tran("common.equity")}: {symbol}
                                                                    {formatAmount(business.categoryStats.equity)}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </div>

            <FooterButtons>
                <Button
                    className="h-11 w-11 md:w-auto md:px-5 rounded-xl md:gap-2 font-medium bg-primary text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 p-0 md:py-2"
                    onClick={() => setIsAddOpen(true)}
                >
                    <Plus className="h-4 w-4 stroke-[1.5]" />
                    <span className="hidden md:inline text-sm">
                        {tran("business.add_new")}
                    </span>
                </Button>
            </FooterButtons>

            {/* Add Business Modal */}
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogContent className="rounded-2xl border-border shadow-lg max-w-md p-6">
                    <DialogHeader className="space-y-1.5">
                        <DialogTitle className="text-xl font-semibold tracking-tight">
                            {tran("business.new_business")}
                        </DialogTitle>
                        <DialogDescription className="text-muted-foreground text-sm">
                            {tran("business.manage_and_organize")}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-3 space-y-4">
                        <Input
                            placeholder={tran("business.enter_name")}
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                            autoFocus
                            className="h-11 text-sm rounded-xl border focus-visible:ring-primary/20"
                        />
                    </div>
                    <DialogFooter className="gap-2 sm:gap-2 mt-2">
                        <Button
                            variant="outline"
                            onClick={() => setIsAddOpen(false)}
                            className="h-10 rounded-xl font-medium"
                        >
                            {tran("common.cancel")}
                        </Button>
                        <Button
                            onClick={handleAdd}
                            disabled={isSubmitting || !newName.trim()}
                            className="h-10 px-5 rounded-xl font-medium"
                        >
                            {isSubmitting ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : null}
                            {tran("business.create")}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
