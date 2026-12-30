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
  Check,
  ChevronDown,
  HardDrive,
  LayoutDashboard,
  Settings,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

interface AdminNavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const navItems: AdminNavItem[] = [
  { title: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { title: "Users", href: "/admin/user", icon: Users },
  { title: "Storage", href: "/admin/storage", icon: HardDrive },
  { title: "Settings", href: "/admin/settings", icon: Settings },
];

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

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
      {/* Mobile section dropdown */}
      <div className="lg:hidden shrink-0 px-4 py-3 bg-background border-b border-border/70 sticky top-0 z-20">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                aria-label="Select admin section"
                className="group w-full h-10 flex items-center justify-between gap-3 px-3 rounded-lg border border-border/80 bg-card hover:bg-muted/50 text-foreground text-sm font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex items-center gap-2.5 min-w-0 truncate">
                  <ActiveIcon className="size-4 text-primary shrink-0" strokeWidth={1.5} />
                  <span className="truncate">{activeItem.title}</span>
                </span>
                <ChevronDown
                  className="size-4 text-muted-foreground shrink-0 transition-transform duration-150 group-aria-expanded:rotate-180"
                  strokeWidth={1.5}
                />
              </button>
            }
          />
          <DropdownMenuContent
            align="start"
            sideOffset={6}
            className="w-(--anchor-width) min-w-56 p-1 rounded-xl border border-border/80 shadow-md bg-popover text-popover-foreground z-50"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.href === activeItem.href;

              return (
                <DropdownMenuItem
                  key={item.href}
                  onClick={() => router.push(item.href as any)}
                  className={cn(
                    "flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-sm cursor-pointer select-none",
                    isActive
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-foreground hover:bg-muted focus:bg-muted focus:text-foreground"
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0 truncate">
                    <Icon
                      className={cn(
                        "size-4 shrink-0",
                        isActive ? "text-primary" : "text-muted-foreground"
                      )}
                      strokeWidth={1.5}
                    />
                    <span className="truncate">{item.title}</span>
                  </span>
                  {isActive && (
                    <Check className="size-4 text-primary shrink-0" strokeWidth={1.75} />
                  )}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border lg:w-56 lg:shrink-0">
        <div className="lg:sticky lg:top-0 px-3 py-4 space-y-1 overflow-y-auto">
          <div className="px-3 pb-2">
            <span className="text-xs font-medium text-muted-foreground">
              Admin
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
                  "relative flex items-center gap-2.5 px-3 h-9 rounded-lg text-sm transition-[color,background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring select-none",
                  isActive
                    ? "text-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60 font-normal"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="adminSidebarActiveBg"
                    transition={{ duration: 0.22, ease: EASE_OUT }}
                    className="absolute inset-0 rounded-lg bg-primary/10 border border-primary/20 z-0"
                  />
                )}

                <Icon
                  className={cn(
                    "relative z-10 size-4 shrink-0 transition-colors duration-150",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )}
                  strokeWidth={1.5}
                />
                <span className="relative z-10 truncate">{item.title}</span>
              </Link>
            );
          })}
        </div>
      </aside>
    </>
  );
}
