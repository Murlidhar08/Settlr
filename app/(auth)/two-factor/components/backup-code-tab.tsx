"use client";

import { Loader2, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient, onIdentityChange } from "@/lib/auth/auth-client";
import { toast } from "@/lib/utils/toast";

type BackupCodeFormValues = {
  code: string;
};

export function BackupCodeTab({ callbackUrl }: { callbackUrl?: string }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BackupCodeFormValues>();

  async function onSubmit(values: BackupCodeFormValues) {
    await authClient.twoFactor.verifyBackupCode(
      { code: values.code },
      {
        onSuccess: () => {
          toast.success("Backup code accepted");
          onIdentityChange();
          window.location.assign(callbackUrl || "/dashboard");
        },
        onError: (error) => {
          toast.error(error?.error?.message ?? "Invalid backup code");
        },
      }
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4"
    >
      <div className="space-y-1.5">
        <label htmlFor="backup-code" className="text-xs font-medium flex items-center gap-1.5 text-foreground/80">
          <ShieldCheck className="size-4 text-muted-foreground" />
          Backup code
        </label>
        <Input
          id="backup-code"
          {...register("code", {
            required: "Backup code is required",
          })}
          placeholder="XXXX-XXXX"
          className="h-12 rounded-lg bg-background border-border/80 transition-colors duration-150 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 text-center font-mono text-base tabular-nums"
        />
        {errors.code && (
          <p role="alert" className="animate-mi-shake text-xs font-medium text-destructive">
            {errors.code.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        className="rounded-lg h-11 w-full text-sm font-medium transition-colors duration-150 active:scale-[0.98] cursor-pointer"
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <span className="flex items-center gap-2">
            <Loader2 className="size-4 animate-spin" />
            Verifying...
          </span>
        ) : "Verify backup code"}
      </Button>
    </form>
  );
}
