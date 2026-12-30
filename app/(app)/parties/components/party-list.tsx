"use client";

import { PartyType } from "@/lib/generated/prisma/enums";
import { tran } from "@/lib/languages/i18n";
import { useParties } from "@/tanstacks/parties";
import { Users } from "lucide-react";
import { PartyItem } from "./party-item";

interface PartyListProp {
  partyType: PartyType
  search?: string
  includeInactive?: boolean
  period?: 'month' | 'year' | 'all'
}

const PartyList = ({ partyType, search = "", includeInactive = false, period = 'all' }: PartyListProp) => {
  const { data: partyLst, isLoading: loading } = useParties(partyType, search, includeInactive, period);

  if (loading && !partyLst) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 w-full animate-pulse rounded-2xl bg-muted/40" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {partyLst?.map((item) => (
        <PartyItem
          key={item.id}
          id={item.id}
          name={item.name}
          subtitle={item.contactNo || tran("parties.no_contact")}
          amount={item.amount}
          avatarUrl={item.profileUrl || undefined}
          isActive={item.isActive}
        />
      ))}

      {!loading && !partyLst?.length && (
        <div className="flex flex-col items-center justify-center py-20 px-6 text-center space-y-3">
          <div className="h-12 w-12 bg-muted/40 border border-border rounded-xl flex items-center justify-center text-muted-foreground">
            <Users className="h-5 w-5 stroke-[1.5]" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-medium text-foreground">
              {tran("parties.no_parties_found", { type: partyType.toLowerCase() })}
            </h3>
            <p className="text-xs text-muted-foreground max-w-xs mx-auto">
              {tran("parties.no_results_search")}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export { PartyList };
