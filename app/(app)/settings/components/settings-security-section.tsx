"use client";

import { AlertTriangle, KeyRound, Link2, LockKeyhole } from "lucide-react";
import { tran } from "@/lib/languages/i18n";
import { SettingsRow, SettingsSection } from "./settings-section-row";

export function SettingsSecuritySection() {
  return (
    <SettingsSection title={tran("settings.security_privacy")}>
      <SettingsRow
        icon={LockKeyhole}
        label={tran("settings.safety_security")}
        href="/settings/security"
      />
      <SettingsRow
        icon={KeyRound}
        label={tran("settings.active_sessions")}
        href="/settings/session-management"
      />
      <SettingsRow
        icon={Link2}
        label={tran("settings.linked_accounts")}
        href="/settings/link-account"
      />
      <SettingsRow
        icon={AlertTriangle}
        label={tran("settings.danger_zone")}
        labelClassName="text-rose-700 dark:text-rose-400"
        iconContainerClassName="text-rose-600 dark:text-rose-400"
        href="/settings/danger"
      />
    </SettingsSection>
  );
}
