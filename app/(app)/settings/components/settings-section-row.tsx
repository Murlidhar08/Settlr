"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function SettingsSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-2">
      <h2 className="text-xs font-medium text-muted-foreground px-1">
        {title}
      </h2>
      <div className="rounded-xl bg-card border border-border/70 shadow-xs divide-y divide-border/70 overflow-hidden">
        {children}
      </div>
    </section>
  );
}

export function SettingsRow({
  icon: Icon,
  label,
  labelClassName,
  iconContainerClassName,
  href,
  children,
}: {
  icon: React.ElementType;
  label: string;
  labelClassName?: string;
  iconContainerClassName?: string;
  href?: string;
  children?: React.ReactNode;
}) {
  const inner = (
    <>
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <span
          className={cn(
            "flex size-4 items-center justify-center text-muted-foreground shrink-0",
            iconContainerClassName
          )}
        >
          <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
        </span>
        <span className={cn("text-sm font-medium text-foreground truncate", labelClassName)}>
          {label}
        </span>
      </div>

      <div className="flex items-center shrink-0">
        {href ? (
          <ChevronRight
            className="size-4 text-muted-foreground"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        ) : (
          children
        )}
      </div>
    </>
  );

  if (href) {
    return (
      <Link
        href={href as any}
        className="flex items-center justify-between gap-4 px-5 h-14 hover:bg-muted/40 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        {inner}
      </Link>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3 sm:py-0 sm:h-14">
      {inner}
    </div>
  );
}
