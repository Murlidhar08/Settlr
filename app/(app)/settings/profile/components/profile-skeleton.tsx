"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function ProfileSkeleton() {
  return (
    <div className="w-full max-w-3xl mx-auto space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-border/70 pb-5">
        <div className="space-y-2">
          <Skeleton className="h-8 w-28 rounded-md" />
          <Skeleton className="h-4 w-64 rounded-md" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-24 rounded-lg" />
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
      </div>

      <div className="flex items-center gap-5 p-6 rounded-xl bg-card border border-border/70">
        <Skeleton className="size-20 rounded-full shrink-0" />
        <div className="space-y-2">
          <Skeleton className="h-6 w-40 rounded-md" />
          <Skeleton className="h-4 w-28 rounded-md" />
        </div>
      </div>

      <div className="space-y-2">
        <Skeleton className="h-3 w-28 ml-1 rounded-sm" />
        <div className="rounded-xl bg-card border border-border/70 divide-y divide-border/70 overflow-hidden">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center justify-between gap-4 px-5 py-4">
              <Skeleton className="h-4 w-32 rounded-md" />
              <Skeleton className="h-4 w-48 rounded-md" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
