import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="w-full bg-background min-h-screen">
      <div className="mx-auto w-full max-w-4xl px-6 py-8">
        <div className="space-y-10">
          {[4, 2].map((count, idx) => (
            <div key={idx} className="space-y-4">
              <div className="space-y-1.5 px-1">
                <Skeleton className="h-5 w-36 rounded" />
                <Skeleton className="h-3.5 w-48 rounded" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Array.from({ length: count }).map((_, i) => (
                  <Skeleton key={i} className="h-44 w-full rounded-2xl bg-muted/30 border border-border" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
