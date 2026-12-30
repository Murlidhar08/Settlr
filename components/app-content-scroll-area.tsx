"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { cn } from "../lib/utils";
import { DEFAULT_CONFIG } from "@/lib/config/repo";

export function AppContentScrollArea({ children }: { children: React.ReactNode }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    // When navigating to a new route, reset the scroll position of the center content area
    scrollRef.current?.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <main
      id="main-content"
      tabIndex={-1}
      ref={scrollRef}
      className={cn(
        "w-full h-full overflow-y-auto overflow-x-hidden [scrollbar-gutter:stable] relative p-4 md:p-6 scroll-pb-24 outline-none",
        DEFAULT_CONFIG.BOTTOM_NAV ? "pb-32" : ""
      )}
    >
      {children}
    </main>
  );
}
