import { Skeleton } from "@/components/ui/skeleton";

export function PartyDetailsSkeleton() {
  return (
    <div className="relative w-full bg-background">
      <div className="mx-auto max-w-4xl mt-2 space-y-6 px-6">
        <main className="pb-24 space-y-6">
          <div className="h-32 w-full rounded-2xl bg-card border border-border p-6 space-y-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-9 w-48" />
          </div>

          <div className="flex gap-3">
            <Skeleton className="h-10 w-32 rounded-xl" />
            <Skeleton className="h-10 w-32 rounded-xl" />
          </div>

          <Skeleton className="h-10 w-full rounded-xl" />

          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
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
        </main>
      </div>
    </div>
  );
}
