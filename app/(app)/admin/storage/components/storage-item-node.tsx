"use client";

import { DocumentPreview } from "@/components/document-preview";
import { Button } from "@/components/ui/button";
import { useStorageItem } from "@/hooks/use-storage-item";
import { cn, getFileUrl } from "@/lib/utils";
import type { StorageItem } from "@/types/storage";
import {
  ChevronDown,
  ChevronRight,
  Eye,
  File,
  FileText,
  Folder,
  Image as ImageIcon,
  Pencil,
  Trash2,
} from "lucide-react";
import { StorageRenameDialog } from "./storage-rename-dialog";

interface StorageItemNodeProps {
  item: StorageItem;
  depth: number;
  onRefresh: () => void;
}

export function StorageItemNode({
  item,
  depth,
  onRefresh,
}: StorageItemNodeProps) {
  const {
    isExpanded,
    setIsExpanded,
    isPreviewOpen,
    setIsPreviewOpen,
    isRenameOpen,
    setIsRenameOpen,
    newName,
    setNewName,
    children,
    isLoading,
    refetch,
    handleRename,
    handleDelete,
    renameMutation,
  } = useStorageItem({ item, onRefresh });

  const isImage = Boolean(item.extension.match(/(jpg|jpeg|png|gif|webp)$/i));
  const isPDF = item.extension.toLowerCase() === ".pdf";

  return (
    <div className="flex flex-col w-full">
      <div
        className={cn(
          "flex items-center justify-between py-2 px-3 rounded-lg hover:bg-muted/50 transition-colors duration-150 cursor-pointer group",
          depth === 0 ? "font-medium" : "font-normal"
        )}
        style={{ paddingLeft: `${depth * 20 + 12}px` }}
        onClick={() => item.isDir && setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {item.isDir ? (
            <>
              {isExpanded ? (
                <ChevronDown
                  className="size-4 text-muted-foreground shrink-0"
                  strokeWidth={1.5}
                />
              ) : (
                <ChevronRight
                  className="size-4 text-muted-foreground shrink-0"
                  strokeWidth={1.5}
                />
              )}
              <Folder
                className="size-4 text-primary shrink-0"
                strokeWidth={1.5}
              />
            </>
          ) : (
            <>
              <span className="size-4 shrink-0" aria-hidden="true" />
              {isImage ? (
                <ImageIcon
                  className="size-4 text-sky-600 dark:text-sky-400 shrink-0"
                  strokeWidth={1.5}
                />
              ) : isPDF ? (
                <FileText
                  className="size-4 text-rose-600 dark:text-rose-400 shrink-0"
                  strokeWidth={1.5}
                />
              ) : (
                <File
                  className="size-4 text-muted-foreground shrink-0"
                  strokeWidth={1.5}
                />
              )}
            </>
          )}
          <span className="text-sm text-foreground truncate">{item.name}</span>
        </div>

        <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-150 shrink-0">
          {!item.isDir && (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Preview"
              className="size-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                setIsPreviewOpen(true);
              }}
            >
              <Eye className="size-4" strokeWidth={1.5} />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            aria-label="Rename"
            className="size-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              setIsRenameOpen(true);
            }}
          >
            <Pencil className="size-4" strokeWidth={1.5} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Delete"
            className="size-8 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
            onClick={handleDelete}
          >
            <Trash2 className="size-4" strokeWidth={1.5} />
          </Button>
        </div>
      </div>

      <StorageRenameDialog
        isOpen={isRenameOpen}
        onOpenChange={setIsRenameOpen}
        newName={newName}
        onNewNameChange={setNewName}
        onSave={handleRename}
        isPending={renameMutation.isPending}
      />

      {!item.isDir && (
        <DocumentPreview
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
          url={getFileUrl(item.path)}
          fileName={item.name}
          fileExtension={item.extension}
        />
      )}

      {item.isDir && isExpanded && (
        <div className="flex flex-col border-l border-border/60 ml-5">
          {isLoading ? (
            <div className="py-2 px-6 text-xs text-muted-foreground">
              Loading...
            </div>
          ) : children?.length === 0 ? (
            <div className="py-2 px-6 text-xs text-muted-foreground">
              Empty folder
            </div>
          ) : (
            children?.map((child) => (
              <StorageItemNode
                key={child.path}
                item={child}
                depth={0}
                onRefresh={refetch}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}
