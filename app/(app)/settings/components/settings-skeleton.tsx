"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function SettingsSkeleton() {
  return (
    <div className="w-full max-w-3xl mx-auto space-y-8 pb-8">
      <div className="space-y-2 border-b border-border/70 pb-5">
        <Skeleton className="h-8 w-36 rounded-md" />
        <Skeleton className="h-4 w-72 rounded-md" />
      </div>

      <div className="p-5 rounded-xl bg-card border border-border/70 flex items-center gap-4">
        <Skeleton className="size-12 rounded-full shrink-0" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-5 w-40 rounded-md" />
          <Skeleton className="h-4 w-56 rounded-md" />
        </div>
        <Skeleton className="size-4 rounded-sm shrink-0" />
      </div>

      {[5, 1, 4, 1].map((rows, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-3 w-28 ml-1 rounded-sm" />
          <div className="rounded-xl border border-border/70 bg-card divide-y divide-border/70 overflow-hidden">
            {Array.from({ length: rows }).map((_, j) => (
              <div key={j} className="h-14 flex items-center px-5 gap-3">
                <Skeleton className="size-4 rounded-sm shrink-0" />
                <Skeleton className="h-4 flex-1 max-w-48 rounded-md" />
                <Skeleton className="h-9 w-36 rounded-lg ml-auto shrink-0" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
