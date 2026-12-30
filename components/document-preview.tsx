"use client";

import { Button } from "@/components/ui/button";
import { getFileUrl } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import {
    Download,
    FileText,
    Loader2,
    Printer,
    X
} from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
const MotionImage = motion.create(Image);

interface DocumentPreviewProps {
    isOpen: boolean;
    onClose: () => void;
    url: string;
    fileName: string;
    fileExtension?: string;
}

export function DocumentPreview({
    isOpen,
    onClose,
    url,
    fileName,
    fileExtension
}: DocumentPreviewProps) {
    const [isLoading, setIsLoading] = useState(true);

    const fileUrl = getFileUrl(url);
    const isSafeUrl = (() => {
        if (!fileUrl) return false;
        if (fileUrl.startsWith("/") && !fileUrl.startsWith("//")) return true;
        try {
            const parsed = new URL(fileUrl);
            return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
            return false;
        }
    })();

    // Auto-detect extension if not provided
    const pathname = fileUrl.split('?')[0];
    const extension = (fileExtension || pathname.split('.').pop()?.toLowerCase() || "").replace(".", "");
    const isPDF = extension === "pdf";
    const isImage = ["jpg", "jpeg", "png", "gif", "webp"].includes(extension) || fileUrl.includes("googleusercontent.com");

    useEffect(() => {
        setIsLoading(true);
        if (isOpen && !isPDF && !isImage) {
            setIsLoading(false);
        }
    }, [fileUrl, isOpen, isPDF, isImage]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && isOpen) onClose();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, onClose]);

    const handleDownload = () => {
        if (!isSafeUrl) return;
        const link = document.createElement('a');
        link.href = fileUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handlePrint = () => {
        if (!isSafeUrl) return;
        if (isPDF) {
            const printWindow = window.open(fileUrl, '_blank', 'noopener,noreferrer');
            if (printWindow) {
                printWindow.print();
            }
        } else if (isImage) {
            const iframe = document.createElement('iframe');
            iframe.style.position = 'fixed';
            iframe.style.right = '0';
            iframe.style.bottom = '0';
            iframe.style.width = '0';
            iframe.style.height = '0';
            iframe.style.border = '0';
            document.body.appendChild(iframe);

            const doc = iframe.contentWindow?.document;
            if (doc && doc.head && doc.body) {
                const titleEl = doc.createElement("title");
                titleEl.textContent = `Print - ${fileName}`;

                const styleEl = doc.createElement("style");
                styleEl.textContent = `
                    body { margin: 0; display: flex; align-items: center; justify-content: center; height: 100vh; }
                    img { max-width: 100%; max-height: 100%; object-fit: contain; }
                    @page { margin: 0; }
                `;

                const imgEl = doc.createElement("img");
                imgEl.alt = fileName;
                imgEl.addEventListener("load", () => {
                    iframe.contentWindow?.print();
                });
                imgEl.src = fileUrl;

                doc.head.replaceChildren(titleEl, styleEl);
                doc.body.replaceChildren(imgEl);

                iframe.onload = () => {
                    setTimeout(() => {
                        if (iframe.parentNode === document.body) {
                            document.body.removeChild(iframe);
                        }
                    }, 1000);
                };
            }
        } else {
            window.open(fileUrl, '_blank', 'noopener,noreferrer')?.print();
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="fixed inset-0 z-100 bg-black/95 flex flex-col items-center justify-center p-4 md:p-6"
            >
                {/* Backdrop Click to Close (only on the edges) */}
                <div className="absolute inset-0 -z-10" onClick={onClose} />
                <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
                    {!isPDF && (
                        <>
                            <Button
                                variant="secondary"
                                size="icon"
                                className="rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/10"
                                onClick={handlePrint}
                                aria-label="Print document"
                            >
                                <Printer className="size-4" />
                            </Button>
                            <Button
                                variant="secondary"
                                size="icon"
                                className="rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/10"
                                onClick={handleDownload}
                                aria-label="Download document"
                            >
                                <Download className="size-4" />
                            </Button>
                        </>
                    )}
                    <Button
                        variant="secondary"
                        size="icon"
                        className="rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/10"
                        onClick={onClose}
                        aria-label="Close preview"
                    >
                        <X className="size-4" />
                    </Button>
                </div>


                {/* Main Preview Container */}
                <motion.div
                    initial={{ scale: 0.97, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.97, opacity: 0 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full h-full max-w-6xl bg-zinc-900 rounded-xl overflow-hidden shadow-2xl border border-white/10 flex flex-col relative"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Content Area */}
                    <div className="flex-1 bg-zinc-950 overflow-hidden flex items-center justify-center relative">
                        {isLoading && (
                            <div className="absolute inset-0 flex items-center justify-center z-10 bg-zinc-950">
                                <div className="flex flex-col items-center gap-3">
                                    <Loader2 className="size-6 animate-spin text-primary" />
                                    <p className="text-xs font-medium text-white/60">Loading preview...</p>
                                </div>
                            </div>
                        )}

                        {isPDF ? (
                            <div className="w-full h-full bg-white relative">
                                <iframe
                                    src={`${fileUrl}#view=FitH`}
                                    className="w-full h-full border-none"
                                    onLoad={() => setIsLoading(false)}
                                    title={fileName}
                                />
                            </div>
                        ) : isImage ? (
                            <div className="relative w-full h-full flex items-center justify-center">
                                <MotionImage
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ duration: 0.2 }}
                                    src={fileUrl}
                                    alt={fileName}
                                    fill
                                    unoptimized
                                    className="object-contain"
                                    onLoad={() => setIsLoading(false)}
                                />
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center text-center p-8 max-w-sm">
                                <div className="size-16 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-5">
                                    <FileText className="size-8 text-white/40" />
                                </div>
                                <h4 className="text-lg font-semibold text-white mb-1.5">
                                    No preview available
                                </h4>
                                <p className="text-white/60 text-sm mb-6">
                                    Format <strong className="text-white">{extension}</strong> can&apos;t be previewed inline.
                                </p>
                                <Button
                                    onClick={handleDownload}
                                    size="lg"
                                    className="rounded-lg h-10 px-6 font-medium gap-2"
                                >
                                    <Download className="size-4" /> Download
                                </Button>
                            </div>
                        )}
                    </div>

                    {/* Footer Hint */}
                    <div className="h-9 bg-zinc-900 border-t border-white/10 flex items-center justify-between px-4 shrink-0">
                        <p className="text-xs text-white/70 truncate">{fileName}</p>
                        <p className="text-xs text-white/40 shrink-0 ml-4">Press Esc to close</p>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
