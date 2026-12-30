"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function SessionSkeleton() {
  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 pb-8">
      <div className="space-y-2 border-b border-border/70 pb-5">
        <Skeleton className="h-8 w-44 rounded-md" />
        <Skeleton className="h-4 w-72 rounded-md" />
      </div>

      <div className="space-y-2">
        <Skeleton className="h-3 w-32 ml-1 rounded-sm" />
        <div className="rounded-xl border border-border/70 bg-card px-5 py-4 flex items-center gap-3">
          <Skeleton className="size-9 rounded-lg shrink-0" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-40 rounded-md" />
            <Skeleton className="h-3 w-48 rounded-md" />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-center px-1">
          <Skeleton className="h-3 w-32 rounded-sm" />
          <Skeleton className="h-8 w-24 rounded-lg" />
        </div>
        <div className="rounded-xl border border-border/70 bg-card divide-y divide-border/70 overflow-hidden">
          {[1, 2].map((i) => (
            <div key={i} className="px-5 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Skeleton className="size-9 rounded-lg shrink-0" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-36 rounded-md" />
                  <Skeleton className="h-3 w-44 rounded-md" />
                </div>
              </div>
              <Skeleton className="size-9 rounded-lg shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
