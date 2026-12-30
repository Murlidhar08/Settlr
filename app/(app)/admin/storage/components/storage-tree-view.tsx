"use client";

import { Database, Folder, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { StorageItem } from "@/types/storage";
import { StorageItemNode } from "./storage-item-node";

interface StorageTreeViewProps {
  items?: StorageItem[];
  isLoading: boolean;
  error: Error | null;
  onRefresh: () => void;
}

export function StorageTreeView({
  items,
  isLoading,
  error,
  onRefresh,
}: StorageTreeViewProps) {
  return (
    <section
      aria-label="Storage explorer"
      className="bg-card rounded-xl border border-border/70 overflow-hidden min-h-80 flex flex-col"
    >
      <div className="flex items-center gap-2.5 px-4 py-3 bg-muted/30 border-b border-border/70">
        <Folder
          className="size-4 text-primary"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <span className="font-mono text-xs font-medium text-foreground">
          uploads/
        </span>
      </div>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center p-12 text-sm text-muted-foreground">
          Scanning directory...
        </div>
      ) : error ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center space-y-3 p-8">
          <div className="flex size-10 items-center justify-center rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400">
            <Database className="size-5" strokeWidth={1.5} />
          </div>
          <div className="space-y-1">
            <h2 className="text-sm font-medium text-foreground">
              {error.message === "FORBIDDEN"
                ? "Permission denied"
                : "Failed to load storage"}
            </h2>
            <p className="text-xs text-muted-foreground max-w-sm">
              {error.message === "FORBIDDEN"
                ? "You do not have permission to browse system storage"
                : error.message || "Unexpected error"}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            className="h-9 rounded-lg px-3 text-xs font-medium gap-2 cursor-pointer"
          >
            <RefreshCw className="size-4" strokeWidth={1.5} />
            Retry
          </Button>
        </div>
      ) : items?.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-2 text-muted-foreground">
          <Folder className="size-6 opacity-50" strokeWidth={1.5} />
          <p className="text-sm">Directory is empty</p>
        </div>
      ) : (
        <div className="p-2">
          {items?.map((item) => (
            <StorageItemNode
              key={item.path}
              item={item}
              depth={0}
              onRefresh={onRefresh}
            />
          ))}
        </div>
      )}
    </section>
  );
}
