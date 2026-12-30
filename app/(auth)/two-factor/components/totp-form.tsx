"use client";

import { KeyRound, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient, onIdentityChange } from "@/lib/auth/auth-client";
import { toast } from "@/lib/utils/toast";

type TotpFormValues = {
  code: string;
};

export function TotpForm({ callbackUrl }: { callbackUrl?: string }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TotpFormValues>();

  async function onSubmit(values: TotpFormValues) {
    await authClient.twoFactor.verifyTotp(
      { code: values.code },
      {
        onSuccess: () => {
          toast.success("Verification complete");
          onIdentityChange();
          window.location.assign(callbackUrl || "/dashboard");
        },
        onError: (error) => {
          toast.error(error?.error?.message ?? "Invalid code");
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
        <label htmlFor="totp-code" className="text-xs font-medium flex items-center gap-1.5 text-foreground/80">
          <KeyRound className="size-4 text-muted-foreground" />
          Authenticator code
        </label>
        <Input
          id="totp-code"
          {...register("code", {
            required: "Code is required",
            minLength: { value: 6, message: "Enter 6-digit code" },
            maxLength: { value: 6, message: "Enter 6-digit code" },
          })}
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="000000"
          className="h-12 rounded-lg text-center text-xl tracking-[0.35em] font-mono tabular-nums bg-background border-border/80 transition-colors duration-150 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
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
        ) : "Verify"}
      </Button>
    </form>
  );
}
