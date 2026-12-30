"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";
import { Key, Lock, ShieldCheck } from "lucide-react";
import type { TabItem } from "@/components/navbar/tab-item";
import AppTabs from "@/components/tab/app-tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth/auth-client";
import { tran } from "@/lib/languages/i18n";
import { useListUserAccounts } from "@/tanstacks/settings";
import { SecureTab } from "./secure-tab";
import { SecuritySkeleton } from "./security-skeleton";

const TwoFactorTab = dynamic(
  () => import("./two-factor-tab").then((m) => m.TwoFactorTab),
  {
    loading: () => <Skeleton className="h-56 w-full rounded-xl" />,
  }
);

const PasskeyTab = dynamic(
  () => import("./passkey-tab").then((m) => m.PasskeyTab),
  {
    loading: () => <Skeleton className="h-56 w-full rounded-xl" />,
  }
);

export function SecurityView() {
  const { data: session, isPending: isSessionPending } = useSession();
  const { data: accounts = [], isLoading: isAccountsLoading } =
    useListUserAccounts();

  const hasPasswordAccount = accounts.some(
    (a: any) => a.providerId === "credential"
  );

  const tabs: TabItem[] = useMemo(
    () => [
      {
        id: "password",
        label: tran("security.access.title"),
        icon: <Lock size={16} strokeWidth={1.5} aria-hidden="true" />,
        content: (
          <SecureTab
            email={session?.user.email ?? ""}
            hasPasswordAccount={hasPasswordAccount}
          />
        ),
      },
      {
        id: "2fa",
        label: tran("security.two_factor.title"),
        icon: <ShieldCheck size={16} strokeWidth={1.5} aria-hidden="true" />,
        content: (
          <TwoFactorTab
            isTwoFactorEnabled={session?.user?.twoFactorEnabled ?? false}
            hasPasswordAccount={hasPasswordAccount}
          />
        ),
      },
      {
        id: "passkeys",
        label: tran("security.passkeys.title"),
        icon: <Key size={16} strokeWidth={1.5} aria-hidden="true" />,
        content: <PasskeyTab />,
      },
    ],
    [session?.user.email, session?.user?.twoFactorEnabled, hasPasswordAccount]
  );

  if (isSessionPending || isAccountsLoading) {
    return <SecuritySkeleton />;
  }

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6 pb-8">
      <header className="space-y-1 border-b border-border/70 pb-5">
        <h1 className="text-2xl sm:text-[1.75rem] leading-[1.15] tracking-[-0.02em] font-semibold text-foreground">
          Security
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage your password, two-factor authentication, and passkeys
        </p>
      </header>

      <AppTabs defaultTab="password" tabs={tabs} />
    </div>
  );
}
