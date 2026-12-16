"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRouter } from "next/navigation";
import { useMemo } from "react";

import { tran } from "@/lib/languages/i18n";
import { cn } from "@/lib/utils";
import { getInitials } from "@/utility/common-function";
import { formatAmount } from "@/utility/transaction";

const getRandomAvatarColor = () => {
  const hue = Math.floor(Math.random() * 360)
  return `hsl(${hue}, 70%, 45%)`
}

interface PartyItemProps {
  id: string
  name: string
  amount: number
  subtitle?: string
  avatarUrl?: string
  color?: string | null
  textColor?: string | null
  isActive?: boolean
}

const PartyItem = ({
  id,
  name,
  amount,
  subtitle,
  avatarUrl,
  color,
  textColor,
  isActive = true,
}: PartyItemProps) => {
  const router = useRouter()
  const avatarColor = useMemo(() => color || getRandomAvatarColor(), [color])
  const isTemp = id.toString().startsWith("temp-id");

  const isToReceive = amount < 0
  const isSettled = amount === 0

  const status = isSettled
    ? tran("parties.settled")
    : isToReceive
      ? tran("parties.to_receive")
      : tran("parties.to_pay");

  return (
    <>
      <div
        onClick={() => !isTemp && router.push(`/parties/${id}`)}
        style={color ? { borderColor: `${color}35` } : undefined}
        className={cn(
          "group relative flex items-center gap-4 rounded-[2rem] border-2 border-primary/10 bg-background p-4 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.07)] dark:shadow-none dark:bg-muted/10 transition-all hover:border-primary/30 hover:bg-muted/5 hover:-translate-y-1 active:scale-[0.98] cursor-pointer",
          !isActive && "grayscale-100",
          isTemp && "grayscale-100 cursor-default"
        )}
      >
        <div className="relative">
          <Avatar className="h-14 w-14 ring-2 ring-background shadow-sm transition-transform duration-500 group-hover:scale-105">
            {avatarUrl ? (
              <AvatarImage src={avatarUrl} alt={name} className="object-cover" />
            ) : (
              <AvatarFallback
                className="font-black text-white text-lg transition-colors group-hover:brightness-110"
                style={{
                  backgroundColor: avatarColor,
                  color: textColor || "#ffffff",
                }}
              >
                {getInitials(name)}
              </AvatarFallback>
            )}
          </Avatar>
          <div className={cn(
            "absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-background p-1 shadow-sm transition-opacity",
            color ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          )}>
            <div
              className="h-full w-full rounded-full bg-primary"
              style={color ? { backgroundColor: color } : undefined}
            />
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-0.5">
          <p
            className="truncate font-black text-lg tracking-tight group-hover:text-primary transition-colors"
            style={textColor ? { color: textColor } : undefined}
          >
            {name}
          </p>
          {subtitle && (
            <div className="flex items-center gap-2">
              <span className="truncate text-[10px] font-black text-muted-foreground/50 uppercase tracking-[0.15em]">
                {subtitle}
              </span>
            </div>
          )}
        </div>

        <div className="text-right flex flex-col items-end gap-1.5">
          <p
            className={`font-black text-xl tracking-tighter tabular-nums ${isSettled
              ? "text-muted-foreground/40"
              : isToReceive
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-rose-600 dark:text-rose-400"
              }`}
          >
            {formatAmount(Math.abs(amount))}
          </p>

          <span
            className={`inline-flex items-center rounded-xl px-3 py-1 text-[9px] font-black uppercase tracking-[0.2em] transition-colors ${isSettled
              ? "bg-muted text-muted-foreground/60"
              : isToReceive
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : "bg-rose-500/10 text-rose-600 dark:text-rose-400"
              }`}
          >
            {status}
          </span>
        </div>
      </div>
    </>
  )
}


export { PartyItem };

