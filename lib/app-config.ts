import { UpdateSource } from "@/lib/generated/prisma/enums";
import { APP_CONFIG_KEYS, type AppConfigData, type AppConfigEntry } from "@/types";
import { prisma } from "./prisma/prisma";

export const CORE_APP_CONFIG_KEYS = new Set<string>(Object.values(APP_CONFIG_KEYS));

const SECRET_CONFIG_KEYS = new Set<string>([APP_CONFIG_KEYS.SMTP_PASS]);

export const DEFAULT_APP_CONFIG: AppConfigData = {
  smtpHost: null,
  smtpPort: 587,
  smtpUser: null,
  smtpPass: null,
  smtpSecure: false,
  fromEmail: null,
  updateFrom: UpdateSource.DOCKER_HUB,
};

/**
 * Determines whether a configuration key holds sensitive credential material.
 */
export function isSecretConfigKey(id: string): boolean {
  return SECRET_CONFIG_KEYS.has(id) || /secret|pass(word)?/i.test(id);
}

/**
 * Parses a stored string value into a boolean with a fallback default.
 */
export function parseBooleanConfig(
  value: string | null | undefined,
  fallback = false
): boolean {
  if (value == null) return fallback;
  const normalized = value.trim().toLowerCase();
  if (normalized === "true" || normalized === "1") return true;
  if (normalized === "false" || normalized === "0") return false;
  return fallback;
}

/**
 * Parses a stored string value into a finite integer with a fallback default.
 */
export function parseNumberConfig(
  value: string | null | undefined,
  fallback: number | null = null
): number | null {
  if (value == null || value.trim() === "") return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/**
 * Parses a stored string value into a valid UpdateSource enum with DOCKER_HUB fallback.
 */
export function parseUpdateSourceConfig(
  value: string | null | undefined,
  fallback: UpdateSource = UpdateSource.DOCKER_HUB
): UpdateSource {
  if (!value) return fallback;
  const normalized = value.trim().toUpperCase();
  if (normalized === UpdateSource.DOCKER_HUB || normalized === "DOCKER HUB") {
    return UpdateSource.DOCKER_HUB;
  }
  if (
    normalized === UpdateSource.GITHUB_PACKAGE_JSON ||
    normalized === "GITHUB PACKAGE JSON"
  ) {
    return UpdateSource.GITHUB_PACKAGE_JSON;
  }
  return fallback;
}

/**
 * Maps `app_config` key-value rows into the structured `AppConfigData` object.
 */
export function mapRowsToAppConfig(rows: AppConfigEntry[]): AppConfigData {
  const valueMap: Record<string, string | null> = {};

  for (const row of rows) {
    valueMap[row.id] = row.value;
  }

  return {
    smtpHost: valueMap[APP_CONFIG_KEYS.SMTP_HOST] ?? null,
    smtpPort: parseNumberConfig(valueMap[APP_CONFIG_KEYS.SMTP_PORT], 587),
    smtpUser: valueMap[APP_CONFIG_KEYS.SMTP_USER] ?? null,
    smtpPass: valueMap[APP_CONFIG_KEYS.SMTP_PASS] ?? null,
    smtpSecure: parseBooleanConfig(valueMap[APP_CONFIG_KEYS.SMTP_SECURE], false),
    fromEmail: valueMap[APP_CONFIG_KEYS.EMAIL_FROM] ?? null,
    updateFrom: parseUpdateSourceConfig(
      valueMap[APP_CONFIG_KEYS.UPDATE_FROM],
      UpdateSource.DOCKER_HUB
    ),
  };
}

/**
 * Builds the default seed rows for core keys in `app_config`.
 */
export function buildInitialAppConfigEntries(): AppConfigEntry[] {
  return [
    { id: APP_CONFIG_KEYS.EMAIL_FROM, value: null },
    { id: APP_CONFIG_KEYS.SMTP_HOST, value: null },
    { id: APP_CONFIG_KEYS.SMTP_PORT, value: "587" },
    { id: APP_CONFIG_KEYS.SMTP_USER, value: null },
    { id: APP_CONFIG_KEYS.SMTP_PASS, value: null },
    { id: APP_CONFIG_KEYS.SMTP_SECURE, value: "false" },
    { id: APP_CONFIG_KEYS.UPDATE_FROM, value: UpdateSource.DOCKER_HUB },
  ];
}

/**
 * Ensures all initial core config rows exist in `app_config` and returns all rows.
 */
export async function ensureInitialAppConfigRows(): Promise<AppConfigEntry[]> {
  let rows = await prisma.appConfig.findMany({
    orderBy: { id: "asc" },
  });

  const existingIds = new Set(rows.map((row) => row.id));
  const missingEntries = buildInitialAppConfigEntries().filter(
    (entry) => !existingIds.has(entry.id)
  );

  if (missingEntries.length > 0) {
    await prisma.appConfig.createMany({
      data: missingEntries,
      skipDuplicates: true,
    });

    rows = await prisma.appConfig.findMany({
      orderBy: { id: "asc" },
    });
  }

  return rows;
}

/**
 * Returns the structured application configuration.
 */
export async function getAppConfig(): Promise<AppConfigData> {
  try {
    const rows = await ensureInitialAppConfigRows();
    return mapRowsToAppConfig(rows);
  } catch (error) {
    console.error("Error fetching app config:", error);
    return DEFAULT_APP_CONFIG;
  }
}

/**
 * Reads a single configuration value by key (`id`), returning `defaultValue` if missing or null.
 */
export async function getAppConfigValue(
  id: string,
  defaultValue: string | null = null
): Promise<string | null> {
  try {
    const row = await prisma.appConfig.findUnique({
      where: { id },
    });

    if (!row || row.value === null) {
      return defaultValue;
    }

    return row.value;
  } catch (error) {
    console.error(`Error fetching app config key "${id}":`, error);
    return defaultValue;
  }
}

/**
 * Reads configuration entries as a flat key-value map.
 */
export async function getAppConfigMap(
  ids?: string[]
): Promise<Record<string, string | null>> {
  try {
    const rows = await prisma.appConfig.findMany({
      ...(ids && ids.length > 0 ? { where: { id: { in: ids } } } : {}),
    });

    return Object.fromEntries(rows.map((row) => [row.id, row.value]));
  } catch (error) {
    console.error("Error fetching app config map:", error);
    return {};
  }
}
