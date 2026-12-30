"use client";

import { cn } from "@/lib/utils";
import type { Route } from "next";
import Link from "next/link";
import { ReactNode } from "react";

interface StatusCardProps {
  title: string;
  amount: ReactNode;
  subtitle: string;
  icon: ReactNode;
  positive?: boolean;
  delayClass?: string;
  redirectUrl?: Route | string;
  onClick?: () => void;
}

export function StatusCard({
  title,
  amount,
  subtitle,
  icon,
  positive,
  delayClass,
  redirectUrl,
  onClick,
}: StatusCardProps) {
  const cardClassName = cn(
    "block rounded-2xl border border-border bg-card p-5 sm:p-6 transition-colors hover:bg-muted/30",
    redirectUrl || onClick ? "cursor-pointer" : "cursor-default",
    delayClass
  );

  const cardContent = (
    <>
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <p className="text-xs font-medium text-muted-foreground">{title}</p>
          <div
            className={cn(
              "text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums leading-none",
              positive ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
            )}
          >
            {amount}
          </div>
        </div>

        <div
          className={cn(
            "h-9 w-9 shrink-0 flex items-center justify-center rounded-lg border border-border/60 bg-muted/40",
            positive ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
          )}
        >
          {icon}
        </div>
      </div>

      <div className="mt-5 pt-3 border-t border-border/50 flex items-center gap-2 text-xs text-muted-foreground">
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full shrink-0",
            positive ? "bg-emerald-600 dark:bg-emerald-400" : "bg-rose-600 dark:text-rose-400"
          )}
        />
        <span>{subtitle}</span>
      </div>
    </>
  );

  if (redirectUrl) {
    return (
      <Link href={redirectUrl as Route} className={cardClassName} onClick={onClick}>
        {cardContent}
      </Link>
    );
  }

  return (
    <div className={cardClassName} onClick={onClick}>
      {cardContent}
    </div>
  );
}
