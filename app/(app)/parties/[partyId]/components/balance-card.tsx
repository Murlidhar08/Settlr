"use client";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PartyType } from "@/lib/generated/prisma/enums";
import { tran } from "@/lib/languages/i18n";
import { cn } from "@/lib/utils";
import clsx from "clsx";
import { Briefcase, CircleDot, Truck, Users } from "lucide-react";

interface BalanceCardProps {
  totalReceived: number;
  totalPaid: number;
  currency?: string;
  isInactive?: boolean;
  partyType?: PartyType | null;
}

const formatAmount = (amount: number) =>
  amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const getPartyTypeConfig = (type: PartyType) => {
  switch (type) {
    case PartyType.CUSTOMER:
      return {
        label: tran("parties.customers"),
        icon: Users,
        className: "border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-300 dark:border-sky-400/20",
      };
    case PartyType.SUPPLIER:
      return {
        label: tran("parties.suppliers"),
        icon: Truck,
        className: "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300 dark:border-amber-400/20",
      };
    case PartyType.EMPLOYEE:
      return {
        label: tran("parties.employees"),
        icon: Briefcase,
        className: "border-purple-500/20 bg-purple-500/10 text-purple-700 dark:text-purple-300 dark:border-purple-400/20",
      };
    case PartyType.OTHER:
      return {
        label: tran("parties.other"),
        icon: CircleDot,
        className: "border-muted-foreground/20 bg-muted text-muted-foreground",
      };
    default:
      return {
        label: String(type),
        icon: CircleDot,
        className: "border-border bg-muted/50 text-muted-foreground",
      };
  }
};

export function BalanceCard({
  totalReceived,
  totalPaid,
  currency,
  isInactive,
  partyType
}: BalanceCardProps) {
  const netBalance = totalReceived - totalPaid;

  const isToReceive = netBalance < 0;
  const isToPay = netBalance > 0;
  const isSettled = netBalance === 0;

  const label = isSettled
    ? tran("parties.settled")
    : isToReceive
      ? tran("parties.to_receive")
      : tran("parties.to_pay");

  const partyConfig = partyType ? getPartyTypeConfig(partyType) : null;
  const PartyIcon = partyConfig?.icon;

  return (
    <Card className={cn(
      "relative m-1 overflow-hidden rounded-2xl border border-border bg-card shadow-none transition-colors",
      isInactive && "grayscale-75"
    )}>
      {/* Accent bar */}
      <div
        className={clsx(
          "absolute inset-y-0 left-0 w-1.5",
          isToReceive
            ? "bg-emerald-600 dark:bg-emerald-400"
            : isToPay
              ? "bg-rose-600 dark:bg-rose-400"
              : "bg-muted"
        )}
      />

      {/* Top right corner party type */}
      {partyConfig && PartyIcon && (
        <div className="absolute top-5 right-5 sm:top-6 sm:right-6 z-20">
          <Badge
            variant="outline"
            className={cn(
              "h-7 gap-1.5 px-2.5 rounded-lg text-xs font-medium",
              partyConfig.className
            )}
          >
            <PartyIcon className="h-3.5 w-3.5 stroke-[1.5]" />
            <span>{partyConfig.label}</span>
          </Badge>
        </div>
      )}

      <div className="grid gap-6 px-6 py-7 sm:px-8 sm:py-8 lg:grid-cols-3 lg:gap-8 relative z-10">
        {/* Left content */}
        <div className="space-y-4 lg:col-span-2">
          <p className="text-xs font-medium text-muted-foreground">
            {label}
          </p>

          <h1
            className={clsx(
              "text-3xl font-semibold sm:text-4xl tracking-tight tabular-nums",
              isToReceive
                ? "text-emerald-600 dark:text-emerald-400"
                : isToPay
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-muted-foreground"
            )}
          >
            {currency}
            {formatAmount(Math.abs(netBalance))}
          </h1>

          <Separator className="lg:hidden opacity-40" />

          {/* Totals */}
          <div className="flex gap-10 pt-1">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs text-muted-foreground">
                {tran("parties.you_pay")}
              </span>
              <span className="text-lg font-semibold text-rose-600 dark:text-rose-400 tabular-nums">
                {currency}
                {formatAmount(totalPaid)}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-xs text-muted-foreground">
                {tran("parties.you_receive")}
              </span>
              <span className="text-lg font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {currency}
                {formatAmount(totalReceived)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
