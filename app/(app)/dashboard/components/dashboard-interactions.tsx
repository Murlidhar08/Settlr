"use client";

import { useConfirm, usePrompt } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { toast } from "@/lib/utils/toast";

export function DashboardInteractions() {
  const confirm = useConfirm();
  const prompt = usePrompt();

  const handleConfirm = async () => {
    const ok = await confirm({
      title: "Delete account",
      description:
        "Are you sure you want to delete your account? This action cannot be undone.",
      confirmText: "Delete",
      destructive: true,
    });

    if (ok) {
      toast.success("Account deletion confirmed");
    }
  };

  const handlePrompt = async () => {
    const name = await prompt({
      title: "Update name",
      description: "Enter a new display name",
      placeholder: "Display name",
      confirmText: "Update",
    });

    if (name) {
      toast.success(`Name updated to ${name}`);
    }
  };

  return (
    <section
      aria-labelledby="dialog-providers-heading"
      className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-border/70 bg-card p-5"
    >
      <div className="space-y-1">
        <h2
          id="dialog-providers-heading"
          className="text-sm font-medium text-foreground"
        >
          Dialog providers
        </h2>
        <p className="text-xs text-muted-foreground">
          Test the shared confirm and prompt dialogs
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <Button
          type="button"
          onClick={handleConfirm}
          variant="outline"
          className="h-9 rounded-lg px-4 text-sm font-medium transition-colors duration-150 cursor-pointer"
        >
          Open confirm
        </Button>

        <Button
          type="button"
          onClick={handlePrompt}
          variant="default"
          className="h-9 rounded-lg px-4 text-sm font-medium transition-colors duration-150 cursor-pointer"
        >
          Open prompt
        </Button>
      </div>
    </section>
  );
}
