"use server";

import { requireActiveSession, requireValidSession, requireSelfOrPermission, assertNotLastAdmin } from "@/lib/auth/dal";
import type { DeviceAccountItem } from "@/types";
import { requirePermission } from "@/lib/auth/guard";
import { auth } from "@/lib/auth/auth";
import { parseRoles, stringifyRoles } from "@/lib/auth/permissions";
import { deleteFile, uploadFile, validateMagicBytes } from "@/lib/file-operations";
import { UserDocumentType, UserStatus } from "@/lib/generated/prisma/enums";
import { FILE_UPLOAD_LIMITS } from "@/lib/config/constants";
import { prisma } from "@/lib/prisma/prisma";
import { deleteUserAndAllData } from "@/lib/user-cleanup";
import { cookies, headers } from "next/headers";
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from "@/lib/errors";
import { logAudit } from "@/lib/audit";
import path from "path";
import crypto from "crypto";
import { z } from "zod";

const ALLOWED_IMAGE_EXTENSIONS = new Set(["png", "jpg", "jpeg", "webp"]);
const ALLOWED_DOCUMENT_EXTENSIONS = new Set(["pdf", "png", "jpg", "jpeg", "webp"]);

const adminCreateUserSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    emailVerified: z.union([z.boolean(), z.string()]).transform((val) => {
        if (typeof val === "boolean") return val;
        return val === "true" || val === "yes";
    }).default(false),
    contactNo: z.string().nullable().optional(),
    username: z.string().min(3).regex(/^[a-zA-Z0-9_-]+$/, "Username can only contain alphanumeric characters, underscores, and dashes").nullable().optional(),
    status: z.nativeEnum(UserStatus).default(UserStatus.pendingapproval),
    occupation: z.string().nullable().optional(),
    address: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    role: z.string().optional(),
    roles: z.union([z.string(), z.array(z.string())]).optional(),
});

const adminUpdateUserSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters").optional(),
    email: z.string().email("Invalid email address").optional(),
    emailVerified: z.union([z.boolean(), z.string()]).transform((val) => {
        if (typeof val === "boolean") return val;
        return val === "true" || val === "yes";
    }).optional(),
    contactNo: z.string().nullable().optional(),
    username: z.string().min(3).regex(/^[a-zA-Z0-9_-]+$/, "Username can only contain alphanumeric characters, underscores, and dashes").nullable().optional(),
    status: z.nativeEnum(UserStatus).optional(),
    occupation: z.string().nullable().optional(),
    address: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    role: z.string().optional(),
    roles: z.union([z.string(), z.array(z.string())]).optional(),
});

export async function getCurrentUser() {
    const session = await requireActiveSession();

    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
            id: true,
            name: true,
            email: true,
            image: true,
            contactNo: true,
            role: true,
            createdAt: true,
            username: true,
        }
    });

    return user;
}

export async function getDeviceSessions() {
    await requireActiveSession();

    return await auth.api.listDeviceSessions({
        headers: await headers()
    });
}

async function verifyAndSwitchDeviceSession(params: {
    actor: { id: string; email: string };
    matcher: (entry: Awaited<ReturnType<typeof auth.api.listDeviceSessions>>[number]) => boolean;
}) {
    const reqHeaders = await headers();
    const rawSessions = await auth.api.listDeviceSessions({
        headers: reqHeaders,
    });

    const target = rawSessions.find(params.matcher);
    if (!target) {
        throw new NotFoundError("Selected account session was not found on this device");
    }

    if ((target.session as { impersonatedBy?: string | null }).impersonatedBy) {
        throw new ForbiddenError("Cannot switch directly into an impersonated session");
    }

    const targetUserDb = await prisma.user.findUnique({
        where: { id: target.user.id },
        select: { id: true, email: true, banned: true, status: true },
    });

    if (targetUserDb?.banned || targetUserDb?.status === UserStatus.banned) {
        throw new ForbiddenError("Cannot switch to a banned account");
    }

    if (targetUserDb?.status === UserStatus.suspended) {
        throw new ForbiddenError("Cannot switch to a suspended account");
    }

    const result = await auth.api.setActiveSession({
        body: { sessionToken: target.session.token },
        headers: reqHeaders,
    });

    await logAudit({
        actorId: params.actor.id,
        actorEmail: params.actor.email,
        action: "ACCOUNT_SWITCH",
        targetId: target.user.id,
        metadata: {
            fromEmail: params.actor.email,
            toEmail: target.user.email,
            targetSessionId: target.session.id,
        },
    });

    return result;
}

export async function setActiveSession(sessionToken: string) {
    if (!sessionToken) {
        throw new ValidationError("Session token is required");
    }

    const currentSession = await requireActiveSession();
    return verifyAndSwitchDeviceSession({
        actor: currentSession.user,
        matcher: (entry) => entry.session.token === sessionToken,
    });
}

export async function revokeSession(sessionToken: string) {
    await requireActiveSession();

    return await auth.api.revokeDeviceSession({
        body: { sessionToken },
        headers: await headers(),
    });
}

/**
 * Returns opaque device account descriptors without exposing raw session tokens.
 * Enrich entries with real-time account status and bans directly from database (F8, F11).
 * Filters out impersonated sessions so admin impersonation cannot be switched into (F12).
 */
export async function listDeviceAccounts(): Promise<DeviceAccountItem[]> {
    const currentSession = await requireValidSession();

    const rawSessions = await auth.api.listDeviceSessions({
        headers: await headers(),
    });

    if (!rawSessions || rawSessions.length === 0) {
        return [];
    }

    const userIds = rawSessions.map((s) => s.user.id);
    const dbUsers = await prisma.user.findMany({
        where: { id: { in: userIds } },
        select: {
            id: true,
            status: true,
            banned: true,
            role: true,
        },
    });
    const dbUserMap = new Map(dbUsers.map((u) => [u.id, u]));

    return rawSessions
        .filter((entry) => !(entry.session as any).impersonatedBy)
        .map((entry) => {
            const dbUser = dbUserMap.get(entry.user.id);
            const status = dbUser?.status ?? (entry.user as any).status ?? UserStatus.pendingapproval;
            const isBanned = Boolean(dbUser?.banned ?? (entry.user as any).banned ?? status === UserStatus.banned);
            const isSuspended = status === UserStatus.suspended;
            const isPending = status === UserStatus.pendingapproval;

            return {
                sessionId: entry.session.id,
                userId: entry.user.id,
                name: entry.user.name,
                email: entry.user.email,
                image: entry.user.image,
                status,
                role: dbUser?.role ?? (entry.user as any).role ?? "user",
                isCurrent: entry.user.id === currentSession.user.id,
                isBanned,
                isSuspended,
                isPending,
                isImpersonated: Boolean((entry.session as any).impersonatedBy),
                createdAt: new Date(entry.session.createdAt),
                expiresAt: new Date(entry.session.expiresAt),
            };
        });
}

/**
 * Safely switch active account on this device using opaque sessionId.
 * Resolves sessionToken securely server-side and logs audit trail (F8, F14).
 */
export async function switchAccount(sessionId: string) {
    const currentSession = await requireValidSession();

    await verifyAndSwitchDeviceSession({
        actor: currentSession.user,
        matcher: (entry) => entry.session.id === sessionId,
    });

    return { success: true };
}

/**
 * Revokes a specific inactive device session using opaque sessionId (F8, F14).
 */
export async function revokeDeviceAccount(sessionId: string) {
    const currentSession = await requireValidSession();

    const rawSessions = await auth.api.listDeviceSessions({
        headers: await headers(),
    });

    const target = rawSessions.find((s) => s.session.id === sessionId);
    if (!target) {
        throw new NotFoundError("Session not found on this device");
    }

    await auth.api.revokeDeviceSession({
        body: { sessionToken: target.session.token },
        headers: await headers(),
    });

    await logAudit({
        actorId: currentSession.user.id,
        actorEmail: currentSession.user.email,
        action: "ACCOUNT_REVOKE",
        targetId: target.user.id,
        metadata: {
            targetEmail: target.user.email,
            revokedSessionId: target.session.id,
        },
    });

    return { success: true };
}

/**
 * Revokes only the active session on this device and logs audit trail (F1, F14).
 * Multi-session plugin automatically promotes the next valid session or clears session cookie.
 */
export async function signOutCurrentAccount() {
    const currentSession = await requireValidSession();
    const token = currentSession.session.token;

    await auth.api.revokeDeviceSession({
        body: { sessionToken: token },
        headers: await headers(),
    });

    await logAudit({
        actorId: currentSession.user.id,
        actorEmail: currentSession.user.email,
        action: "ACCOUNT_SIGNOUT_SINGLE",
        targetId: currentSession.user.id,
        metadata: {
            sessionId: currentSession.session.id,
        },
    });

    return { success: true };
}

export async function uploadProfileImage(formData: FormData, userId?: string) {
    const session = await requireActiveSession();

    // Only administrators or moderators with user:update can supply an arbitrary target userId
    let targetUserId = session.user.id;
    if (userId && userId !== session.user.id) {
        await requirePermission("user", "update");
        targetUserId = userId;
    }

    if (!targetUserId || targetUserId.includes("/") || targetUserId.includes("\\") || targetUserId.includes("..")) {
        throw new ValidationError("Invalid target user ID");
    }

    const file = formData.get("file") as File;
    if (!file) throw new ValidationError("No file uploaded");
    if (file.size <= 0 || file.size > FILE_UPLOAD_LIMITS.MAX_FILE_SIZE_BYTES) {
        throw new ValidationError("File size exceeds the maximum allowed limit (10MB)");
    }

    // 1. Strict allow-list of image extensions
    const rawExt = (file.name.split(".").pop() || "png").toLowerCase();
    if (!ALLOWED_IMAGE_EXTENSIONS.has(rawExt)) {
        throw new ValidationError("Invalid image type. Permitted formats: PNG, JPG, JPEG, WEBP");
    }
    const ext = rawExt;

    // 2. Validate magic bytes (N-12) to prevent disguised executable uploads
    const buffer = Buffer.from(await file.arrayBuffer());
    if (!validateMagicBytes(buffer, ext)) {
        throw new ValidationError("Invalid image content: file signature does not match image extension");
    }

    // 3. Find existing user to verify existence before touching filesystem
    const user = await prisma.user.findUnique({
        where: { id: targetUserId },
        select: { id: true, image: true }
    });
    if (!user) throw new NotFoundError("Target user not found");

    // 4. Safe deterministic filename sanitized via path.basename
    const safeBaseName = path.basename(`${targetUserId}.${ext}`);
    const relativePath = await uploadFile(file, "profile", safeBaseName);
    const dbPath = `${relativePath}?v=${Date.now()}`;

    // 5. Update user image in Database FIRST (N-12: write new before deleting old)
    await prisma.user.update({
        where: { id: targetUserId },
        data: { image: dbPath }
    });

    // 6. Delete old file only after DB commit succeeded, and strictly validate path (N-7)
    if (user.image && !user.image.startsWith("http")) {
        const oldRelativePath = user.image.replace("/api/files/", "").split("?")[0];
        const safeUserIdPattern = targetUserId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const avatarPattern = new RegExp(`^profile\\/${safeUserIdPattern}\\.(png|jpg|jpeg|webp)$`, "i");
        if (avatarPattern.test(oldRelativePath) && oldRelativePath !== relativePath) {
            try {
                await deleteFile(oldRelativePath);
            } catch (e) {
                console.error("Failed to delete old profile image:", e);
            }
        }
    }

    return { filePath: dbPath };
}

export async function getUserById(userId: string) {
    if (!userId || userId.includes("/") || userId.includes("\\") || userId.includes("..")) {
        throw new ValidationError("Invalid user ID");
    }
    await requireSelfOrPermission(userId, "user", "get");

    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            accounts: {
                select: {
                    providerId: true
                }
            }
        }
    });

    if (!user) return null;

    return {
        ...user,
        banned: user.banned ?? false,
        banReason: user.banReason ?? null,
        roleTypes: parseRoles(user.role),
    };
}

export async function removeUserRole(userId: string, roleToRemove: string) {
    const { user: actor } = await requirePermission("user", "update");

    // N-4: Prevent self-demotion from admin
    if (actor.id === userId && roleToRemove.toLowerCase() === "admin") {
        throw new ForbiddenError("Cannot remove your own administrator role");
    }

    // N-4: Last-admin invariant check
    if (roleToRemove.toLowerCase() === "admin") {
        await assertNotLastAdmin(userId);
    }

    const targetUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { role: true }
    });

    if (!targetUser) throw new NotFoundError("User not found");

    const currentRoles = parseRoles(targetUser.role);
    const updatedRoles = currentRoles.filter((r) => r.toLowerCase() !== roleToRemove.toLowerCase());

    if (updatedRoles.length === 0) {
        // Removing the last role deletes the user completely - requires delete permission
        await requirePermission("user", "delete");
        if (actor.id === userId) {
            throw new ForbiddenError("Cannot delete your own account via administrative actions");
        }
        await assertNotLastAdmin(userId);
        await deleteUserAndAllData(userId);
        await logAudit({
            actorId: actor.id,
            actorEmail: actor.email,
            action: "USER_DELETE_LAST_ROLE",
            targetId: userId,
        });
        return { success: true, deletedUser: true };
    }

    await prisma.user.update({
        where: { id: userId },
        data: { role: updatedRoles.sort().join(",") }
    });

    await logAudit({
        actorId: actor.id,
        actorEmail: actor.email,
        action: "USER_ROLE_REMOVE",
        targetId: userId,
        metadata: { roleRemoved: roleToRemove, remainingRoles: updatedRoles }
    });

    return {
        success: true,
        deletedUser: false,
        remainingRoles: updatedRoles
    };
}

export async function deleteUser(userId: string) {
    const { user: actor } = await requirePermission("user", "delete");

    // N-4: Prevent self-delete in administrative actions
    if (actor.id === userId) {
        throw new ForbiddenError("Cannot delete your own account via administrative actions");
    }

    // N-4: Last-admin invariant check
    await assertNotLastAdmin(userId);

    const result = await deleteUserAndAllData(userId);

    // N-6: Privileged audit log
    await logAudit({
        actorId: actor.id,
        actorEmail: actor.email,
        action: "USER_DELETE",
        targetId: userId
    });

    return result;
}

export async function confirmDeleteAccountWithToken(token: string) {
    if (!token) {
        return { success: false, error: "Invalid or missing verification token" };
    }

    const verification = await prisma.verification.findFirst({
        where: {
            identifier: `delete-account-${token}`,
            expiresAt: { gt: new Date() }
        }
    });

    if (!verification) {
        return { success: false, error: "Invalid or expired deletion token" };
    }

    const userId = verification.value;

    try {
        const otherUsersCount = await prisma.user.count({
            where: { id: { not: userId } },
        });
        if (otherUsersCount > 0) {
            await assertNotLastAdmin(userId);
        }

        await deleteUserAndAllData(userId);

        // Delete verification record
        await prisma.verification.delete({
            where: { id: verification.id }
        }).catch(() => { });

        // Clear session cookies
        const cookieStore = await cookies();
        const allCookies = cookieStore.getAll();
        for (const cookie of allCookies) {
            if (cookie.name.includes("better-auth") || cookie.name.includes("session")) {
                cookieStore.delete(cookie.name);
            }
        }

        return { success: true };
    } catch (error: any) {
        console.error("Failed to delete account with token:", error);
        return { success: false, error: error.message || "Failed to delete account and data" };
    }
}

export async function createUser(data: any) {
    await requirePermission("user", "create");
    const validated = adminCreateUserSchema.parse(data);

    const contactNo = validated.contactNo?.trim() || null;
    if (contactNo) {
        const existingContact = await prisma.user.findFirst({
            where: { contactNo },
            select: { id: true },
        });
        if (existingContact) {
            throw new ConflictError("Contact number is already in use by another user");
        }
    }

    const userRole = stringifyRoles(validated.roles || validated.role || "user");

    const user = await prisma.user.create({
        data: {
            name: validated.name,
            email: validated.email,
            emailVerified: validated.emailVerified,
            contactNo,
            username: validated.username || null,
            status: validated.status,
            occupation: validated.occupation || null,
            address: validated.address || null,
            description: validated.description || null,
            role: userRole
        }
    });

    return user;
}

export async function updateUser(id: string, data: any) {
    const { user: actor } = await requirePermission("user", "update");
    if (!id || typeof id !== "string" || id.includes("/") || id.includes("\\") || id.includes("..")) {
        throw new ValidationError("Invalid user ID");
    }

    const targetUser = await prisma.user.findUnique({
        where: { id },
        select: { id: true, role: true, status: true, banned: true }
    });
    if (!targetUser) throw new NotFoundError("User not found");

    const validated = adminUpdateUserSchema.parse(data);
    const userRole = (validated.roles || validated.role) ? stringifyRoles(validated.roles || validated.role!) : undefined;

    const isBanning = validated.status === UserStatus.banned;
    const isSuspension = validated.status === UserStatus.suspended;
    const isDisabling = validated.status !== undefined && validated.status !== UserStatus.approved;
    const isDemotingAdmin = userRole !== undefined && targetUser.role.includes("admin") && !userRole.includes("admin");

    // N-4: Prevent self-lockout (demoting or banning/suspending/disabling own account)
    if (actor.id === id) {
        if (isDisabling) {
            throw new ForbiddenError("Cannot ban, suspend, or disable your own account");
        }
        if (isDemotingAdmin) {
            throw new ForbiddenError("Cannot remove your own administrator role");
        }
    }

    // N-4: Last-admin invariant check
    if (isDisabling || isDemotingAdmin) {
        await assertNotLastAdmin(id);
    }

    const contactNo = validated.contactNo !== undefined ? (validated.contactNo?.trim() || null) : undefined;
    if (contactNo) {
        const existingContact = await prisma.user.findFirst({
            where: {
                contactNo,
                id: { not: id },
            },
            select: { id: true },
        });
        if (existingContact) {
            throw new ConflictError("Contact number is already in use by another user");
        }
    }

    const updateData: any = {
        ...(validated.name !== undefined ? { name: validated.name } : {}),
        ...(validated.email !== undefined ? { email: validated.email } : {}),
        ...(validated.emailVerified !== undefined ? { emailVerified: validated.emailVerified } : {}),
        ...(contactNo !== undefined ? { contactNo } : {}),
        ...(validated.username !== undefined ? { username: validated.username || null } : {}),
        ...(validated.status !== undefined ? { status: validated.status } : {}),
        ...(isBanning ? { banned: true } : validated.status === UserStatus.approved ? { banned: false } : {}),
        ...(validated.occupation !== undefined ? { occupation: validated.occupation || null } : {}),
        ...(validated.address !== undefined ? { address: validated.address || null } : {}),
        ...(validated.description !== undefined ? { description: validated.description || null } : {}),
        ...(userRole !== undefined ? { role: userRole } : {}),
    };

    const user = await prisma.user.update({
        where: { id },
        data: updateData,
    });

    // Revoke sessions immediately if user is banned, suspended, or set to pendingapproval
    if (isDisabling) {
        await prisma.session.deleteMany({
            where: { userId: id }
        }).catch(() => { });
    }

    // N-6: Structured audit log
    await logAudit({
        actorId: actor.id,
        actorEmail: actor.email,
        action: "USER_UPDATE",
        targetId: id,
        metadata: {
            status: validated.status,
            role: userRole,
            banned: isBanning,
            suspended: isSuspension,
        }
    });

    return user;
}

export async function checkUsernameUnique(username: string, excludeUserId?: string) {
    await requireActiveSession();

    const user = await prisma.user.findFirst({
        where: {
            username,
            id: excludeUserId ? { not: excludeUserId } : undefined
        }
    });
    return !user;
}

export async function checkContactNoUnique(contactNo: string, excludeUserId?: string) {
    await requireActiveSession();

    const normalizedContactNo = contactNo.trim();
    if (!normalizedContactNo) return true;

    const user = await prisma.user.findFirst({
        where: {
            contactNo: normalizedContactNo,
            id: excludeUserId ? { not: excludeUserId } : undefined,
        },
        select: { id: true },
    });
    return !user;
}

export async function uploadUserDocument(userId: string, formData: FormData) {
    const session = await requireSelfOrPermission(userId, "user", "update");

    if (!userId || userId.includes("/") || userId.includes("\\") || userId.includes("..")) {
        throw new ValidationError("Invalid user ID");
    }

    const targetUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true },
    });
    if (!targetUser) throw new NotFoundError("Target user not found");

    const file = formData.get("file") as File;
    const documentType = formData.get("documentType") as string;
    if (!file) throw new ValidationError("No file uploaded");
    if (file.size <= 0 || file.size > FILE_UPLOAD_LIMITS.MAX_FILE_SIZE_BYTES) {
        throw new ValidationError("File size exceeds the maximum allowed limit (10MB)");
    }
    const validDocumentTypes = new Set<string>(Object.values(UserDocumentType));
    if (!documentType || !validDocumentTypes.has(documentType)) {
        throw new ValidationError("Invalid document type");
    }

    // 1. Quota check (N-12): limit to maximum 20 documents per user to prevent disk exhaustion
    const existingDocCount = await prisma.userDocument.count({
        where: { userId }
    });
    if (existingDocCount >= 20) {
        throw new ValidationError("Maximum document upload limit reached (20 documents)");
    }

    // 2. Allow-list document extensions only (SVG is strictly forbidden)
    const rawExt = (file.name.split(".").pop() || "").toLowerCase();
    if (!ALLOWED_DOCUMENT_EXTENSIONS.has(rawExt)) {
        throw new ValidationError("Invalid document type. Permitted formats: PDF, PNG, JPG, JPEG, WEBP");
    }

    // 3. Validate magic bytes (N-12) to prevent disguised executable uploads
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    if (!validateMagicBytes(fileBuffer, rawExt)) {
        throw new ValidationError("Invalid document content: file signature does not match declared extension");
    }

    const ext = `.${rawExt}`;
    const safeRandomId = crypto.randomUUID();
    const uniqueName = `${Date.now()}_${safeRandomId}${ext}`;

    const safeUserId = path.basename(userId);
    const destinationDir = `document/${safeUserId}`;

    let relativePath: string;
    try {
        relativePath = await uploadFile(file, destinationDir, uniqueName);
    } catch {
        throw new ValidationError("Failed to upload document file");
    }

    try {
        return await prisma.userDocument.create({
            data: {
                userId,
                fileName: path.basename(file.name),
                extension: ext,
                documentRelativePath: relativePath,
                documentType: documentType as UserDocumentType,
                createdBy: session.user.id
            }
        });
    } catch (dbError) {
        // Atomic cleanup: delete written file if DB record insertion fails
        try {
            await deleteFile(relativePath);
        } catch { }
        throw dbError;
    }
}

export async function deleteUserDocument(documentId: string) {
    if (!documentId) throw new ValidationError("Document ID is required");

    const doc = await prisma.userDocument.findUnique({
        where: { id: documentId }
    });

    if (!doc) throw new NotFoundError("Document not found");

    await requireSelfOrPermission(doc.userId, "user", "delete");

    const relativePath = doc.documentRelativePath.replace("/api/files/", "");
    try {
        await deleteFile(relativePath);
    } catch (e) {
        console.error("Failed to delete physical file:", e);
    }

    return prisma.userDocument.delete({
        where: { id: documentId }
    });
}

export async function getUserDocuments(userId: string) {
    if (!userId || userId.includes("/") || userId.includes("\\") || userId.includes("..")) {
        throw new ValidationError("Invalid user ID");
    }

    await requireSelfOrPermission(userId, "user", "get");

    return prisma.userDocument.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" }
    });
}

export async function renameUserDocument(documentId: string, newName: string) {
    if (!documentId) throw new ValidationError("Document ID is required");
    if (!newName || newName.includes("/") || newName.includes("\\") || newName.includes("..")) {
        throw new ValidationError("Invalid file name: cannot contain path separators or parent directory references");
    }

    const doc = await prisma.userDocument.findUnique({
        where: { id: documentId }
    });

    if (!doc) throw new NotFoundError("Document not found");

    await requireSelfOrPermission(doc.userId, "user", "update");

    return prisma.userDocument.update({
        where: { id: documentId },
        data: { fileName: path.basename(newName) }
    });
}

export async function removeUserProfile(userId: string) {
    if (!userId || userId.includes("/") || userId.includes("\\") || userId.includes("..")) {
        throw new ValidationError("Invalid user ID");
    }

    await requireSelfOrPermission(userId, "user", "update");

    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { image: true }
    });

    if (!user) return false;

    // N-7: Only delete if path strictly matches the user's own profile avatar
    if (user.image && !user.image.startsWith("http")) {
        const oldRelativePath = user.image.replace("/api/files/", "").split("?")[0];
        const safeUserIdPattern = userId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const avatarPattern = new RegExp(`^profile\\/${safeUserIdPattern}\\.(png|jpg|jpeg|webp)$`, "i");
        if (avatarPattern.test(oldRelativePath)) {
            try {
                await deleteFile(oldRelativePath);
            } catch (e) {
                console.error("Failed to delete old profile image:", e);
            }
        }
    }

    await prisma.user.update({
        where: { id: userId },
        data: { image: null }
    });

    return true;
}
