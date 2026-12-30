"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { tran } from "@/lib/languages/i18n"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { Eye, EyeOff, Search } from "lucide-react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"

import { periodItems } from "@/types/common-enums"
import { useOptimisticTab } from "./parties-client-wrapper"

export function PartyFilters() {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()

    const currentTab = searchParams.get("tab") || "customers"
    const currentSearch = searchParams.get("search") || ""
    const showInactive = searchParams.get("inactive") === "true"
    const currentPeriod = (searchParams.get("period") as 'month' | 'year' | 'all') || (currentTab === 'employees' ? 'month' : 'all')

    const { optimisticTab, setOptimisticTab } = useOptimisticTab()
    const displayTab = optimisticTab || currentTab

    const [searchValue, setSearchValue] = useState(currentSearch)

    const updateFilters = (updates: Record<string, string | null>) => {
        if (updates.tab && updates.tab !== currentTab) {
            setOptimisticTab(updates.tab)
        }
        const params = new URLSearchParams(searchParams.toString())
        Object.entries(updates).forEach(([key, value]) => {
            if (value === null) params.delete(key)
            else params.set(key, value)
        })
        router.push(`${pathname}?${params.toString()}` as any, { scroll: false })
    }

    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchValue !== currentSearch) {
                updateFilters({ search: searchValue || null })
            }
        }, 500)
        return () => clearTimeout(timer)
    }, [searchValue, currentSearch])


    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="relative w-full max-w-md">
                    <div className="flex flex-col gap-1.5">
                        <span className="text-xs font-medium text-muted-foreground">
                            {tran("parties.search_title", { type: tran("parties." + currentTab) })}
                        </span>
                        <div className="relative">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4 stroke-[1.5]" />
                            <Input
                                placeholder={tran("common.search_parties")}
                                value={searchValue}
                                onChange={(e) => setSearchValue(e.target.value)}
                                className="h-10 rounded-xl pl-10 bg-muted/40 border border-border/60 focus-visible:ring-1 focus-visible:ring-primary/40 focus:bg-background transition-colors shadow-none text-sm"
                            />
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Select items={periodItems} value={currentPeriod} onValueChange={(val) => updateFilters({ period: val })}>
                        <SelectTrigger className="h-9 px-3 rounded-lg bg-muted/60 text-xs font-medium border border-border/60 shadow-none focus:ring-0 w-36">
                            <SelectValue placeholder={tran("common.period")} />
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
                        onClick={() => updateFilters({ inactive: showInactive ? null : "true" })}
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

            <Tabs
                value={displayTab}
                onValueChange={(val) => updateFilters({ tab: val })}
                className="w-full md:w-auto"
            >
                <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium text-muted-foreground">{tran("parties.directory_type")}</span>
                    <TabsList className="grid grid-cols-4 rounded-xl bg-muted/60 p-1 w-full md:w-120 border border-border">
                        <TabsTrigger
                            value="customers"
                            className="rounded-lg font-medium text-xs data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs transition-colors h-9"
                        >
                            {tran("parties.customers")}
                        </TabsTrigger>
                        <TabsTrigger
                            value="suppliers"
                            className="rounded-lg font-medium text-xs data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs transition-colors h-9"
                        >
                            {tran("parties.suppliers")}
                        </TabsTrigger>
                        <TabsTrigger
                            value="employees"
                            className="rounded-lg font-medium text-xs data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs transition-colors h-9"
                        >
                            {tran("parties.employees")}
                        </TabsTrigger>
                        <TabsTrigger
                            value="other"
                            className="rounded-lg font-medium text-xs data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs transition-colors h-9"
                        >
                            {tran("parties.other")}
                        </TabsTrigger>
                    </TabsList>
                </div>
            </Tabs>
        </div>
    )
}

