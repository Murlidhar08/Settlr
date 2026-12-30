import { Plus } from "lucide-react";
import { Suspense } from "react";

import { FooterButtons } from "@/components/footer-buttons";
import { Button } from "@/components/ui/button";
import { PartyType } from "@/lib/generated/prisma/enums";
import { Language, t } from "@/lib/languages/i18n";
import { getUserConfig } from "@/lib/user-config";
import { AddPartiesModal } from "./add-parties-modal";
import BalanceCard from "./balance-card";
import { PartyList } from "./party-list";

interface PartyListProp {
  partyType: PartyType;
  search?: string;
  includeInactive?: boolean;
  period?: 'month' | 'year' | 'all';
}

export default async function CustomersTab({ partyType, search, includeInactive = false, period = 'all' }: PartyListProp) {
  const userConfig = await getUserConfig();
  const lang = (userConfig?.language || "en") as Language;

  return (
    <main className="flex-1 w-full space-y-4">
      <Suspense fallback={<div className="h-28 w-full animate-pulse rounded-2xl bg-muted/20 border border-muted/30" />}>
        <BalanceCard
          partyType={partyType}
          search={search}
          includeInactive={includeInactive}
          period={period}
        />
      </Suspense>

      <p className="text-sm font-medium text-muted-foreground">
        {t("parties.recently_active", lang)}
      </p>

      <Suspense fallback={
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 w-full animate-pulse rounded-xl bg-muted/20 border border-muted/30" />
          ))}
        </div>
      }>
        <PartyList
          partyType={partyType}
          search={search}
          includeInactive={includeInactive}
          period={period}
        />
      </Suspense>

      <FooterButtons>
        <AddPartiesModal type={partyType}>
          <Button className="h-11 w-11 md:w-auto md:px-5 rounded-xl md:gap-2 font-medium bg-primary text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 p-0 md:py-2">
            <Plus className="h-4 w-4 stroke-[1.5]" />
            <span className="hidden md:inline text-sm">
              {partyType === PartyType.CUSTOMER ? t("parties.add_new_customer", lang) :
                partyType === PartyType.SUPPLIER ? t("parties.add_new_supplier", lang) :
                  partyType === PartyType.EMPLOYEE ? t("parties.add_new_employee", lang) :
                    t("parties.add_new_party", lang)}
            </span>
          </Button>
        </AddPartiesModal>
      </FooterButtons>
    </main>
  );
}

