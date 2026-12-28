"use client"

import { getFinancialAccounts } from "@/actions/financial-account.actions"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CategoryType, FinancialAccountType } from "@/lib/generated/prisma/enums"
import { cn } from "@/lib/utils"
import { useMoveTransaction } from "@/tanstacks/cashbook"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeftRight, ArrowRight, ArrowUpDown, CheckCircle2, Loader2, Tag, User, Wallet } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

interface MoveTransactionModalProps {
  transaction: {
    id: string
    fromAccountId: string
    toAccountId: string
    fromAccount?: { id?: string; name: string; type: string; party?: { id: string; name: string } | null }
    toAccount?: { id?: string; name: string; type: string; party?: { id: string; name: string } | null }
    party?: { id?: string; name: string } | null
  }
  open: boolean
  onOpenChange: (open: boolean) => void
}

const EMPTY_ACCOUNTS: any[] = []

function getAccountDisplayName(acc: any): string {
  if (!acc) return ""
  if (acc.type === FinancialAccountType.PARTY && acc.party?.name) {
    return acc.party.name
  }
  return acc.name
}

function getAccountBadge(acc: any) {
  if (acc.type === FinancialAccountType.MONEY) {
    return acc.moneyType || "MONEY"
  }
  if (acc.type === FinancialAccountType.PARTY) {
    return `PARTY • ${acc.partyType || "ACCOUNT"}`
  }
  return `CATEGORY • ${acc.categoryType || "OTHER"}`
}

function getAccountIcon(type: string) {
  if (type === FinancialAccountType.PARTY) return <User size={14} className="text-blue-500 shrink-0" />
  if (type === FinancialAccountType.CATEGORY) return <Tag size={14} className="text-amber-500 shrink-0" />
  return <Wallet size={14} className="text-emerald-500 shrink-0" />
}

export function MoveTransactionModal({
  transaction,
  open,
  onOpenChange,
}: MoveTransactionModalProps) {
  const router = useRouter()
  const moveMutation = useMoveTransaction()

  const { data: allAccounts = EMPTY_ACCOUNTS, isLoading: loadingAccounts } = useQuery({
    queryKey: ["financial-accounts"],
    queryFn: () => getFinancialAccounts(),
    enabled: open,
  })

  const [fromAccountId, setFromAccountId] = useState(transaction.fromAccountId)
  const [toAccountId, setToAccountId] = useState(transaction.toAccountId)

  useEffect(() => {
    if (open) {
      setFromAccountId(transaction.fromAccountId)
      setToAccountId(transaction.toAccountId)
    }
  }, [open, transaction.fromAccountId, transaction.toAccountId])

  const groupedAccounts = useMemo(() => {
    const money = allAccounts.filter((a) => a.type === FinancialAccountType.MONEY)
    const parties = allAccounts.filter((a) => a.type === FinancialAccountType.PARTY)
    const categories = allAccounts.filter((a) => a.type === FinancialAccountType.CATEGORY)
    return { money, parties, categories }
  }, [allAccounts])

  const selectedFrom = allAccounts.find((a) => a.id === fromAccountId) || transaction.fromAccount
  const selectedTo = allAccounts.find((a) => a.id === toAccountId) || transaction.toAccount

  const isUnchanged =
    fromAccountId === transaction.fromAccountId && toAccountId === transaction.toAccountId

  const handleSwap = () => {
    setFromAccountId(toAccountId)
    setToAccountId(fromAccountId)
  }

  const handleMove = () => {
    if (!fromAccountId || !toAccountId) {
      return toast.error("Please select both source and destination accounts")
    }
    if (fromAccountId === toAccountId) {
      return toast.error("Source and destination accounts cannot be the same")
    }

    if (
      selectedFrom?.type === FinancialAccountType.CATEGORY &&
      selectedTo?.type === FinancialAccountType.CATEGORY
    ) {
      if (
        selectedFrom.categoryType === CategoryType.ADJUSTMENT &&
        selectedTo.categoryType === CategoryType.ADJUSTMENT
      ) {
        return toast.error("Direct transfers between two adjustment accounts are not allowed")
      }
      if (
        selectedFrom.categoryType !== CategoryType.ADJUSTMENT &&
        selectedTo.categoryType !== CategoryType.ADJUSTMENT
      ) {
        return toast.error("Direct Category to Category transfers are only allowed for Adjustments")
      }
    }

    moveMutation.mutate(
      {
        transactionId: transaction.id,
        fromAccountId,
        toAccountId,
      },
      {
        onSuccess: () => {
          toast.success("Transaction moved successfully", {
            icon: <CheckCircle2 className="h-4 w-4 text-emerald-500" />,
          })
          onOpenChange(false)
          router.refresh()
        },
        onError: (err: any) => {
          toast.error(err?.message || "Failed to move transaction")
        },
      }
    )
  }

  const renderAccountGroups = (excludedId: string) => (
    <>
      {groupedAccounts.money.length > 0 && (
        <SelectGroup>
          <SelectLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 px-2 py-1.5">
            Money Accounts
          </SelectLabel>
          {groupedAccounts.money
            .filter((acc) => acc.id !== excludedId)
            .map((acc) => (
              <SelectItem key={acc.id} value={acc.id} className="py-2 px-3 rounded-xl cursor-pointer">
                <div className="flex items-center gap-2.5">
                  {getAccountIcon(acc.type)}
                  <div className="flex flex-col text-left">
                    <span className="font-bold text-sm">{getAccountDisplayName(acc)}</span>
                    <span className="text-[10px] text-muted-foreground/80">{getAccountBadge(acc)}</span>
                  </div>
                </div>
              </SelectItem>
            ))}
        </SelectGroup>
      )}

      {groupedAccounts.parties.length > 0 && (
        <SelectGroup>
          <SelectLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 px-2 py-1.5">
            Parties
          </SelectLabel>
          {groupedAccounts.parties
            .filter((acc) => acc.id !== excludedId)
            .map((acc) => (
              <SelectItem key={acc.id} value={acc.id} className="py-2 px-3 rounded-xl cursor-pointer">
                <div className="flex items-center gap-2.5">
                  {getAccountIcon(acc.type)}
                  <div className="flex flex-col text-left">
                    <span className="font-bold text-sm">{getAccountDisplayName(acc)}</span>
                    <span className="text-[10px] text-muted-foreground/80">{getAccountBadge(acc)}</span>
                  </div>
                </div>
              </SelectItem>
            ))}
        </SelectGroup>
      )}

      {groupedAccounts.categories.length > 0 && (
        <SelectGroup>
          <SelectLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 px-2 py-1.5">
            Categories
          </SelectLabel>
          {groupedAccounts.categories
            .filter((acc) => acc.id !== excludedId)
            .map((acc) => (
              <SelectItem key={acc.id} value={acc.id} className="py-2 px-3 rounded-xl cursor-pointer">
                <div className="flex items-center gap-2.5">
                  {getAccountIcon(acc.type)}
                  <div className="flex flex-col text-left">
                    <span className="font-bold text-sm">{getAccountDisplayName(acc)}</span>
                    <span className="text-[10px] text-muted-foreground/80">{getAccountBadge(acc)}</span>
                  </div>
                </div>
              </SelectItem>
            ))}
        </SelectGroup>
      )}
    </>
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-2rem)] max-w-lg max-h-[90dvh] overflow-y-auto rounded-3xl p-4 sm:p-6">
        <DialogHeader>
          <div className="flex items-center gap-3 pr-6">
            <div className="h-10 w-10 shrink-0 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <ArrowLeftRight size={20} />
            </div>
            <div className="text-left min-w-0">
              <DialogTitle className="text-lg sm:text-xl font-black tracking-tight">
                Move Transaction
              </DialogTitle>
              <DialogDescription className="text-xs font-medium">
                Reassign this transaction to another account or party
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* From Account */}
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-[0.15em] text-muted-foreground/70">
              From Account (Origin)
            </Label>
            <Select
              value={fromAccountId}
              onValueChange={(val) => val && setFromAccountId(val)}
              disabled={loadingAccounts}
            >
              <SelectTrigger className="h-13 w-full rounded-2xl border-2 px-4 text-sm font-bold bg-background">
                <SelectValue placeholder={loadingAccounts ? "Loading accounts..." : "Select source account"}>
                  {getAccountDisplayName(selectedFrom)}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="rounded-2xl shadow-xl max-h-72">
                {renderAccountGroups(toAccountId)}
              </SelectContent>
            </Select>
          </div>

          {/* Swap Button */}
          <div className="flex justify-center -my-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSwap}
              disabled={loadingAccounts || !fromAccountId || !toAccountId}
              className="h-8 px-3 rounded-full text-[10px] font-black uppercase tracking-widest gap-1.5 border-dashed"
            >
              <ArrowUpDown size={12} />
              Swap
            </Button>
          </div>

          {/* To Account */}
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-[0.15em] text-muted-foreground/70">
              To Account (Destination)
            </Label>
            <Select
              value={toAccountId}
              onValueChange={(val) => val && setToAccountId(val)}
              disabled={loadingAccounts}
            >
              <SelectTrigger className="h-13 w-full rounded-2xl border-2 px-4 text-sm font-bold bg-background">
                <SelectValue placeholder={loadingAccounts ? "Loading accounts..." : "Select destination account"}>
                  {getAccountDisplayName(selectedTo)}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="rounded-2xl shadow-xl max-h-72">
                {renderAccountGroups(fromAccountId)}
              </SelectContent>
            </Select>
          </div>

          {/* Pathway Preview */}
          <div className="rounded-2xl border bg-muted/20 p-3.5 space-y-2">
            <p className="text-[10px] font-black uppercase tracking-[0.15em] text-muted-foreground/60">
              Pathway Preview
            </p>
            <div className="flex items-center justify-between gap-2 text-xs font-bold">
              <span className={cn("truncate flex-1", fromAccountId !== transaction.fromAccountId && "text-primary")}>
                {getAccountDisplayName(selectedFrom) || "—"}
              </span>
              <ArrowRight size={14} className="shrink-0 text-muted-foreground" />
              <span className={cn("truncate flex-1 text-right", toAccountId !== transaction.toAccountId && "text-primary")}>
                {getAccountDisplayName(selectedTo) || "—"}
              </span>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 md:gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={moveMutation.isPending}
            className="min-h-11 rounded-2xl font-bold flex-1"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleMove}
            disabled={loadingAccounts || moveMutation.isPending || isUnchanged}
            className="min-h-11 rounded-2xl font-bold flex-1 gap-2"
          >
            {moveMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Moving...
              </>
            ) : (
              "Move Transaction"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
