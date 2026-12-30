"use client";

import type { HeaderConfig } from "@/components/header/header-config";
import { DEFAULT_CONFIG } from "@/lib/config/repo";
import { tran } from "@/lib/languages/i18n";
import { cn } from "@/lib/utils";
import { EllipsisVertical, PanelLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useHeaderValue, useSetHeaderConfig } from "../providers/header-provider";
import { useSidebar } from "../providers/sidebar-provider";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import ProfileAvatar from "../user/profile-avatar";
import { HeaderBreadcrumb } from "./header-breadcrumb";
import MobileBottomNav from "./mobile-bottom-nav";

export interface AppHeaderProps extends HeaderConfig {
  standalone?: boolean;
}

export function AppHeader(props: AppHeaderProps = {}) {
  if (props.standalone) {
    return <AppHeaderContent standaloneProps={props} />;
  }

  const isOverrideCall =
    props.title !== undefined ||
    props.description !== undefined ||
    props.backUrl !== undefined ||
    props.showBack !== undefined ||
    props.showProfile !== undefined ||
    props.showMobileNav !== undefined ||
    props.menuItems !== undefined ||
    props.hidden !== undefined ||
    props.className !== undefined;

  useSetHeaderConfig(isOverrideCall ? props : {});

  if (isOverrideCall) {
    return null;
  }

  return <AppHeaderContent />;
}

function AppHeaderContent({ standaloneProps }: { standaloneProps?: AppHeaderProps }) {
  const valueConfig = useHeaderValue();
  const config: HeaderConfig = standaloneProps || valueConfig || {};
  const { toggleSidebar } = useSidebar();
  const showSidebar = DEFAULT_CONFIG.SLIDE_NAV;

  if (config.hidden) {
    return null;
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-30 h-16 flex items-center justify-between bg-card dark:bg-background text-foreground px-4 sm:px-6 border-b border-border/70 gap-4 shrink-0",
        config.className
      )}
    >
      {/* Left: Sidebar toggle, divider, breadcrumbs */}
      <div className="flex items-center min-w-0 flex-1 overflow-hidden">
        <Button
          onClick={toggleSidebar}
          variant="ghost"
          size="icon"
          aria-label="Toggle navigation menu"
          className={cn(
            "size-9 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 cursor-pointer shrink-0 transition-colors duration-150 items-center justify-center",
            showSidebar ? "flex" : "hidden md:flex"
          )}
        >
          <PanelLeft className="size-4" strokeWidth={1.5} />
        </Button>

        {!showSidebar && (
          <Link href="/dashboard" className="lg:hidden flex items-center ml-1">
            <div className="size-8 shrink-0 flex items-center justify-center rounded-lg border border-border/70 bg-card">
              <Image
                src="/images/logo/light_logo.png"
                alt="Logo"
                width={20}
                height={20}
                className="dark:hidden"
              />
              <Image
                src="/images/logo/dark_logo.png"
                alt="Logo"
                width={20}
                height={20}
                className="hidden dark:block"
              />
            </div>
          </Link>
        )}

        <div className="h-4 w-px bg-border/70 mx-3 shrink-0" aria-hidden="true" />

        <HeaderBreadcrumb customTitle={config.title ? tran(config.title) : undefined} />

        {config.description && (
          <span className="hidden md:inline-flex items-center ml-3 shrink-0 rounded-md border border-border/70 bg-muted/40 px-2 py-1 text-xs text-muted-foreground leading-none">
            {tran(config.description)}
          </span>
        )}
      </div>

      {/* Right: Actions menu and profile avatar */}
      <div className="flex items-center justify-end gap-2 shrink-0">
        {config.menuItems && config.menuItems.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Actions"
                  className="size-9 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors duration-150 flex items-center justify-center cursor-pointer"
                >
                  <EllipsisVertical className="size-4" strokeWidth={1.5} />
                </Button>
              }
            />
            <DropdownMenuContent
              align="end"
              className="w-56 rounded-xl p-1 mt-1 border border-border/70 shadow-sm bg-popover"
            >
              {config.menuItems.map((item, index) => (
                <DropdownMenuItem
                  key={index}
                  onClick={item.onClick}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm font-normal transition-colors duration-150 cursor-pointer flex items-center gap-2",
                    item.destructive && "text-destructive focus:text-destructive focus:bg-destructive/10"
                  )}
                >
                  {item.icon && (
                    <span className="flex size-4 items-center justify-center text-muted-foreground [&>svg]:size-4">
                      {item.icon}
                    </span>
                  )}
                  <span>{tran(item.label)}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {config.showProfile !== false && <ProfileAvatar />}
      </div>

      <MobileBottomNav />
    </header>
  );
}
