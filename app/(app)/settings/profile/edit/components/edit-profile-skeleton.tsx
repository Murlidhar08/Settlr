"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function EditProfileSkeleton() {
  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 pb-8">
      <div className="space-y-2 border-b border-border/70 pb-5">
        <Skeleton className="h-8 w-36 rounded-md" />
        <Skeleton className="h-4 w-72 rounded-md" />
      </div>

      <div className="rounded-xl border border-border/70 bg-card divide-y divide-border/70 overflow-hidden">
        <div className="p-6 flex items-center gap-5">
          <Skeleton className="size-20 rounded-full shrink-0" />
          <div className="space-y-3">
            <Skeleton className="h-4 w-28 rounded-md" />
            <Skeleton className="h-9 w-32 rounded-lg" />
          </div>
        </div>
        <div className="p-6 space-y-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-3 w-24 rounded-sm" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
          ))}
        </div>
        <div className="px-6 py-4 bg-muted/20 flex justify-end gap-2">
          <Skeleton className="h-9 w-20 rounded-lg" />
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
