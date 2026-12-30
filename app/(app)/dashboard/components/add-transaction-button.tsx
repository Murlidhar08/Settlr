"use client"

import { FooterButtons } from "@/components/footer-buttons";
import { AddTransactionModal } from "@/components/transaction/add-transaction-modal";
import { Button } from "@/components/ui/button";
import { tran } from "@/lib/languages/i18n";
import { TransactionDirection } from "@/types/transaction/TransactionDirection";
import { Plus } from "lucide-react";

export function AddTransactionButton() {
  return (
    <FooterButtons>
      <AddTransactionModal
        title={tran("cashbook.new_entry")}
        direction={TransactionDirection.OUT}
        path="/cashbook"
      >
        <Button className="h-11 w-11 md:w-auto md:px-5 rounded-xl md:gap-2 font-medium bg-primary text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 p-0 md:py-2">
          <Plus className="h-4 w-4 stroke-[1.5]" />
          <span className="hidden md:inline text-sm">
            {tran("cashbook.add_entry")}
          </span>
        </Button>
      </AddTransactionModal>
    </FooterButtons>
  );
}
