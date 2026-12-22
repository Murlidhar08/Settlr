"use client";

import type { MouseEvent } from "react";
import { flushSync } from "react-dom";
import { motion } from "framer-motion";
import { Laptop, Moon, PaintbrushIcon, Sun } from "lucide-react";
import { ThemeMode } from "@/lib/generated/prisma/enums";
import { tran } from "@/lib/languages/i18n";
import { cn } from "@/lib/utils";
import { SettingsRow, SettingsSection } from "./settings-section-row";

interface SettingsAppearanceSectionProps {
  theme?: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  updateConfig: (patch: Record<string, any>) => void;
  upsertSettingsMutation: {
    mutateAsync: (data: any) => Promise<any>;
  };
}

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

    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX > 0 ? event.clientX : rect.left + rect.width / 2;
    const y = event.clientY > 0 ? event.clientY : rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const applyThemeState = () => {
      setTheme(mode);
      updateConfig({ theme: mode });
    };

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (typeof document.startViewTransition === "function" && !prefersReducedMotion) {
      const transition = document.startViewTransition(() => {
        flushSync(applyThemeState);
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 480,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        })
        .catch(() => {
          // Ignore interrupted transitions on rapid clicks
        });
    } else {
      if (!prefersReducedMotion) {
        document.documentElement.classList.add("theme-transitioning");
        window.setTimeout(() => {
          document.documentElement.classList.remove("theme-transitioning");
        }, 320);
      }
      applyThemeState();
    }

    await upsertSettingsMutation.mutateAsync({ theme: mode });
  };

  return (
    <SettingsSection title={tran("settings.appearance")}>
      <SettingsRow icon={PaintbrushIcon} label={tran("settings.theme_mode")}>
        <div
          role="radiogroup"
          aria-label={tran("settings.theme_mode")}
          className="relative flex gap-1 bg-muted/50 rounded-2xl p-1.5 border-2 focus-within:border-primary/10"
        >
          {THEME_MODES.map((mode) => {
            const isActive = theme === mode.id;
            const Icon = mode.icon;

            return (
              <motion.button
                key={mode.id}
                type="button"
                role="radio"
                aria-checked={isActive}
                whileTap={{ scale: 0.95 }}
                onClick={(event) => handleThemeChange(mode.id, event)}
                className={cn(
                  "relative inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl text-xs font-black uppercase tracking-wider px-3 sm:px-4 h-9 cursor-pointer select-none transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground opacity-70 hover:opacity-100 hover:text-foreground"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="settings-theme-active-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-background shadow-md border border-border/50"
                  />
                )}
                <motion.span
                  animate={
                    isActive
                      ? mode.id === ThemeMode.LIGHT
                        ? { rotate: [0, 45, 0], scale: 1.1 }
                        : mode.id === ThemeMode.DARK
                          ? { rotate: [0, -18, 0], scale: 1.1 }
                          : { scale: [1, 1.12, 1] }
                      : { rotate: 0, scale: 1 }
                  }
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="relative z-10 flex items-center justify-center"
                >
                  <Icon size={15} />
                </motion.span>
                <span className="relative z-10 hidden sm:inline">
                  {tran(mode.labelKey)}
                </span>
              </motion.button>
            );
          })}
        </div>
      </SettingsRow>
    </SettingsSection>
  );
}

