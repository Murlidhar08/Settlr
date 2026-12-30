"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { LoadingScreen } from "../loading-screen";
import { TabItem } from "../navbar/tab-item";

interface AppTabsProps {
  tabs: TabItem[];
  defaultTab?: string;
  className?: string;
  onTabChange?: (tabId: string) => void;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export default function AppTabs({
  tabs,
  defaultTab,
  className = "w-full",
  onTabChange,
}: AppTabsProps) {
  const [activeTab, setActiveTab] = useState<string>(
    defaultTab || (tabs && tabs.length > 0 ? tabs[0].id : "")
  );

  const useIsomorphicLayoutEffect =
    typeof window !== "undefined" ? useLayoutEffect : useEffect;

  useIsomorphicLayoutEffect(() => {
    const handleHashChange = () => {
      if (typeof window !== "undefined") {
        const rawHash = window.location.hash.replace("#", "");
        const tabId = rawHash.split("?")[0];
        if (tabId && tabs.some((tab) => tab.id === tabId)) {
          setActiveTab(tabId);
          onTabChange?.(tabId);
        }
      }
    };

    handleHashChange();
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, [tabs, onTabChange]);

  const handleTabChange = useCallback(
    (value: string) => {
      setActiveTab(value);
      onTabChange?.(value);
      window.history.replaceState(null, "", `#${value}`);
    },
    [onTabChange]
  );

  const activeTabItem = useMemo(
    () => tabs.find((t) => t.id === activeTab) || tabs[0],
    [tabs, activeTab]
  );

  const tabsListRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!tabsListRef.current) return;
    setIsDragging(true);
    setStartX(e.pageX - tabsListRef.current.offsetLeft);
    setScrollLeft(tabsListRef.current.scrollLeft);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !tabsListRef.current) return;
    e.preventDefault();
    const x = e.pageX - tabsListRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    tabsListRef.current.scrollLeft = scrollLeft - walk;
  };

  if (!tabs || tabs.length === 0) return null;

  return (
    <Tabs
      value={activeTab}
      onValueChange={handleTabChange}
      className={cn("w-full", className)}
    >
      {/* Mobile dropdown selector */}
      <div className="mb-6 block md:hidden">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                aria-label="Select tab"
                className="w-full h-10 flex items-center justify-between gap-3 px-3 rounded-lg border border-border/70 bg-card hover:bg-muted/40 text-foreground text-sm font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex items-center gap-2 min-w-0 truncate">
                  {activeTabItem?.icon && (
                    <span className="shrink-0 text-muted-foreground [&>svg]:size-4">
                      {activeTabItem.icon}
                    </span>
                  )}
                  <span className="truncate">{activeTabItem?.label}</span>
                </span>
                <ChevronDown
                  className="size-4 text-muted-foreground shrink-0"
                  strokeWidth={1.5}
                />
              </button>
            }
          />
          <DropdownMenuContent
            align="start"
            className="w-(--anchor-width) min-w-56 p-1 rounded-xl border border-border/70 shadow-sm bg-popover text-popover-foreground"
          >
            {tabs.map((tab) => {
              if (tab.hidden) return null;
              const isActive = activeTab === tab.id;
              return (
                <DropdownMenuItem
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={cn(
                    "flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-sm transition-colors duration-150 cursor-pointer select-none",
                    isActive
                      ? "bg-muted text-foreground font-medium"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50 font-normal"
                  )}
                >
                  <span className="flex items-center gap-2 min-w-0 truncate">
                    {tab.icon && (
                      <span
                        className={cn(
                          "shrink-0 [&>svg]:size-4",
                          isActive ? "text-foreground" : "text-muted-foreground"
                        )}
                      >
                        {tab.icon}
                      </span>
                    )}
                    <span className="truncate">{tab.label}</span>
                  </span>

                  <span className="flex items-center gap-2 shrink-0 ml-auto">
                    {!!tab.badgeCount && (
                      <span className="font-mono text-xs tabular-nums text-muted-foreground">
                        {tab.badgeCount > 99 ? "99+" : tab.badgeCount}
                      </span>
                    )}
                    {isActive && (
                      <Check
                        className="size-4 text-foreground shrink-0"
                        strokeWidth={1.5}
                      />
                    )}
                  </span>
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Desktop tab bar */}
      <div className="mb-6 hidden md:block">
        <TabsList
          ref={tabsListRef}
          onMouseDown={handleMouseDown}
          onMouseLeave={handleMouseLeave}
          onMouseUp={handleMouseUp}
          onMouseMove={handleMouseMove}
          className={cn(
            "relative w-full flex items-center justify-start h-auto p-1 bg-muted/50 rounded-xl border border-border/70 overflow-x-auto no-scrollbar flex-nowrap shrink-0 select-none gap-1",
            isDragging ? "cursor-grabbing" : "cursor-default"
          )}
        >
          {tabs.map((tab) => {
            if (tab.hidden) return null;
            const isActive = activeTab === tab.id;
            return (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="relative flex items-center gap-2 h-9 px-3 rounded-lg text-sm font-medium text-muted-foreground data-[state=active]:text-foreground hover:text-foreground transition-colors duration-150 whitespace-nowrap bg-transparent z-10 border-none shadow-none ring-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0 flex-none cursor-pointer"
              >
                <span
                  className={cn(
                    "flex size-4 items-center justify-center shrink-0 [&>svg]:size-4 transition-colors duration-150",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  {tab.icon}
                </span>

                <span>{tab.label}</span>

                {!!tab.badgeCount && (
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    {tab.badgeCount > 99 ? "99+" : tab.badgeCount}
                  </span>
                )}

                {isActive && (
                  <motion.div
                    layoutId="tabBackground"
                    className="absolute inset-0 bg-card dark:bg-background border border-border/60 rounded-lg shadow-xs z-[-1]"
                    transition={{ duration: 0.22, ease: EASE_OUT }}
                  />
                )}
              </TabsTrigger>
            );
          })}
        </TabsList>
      </div>

      {/* Tab content */}
      {tabs.map((tab) => (
        <TabsContent key={tab.id} value={tab.id} className="space-y-6 mt-0">
          <Suspense fallback={<LoadingScreen />}>{tab.content}</Suspense>
        </TabsContent>
      ))}
    </Tabs>
  );
}
