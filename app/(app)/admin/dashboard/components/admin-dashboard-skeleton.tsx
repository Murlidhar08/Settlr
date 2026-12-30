import { Skeleton } from "@/components/ui/skeleton";

export function AdminDashboardSkeleton() {
  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-border/70">
        <div className="space-y-2">
          <Skeleton className="h-8 w-44 rounded-md" />
          <Skeleton className="h-4 w-64 rounded-md" />
        </div>
        <Skeleton className="h-9 w-24 rounded-lg" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl border border-border/70 bg-card p-5 space-y-4"
          >
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <Skeleton className="h-3 w-20 rounded-sm" />
                <Skeleton className="h-8 w-16 rounded-md" />
              </div>
              <Skeleton className="size-9 rounded-lg" />
            </div>
            <Skeleton className="h-3 w-28 rounded-sm" />
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-border/70 bg-card p-6 space-y-4">
        <div className="flex justify-between items-center">
          <Skeleton className="h-5 w-32 rounded-md" />
          <Skeleton className="h-8 w-36 rounded-lg" />
        </div>
        <Skeleton className="h-56 w-full rounded-lg" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {[1, 2].map((panel) => (
          <div
            key={panel}
            className="rounded-xl border border-border/70 bg-card overflow-hidden"
          >
            <div className="border-b border-border/70 px-5 py-4 flex justify-between">
              <Skeleton className="h-5 w-32 rounded-md" />
              <Skeleton className="h-8 w-40 rounded-lg" />
            </div>
            <div className="divide-y divide-border/70">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="px-5 py-3.5 flex items-center gap-3">
                  <Skeleton className="size-9 rounded-full shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <Skeleton className="h-4 w-32 rounded-md" />
                    <Skeleton className="h-3 w-44 rounded-md" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
