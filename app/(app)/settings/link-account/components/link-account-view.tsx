"use client";

import { SUPPORTED_OAUTH_PROVIDERS } from "@/lib/auth/o-auth-providers";
import { tran } from "@/lib/languages/i18n";
import { useEnabledOAuthProviders, useListUserAccounts } from "@/tanstacks/settings";
import AccountCard from "./account-card";
import { LinkAccountSkeleton } from "./link-account-skeleton";

export function LinkAccountView() {
  const { data: accountsList = [], isLoading: isAccountsLoading } =
    useListUserAccounts();
  const {
    data: enabledProviders = { google: false, discord: false, facebook: false },
    isLoading: isProvidersLoading,
  } = useEnabledOAuthProviders();

  const currAccount = accountsList.filter(
    (a: any) => a.providerId !== "credential"
  );
  const availableProviders = SUPPORTED_OAUTH_PROVIDERS.filter(
    (provider) =>
      enabledProviders[provider] &&
      !currAccount.find((acc) => acc.providerId === provider)
  );

  if (isAccountsLoading || isProvidersLoading) {
    return <LinkAccountSkeleton />;
  }

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6 pb-8">
      <header className="space-y-1 border-b border-border/70 pb-5">
        <h1 className="text-2xl sm:text-[1.75rem] leading-[1.15] tracking-[-0.02em] font-semibold text-foreground">
          Linked accounts
        </h1>
        <p className="text-sm text-muted-foreground">
          Connect or remove third-party sign-in providers
        </p>
      </header>

      <section className="space-y-2">
        <div className="flex items-center gap-2 px-1">
          <h2 className="text-xs font-medium text-muted-foreground">
            {tran("linked_accounts.active_connections")}
          </h2>
          <span className="font-mono text-xs tabular-nums text-muted-foreground">
            {currAccount.length}
          </span>
        </div>

        {currAccount.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/70 bg-muted/20 px-6 py-8 text-center">
            <p className="text-sm text-muted-foreground">
              {tran("linked_accounts.no_accounts_linked")}
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-border/70 bg-card divide-y divide-border/70 overflow-hidden">
            {currAccount.map((account) => (
              <AccountCard
                key={account.id}
                provider={account.providerId}
                account={account}
              />
            ))}
          </div>
        )}
      </section>

      {availableProviders.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-xs font-medium text-muted-foreground px-1">
            {tran("linked_accounts.available_providers")}
          </h2>
          <div className="rounded-xl border border-border/70 bg-card divide-y divide-border/70 overflow-hidden">
            {availableProviders.map((provider) => (
              <AccountCard key={provider} provider={provider} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
