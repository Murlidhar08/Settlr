import { tran } from "@/lib/languages/i18n";
import { ShieldCheck } from "lucide-react";
import { TwoFactorAuth } from "./two-factor-auth";

export function TwoFactorTab({
  hasPasswordAccount,
  isTwoFactorEnabled,
}: {
  hasPasswordAccount: boolean;
  isTwoFactorEnabled: boolean;
}) {
  return (
    <section className="rounded-xl border border-border/70 bg-card overflow-hidden divide-y divide-border/70">
      <div className="p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <div className="size-9 rounded-lg border border-border/70 bg-muted/40 text-muted-foreground flex items-center justify-center shrink-0">
            <ShieldCheck className="size-4" strokeWidth={1.5} aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">
              {tran("security.two_factor.authenticator_app")}
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {tran("security.two_factor.authenticator_description")}
            </p>
          </div>
        </div>

        <span
          className={
            isTwoFactorEnabled
              ? "inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 shrink-0"
              : "inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground shrink-0"
          }
        >
          <span
            aria-hidden="true"
            className={
              isTwoFactorEnabled
                ? "size-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400"
                : "size-1.5 rounded-full bg-muted-foreground/50"
            }
          />
          {isTwoFactorEnabled
            ? tran("security.two_factor.enabled")
            : tran("security.two_factor.disabled")}
        </span>
      </div>

      <div className="p-6">
        {hasPasswordAccount === false ? (
          <p className="text-sm text-muted-foreground">
            {tran("security.access.set_password_first")}
          </p>
        ) : (
          <TwoFactorAuth isEnabled={isTwoFactorEnabled} />
        )}
      </div>

      {!isTwoFactorEnabled && (
        <div className="flex items-center gap-2 px-6 py-3 bg-amber-500/5 text-xs text-amber-700 dark:text-amber-400">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-amber-600 dark:bg-amber-400 shrink-0"
          />
          <span>{tran("security.two_factor.recommended")}</span>
        </div>
      )}
    </section>
  );
}
