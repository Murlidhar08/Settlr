"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EASE_OUT } from "@/lib/animations";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import {
  Suspense,
  useCallback,
  useEffect,
  useId,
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

interface TabCountBadgeProps {
  count?: number;
  active?: boolean;
}

function TabCountBadge({ count, active = false }: TabCountBadgeProps) {
  if (!count || count <= 0) return null;

  const display = count > 99 ? "99+" : String(count);

  return (
    <span
      aria-label={`${count} ${count === 1 ? "item" : "items"}`}
      className={cn(
        "relative inline-flex items-center justify-center w-fit min-w-5 h-5 px-1.5 rounded-full border font-mono text-xs leading-none font-medium tabular-nums shrink-0 whitespace-nowrap overflow-hidden transition-[background-color,border-color,color] duration-150",
        active
          ? "bg-primary/12 text-primary border-primary/25"
          : "bg-card/80 dark:bg-muted text-muted-foreground border-border/70"
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={display}
          initial={{ opacity: 0, y: 4, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.85 }}
          transition={{ duration: 0.16, ease: EASE_OUT }}
          className="inline-block"
        >
          {display}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export default function AppTabs({
  tabs,
  defaultTab,
  className = "w-full",
  onTabChange,
}: AppTabsProps) {
  const layoutIdPrefix = useId();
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
                className="group w-full h-10 flex items-center justify-between gap-3 px-3 rounded-lg border border-border/70 bg-card shadow-xs hover:bg-muted/40 text-foreground text-sm font-medium transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex items-center gap-2 min-w-0 truncate">
                  {activeTabItem?.icon && (
                    <span className="shrink-0 text-primary [&>svg]:size-4">
                      {activeTabItem.icon}
                    </span>
                  )}
                  <span className="truncate">{activeTabItem?.label}</span>
                </span>
                <span className="flex items-center gap-2 shrink-0">
                  <TabCountBadge count={activeTabItem?.badgeCount} active />
                  <ChevronDown
                    className="size-4 text-muted-foreground shrink-0 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-aria-expanded:rotate-180"
                    strokeWidth={1.5}
                  />
                </span>
              </button>
            }
          />
          <DropdownMenuContent
            align="start"
            sideOffset={6}
            className="w-(--anchor-width) min-w-56 p-1 rounded-xl border border-border/70 shadow-md bg-popover text-popover-foreground"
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
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/60 focus:bg-muted/60 focus:text-foreground font-normal"
                  )}
                >
                  <span className="flex items-center gap-2 min-w-0 truncate">
                    {tab.icon && (
                      <span
                        className={cn(
                          "shrink-0 [&>svg]:size-4 transition-colors duration-150",
                          isActive ? "text-primary" : "text-muted-foreground"
                        )}
                      >
                        {tab.icon}
                      </span>
                    )}
                    <span className="truncate">{tab.label}</span>
                  </span>

                  <span className="flex items-center gap-2 shrink-0 ml-auto">
                    <TabCountBadge count={tab.badgeCount} active={isActive} />
                    {isActive && (
                      <Check
                        className="size-4 text-primary shrink-0"
                        strokeWidth={1.75}
                        aria-hidden="true"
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
            "relative w-full flex items-center justify-start h-auto p-1 bg-muted/60 dark:bg-muted/50 rounded-xl border border-border/70 overflow-x-auto no-scrollbar flex-nowrap shrink-0 select-none gap-1",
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
                className={cn(
                  "group relative flex items-center gap-2 h-9 px-3 rounded-lg text-sm font-medium transition-[color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] whitespace-nowrap bg-transparent z-10 border-none shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-muted shrink-0 flex-none cursor-pointer",
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <span
                  className={cn(
                    "flex size-4 items-center justify-center shrink-0 [&>svg]:size-4 transition-colors duration-150",
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground group-hover:text-foreground"
                  )}
                >
                  {tab.icon}
                </span>

                <span>{tab.label}</span>

                <TabCountBadge count={tab.badgeCount} active={isActive} />

                {isActive && (
                  <motion.div
                    layoutId={`${layoutIdPrefix}-tab-active-bg`}
                    className="absolute inset-0 bg-card dark:bg-background border border-border/70 rounded-lg shadow-xs z-[-1]"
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
        <TabsContent
          key={tab.id}
          value={tab.id}
          className="space-y-6 mt-0 data-open:animate-in data-open:fade-in-0 data-open:slide-in-from-bottom-1 data-open:duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
        >
          <Suspense fallback={<LoadingScreen />}>{tab.content}</Suspense>
        </TabsContent>
      ))}
    </Tabs>
  );
}
