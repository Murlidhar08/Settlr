"use client";

import { useNavItems } from "@/components/navbar/use-nav-items";
import type { TabItem } from "@/components/navbar/tab-item";
import { DEFAULT_CONFIG } from "@/lib/config/repo";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MobileNavItem } from "./mobile-nav-item";

export interface AppMobileTabProps {
  /**
   * Navigation items to render in the mobile bottom navigation bar.
   * If omitted or empty, defaults to the system navigation items (`useNavItems()`).
   */
  navItems?: (TabItem & { active?: boolean })[];
  /**
   * Callback invoked when a tab is selected.
   */
  onChange?: (value: string) => void;
  /**
   * When true, the mobile tab is hidden.
   */
  hidden?: boolean;
  /**
   * Additional CSS classes for the nav element.
   */
  className?: string;
  /**
   * Whether to show the bottom gradient shade behind the mobile tab bar (defaults to true).
   */
  showShade?: boolean;
}

/**
 * Simple mobile bottom navigation bar component.
 */
export function AppMobileTab({
  navItems: customNavItems,
  onChange,
  hidden = false,
  className,
  showShade = true,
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
    <>
      <div className="fixed bottom-2 left-0 right-0 z-50 flex justify-center lg:hidden px-6">
        <nav
          className={cn(
            "w-full max-w-110 h-16 p-2 bg-background/70 dark:bg-card/60 backdrop-blur-3xl border border-border/50 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] dark:shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] rounded-3xl flex items-center justify-between relative overflow-hidden",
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

      {/* Mobile bottom shade */}
      {showShade && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-linear-to-t from-background via-background/80 to-transparent h-32 pointer-events-none lg:hidden opacity-80" />
      )}
    </>
  );
}
