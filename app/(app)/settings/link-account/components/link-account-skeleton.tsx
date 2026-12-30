"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function LinkAccountSkeleton() {
  return (
    <div className="w-full max-w-3xl mx-auto space-y-6 pb-8">
      <div className="space-y-2 border-b border-border/70 pb-5">
        <Skeleton className="h-8 w-44 rounded-md" />
        <Skeleton className="h-4 w-72 rounded-md" />
      </div>

      {[1, 2].map((section) => (
        <div key={section} className="space-y-2">
          <Skeleton className="h-3 w-36 ml-1 rounded-sm" />
          <div className="rounded-xl border border-border/70 bg-card divide-y divide-border/70 overflow-hidden">
            {[1, 2].map((row) => (
              <div key={row} className="px-5 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="size-9 rounded-lg shrink-0" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-28 rounded-md" />
                    <Skeleton className="h-3 w-40 rounded-md" />
                  </div>
                </div>
                <Skeleton className="h-9 w-24 rounded-lg shrink-0" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
