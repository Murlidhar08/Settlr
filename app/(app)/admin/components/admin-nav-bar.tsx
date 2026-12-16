"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import {
  CalendarDays,
  Check,
  ChevronDown,
  CreditCard,
  FilesIcon,
  Flame,
  Gamepad2,
  Layers,
  LayoutDashboard,
  LineChart,
  MessageCircle,
  Settings,
  ShieldCheck,
  Ticket,
  TicketPercent,
  Trophy,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

interface AdminNavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navItems: AdminNavItem[] = [
  { title: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { title: "Users", href: "/admin/user", icon: ShieldCheck },
  { title: "Storage", href: "/admin/storage", icon: FilesIcon },
  { title: "Settings", href: "/admin/settings", icon: Settings },
];

const NAV_SPRING = {
  type: "spring",
  stiffness: 420,
  damping: 34,
} as const;

export function AdminNavBar() {
  const pathname = usePathname();
  const router = useRouter();

  const activeItem =
    navItems.find(
      (item) =>
        pathname === item.href ||
        (item.href !== "/admin/dashboard" && pathname.startsWith(item.href))
    ) || navItems[0];

  const ActiveIcon = activeItem.icon;

  return (
    <>
      {/* 1. Small devices: Dropdown on top */}
      <div className="lg:hidden shrink-0 -mt-4 -mx-4 md:-mt-6 md:-mx-6 px-4 md:px-6 py-2.5 mb-4 md:mb-6 bg-card/95 dark:bg-[#0f1115]/95 backdrop-blur-md border-b border-border dark:border-zinc-800/80 sticky top-0 z-30 transition-colors">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                aria-label="Select admin section"
                className="group w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-border/80 bg-background hover:bg-muted/60 dark:bg-zinc-900/80 dark:hover:bg-zinc-800/60 text-foreground text-sm font-medium shadow-xs active:scale-[0.99] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0 truncate">
                  <div className="h-6 w-6 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <ActiveIcon className="h-3.5 w-3.5" />
                  </div>
                  <span className="truncate font-semibold text-foreground">
                    {activeItem.title}
                  </span>
                </div>
                <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 transition-transform duration-200 group-aria-expanded:rotate-180" />
              </button>
            }
          />
          <DropdownMenuContent
            align="start"
            sideOffset={6}
            className="w-(--anchor-width) min-w-55 p-1.5 rounded-2xl border border-border/80 shadow-xl bg-popover text-popover-foreground z-50"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.href === activeItem.href;

              return (
                <DropdownMenuItem
                  key={item.href}
                  onClick={() => router.push(item.href as any)}
                  className={cn(
                    "flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm border transition-colors cursor-pointer select-none",
                    isActive
                      ? "bg-emerald-500/10 text-emerald-950 dark:bg-zinc-800/90 dark:text-white font-semibold border-emerald-500/20 dark:border-zinc-700/60 shadow-xs"
                      : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/70 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800/40 font-medium"
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0 truncate">
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0 transition-colors",
                        isActive
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-muted-foreground dark:text-zinc-400"
                      )}
                    />
                    <span className="truncate">{item.title}</span>
                  </div>
                  {isActive && (
                    <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 ml-auto" />
                  )}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* 2. Large devices: Desktop fixed sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col",
          "bg-card/70 dark:bg-[#0f1115]/95 backdrop-blur-md text-muted-foreground dark:text-zinc-300",
          "border-r border-border/80 dark:border-zinc-800/80",
          "lg:w-64 lg:shrink-0"
        )}
      >
        <div className="lg:sticky lg:top-0 p-3.5 space-y-1 overflow-y-auto max-h-screen no-scrollbar">
          <div className="px-3 py-2 mb-1">
            <span className="text-[10px] font-black uppercase tracking-[0.18em] text-muted-foreground/70">
              Admin Console
            </span>
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.href === activeItem.href;

            return (
              <Link
                key={item.href}
                href={item.href as any}
                prefetch={true}
                className={cn(
                  "relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-semibold border border-transparent transition-colors duration-150 group cursor-pointer select-none",
                  isActive
                    ? "text-emerald-950 dark:text-white"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800/40"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="adminSidebarActiveBg"
                    transition={NAV_SPRING}
                    className="absolute inset-0 rounded-xl bg-emerald-500/10 dark:bg-zinc-800/90 border border-emerald-500/25 dark:border-zinc-700/60 shadow-xs z-0"
                  />
                )}

                <span
                  className={cn(
                    "relative z-10 h-7 w-7 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-150",
                    isActive
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      : "bg-muted/50 dark:bg-zinc-800/60 text-muted-foreground group-hover:text-foreground dark:text-zinc-400 dark:group-hover:text-zinc-200"
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="relative z-10 truncate">{item.title}</span>
              </Link>
            );
          })}
        </div>
      </aside>
    </>
  );
}
