import { Skeleton } from "@/components/ui/skeleton";

export function CashbookSkeleton() {
  return (
    <div className="w-full bg-background mt-6">
      <div className="mx-auto w-full max-w-4xl space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="h-32 rounded-2xl bg-card border border-border p-5 space-y-3">
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-8 w-32" />
          </div>
          <div className="h-32 rounded-2xl bg-card border border-border p-5 space-y-3">
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-8 w-32" />
          </div>
        </div>

        <div className="space-y-3">
          <div className="px-1">
            <Skeleton className="h-4 w-24" />
          </div>
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center justify-between p-4 rounded-2xl border border-border bg-card">
              <div className="flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
              <Skeleton className="h-5 w-24" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
