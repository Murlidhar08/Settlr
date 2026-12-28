import crypto from "node:crypto";
import path from "node:path";
import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { getServerSession } from "@/lib/auth/auth";
import {
  MAX_TRANSACTION_FILE_SIZE_BYTES,
  MAX_TRANSACTION_FILE_SIZE_MB,
} from "@/lib/config/constants";
import { UnauthorizedError, ValidationError } from "@/lib/errors";
import { uploadFile, validateMagicBytes } from "@/lib/file-operations";

const ALLOWED_TRANSACTION_DOC_EXTENSIONS = new Set(["jpg", "jpeg", "png", "pdf"]);

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user?.id) {
      throw new UnauthorizedError("Unauthorized");
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      throw new ValidationError("No file provided");
    }

    if (file.size === 0) {
      throw new ValidationError("File is empty (0 bytes)");
    }

    if (file.size > MAX_TRANSACTION_FILE_SIZE_BYTES) {
      const sizeInMb = (file.size / (1024 * 1024)).toFixed(1);
      throw new ValidationError(
        `File size (${sizeInMb}MB) exceeds the maximum allowed limit of ${MAX_TRANSACTION_FILE_SIZE_MB}MB`
      );
    }

    const rawExt = (file.name.split(".").pop() || "").toLowerCase();
    if (!ALLOWED_TRANSACTION_DOC_EXTENSIONS.has(rawExt)) {
      throw new ValidationError("Invalid file type. Allowed formats: JPG, JPEG, PNG, PDF");
    }

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    if (!validateMagicBytes(fileBuffer, rawExt)) {
      throw new ValidationError(
        "Invalid file content: file signature does not match declared extension"
      );
    }

    const destinationDir = "invoice/transaction";
    const ext = `.${rawExt}`;
    const safeBaseName = path
      .basename(file.name, ext)
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 50);
    const uniqueName = `${Date.now()}_${crypto.randomUUID().slice(0, 8)}_${safeBaseName}${ext}`;

    const relativePath = await uploadFile(file, destinationDir, uniqueName);

    return apiSuccess({
      fileName: path.basename(file.name),
      fileSize: file.size,
      fileType: file.type || (rawExt === "pdf" ? "application/pdf" : `image/${rawExt}`),
      documentRelativePath: relativePath,
    });
  } catch (error) {
    return apiError(error);
  }
}
