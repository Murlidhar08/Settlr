"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function SecuritySkeleton() {
  return (
    <div className="w-full max-w-3xl mx-auto space-y-6 pb-8">
      <div className="space-y-2 border-b border-border/70 pb-5">
        <Skeleton className="h-8 w-32 rounded-md" />
        <Skeleton className="h-4 w-72 rounded-md" />
      </div>

      <Skeleton className="h-11 w-full rounded-xl" />

      <div className="rounded-xl border border-border/70 bg-card p-6 space-y-5">
        <Skeleton className="h-4 w-32 rounded-md" />
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-10 w-full rounded-lg" />
        <div className="flex justify-end">
          <Skeleton className="h-9 w-36 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
