"use client";

import {
  FileText,
  KeyRound,
  Laptop,
  Mail,
  Trash2,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoadingSwap } from "@/components/ui/loading-swap";
import { tran } from "@/lib/languages/i18n";

interface DangerDestructionCardProps {
  onDeleteAccount: () => void;
  isSubmitting: boolean;
}

export function DangerDestructionCard({
  onDeleteAccount,
  isSubmitting,
}: DangerDestructionCardProps) {
  const deletionCategories = [
    {
      icon: User,
      title: tran("danger.item_profile"),
      desc: tran("danger.item_profile_desc"),
    },
    {
      icon: FileText,
      title: tran("danger.item_documents"),
      desc: tran("danger.item_documents_desc"),
    },
    {
      icon: KeyRound,
      title: tran("danger.item_security"),
      desc: tran("danger.item_security_desc"),
    },
    {
      icon: Laptop,
      title: tran("danger.item_sessions"),
      desc: tran("danger.item_sessions_desc"),
    },
  ];

  const workflowSteps = [
    {
      num: "1",
      title: tran("danger.step_1"),
      desc: tran("danger.step_1_desc"),
    },
    {
      num: "2",
      title: tran("danger.step_2"),
      desc: tran("danger.step_2_desc"),
    },
    {
      num: "3",
      title: tran("danger.step_3"),
      desc: tran("danger.step_3_desc"),
    },
  ];

  return (
    <section className="rounded-xl bg-card border border-destructive/30 overflow-hidden divide-y divide-border/70">
      {/* Summary */}
      <div className="p-6 space-y-1.5">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-rose-600 dark:bg-rose-400 shrink-0"
          />
          <h2 className="text-base font-medium text-rose-700 dark:text-rose-400">
            {tran("danger.irreversible_actions")}
          </h2>
        </div>
        <p className="text-xs font-medium text-muted-foreground">
          {tran("danger.permanent_deletion")}
        </p>
        <p className="text-sm text-muted-foreground leading-relaxed pt-1">
          {tran("danger.delete_account_description")}
        </p>
      </div>

      {/* Data removed */}
      <div className="p-6 space-y-3">
        <h3 className="text-xs font-medium text-muted-foreground">
          {tran("danger.what_will_be_deleted")}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {deletionCategories.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3 rounded-lg border border-border/70 bg-muted/20 p-4"
              >
                <Icon
                  className="size-4 text-muted-foreground shrink-0 mt-0.5"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <div className="space-y-0.5 min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    {item.title}
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Steps */}
      <div className="p-6 space-y-3">
        <h3 className="text-xs font-medium text-muted-foreground">
          {tran("danger.how_it_works")}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {workflowSteps.map((step) => (
            <div
              key={step.num}
              className="flex items-start gap-3 rounded-lg border border-border/70 bg-muted/20 p-4"
            >
              <span className="font-mono text-xs tabular-nums text-muted-foreground shrink-0 mt-0.5">
                {step.num}.
              </span>
              <div className="space-y-0.5 min-w-0">
                <p className="text-xs font-medium text-foreground">
                  {step.title}
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action footer */}
      <div className="px-6 py-4 bg-muted/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-2 text-xs text-muted-foreground max-w-md">
          <Mail
            className="size-4 shrink-0 mt-0.5 text-muted-foreground"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <span>{tran("danger.msg.delete_confirmation_email")}</span>
        </div>

        <Button
          type="button"
          onClick={onDeleteAccount}
          disabled={isSubmitting}
          variant="destructive"
          className="h-9 rounded-lg px-4 text-sm font-medium gap-2 shrink-0 transition-colors duration-150 cursor-pointer"
        >
          <LoadingSwap
            isLoading={isSubmitting}
            className="flex items-center justify-center gap-2"
          >
            <Trash2 className="size-4" strokeWidth={1.5} />
            <span>{tran("danger.terminate_account")}</span>
          </LoadingSwap>
        </Button>
      </div>
    </section>
  );
}
