"use client";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { tran } from "@/lib/languages/i18n";
import { cn } from "@/lib/utils";
import { format, parseISO } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar as CalendarIcon, Loader2, Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { DateRange } from "react-day-picker";

export type CashbookPeriod = "month" | "year" | "all";

export default function CashFilters({
  activePeriod,
  effectiveStartDate,
  effectiveEndDate,
  isDefaultToday,
}: {
  activePeriod?: CashbookPeriod;
  effectiveStartDate?: string;
  effectiveEndDate?: string;
  isDefaultToday: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentSearch = searchParams.get("search") || "";
  const urlStartDate = searchParams.get("startDate") || undefined;
  const urlEndDate = searchParams.get("endDate") || undefined;

  const initialDateFrom = urlStartDate ?? (isDefaultToday ? effectiveStartDate : undefined);
  const initialDateTo = urlEndDate ?? (isDefaultToday ? effectiveEndDate : undefined);

  const [searchValue, setSearchValue] = useState(currentSearch);

  // Optimistic states for instant feedback while preserving URL params
  const [optPeriod, setOptPeriod] = useState<CashbookPeriod | undefined>(activePeriod);
  const [optDateRange, setOptDateRange] = useState<{ from?: string; to?: string }>({
    from: initialDateFrom,
    to: initialDateTo,
  });

  // Sync optimistic states with URL / server-resolved state
  useEffect(() => {
    setOptPeriod(activePeriod);
  }, [activePeriod]);

  useEffect(() => {
    setOptDateRange({
      from: urlStartDate ?? (isDefaultToday ? effectiveStartDate : undefined),
      to: urlEndDate ?? (isDefaultToday ? effectiveEndDate : undefined),
    });
  }, [urlStartDate, urlEndDate, isDefaultToday, effectiveStartDate, effectiveEndDate]);

  const periodItems = useMemo(
    () => [
      { value: "month" as const, label: tran("parties.current_month") },
      { value: "year" as const, label: tran("parties.year") },
      { value: "all" as const, label: tran("parties.all") },
    ],
    []
  );

  const updateFilters = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value) params.set(key, value);
        else params.delete(key);
      });

      const query = params.toString();
      const targetUrl = query ? `${pathname}?${query}` : pathname;

      startTransition(() => {
        router.push(targetUrl as any, { scroll: false });
      });
    },
    [pathname, router, searchParams]
  );

  // Date range label
  const getDateLabel = () => {
    const start = optDateRange.from;
    const end = optDateRange.to;

    if (!start) return tran("common.select_dates");
    if (!end || start === end) {
      return start === format(new Date(), "yyyy-MM-dd")
        ? tran("common.today")
        : format(parseISO(start), "dd MMM");
    }
    return `${format(parseISO(start), "dd MMM")} - ${format(parseISO(end), "dd MMM")}`;
  };

  const isDateActive = !optPeriod && Boolean(optDateRange.from || optDateRange.to);

  // Debounce search while preserving all other URL options
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== currentSearch) {
        updateFilters({ search: searchValue || null });
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchValue, currentSearch, updateFilters]);

  const handleResetToToday = () => {
    const today = format(new Date(), "yyyy-MM-dd");
    setOptPeriod(undefined);
    setOptDateRange({ from: today, to: today });
    updateFilters({
      period: null,
      startDate: null,
      endDate: null,
    });
  };

  return (
    <div className="mt-6 space-y-4">
      {/* Search */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative"
      >
        <div className="relative group">
          <Search
            className={cn(
              "absolute left-4 top-1/2 -translate-y-1/2 size-3.5 sm:size-4 transition-colors",
              isPending ? "text-primary animate-pulse" : "text-muted-foreground"
            )}
          />
          <Input
            placeholder={tran("common.search_cashbook")}
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="h-10 sm:h-12 rounded-2xl pl-10 sm:pl-11 pr-10 sm:pr-11 bg-muted/30 border-2 border-transparent focus:border-primary/20 focus:bg-background transition-all shadow-sm font-medium text-xs sm:text-sm"
          />
          <AnimatePresence>
            {searchValue && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                onClick={() => setSearchValue("")}
                className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1 hover:bg-muted rounded-full"
              >
                <X size={14} />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Date control (left) & Period select (right) */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 pb-1"
      >
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <Popover>
            <PopoverTrigger
              render={
                <Button
                  variant={isDateActive ? "default" : "secondary"}
                  size="sm"
                  className={cn(
                    "rounded-xl gap-1.5 sm:gap-2 font-bold uppercase tracking-widest text-[9px] sm:text-[10px] h-9 sm:h-10 max-w-full min-w-0 transition-all",
                    isDateActive
                      ? "px-3.5 sm:px-5 shadow-lg shadow-primary/20"
                      : "px-3 sm:px-4 bg-muted/40 hover:bg-muted"
                  )}
                >
                  <CalendarIcon
                    size={14}
                    className={cn("shrink-0", isPending && isDateActive && "animate-pulse")}
                  />
                  <span className="truncate">{getDateLabel()}</span>
                </Button>
              }
            />

            <PopoverContent
              className="w-auto p-0 rounded-3xl overflow-hidden shadow-2xl border-0"
              align="start"
            >
              <Calendar
                mode="range"
                selected={
                  {
                    from: optDateRange.from ? parseISO(optDateRange.from) : undefined,
                    to: optDateRange.to ? parseISO(optDateRange.to) : undefined,
                  } as DateRange
                }
                onSelect={(range) => {
                  const start = range?.from ? format(range.from, "yyyy-MM-dd") : null;
                  const end = range?.to ? format(range.to, "yyyy-MM-dd") : null;
                  if (start || end) {
                    setOptPeriod(undefined);
                    setOptDateRange({ from: start || undefined, to: end || undefined });
                    updateFilters({
                      period: null,
                      startDate: start,
                      endDate: end,
                    });
                  } else {
                    handleResetToToday();
                  }
                }}
              />
            </PopoverContent>
          </Popover>

          <AnimatePresence>
            {(urlStartDate || urlEndDate) && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5, x: -10 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.5, x: -10 }}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleResetToToday}
                  className="rounded-full shrink-0 h-8 w-8 text-muted-foreground hover:bg-muted"
                  aria-label="Reset to today"
                >
                  <X size={14} />
                </Button>
              </motion.div>
            )}
          </AnimatePresence>

          {isPending && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Loader2 className="size-4 text-primary animate-spin shrink-0" />
            </motion.div>
          )}
        </div>

        <Select
          items={periodItems}
          value={optPeriod ?? null}
          onValueChange={(val) => {
            if (!val) {
              handleResetToToday();
              return;
            }
            const nextPeriod = val as CashbookPeriod;
            setOptPeriod(nextPeriod);
            setOptDateRange({});
            updateFilters({
              period: nextPeriod,
              startDate: null,
              endDate: null,
            });
          }}
        >
          <SelectTrigger
            className={cn(
              "h-9 sm:h-10 rounded-xl px-3 sm:px-4 font-bold uppercase tracking-widest text-[9px] sm:text-[10px] shadow-none focus-visible:ring-1 shrink-0 w-38 sm:w-44 transition-all",
              optPeriod
                ? "bg-primary/10 text-primary border-primary/20"
                : "bg-muted/40 hover:bg-muted text-foreground border-transparent"
            )}
          >
            <SelectValue placeholder="Period" />
          </SelectTrigger>
          <SelectContent align="end" className="rounded-2xl border-muted/20 shadow-xl">
            {periodItems.map((item) => (
              <SelectItem
                key={item.value}
                value={item.value}
                className="rounded-xl text-xs font-semibold"
              >
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </motion.div>
    </div>
  );
}
