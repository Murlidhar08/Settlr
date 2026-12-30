"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import Link from "next/link";
import React from "react";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export interface MobileNavItemProps {
  id?: string;
  icon?: React.ReactNode;
  label: string;
  active: boolean;
  href?: string;
  onChange?: (value: string) => void;
  badgeCount?: number;
  hidden?: boolean;
}

export function MobileNavItem({
  icon,
  label,
  active,
  href,
  onChange,
  badgeCount,
  hidden,
}: MobileNavItemProps) {
  if (hidden) return null;

  const isHash = href?.startsWith("#");

  const handleClick = (e: React.MouseEvent) => {
    if (isHash && href && onChange) {
      e.preventDefault();
      onChange(href.replace("#", ""));
    } else if (onChange && href) {
      onChange(href);
    }
  };

  return (
    <Link
      href={(href || "#") as any}
      onClick={handleClick}
      aria-label={label}
      className="relative flex-1 flex flex-col items-center justify-center gap-1 h-full rounded-lg transition-transform duration-100 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {active && (
        <motion.div
          layoutId="mobile-nav-active"
          className="absolute inset-0 bg-foreground/[0.06] dark:bg-white/[0.08] border border-border/60 rounded-lg z-0"
          transition={{ duration: 0.22, ease: EASE_OUT }}
        />
      )}

      <span
        className={cn(
          "relative z-10 flex items-center justify-center [&>svg]:size-4 transition-colors duration-150",
          active ? "text-primary" : "text-muted-foreground"
        )}
      >
        {icon}
        {!!badgeCount && (
          <span className="ml-1 font-mono text-xs tabular-nums text-muted-foreground">
            {badgeCount > 99 ? "99+" : badgeCount}
          </span>
        )}
      </span>
      <span
        className={cn(
          "relative z-10 text-xs leading-none transition-colors duration-150",
          active ? "text-foreground font-medium" : "text-muted-foreground"
        )}
      >
        {label}
      </span>
    </Link>
  );
}
