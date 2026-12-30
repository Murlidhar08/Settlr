"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { cn, getFileUrl } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import { useDeleteUserDocument, useRenameUserDocument } from "@/tanstacks/user";
import {
  Download,
  Eye,
  FileText,
  Image as ImageIcon,
  Loader2,
  MoreVertical,
  Pencil,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DocumentPreview } from "../document-preview";

interface DocumentCardProps {
  document: any;
  isEditable?: boolean;
}

export function DocumentCard({
  document,
  isEditable = false,
}: DocumentCardProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [newName, setNewName] = useState(document.fileName);
  const [isRenameDialogOpen, setIsRenameDialogOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const deleteDocumentMutation = useDeleteUserDocument();
  const renameDocumentMutation = useRenameUserDocument();

  const handleDownload = () => {
    const link = window.document.createElement("a");
    link.href = document.documentRelativePath;
    link.download = document.fileName;
    window.document.body.appendChild(link);
    link.click();
    window.document.body.removeChild(link);
  };

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await deleteDocumentMutation.mutateAsync({
        documentId: document.id,
        userId: document.userId,
      });
      toast.success("Document deleted");
      router.refresh();
    } catch {
      toast.error("Failed to delete document");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleRename = async () => {
    if (!newName.trim()) return;
    try {
      setIsRenaming(true);
      await renameDocumentMutation.mutateAsync({
        documentId: document.id,
        newName,
        userId: document.userId,
      });
      toast.success("Document renamed");
      setIsRenameDialogOpen(false);
      router.refresh();
    } catch {
      toast.error("Failed to rename document");
    } finally {
      setIsRenaming(false);
    }
  };

  const isImage = Boolean(document.extension?.match(/(jpg|jpeg|png|gif|webp)$/i));
  const fileType = document.extension?.replace(".", "").toUpperCase() || "FILE";

  return (
    <>
      <div className="p-4 rounded-xl border border-border/70 bg-card flex flex-col gap-4 hover:border-primary/30 transition-colors duration-150">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={cn(
                "size-11 aspect-square rounded-lg flex items-center justify-center border shrink-0",
                isImage
                  ? "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20"
                  : "bg-primary/10 text-primary border-primary/20"
              )}
            >
              {isImage ? (
                <ImageIcon className="size-5" strokeWidth={1.5} />
              ) : (
                <FileText className="size-5" strokeWidth={1.5} />
              )}
            </div>

            <div className="min-w-0 space-y-0.5">
              <p className="text-sm font-medium text-foreground truncate">
                {document.fileName}
              </p>
              <p className="font-mono text-xs text-muted-foreground">
                {fileType}
              </p>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Document actions"
                  className="size-8 rounded-lg text-muted-foreground hover:text-foreground shrink-0 cursor-pointer"
                >
                  <MoreVertical className="size-4" strokeWidth={1.5} />
                </Button>
              }
            />
            <DropdownMenuContent
              align="end"
              className="rounded-xl min-w-40 p-1 border border-border/80 bg-popover shadow-md"
            >
              <DropdownMenuItem
                onClick={() => setIsPreviewOpen(true)}
                className="gap-2 px-3 py-2 rounded-lg cursor-pointer"
              >
                <Eye className="size-4 text-muted-foreground" strokeWidth={1.5} />
                <span>Preview</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={handleDownload}
                className="gap-2 px-3 py-2 rounded-lg cursor-pointer"
              >
                <Download className="size-4 text-muted-foreground" strokeWidth={1.5} />
                <span>Download</span>
              </DropdownMenuItem>
              {isEditable && (
                <>
                  <DropdownMenuItem
                    onClick={() => setIsRenameDialogOpen(true)}
                    className="gap-2 px-3 py-2 rounded-lg cursor-pointer"
                  >
                    <Pencil className="size-4 text-muted-foreground" strokeWidth={1.5} />
                    <span>Rename</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="gap-2 px-3 py-2 rounded-lg cursor-pointer"
                  >
                    {isDeleting ? (
                      <Loader2 className="size-4 animate-spin" strokeWidth={1.5} />
                    ) : (
                      <Trash2 className="size-4" strokeWidth={1.5} />
                    )}
                    <span>Delete</span>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center gap-2 pt-3 border-t border-border/60">
          <Button
            onClick={() => setIsPreviewOpen(true)}
            variant="outline"
            size="sm"
            className="h-8 flex-1 rounded-lg text-xs font-medium gap-1.5 cursor-pointer"
          >
            <Eye className="size-3.5" strokeWidth={1.5} />
            Preview
          </Button>
          <Button
            onClick={handleDownload}
            variant="outline"
            size="sm"
            className="h-8 flex-1 rounded-lg text-xs font-medium gap-1.5 cursor-pointer"
          >
            <Download className="size-3.5" strokeWidth={1.5} />
            Download
          </Button>
        </div>
      </div>

      <Dialog open={isRenameDialogOpen} onOpenChange={setIsRenameDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-xl border border-border/80 bg-card shadow-lg p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-medium">
              Rename document
            </DialogTitle>
          </DialogHeader>
          <div className="py-2 space-y-2">
            <label className="text-xs font-medium text-muted-foreground">
              Name
            </label>
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="rounded-lg h-10 border-border/80 bg-background text-sm"
              placeholder="Document name"
              autoFocus
            />
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setIsRenameDialogOpen(false)}
              className="h-9 rounded-lg px-4 text-sm font-medium cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              onClick={handleRename}
              disabled={isRenaming}
              className="h-9 rounded-lg px-4 text-sm font-medium gap-2 cursor-pointer"
            >
              {isRenaming && (
                <Loader2 className="size-4 animate-spin" strokeWidth={1.5} />
              )}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DocumentPreview
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        url={
          document.documentRelativePath
            ? getFileUrl(document.documentRelativePath)
            : ""
        }
        fileName={document.fileName}
        fileExtension={document.extension}
      />
    </>
  );
}
