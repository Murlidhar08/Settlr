"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { APP } from "@/lib/config/repo";
import { tran } from "@/lib/languages/i18n";
import { toast } from "@/lib/utils/toast";
import { SettingsRow, SettingsSection } from "./settings-section-row";

export function SettingsShareSection() {
  const [isCopied, setIsCopied] = useState(false);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const copyAppUrl = async (url: string) => {
    if (!navigator.clipboard?.writeText) {
      throw new Error("Clipboard API unavailable");
    }
    await navigator.clipboard.writeText(url);
    toast.success(tran("settings.msg.link_copied"));
    setIsCopied(true);
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      setIsCopied(false);
    }, 2000);
  };

  const handleShareApp = async () => {
    const appUrl = window.location.origin;

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: APP.NAME,
          text: APP.DESCRIPTION,
          url: appUrl,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        // Fall through to clipboard copy if share fails or is unsupported for this payload.
      }
    }

    try {
      await copyAppUrl(appUrl);
    } catch {
      toast.error(tran("settings.msg.share_failed"));
    }
  };

  return (
    <SettingsSection title={tran("settings.application")}>
      <SettingsRow icon={Share2} label={tran("settings.share_app")}>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleShareApp}
          className="h-9 rounded-lg px-4 text-xs font-medium gap-2 transition-colors duration-150 cursor-pointer"
        >
          {isCopied ? (
            <>
              <Check className="size-4 text-emerald-600 dark:text-emerald-400" strokeWidth={1.5} />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Share2 className="size-4" strokeWidth={1.5} />
              <span>Share</span>
            </>
          )}
        </Button>
      </SettingsRow>
    </SettingsSection>
  );
}
