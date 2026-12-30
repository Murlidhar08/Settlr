"use client";

import { useUserConfig } from "@/components/providers/user-config-provider";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth/auth-client";
import { APP } from "@/lib/config/repo";
import { tran } from "@/lib/languages/i18n";
import { useAppVersion, useUpsertUserSettings } from "@/tanstacks/settings";
import { LogOut, Trash } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { SettingsAppearanceSection } from "./settings-appearance-section";
import { SettingsGeneralSection } from "./settings-general-section";
import { SettingsSecuritySection } from "./settings-security-section";
import { SettingsShareSection } from "./settings-share-section";
import { SettingsSkeleton } from "./settings-skeleton";
import { SettingsUserCard } from "./settings-user-card";
import { SettingsRow, SettingsSection } from "./settings-section-row";

export function SettingsView() {
  const router = useRouter();
  const { theme, setTheme, updateConfig, ...userConfig } = useUserConfig();
  const { data: session, isPending } = useSession();
  const { data: versionData } = useAppVersion();

  const [currency, setCurrency] = useState(userConfig.currency);
  const [locale, setLocale] = useState(userConfig.locale);
  const [dateFormat, setDateFormat] = useState(userConfig.dateFormat);
  const [timeFormat, setTimeFormat] = useState(userConfig.timeFormat);
  const [language, setLanguage] = useState(userConfig.language);
  const [isDevMode, setIsDevMode] = useState(userConfig.debug ?? false);
  const upsertSettingsMutation = useUpsertUserSettings();

  const searchParams = useSearchParams();
  const isDebug =
    searchParams.get("debug") === "true" || userConfig.debug || isDevMode;
  const version = versionData ? `v${versionData}` : "Pending";

  if (isPending) return <SettingsSkeleton />;

  const handleSignOut = () => {
    router.push("/signout");
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-8 pb-8">
      <header className="space-y-1 border-b border-border/70 pb-5">
        <h1 className="text-2xl sm:text-[1.75rem] leading-[1.15] tracking-[-0.02em] font-semibold text-foreground">
          Settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage your account preferences, appearance, and security
        </p>
      </header>

      <SettingsUserCard sessionUser={session?.user} />

      <SettingsGeneralSection
        language={language}
        setLanguage={setLanguage}
        currency={currency}
        setCurrency={setCurrency}
        dateFormat={dateFormat}
        setDateFormat={setDateFormat}
        timeFormat={timeFormat}
        setTimeFormat={setTimeFormat}
        locale={locale}
        setLocale={setLocale}
        isDebug={Boolean(isDebug)}
        isDevMode={isDevMode}
        setIsDevMode={setIsDevMode}
        updateConfig={updateConfig}
        upsertSettingsMutation={upsertSettingsMutation}
      />

      <SettingsAppearanceSection
        theme={theme}
        setTheme={setTheme}
        updateConfig={updateConfig}
        upsertSettingsMutation={upsertSettingsMutation}
      />

      {/* Data Management */}
      <SettingsSection title={tran("settings.data_management")}>
        <SettingsRow
          icon={Trash}
          label={tran("settings.recycle_bin")}
          href="/settings/recycle-bin"
        />
      </SettingsSection>

      <SettingsSecuritySection />

      <SettingsShareSection />

      {/* Account sign-out action row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-border/70 bg-card shadow-xs p-5">
        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">
            {tran("settings.signout")}
          </p>
          <p className="text-xs text-muted-foreground">
            View signed-in accounts and sign out from this device
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleSignOut}
          className="h-9 rounded-lg px-4 text-sm font-medium border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive transition-colors duration-150 gap-2 shrink-0 cursor-pointer"
        >
          <LogOut className="size-4" strokeWidth={1.5} />
          <span>{tran("settings.signout")}</span>
        </Button>
      </div>

      {/* Build version footer */}
      <footer className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-2 text-xs text-muted-foreground border-t border-border/70">
        <span className="font-mono tabular-nums">Build {version}</span>
        <span>
          © {new Date().getFullYear()} {APP.NAME}
        </span>
      </footer>
    </div>
  );
}
