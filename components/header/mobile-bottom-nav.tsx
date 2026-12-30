"use client";

import { useAppVersion } from "@/hooks/queries";
import { APP } from "@/lib/config/repo";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { TabItem } from "../navbar/tab-item";
import { useNavItems } from "../navbar/use-nav-items";
import { useSidebar } from "../providers/sidebar-provider";
import { Button } from "../ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "../ui/sheet";

interface MobileBottomNavProps {
  navPropItems?: TabItem[];
}

export default function MobileBottomNav({ navPropItems }: MobileBottomNavProps) {
  const pathname = usePathname();
  const defaultNavItems = useNavItems();
  const navItems = navPropItems ?? defaultNavItems;
  const { isMobileOpen, setIsMobileOpen } = useSidebar();
  const { data: version } = useAppVersion();

  const displayVersion = `v${version || "0.0.1"}`;

  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname, setIsMobileOpen]);

  return (
    <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
      <SheetContent
        side="left"
        showCloseButton={false}
        className="w-full sm:max-w-xs border-r border-sidebar-border p-0 flex flex-col overflow-hidden bg-sidebar text-sidebar-foreground shadow-sm"
      >
        <SheetHeader className="h-16 px-4 border-b border-sidebar-border flex flex-row items-center justify-between shrink-0 m-0 space-y-0">
          <SheetTitle className="flex items-center gap-3 text-sidebar-foreground m-0 p-0 font-normal">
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
            <div className="flex flex-col text-left">
              <span className="text-sm font-medium text-sidebar-foreground leading-5">
                {APP.NAME}
              </span>
              <span className="font-mono text-xs text-muted-foreground tabular-nums leading-4">
                {displayVersion}
              </span>
            </div>
          </SheetTitle>
          <SheetClose
            render={
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMobileOpen(false)}
                className="size-9 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 shrink-0 transition-colors duration-150 cursor-pointer"
              >
                <X className="size-4" strokeWidth={1.5} />
                <span className="sr-only">Close</span>
              </Button>
            }
          />
        </SheetHeader>

        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const active =
              pathname === item.href || pathname?.startsWith(`${item.href}/`);

            return (
              <SheetClose
                key={item.href}
                render={
                  <Link
                    href={item.href as any}
                    onClick={() => setIsMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg text-sm transition-[color,background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] px-3 h-9 cursor-pointer",
                      active
                        ? "bg-foreground/[0.06] dark:bg-white/[0.08] border border-border/60 text-foreground font-medium"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground font-normal border border-transparent"
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-4 items-center justify-center shrink-0 [&>svg]:size-4",
                        active ? "text-primary" : "text-muted-foreground"
                      )}
                    >
                      {item.icon}
                    </span>
                    <span className="truncate leading-5">{item.label}</span>
                  </Link>
                }
              />
            );
          })}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
