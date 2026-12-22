import { UpdateSource } from "@/lib/generated/prisma/enums";

export { UpdateSource };

/**
 * Known application configuration keys stored in the `app_config` key-value table.
 */
export const APP_CONFIG_KEYS = {
  EMAIL_FROM: "email_from",
  SMTP_HOST: "smtp_host",
  SMTP_PORT: "smtp_port",
  SMTP_USER: "smtp_user",
  SMTP_PASS: "smtp_pass",
  SMTP_SECURE: "smtp_secure",
  UPDATE_FROM: "update_from",
} as const;

export type AppConfigKey = (typeof APP_CONFIG_KEYS)[keyof typeof APP_CONFIG_KEYS];

/**
 * Selectable update source options displayed in Admin UI controls.
 */
export const UPDATE_SOURCE_OPTIONS: Array<{ value: UpdateSource; label: string }> = [
  { value: UpdateSource.DOCKER_HUB, label: "Docker Hub" },
  { value: UpdateSource.GITHUB_PACKAGE_JSON, label: "GitHub (package.json)" },
];

/**
 * Raw key-value entry from the `app_config` table.
 */
export interface AppConfigEntry {
  id: string;
  value: string | null;
}

/**
 * Structured application configuration object consumed by server modules.
 */
export interface AppConfigData {
  smtpHost: string | null;
  smtpPort: number | null;
  smtpUser: string | null;
  smtpPass: string | null;
  smtpSecure: boolean;
  fromEmail: string | null;
  updateFrom: UpdateSource;
}

/**
 * Admin-facing application configuration payload with masked secrets
 * and all raw entries for dynamic management.
 */
export interface AdminAppConfigData extends AppConfigData {
  entries: AppConfigEntry[];
}
