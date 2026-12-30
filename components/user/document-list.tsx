"use client";

import { useUserDocuments } from "@/tanstacks/user";
import { AnimatePresence, motion } from "framer-motion";
import { FileText, Loader2 } from "lucide-react";
import { DocumentCard } from "./document-card";

interface DocumentListProps {
    userId: string;
    isEditable?: boolean;
    documents?: any[];
}

export function DocumentList({ userId, isEditable = false, documents: initialDocuments }: DocumentListProps) {
    const { data: fetchedDocuments = [], isLoading: isFetching } = useUserDocuments(userId);

    const documents = initialDocuments || fetchedDocuments;
    const isLoading = !initialDocuments && isFetching;

    const hasDocuments = documents.length > 0;

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-16 gap-3 border-y border-dashed border-border/70 text-muted-foreground">
                <Loader2 className="size-5 animate-spin text-primary" />
                <p className="text-xs font-medium">Loading documents...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="size-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                        <FileText className="size-5" />
                    </div>
                    <div>
                        <h3 className="text-base font-semibold tracking-tight leading-tight">Documents</h3>
                        <p className="text-xs text-muted-foreground mt-0.5">Verification records</p>
                    </div>
                </div>
                {hasDocuments && (
                    <span className="text-xs font-medium text-muted-foreground bg-muted px-2.5 py-1 rounded-md border border-border/60 tabular-nums shrink-0">
                        {documents.length} {documents.length === 1 ? "file" : "files"}
                    </span>
                )}
            </div>

            {!hasDocuments ? (
                <div className="py-12 px-6 rounded-xl border border-dashed border-border/70 flex flex-col items-center justify-center text-center bg-muted/20">
                    <div className="size-12 rounded-xl bg-muted border border-border/60 flex items-center justify-center mb-3">
                        <FileText className="size-5 text-muted-foreground" />
                    </div>
                    <h5 className="text-sm font-medium text-foreground mb-1">No documents</h5>
                    <p className="text-xs text-muted-foreground max-w-xs leading-relaxed">
                        {isEditable ? "Upload verification documents for this profile." : "No verification documents on file."}
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <AnimatePresence mode="popLayout">
                        {documents.map((doc, idx) => (
                            <motion.div
                                key={doc.id}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.96 }}
                                transition={{
                                    duration: 0.2,
                                    ease: [0.22, 1, 0.36, 1],
                                    delay: Math.min(idx * 0.03, 0.2),
                                }}
                            >
                                <DocumentCard document={doc} isEditable={isEditable} />
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}
