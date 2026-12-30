"use client";

import { Calendar, Clock, Globe, IndianRupee, Languages, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  currencyItems,
  dateFormatItems,
  languageItems,
  localeItems,
  timeFormatItems,
} from "@/lib/constants/common";
import { Currency } from "@/lib/generated/prisma/enums";
import { tran } from "@/lib/languages/i18n";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import { SettingsRow, SettingsSection } from "./settings-section-row";

interface SettingsGeneralSectionProps {
  language: string;
  setLanguage: (val: string) => void;
  currency: Currency;
  setCurrency: (val: Currency) => void;
  dateFormat: string;
  setDateFormat: (val: string) => void;
  timeFormat: string;
  setTimeFormat: (val: string) => void;
  locale: string;
  setLocale: (val: string) => void;
  isDebug: boolean;
  isDevMode: boolean;
  setIsDevMode: (val: boolean) => void;
  updateConfig: (patch: Record<string, any>) => void;
  upsertSettingsMutation: {
    mutateAsync: (data: any) => Promise<any>;
  };
}

const SELECT_TRIGGER_CLASS =
  "w-full sm:w-48 h-9 rounded-lg border border-border/70 bg-background text-sm font-normal focus-visible:ring-2 focus-visible:ring-ring transition-colors duration-150";
const SELECT_CONTENT_CLASS =
  "rounded-xl border border-border/70 shadow-sm bg-popover";

export function SettingsGeneralSection({
  language,
  setLanguage,
  currency,
  setCurrency,
  dateFormat,
  setDateFormat,
  timeFormat,
  setTimeFormat,
  locale,
  setLocale,
  isDebug,
  isDevMode,
  setIsDevMode,
  updateConfig,
  upsertSettingsMutation,
}: SettingsGeneralSectionProps) {
  return (
    <SettingsSection title={tran("settings.general")}>
      {/* Language */}
      <SettingsRow icon={Languages} label={tran("settings.language")}>
        <Select
          items={languageItems}
          value={language}
          onValueChange={(value) => {
            if (!value) return;
            setLanguage(value);
            updateConfig({ language: value });
            void upsertSettingsMutation.mutateAsync({ language: value });
            toast.success(tran("settings.msg.language_updated"));
          }}
        >
          <SelectTrigger className={SELECT_TRIGGER_CLASS}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className={SELECT_CONTENT_CLASS}>
            {languageItems.map((item) => (
              <SelectItem
                key={item.value}
                value={item.value}
                className="rounded-lg text-sm font-normal"
              >
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SettingsRow>

      {/* Currency */}
      <SettingsRow icon={IndianRupee} label={tran("settings.currency")}>
        <Select
          items={currencyItems}
          value={currency}
          onValueChange={(value) => {
            if (!value) return;
            const v = value as Currency;
            setCurrency(v);
            updateConfig({ currency: v });
            void upsertSettingsMutation.mutateAsync({ currency: v });
            toast.success(tran("settings.msg.currency_updated"));
          }}
        >
          <SelectTrigger className={SELECT_TRIGGER_CLASS}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className={SELECT_CONTENT_CLASS}>
            {Object.values(Currency).map((curr) => (
              <SelectItem
                key={curr}
                value={curr}
                className="rounded-lg text-sm font-normal"
              >
                {currencyItems[curr]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SettingsRow>

      {/* Date Format */}
      <SettingsRow icon={Calendar} label={tran("settings.date_format")}>
        <Select
          items={dateFormatItems}
          value={dateFormat}
          onValueChange={(value) => {
            if (!value) return;
            setDateFormat(value);
            updateConfig({ dateFormat: value });
            void upsertSettingsMutation.mutateAsync({ dateFormat: value });
            toast.success(tran("settings.msg.date_format_updated"));
          }}
        >
          <SelectTrigger className={SELECT_TRIGGER_CLASS}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className={SELECT_CONTENT_CLASS}>
            {dateFormatItems.map((item) => (
              <SelectItem
                key={item.value}
                value={item.value}
                className="rounded-lg text-sm font-normal"
              >
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SettingsRow>

      {/* Time Format */}
      <SettingsRow icon={Clock} label={tran("settings.time_format")}>
        <Select
          items={timeFormatItems}
          value={timeFormat}
          onValueChange={(value) => {
            if (!value) return;
            setTimeFormat(value);
            updateConfig({ timeFormat: value });
            void upsertSettingsMutation.mutateAsync({ timeFormat: value });
            toast.success(tran("settings.msg.time_format_updated"));
          }}
        >
          <SelectTrigger className={SELECT_TRIGGER_CLASS}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className={SELECT_CONTENT_CLASS}>
            {timeFormatItems.map((item) => (
              <SelectItem
                key={item.value}
                value={item.value}
                className="rounded-lg text-sm font-normal"
              >
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SettingsRow>

      {/* Locale */}
      <SettingsRow icon={Globe} label={tran("settings.locale")}>
        <Select
          items={localeItems}
          value={locale}
          onValueChange={(value) => {
            if (!value) return;
            const v = value as string;
            setLocale(v);
            updateConfig({ locale: v });
            void upsertSettingsMutation.mutateAsync({ locale: v });
            toast.success(tran("settings.msg.locale_updated"));
          }}
        >
          <SelectTrigger className={SELECT_TRIGGER_CLASS}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className={SELECT_CONTENT_CLASS}>
            {Object.entries(localeItems).map(([key, value]) => (
              <SelectItem
                key={key}
                value={key}
                className="rounded-lg text-sm font-normal"
              >
                {value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SettingsRow>

      {isDebug && (
        <SettingsRow icon={Terminal} label={tran("settings.developer_mode")}>
          <Button
            type="button"
            variant={isDevMode ? "default" : "outline"}
            size="sm"
            className={cn(
              "h-9 min-w-16 rounded-lg px-3 text-xs font-medium transition-colors duration-150 cursor-pointer"
            )}
            onClick={async () => {
              const newValue = !isDevMode;
              setIsDevMode(newValue);
              updateConfig({ debug: newValue });
              await upsertSettingsMutation.mutateAsync({ debug: newValue });
              toast.success(
                tran(
                  newValue
                    ? "settings.msg.dev_mode_enabled"
                    : "settings.msg.dev_mode_disabled"
                )
              );
            }}
          >
            {isDevMode ? "On" : "Off"}
          </Button>
        </SettingsRow>
      )}
    </SettingsSection>
  );
}
