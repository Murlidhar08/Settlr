"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { WinkfoldAvatar } from "@/components/user/winkfold-avatar";
import { useRouter } from "next/navigation";

import { tran } from "@/lib/languages/i18n";
import { cn } from "@/lib/utils";
import { formatAmount } from "@/utility/transaction";

interface PartyItemProps {
  id: string
  name: string
  amount: number
  subtitle?: string
  avatarUrl?: string
  isActive?: boolean
}

const PartyItem = ({
  id,
  name,
  amount,
  subtitle,
  avatarUrl,
  isActive = true,
}: PartyItemProps) => {
  const router = useRouter()
  const isTemp = id.toString().startsWith("temp-id");

  const isToReceive = amount < 0
  const isSettled = amount === 0

  const status = isSettled
    ? tran("parties.settled")
    : isToReceive
      ? tran("parties.to_receive")
      : tran("parties.to_pay");

  return (
    <div
      onClick={() => !isTemp && router.push(`/parties/${id}`)}
      className={cn(
        "group relative flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:bg-muted/30 cursor-pointer",
        !isActive && "grayscale-100 opacity-70",
        isTemp && "grayscale-100 cursor-default"
      )}
    >
      <div className="relative shrink-0">
        <Avatar className="h-11 w-11 ring-1 ring-border/50">
          {avatarUrl ? (
            <AvatarImage src={avatarUrl} alt={name} className="object-cover" />
          ) : (
            <AvatarFallback className="overflow-hidden p-0">
              <WinkfoldAvatar name={name || id} />
            </AvatarFallback>
          )}
        </Avatar>
      </div>

      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="truncate font-medium text-base tracking-tight group-hover:text-primary transition-colors">
          {name}
        </p>
        {subtitle && (
          <p className="truncate text-xs text-muted-foreground">
            {subtitle}
          </p>
        )}
      </div>

      <div className="text-right flex flex-col items-end gap-1">
        <p
          className={cn(
            "font-semibold text-base tracking-tight tabular-nums",
            isSettled
              ? "text-muted-foreground"
              : isToReceive
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-rose-600 dark:text-rose-400"
          )}
        >
          {formatAmount(Math.abs(amount))}
        </p>

        <span
          className={cn(
            "inline-flex items-center gap-1.5 text-xs font-medium",
            isSettled
              ? "text-muted-foreground"
              : isToReceive
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-rose-600 dark:text-rose-400"
          )}
        >
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              isSettled
                ? "bg-muted-foreground/40"
                : isToReceive
                  ? "bg-emerald-600 dark:bg-emerald-400"
                  : "bg-rose-600 dark:bg-rose-400"
            )}
          />
          {status}
        </span>
      </div>
    </div>
  )
}

export { PartyItem };
