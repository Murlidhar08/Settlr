"use client";

import { useState } from "react";
import { useConfirm } from "@/components/providers/confirm-provider";
import { authClient, signOutThisAccount, useSession } from "@/lib/auth/auth-client";
import { tran } from "@/lib/languages/i18n";
import { toast } from "@/lib/utils/toast";
import { DangerAccountCard } from "./danger-account-card";
import { DangerDestructionCard } from "./danger-destruction-card";
import { DangerEmailBanner } from "./danger-email-banner";
import { DangerSkeleton } from "./danger-skeleton";

export function DangerView() {
  const confirm = useConfirm();
  const { data: session, isPending } = useSession();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  if (isPending) {
    return <DangerSkeleton />;
  }

  const deleteUserAccount = async () => {
    if (isSubmitting) return;

    const confirmed = await confirm({
      title: tran("danger.confirm_delete_title"),
      description: tran("danger.delete_account_description"),
      confirmText: tran("danger.confirm_delete_button"),
      cancelText: tran("common.cancel"),
      destructive: true,
    });

    if (!confirmed) return;

    setIsSubmitting(true);
    try {
      const data = await authClient.deleteUser({
        callbackURL: "/",
      });

      if (data.error) {
        toast.error(data?.error?.message || "Something went wrong");
      } else {
        setEmailSent(true);
        toast.success(tran("danger.msg.delete_confirmation_email_sent"));
        await signOutThisAccount();
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to initiate deletion");
    } finally {
      setIsSubmitting(false);
    }
  };

  const userEmail = session?.user?.email || "";

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6 pb-8">
      <header className="space-y-1 border-b border-border/70 pb-5">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-rose-600 dark:bg-rose-400"
          />
          <h1 className="text-2xl sm:text-[1.75rem] leading-[1.15] tracking-[-0.02em] font-semibold text-foreground">
            {tran("danger.title")}
          </h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Permanently remove your account and associated data
        </p>
      </header>

      {session?.user && <DangerAccountCard user={session.user} />}

      {emailSent && (
        <DangerEmailBanner
          email={userEmail}
          onResend={deleteUserAccount}
          isSubmitting={isSubmitting}
        />
      )}

      <DangerDestructionCard
        onDeleteAccount={deleteUserAccount}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}
