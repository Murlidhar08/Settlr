"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { tran } from "@/lib/languages/i18n";

interface DangerEmailBannerProps {
  email: string;
  onResend: () => void;
  isSubmitting: boolean;
}

export function DangerEmailBanner({
  email,
  onResend,
  isSubmitting,
}: DangerEmailBannerProps) {
  return (
    <section
      aria-label={tran("danger.email_sent_title")}
      className="rounded-xl border border-emerald-600/25 dark:border-emerald-400/25 bg-emerald-500/5 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
    >
      <div className="flex items-start gap-2 min-w-0">
        <span className="flex h-5 items-center shrink-0">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400"
          />
        </span>
        <div className="space-y-1 min-w-0">
          <h2 className="text-sm leading-5 font-medium text-emerald-700 dark:text-emerald-400">
            {tran("danger.email_sent_title")}
          </h2>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {tran("danger.email_sent_desc", { email })}
          </p>
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={onResend}
        disabled={isSubmitting}
        className="h-9 rounded-lg px-3 text-xs font-medium gap-2 shrink-0 cursor-pointer"
      >
        <RotateCcw className="size-4" strokeWidth={1.5} />
        <span>{tran("danger.resend_btn")}</span>
      </Button>
    </section>
  );
}
