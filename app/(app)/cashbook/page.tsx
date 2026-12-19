import { FooterButtons } from "@/components/footer-buttons";
import { AddTransactionModal } from "@/components/transaction/add-transaction-modal";
import { Button } from "@/components/ui/button";
import { Language, t } from "@/lib/languages/i18n";
import { getUserConfig } from "@/lib/user-config";
import { TransactionDirection } from "@/types/transaction/TransactionDirection";
import { endOfMonth, endOfYear, format, startOfMonth, startOfYear } from "date-fns";
import { Plus } from "lucide-react";
import { Suspense } from "react";
import CashFilters, { type CashbookPeriod } from "./components/cash-filters";
import { CashbookContent } from "./components/cashbook-content";
import { CashbookSkeleton } from "./components/cashbook-skeleton";

interface CashbookPageProps {
  searchParams: Promise<{
    search?: string;
    period?: string;
    startDate?: string;
    endDate?: string;
  }>;
}

const VALID_PERIODS: CashbookPeriod[] = ["month", "year", "all"];

function parsePeriod(value?: string): CashbookPeriod | undefined {
  if (value && VALID_PERIODS.includes(value as CashbookPeriod)) {
    return value as CashbookPeriod;
  }
  return undefined;
}

export default async function CashbookPage({ searchParams }: CashbookPageProps) {
  const params = await searchParams;
  const now = new Date();
  const today = format(now, "yyyy-MM-dd");
  const userConfig = await getUserConfig();
  const lang = (userConfig?.language || "en") as Language;

  const hasCustomDateRange = Boolean(params.startDate || params.endDate);
  const activePeriod = hasCustomDateRange ? undefined : parsePeriod(params.period);
  const isDefaultToday = !hasCustomDateRange && !activePeriod;

  let effectiveStartDate: string | undefined;
  let effectiveEndDate: string | undefined;

  if (hasCustomDateRange) {
    effectiveStartDate = params.startDate;
    effectiveEndDate = params.endDate;
  } else if (activePeriod === "month") {
    effectiveStartDate = format(startOfMonth(now), "yyyy-MM-dd");
    effectiveEndDate = format(endOfMonth(now), "yyyy-MM-dd");
  } else if (activePeriod === "year") {
    effectiveStartDate = format(startOfYear(now), "yyyy-MM-dd");
    effectiveEndDate = format(endOfYear(now), "yyyy-MM-dd");
  } else if (isDefaultToday) {
    effectiveStartDate = today;
    effectiveEndDate = today;
  }

  return (
    <div className="w-full flex-1 bg-background">
      <div className="mx-auto w-full max-w-4xl">
        <CashFilters
          activePeriod={activePeriod}
          effectiveStartDate={effectiveStartDate}
          effectiveEndDate={effectiveEndDate}
          isDefaultToday={isDefaultToday}
        />

        <Suspense
          key={`${params.search ?? ""}-${activePeriod ?? (isDefaultToday ? "today" : "custom")}-${effectiveStartDate ?? ""}-${effectiveEndDate ?? ""}`}
          fallback={<CashbookSkeleton />}
        >
          <CashbookContent
            search={params.search}
            startDate={effectiveStartDate}
            endDate={effectiveEndDate}
          />
        </Suspense>
      </div>

      <FooterButtons>
        <AddTransactionModal
          title={t("cashbook.new_entry", lang)}
          direction={TransactionDirection.OUT}
          path="/cashbook"
        >
          <Button className="h-14 w-14 md:w-auto md:px-12 rounded-full md:gap-3 font-semibold uppercase bg-primary text-white shadow-lg shadow-primary/30 transition-all hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 p-0 md:py-2">
            <Plus className="size-6 sm:size-5" />
            <span className="hidden md:block text-center font-black tracking-[0.2em] text-sm">
              {t("cashbook.add_entry", lang)}
            </span>
          </Button>
        </AddTransactionModal>
      </FooterButtons>
    </div>
  );
}



