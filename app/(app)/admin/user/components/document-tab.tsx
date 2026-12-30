"use client";

import { DocumentPreview } from "@/components/document-preview";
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
import { getFileUrl } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import {
  useDeleteUserDocument,
  useRenameUserDocument,
  useUserDocuments,
} from "@/tanstacks/user";
import {
  Download,
  Eye,
  FileText,
  MoreVertical,
  Pencil,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";

interface DocumentTabProps {
  userId: string;
}

export default function DocumentTab({ userId }: DocumentTabProps) {
  const [previewDoc, setPreviewDoc] = useState<any>(null);
  const [renameDoc, setRenameDoc] = useState<any>(null);
  const [newName, setNewName] = useState("");

  const { data: documents = [], isLoading } = useUserDocuments(userId);
  const deleteMutation = useDeleteUserDocument();
  const renameMutation = useRenameUserDocument();

  const handleRenameClick = (doc: any) => {
    setRenameDoc(doc);
    setNewName(doc.fileName);
  };

  const handleDownload = (doc: any) => {
    const link = document.createElement("a");
    link.href = getFileUrl(doc.documentRelativePath);
    link.download = doc.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatDocumentType = (type: string) => {
    if (!type) return "Document";
    return type
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        Loading documents...
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-medium text-foreground">Documents</h2>
        <span className="font-mono text-xs tabular-nums text-muted-foreground">
          {documents.length} total
        </span>
      </div>

      {documents.length === 0 ? (
        <div className="py-12 px-6 rounded-xl border border-dashed border-border/70 bg-muted/20 flex flex-col items-center justify-center text-center space-y-2">
          <FileText
            className="size-6 text-muted-foreground/50"
            strokeWidth={1.5}
          />
          <p className="text-sm text-muted-foreground">No documents uploaded</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {documents.map((doc: any) => {
            const isImage = !!doc.extension.match(/(jpg|jpeg|png|gif|webp)$/i);
            const isPdf = doc.extension.toLowerCase() === ".pdf";
            return (
              <div
                key={doc.id}
                className="rounded-xl border border-border/70 bg-card p-4 flex flex-col gap-4 hover:border-primary/30 transition-colors duration-150"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {isImage ? (
                      <div className="size-12 aspect-square rounded-lg overflow-hidden bg-muted border border-border/70 shrink-0 relative">
                        <Image
                          src={getFileUrl(doc.documentRelativePath)}
                          alt={doc.fileName}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div
                        className={
                          isPdf
                            ? "size-12 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0"
                            : "size-12 rounded-lg bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0"
                        }
                      >
                        <FileText className="size-5" strokeWidth={1.5} />
                      </div>
                    )}

                    <div className="min-w-0 space-y-0.5">
                      <p className="text-sm font-medium text-foreground truncate">
                        {doc.fileName}
                      </p>
                      <p className="font-mono text-xs text-muted-foreground truncate">
                        {formatDocumentType(doc.documentType)} ·{" "}
                        {doc.extension.replace(".", "").toUpperCase()}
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
                      className="rounded-xl p-1 min-w-40 border border-border/80 shadow-md bg-popover"
                    >
                      <DropdownMenuItem
                        onClick={() => handleDownload(doc)}
                        className="rounded-lg gap-2 px-3 py-2 cursor-pointer"
                      >
                        <Download className="size-4 text-muted-foreground" strokeWidth={1.5} />
                        <span>Download</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleRenameClick(doc)}
                        className="rounded-lg gap-2 px-3 py-2 cursor-pointer"
                      >
                        <Pencil className="size-4 text-muted-foreground" strokeWidth={1.5} />
                        <span>Rename</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={() =>
                          deleteMutation.mutate({ documentId: doc.id, userId })
                        }
                        className="rounded-lg gap-2 px-3 py-2 cursor-pointer"
                      >
                        <Trash2 className="size-4" strokeWidth={1.5} />
                        <span>Delete</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-border/60">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 flex-1 rounded-lg text-xs font-medium gap-1.5 cursor-pointer"
                    onClick={() => setPreviewDoc(doc)}
                  >
                    <Eye className="size-3.5" strokeWidth={1.5} />
                    <span>Preview</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 flex-1 rounded-lg text-xs font-medium gap-1.5 cursor-pointer"
                    onClick={() => handleDownload(doc)}
                  >
                    <Download className="size-3.5" strokeWidth={1.5} />
                    <span>Download</span>
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <DocumentPreview
        isOpen={!!previewDoc}
        onClose={() => setPreviewDoc(null)}
        url={previewDoc ? getFileUrl(previewDoc.documentRelativePath) : ""}
        fileName={previewDoc?.fileName || "document"}
        fileExtension={previewDoc?.extension}
      />

      <Dialog
        open={!!renameDoc}
        onOpenChange={(open) => !open && setRenameDoc(null)}
      >
        <DialogContent className="max-w-md p-6 rounded-xl border border-border/80 bg-card shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-base font-medium">
              Rename document
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <label className="text-xs font-medium text-muted-foreground">
              Name
            </label>
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="h-10 rounded-lg border-border/80 bg-background text-sm"
              placeholder="Document name"
              autoFocus
            />
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              className="h-9 rounded-lg px-4 text-sm font-medium cursor-pointer"
              onClick={() => setRenameDoc(null)}
            >
              Cancel
            </Button>
            <Button
              className="h-9 rounded-lg px-4 text-sm font-medium cursor-pointer"
              disabled={renameMutation.isPending}
              onClick={() => {
                renameMutation.mutate(
                  { documentId: renameDoc.id, newName, userId },
                  {
                    onSuccess: () => {
                      toast.success("Document renamed");
                      setRenameDoc(null);
                      setNewName("");
                    },
                  }
                );
              }}
            >
              {renameMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
