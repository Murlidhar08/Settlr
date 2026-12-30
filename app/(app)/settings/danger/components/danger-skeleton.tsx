"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function DangerSkeleton() {
  return (
    <div className="w-full max-w-3xl mx-auto space-y-6 pb-8">
      <div className="space-y-2 border-b border-border/70 pb-5">
        <Skeleton className="h-8 w-40 rounded-md" />
        <Skeleton className="h-4 w-72 rounded-md" />
      </div>
      <Skeleton className="h-20 w-full rounded-xl" />
      <Skeleton className="h-96 w-full rounded-xl" />
    </div>
  );
}
