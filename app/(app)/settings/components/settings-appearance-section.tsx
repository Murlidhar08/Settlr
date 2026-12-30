"use client";

import type { MouseEvent } from "react";
import { motion } from "framer-motion";
import { Laptop, Moon, Paintbrush, Sun } from "lucide-react";
import { ThemeMode } from "@/lib/generated/prisma/enums";
import { tran } from "@/lib/languages/i18n";
import { cn } from "@/lib/utils";
import {
  resolveNextThemeMode,
  runThemeTransition,
} from "@/lib/utils/theme-transition";
import { SettingsRow, SettingsSection } from "./settings-section-row";

interface SettingsAppearanceSectionProps {
  theme?: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  updateConfig: (patch: Record<string, any>) => void;
  upsertSettingsMutation: {
    mutateAsync: (data: any) => Promise<any>;
  };
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const THEME_MODES = [
  { id: ThemeMode.AUTO, icon: Laptop, labelKey: "settings.auto" },
  { id: ThemeMode.LIGHT, icon: Sun, labelKey: "settings.light" },
  { id: ThemeMode.DARK, icon: Moon, labelKey: "settings.dark" },
] as const;

export function SettingsAppearanceSection({
  theme,
  setTheme,
  updateConfig,
  upsertSettingsMutation,
}: SettingsAppearanceSectionProps) {
  const handleThemeChange = async (
    mode: ThemeMode,
    event: MouseEvent<HTMLButtonElement>
  ) => {
    if (mode === theme) return;

    runThemeTransition(
      event,
      () => {
        setTheme(mode);
        updateConfig({ theme: mode });
      },
      resolveNextThemeMode(mode)
    );

    await upsertSettingsMutation.mutateAsync({ theme: mode });
  };

  return (
    <SettingsSection title={tran("settings.appearance")}>
      <SettingsRow icon={Paintbrush} label={tran("settings.theme_mode")}>
        <div
          role="radiogroup"
          aria-label={tran("settings.theme_mode")}
          className="relative flex gap-1 bg-muted/50 rounded-lg p-1 border border-border/70"
        >
          {THEME_MODES.map((mode) => {
            const isActive = theme === mode.id;
            const Icon = mode.icon;

            return (
              <button
                key={mode.id}
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={(event) => handleThemeChange(mode.id, event)}
                className={cn(
                  "relative inline-flex items-center justify-center gap-2 rounded-md text-xs font-medium px-3 h-7 cursor-pointer select-none transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="settings-theme-active-pill"
                    transition={{ duration: 0.22, ease: EASE_OUT }}
                    className="absolute inset-0 rounded-md bg-card dark:bg-background border border-border/60 shadow-xs"
                  />
                )}
                <Icon
                  className={cn(
                    "relative z-10 size-4 shrink-0",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span className="relative z-10 hidden sm:inline">
                  {tran(mode.labelKey)}
                </span>
              </button>
            );
          })}
        </div>
      </SettingsRow>
    </SettingsSection>
  );
}
