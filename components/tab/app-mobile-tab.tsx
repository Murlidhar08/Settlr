"use client";

import { useNavItems } from "@/components/navbar/use-nav-items";
import type { TabItem } from "@/components/navbar/tab-item";
import { DEFAULT_CONFIG } from "@/lib/config/repo";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MobileNavItem } from "./mobile-nav-item";

export interface AppMobileTabProps {
  navItems?: (TabItem & { active?: boolean })[];
  onChange?: (value: string) => void;
  hidden?: boolean;
  className?: string;
  showShade?: boolean;
}

export function AppMobileTab({
  navItems: customNavItems,
  onChange,
  hidden = false,
  className,
}: AppMobileTabProps = {}) {
  const pathname = usePathname();
  const defaultNavItems = useNavItems();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !DEFAULT_CONFIG.BOTTOM_NAV || hidden) {
    return null;
  }

  const navItems =
    customNavItems && customNavItems.length > 0
      ? customNavItems
      : defaultNavItems;

  return (
    <div className="fixed bottom-4 left-0 right-0 z-50 flex justify-center lg:hidden px-4">
      <nav
        className={cn(
          "w-full max-w-md h-14 p-1 bg-card border border-border/70 shadow-sm rounded-xl flex items-center justify-between relative overflow-hidden",
          className
        )}
      >
        {navItems.map((item) => {
          const active =
            item.active !== undefined
              ? item.active
              : item.href
                ? pathname === item.href ||
                  (item.href !== "/" && pathname.startsWith(`${item.href}/`))
                : false;

          return (
            <MobileNavItem
              key={item.id || item.href || item.label}
              onChange={onChange}
              {...item}
              active={active}
            />
          );
        })}
      </nav>
    </div>
  );
}
