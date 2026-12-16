"use server";

import {
  CORE_APP_CONFIG_KEYS,
  ensureInitialAppConfigRows,
  isSecretConfigKey,
  mapRowsToAppConfig,
} from "@/lib/app-config";
import { logAudit } from "@/lib/audit";
import { requirePermission } from "@/lib/auth/guard";
import { NotFoundError, ValidationError } from "@/lib/errors";
import { testSmtpConfig as runTestSmtpConfig } from "@/lib/nodemailer";
import { prisma } from "@/lib/prisma/prisma";
import { APP_CONFIG_KEYS, type AdminAppConfigData, type AppConfigEntry } from "@/types";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const MASKED_SECRET = "********";

/**
 * N-5: Validates SMTP host to forbid loopback, private ranges, and cloud metadata SSRF targets in production.
 */
function validateSmtpHost(host?: string | null): void {
  if (!host) return;
  const trimmed = host.trim().toLowerCase();
  if (process.env.NODE_ENV === "production") {
    if (
      trimmed === "localhost" ||
      trimmed === "127.0.0.1" ||
      trimmed === "::1" ||
      trimmed === "0.0.0.0" ||
      trimmed.startsWith("127.") ||
      trimmed.startsWith("10.") ||
      trimmed.startsWith("192.168.") ||
      trimmed.startsWith("169.254.") || // AWS / GCP / Azure metadata service
      /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(trimmed)
    ) {
      throw new ValidationError(
        "Configuring internal or private network hosts as SMTP servers is restricted in production"
      );
    }
  }
}

const appConfigSchema = z.object({
  smtpHost: z.string().optional().nullable(),
  smtpPort: z.number().int().optional().nullable(),
  smtpUser: z.string().optional().nullable(),
  smtpPass: z.string().optional().nullable(),
  smtpSecure: z.boolean().default(false),
  fromEmail: z.string().optional().nullable().or(z.literal("")),
});

const appConfigEntrySchema = z.object({
  id: z
    .string()
    .trim()
    .min(1, "Config key is required")
    .max(100, "Config key must be at most 100 characters")
    .regex(
      /^[a-zA-Z0-9._-]+$/,
      "Config key can only contain letters, numbers, dots, underscores, and hyphens"
    ),
  value: z.string().nullable().optional(),
});

// N-11: Treat omitted (undefined) or masked secrets as unchanged; only null or explicit empty string clears them
function preserveSecret(
  newValue: string | null | undefined,
  existingValue: string | null | undefined
): string | null {
  if (newValue === MASKED_SECRET || newValue === undefined) {
    return existingValue ?? null;
  }
  if (newValue === "" || newValue === null) {
    return null;
  }
  return newValue;
}

function normalizeStringValue(value: string | null | undefined): string | null {
  if (value === undefined || value === null || value === "") {
    return null;
  }
  return value;
}

function revalidateConfigPaths(): void {
  revalidatePath("/admin");
  revalidatePath("/admin/settings");
  revalidatePath("/admin/dashboard");
}

export async function getAdminAppConfig(): Promise<AdminAppConfigData> {
  await requirePermission("config", "read");
  const rows = await ensureInitialAppConfigRows();
  const config = mapRowsToAppConfig(rows);

  const entries: AppConfigEntry[] = rows.map((row) => ({
    id: row.id,
    value: isSecretConfigKey(row.id) && row.value ? MASKED_SECRET : row.value,
  }));

  // M-4: Mask sensitive credentials so they are not leaked in plaintext to the browser
  return {
    ...config,
    smtpPass: config.smtpPass ? MASKED_SECRET : null,
    entries,
  };
}

export async function updateAppConfig(data: z.infer<typeof appConfigSchema>) {
  const { user: actor } = await requirePermission("config", "update");

  const validated = appConfigSchema.parse(data);
  validateSmtpHost(validated.smtpHost);

  const existingRows = await prisma.appConfig.findMany();
  const existingMap = new Map(existingRows.map((row) => [row.id, row]));

  const smtpPass = preserveSecret(
    validated.smtpPass,
    existingMap.get(APP_CONFIG_KEYS.SMTP_PASS)?.value
  );

  const resolvedValues: Record<string, string | null> = {
    [APP_CONFIG_KEYS.SMTP_HOST]: normalizeStringValue(validated.smtpHost),
    [APP_CONFIG_KEYS.SMTP_PORT]:
      validated.smtpPort !== undefined && validated.smtpPort !== null
        ? String(validated.smtpPort)
        : "587",
    [APP_CONFIG_KEYS.SMTP_USER]: normalizeStringValue(validated.smtpUser),
    [APP_CONFIG_KEYS.SMTP_PASS]: smtpPass,
    [APP_CONFIG_KEYS.SMTP_SECURE]: String(!!validated.smtpSecure),
    [APP_CONFIG_KEYS.EMAIL_FROM]: normalizeStringValue(validated.fromEmail),
  };

  await prisma.$transaction(
    Object.entries(resolvedValues).map(([id, value]) =>
      prisma.appConfig.upsert({
        where: { id },
        update: { value },
        create: { id, value },
      })
    )
  );

  // N-6: Privileged audit log
  await logAudit({
    actorId: actor.id,
    actorEmail: actor.email,
    action: "APP_CONFIG_UPDATE",
    metadata: {
      smtpHost: resolvedValues[APP_CONFIG_KEYS.SMTP_HOST],
      smtpPort: resolvedValues[APP_CONFIG_KEYS.SMTP_PORT],
      fromEmail: resolvedValues[APP_CONFIG_KEYS.EMAIL_FROM],
      hasSmtpPass: !!smtpPass,
    },
  });

  revalidateConfigPaths();
  return { success: true };
}

/**
 * Creates or updates a single key-value entry in `app_config`.
 * Enables adding and managing arbitrary configuration keys without schema migrations.
 */
export async function upsertAppConfigEntry(
  data: z.infer<typeof appConfigEntrySchema>
) {
  const { user: actor } = await requirePermission("config", "update");
  const validated = appConfigEntrySchema.parse(data);

  if (validated.id === APP_CONFIG_KEYS.SMTP_HOST) {
    validateSmtpHost(validated.value);
  }

  const existing = await prisma.appConfig.findUnique({
    where: { id: validated.id },
  });

  const finalValue = isSecretConfigKey(validated.id)
    ? preserveSecret(validated.value, existing?.value)
    : normalizeStringValue(validated.value);

  await prisma.appConfig.upsert({
    where: { id: validated.id },
    update: { value: finalValue },
    create: {
      id: validated.id,
      value: finalValue,
    },
  });

  await logAudit({
    actorId: actor.id,
    actorEmail: actor.email,
    action: "APP_CONFIG_ENTRY_UPSERT",
    targetId: validated.id,
    metadata: {
      id: validated.id,
      hasValue: finalValue !== null,
      isSecret: isSecretConfigKey(validated.id),
    },
  });

  revalidateConfigPaths();
  return { success: true };
}

/**
 * Deletes a custom key-value entry from `app_config`.
 * Core application keys are protected from deletion.
 */
export async function deleteAppConfigEntry(id: string) {
  const { user: actor } = await requirePermission("config", "update");
  const trimmedId = id.trim();

  if (!trimmedId) {
    throw new ValidationError("Configuration key is required");
  }

  if (CORE_APP_CONFIG_KEYS.has(trimmedId)) {
    throw new ValidationError("Core configuration keys cannot be deleted");
  }

  const existing = await prisma.appConfig.findUnique({
    where: { id: trimmedId },
  });

  if (!existing) {
    throw new NotFoundError(`Configuration key "${trimmedId}" was not found`);
  }

  await prisma.appConfig.delete({
    where: { id: trimmedId },
  });

  await logAudit({
    actorId: actor.id,
    actorEmail: actor.email,
    action: "APP_CONFIG_ENTRY_DELETE",
    targetId: trimmedId,
    metadata: { id: trimmedId },
  });

  revalidateConfigPaths();
  return { success: true };
}

export async function testSmtpConfig(data: Parameters<typeof runTestSmtpConfig>[0]) {
  await requirePermission("config", "update");
  validateSmtpHost(data?.smtpHost);
  return runTestSmtpConfig(data);
}
