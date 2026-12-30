"use client";

import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { userDocumentTypeItems } from "@/lib/constants/common";
import { useUploadUserDocument } from "@/tanstacks/user";
import { FileUp, RotateCw, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "@/lib/utils/toast";

interface DocumentUploadProps {
    userId: string;
}

export function DocumentUpload({ userId }: DocumentUploadProps) {
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [documentType, setDocumentType] = useState<string>("other");
    const uploadUserDocumentMutation = useUploadUserDocument();

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const isValid = file.type.startsWith("image/") || file.type === "application/pdf";
            if (!isValid) {
                toast.error("Only Images and PDFs are allowed");
                if (fileInputRef.current) fileInputRef.current.value = "";
                return;
            }
            setSelectedFile(file);
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) {
            toast.error("Please select a file first");
            return;
        }

        try {
            setIsUploading(true);
            const formData = new FormData();
            formData.append("file", selectedFile);
            formData.append("documentType", documentType);

            await uploadUserDocumentMutation.mutateAsync({ userId, formData });
            toast.success("Document uploaded successfully");
            setSelectedFile(null);
            setDocumentType("other");
            if (fileInputRef.current) fileInputRef.current.value = "";
            router.refresh();
        } catch (error) {
            toast.error("Failed to upload document");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="p-6 rounded-xl border border-border/70 bg-card space-y-5">
            <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <FileUp className="size-4 text-primary" />
                Upload document
            </h4>

            <div className="flex flex-col gap-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-muted-foreground">Type</label>

                        <Select
                            items={userDocumentTypeItems}
                            value={documentType}
                            onValueChange={(val) => setDocumentType(val as string)}
                        >
                            <SelectTrigger className="w-full h-10 rounded-lg font-medium">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl shadow-lg">
                                {userDocumentTypeItems.map((item) => (
                                    <SelectItem key={item.value} value={item.value} className="rounded-lg font-medium">
                                        {item.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-muted-foreground">File</label>
                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className="h-10 border border-dashed border-border/80 rounded-lg flex items-center px-3 gap-2.5 cursor-pointer hover:bg-muted/50 hover:border-primary/40 transition-colors duration-150 group/upload"
                        >
                            <Upload className="size-4 text-muted-foreground group-hover/upload:text-primary transition-colors shrink-0" />
                            <span className="text-sm text-muted-foreground group-hover/upload:text-foreground transition-colors truncate">
                                {selectedFile ? selectedFile.name : "Choose image or PDF"}
                            </span>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                accept="image/*,.pdf"
                                className="hidden"
                            />
                        </div>
                    </div>
                </div>

                <Button
                    onClick={handleUpload}
                    disabled={!selectedFile || isUploading}
                    className="rounded-lg h-10 font-medium text-sm gap-2 w-full sm:w-fit px-5 transition-colors duration-150"
                >
                    {isUploading ? <RotateCw className="animate-spin size-4" /> : <Upload className="size-4" />}
                    {isUploading ? "Uploading..." : "Upload"}
                </Button>
            </div>
        </div>
    );
}
