"use client";

import { useAppVersion } from "@/hooks/queries";
import { APP } from "@/lib/config/repo";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSidebar } from "../providers/sidebar-provider";
import { useNavItems } from "./use-nav-items";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const NavBar = () => {
  const { isCollapsed: collapsed } = useSidebar();
  const pathname = usePathname();
  const navItems = useNavItems();
  const { data: version } = useAppVersion();

  const displayVersion = `v${version || "0.0.1"}`;

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:fixed lg:inset-y-0 lg:z-40 lg:flex lg:flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border",
          "transition-[width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
          collapsed ? "w-16" : "w-64"
        )}
      >
        {/* Header aligned with AppHeader (h-16) */}
        <div
          className={cn(
            "flex items-center h-16 border-b border-sidebar-border shrink-0",
            collapsed ? "justify-center px-2" : "gap-3 px-4"
          )}
        >
          <div className="size-8 shrink-0 flex items-center justify-center rounded-lg border border-border/70 bg-background">
            <Image
              src="/images/logo/light_logo.png"
              alt={APP.NAME}
              width={20}
              height={20}
              className="dark:hidden"
            />
            <Image
              src="/images/logo/dark_logo.png"
              alt={APP.NAME}
              width={20}
              height={20}
              className="hidden dark:block"
            />
          </div>

          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-medium text-sidebar-foreground truncate leading-5">
                {APP.NAME}
              </span>
              <span className="font-mono text-xs text-muted-foreground tabular-nums leading-4">
                {displayVersion}
              </span>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 flex flex-col min-h-0 overflow-y-auto px-3 py-4">
          <div className="space-y-1">
            {navItems.map((item) => {
              const active =
                pathname === item.href ||
                pathname?.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href as any}
                  className={cn(
                    "group relative flex items-center rounded-lg text-sm transition-[color,background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "text-foreground font-medium"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground font-normal",
                    collapsed
                      ? "justify-center size-9 mx-auto"
                      : "gap-2.5 px-3 h-9"
                  )}
                >
                  {active && (
                    <motion.div
                      layoutId="mainSidebarActiveBg"
                      transition={{ duration: 0.22, ease: EASE_OUT }}
                      className="absolute inset-0 rounded-lg bg-foreground/[0.06] dark:bg-white/[0.08] border border-border/60 z-0"
                    />
                  )}

                  <span
                    className={cn(
                      "relative z-10 flex size-4 items-center justify-center shrink-0 transition-colors duration-150 [&>svg]:size-4",
                      active
                        ? "text-primary"
                        : "text-muted-foreground group-hover:text-foreground"
                    )}
                  >
                    {item.icon}
                  </span>

                  {!collapsed && (
                    <span className="relative z-10 truncate leading-5">
                      {item.label}
                    </span>
                  )}

                  {collapsed && (
                    <span className="fixed left-16 z-50 ml-2 px-2 py-1 bg-popover text-popover-foreground text-xs font-medium rounded-md border border-border/70 shadow-sm whitespace-nowrap pointer-events-none opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-[opacity,transform] duration-150">
                      {item.label}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>
      </aside>

      {/* Spacer matching sidebar width */}
      <div
        className={cn(
          "hidden lg:block shrink-0 transition-[width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
          collapsed ? "w-16" : "w-64"
        )}
      />
    </>
  );
};

export { NavBar };
