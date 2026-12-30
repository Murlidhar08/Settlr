"use client";

import { BetterAuthActionButton } from "@/components/auth/better-auth-action-button";
import { auth } from "@/lib/auth/auth";
import { authClient } from "@/lib/auth/auth-client";
import {
  SUPPORTED_OAUTH_PROVIDER_DETAILS,
  SupportedOAuthProvider,
} from "@/lib/auth/o-auth-providers";
import { tran } from "@/lib/languages/i18n";
import { formatUserDate, formatUserTime } from "@/utility/date-time-fn";
import { Plus, Shield, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

type Account = Awaited<ReturnType<typeof auth.api.listUserAccounts>>[number];

export default function AccountCard({
  provider,
  account,
}: {
  provider: string;
  account?: Account;
}) {
  const router = useRouter();

  const providerDetails = SUPPORTED_OAUTH_PROVIDER_DETAILS[
    provider as SupportedOAuthProvider
  ] ?? {
    name: provider,
    Icon: Shield,
  };

  function linkAccount() {
    return authClient.linkSocial({
      provider,
      callbackURL: "/settings/link-account",
    });
  }

  function unlinkAccount() {
    if (!account) {
      return Promise.resolve({
        error: { message: "Account not found" },
      });
    }

    return authClient.unlinkAccount(
      {
        accountId: account.accountId,
      },
      {
        onSuccess: () => router.refresh(),
      }
    );
  }

  return (
    <div className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-muted/30 transition-colors duration-150">
      <div className="flex items-center gap-3 min-w-0">
        <div className="size-9 rounded-lg border border-border/70 bg-muted/40 text-muted-foreground flex items-center justify-center shrink-0">
          <providerDetails.Icon className="size-4" aria-hidden="true" />
        </div>

        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-medium text-foreground truncate">
              {providerDetails.name}
            </p>
            {account ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 shrink-0">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400"
                />
                {tran("linked_accounts.verified")}
              </span>
            ) : (
              <span className="text-xs text-muted-foreground shrink-0">
                {tran("linked_accounts.not_connected")}
              </span>
            )}
          </div>
          {account?.createdAt && (
            <p className="font-mono text-xs tabular-nums text-muted-foreground truncate">
              {tran("linked_accounts.linked_on", {
                date: formatUserDate(account.createdAt),
                time: formatUserTime(account.createdAt),
              })}
            </p>
          )}
        </div>
      </div>

      {account ? (
        <BetterAuthActionButton
          variant="outline"
          size="sm"
          className="h-9 rounded-lg px-3 text-xs font-medium border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive transition-colors duration-150 gap-2 shrink-0 cursor-pointer"
          action={unlinkAccount}
        >
          <Trash2 className="size-4" strokeWidth={1.5} />
          <span>{tran("linked_accounts.unlink")}</span>
        </BetterAuthActionButton>
      ) : (
        <BetterAuthActionButton
          variant="outline"
          size="sm"
          className="h-9 rounded-lg px-3 text-xs font-medium transition-colors duration-150 gap-2 shrink-0 cursor-pointer"
          action={linkAccount}
        >
          <Plus className="size-4" strokeWidth={1.5} />
          <span>{tran("linked_accounts.connect")}</span>
        </BetterAuthActionButton>
      )}
    </div>
  );
}
