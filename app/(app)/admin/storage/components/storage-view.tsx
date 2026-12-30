"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStorageItems } from "@/hooks/queries/storage";
import { toast } from "@/lib/utils/toast";
import { StorageTreeView } from "./storage-tree-view";

export function StorageView() {
  const { data: items, isLoading, refetch, error } = useStorageItems("/");

  useEffect(() => {
    if (error) {
      const message =
        error.message === "FORBIDDEN"
          ? "You do not have permission to access system storage"
          : error.message || "Failed to load storage items";
      toast.error(message);
    }
  }, [error]);

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 pb-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-border/70">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-[1.75rem] leading-[1.15] tracking-[-0.02em] font-semibold text-foreground">
            Storage
          </h1>
          <p className="text-sm text-muted-foreground">
            Browse and manage uploaded files
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="h-9 px-3 rounded-lg text-sm font-medium gap-2 self-start sm:self-auto cursor-pointer transition-colors duration-150"
          onClick={() => refetch()}
        >
          <RefreshCw className="size-4" strokeWidth={1.5} />
          Refresh
        </Button>
      </header>

      <StorageTreeView
        items={items}
        isLoading={isLoading}
        error={error}
        onRefresh={() => refetch()}
      />

      <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-300">
        <AlertTriangle
          className="size-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <p className="leading-relaxed">
          Renaming or deleting files here may break existing database references.
        </p>
      </div>
    </div>
  );
}
