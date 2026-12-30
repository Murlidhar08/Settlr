"use client";

import { ArrowUpRight, HardDrive, Settings, UserPlus, Users } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";

interface QuickLink {
  title: string;
  href: Route;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  iconClass: string;
}

export function QuickNavigationGrid() {
  const links: QuickLink[] = [
    {
      title: "Users",
      href: "/admin/user" as Route,
      icon: Users,
      iconClass: "text-primary",
    },
    {
      title: "Add user",
      href: "/admin/user/add" as Route,
      icon: UserPlus,
      iconClass: "text-emerald-600 dark:text-emerald-400",
    },
    {
      title: "App settings",
      href: "/admin/settings" as Route,
      icon: Settings,
      iconClass: "text-amber-600 dark:text-amber-400",
    },
    {
      title: "Storage",
      href: "/admin/storage" as Route,
      icon: HardDrive,
      iconClass: "text-sky-600 dark:text-sky-400",
    },
  ];

  return (
    <section aria-label="Shortcuts" className="space-y-2">
      <h2 className="text-xs font-medium text-muted-foreground px-1">
        Shortcuts
      </h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-border/70 divide-y sm:divide-y-0 lg:divide-x divide-border/70">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className="group flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-muted/40 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`size-4 shrink-0 ${link.iconClass}`}
                  strokeWidth={1.5}
                />
                <span className="text-sm font-medium text-foreground truncate">
                  {link.title}
                </span>
              </span>
              <ArrowUpRight
                className="size-4 text-muted-foreground shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                strokeWidth={1.5}
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
